"""Transport and durable file tests. Uses only temporary fictional portfolio data."""
import base64
import contextlib
from copy import deepcopy
from http.client import HTTPConnection
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
import stat
import sys
import tempfile
import threading
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server
from portfolio_store import MAX_BODY, PortfolioStore

FIXTURE = {
    "profile": {"name": "Example Candidate", "contact": "", "summary": "", "education": ""},
    "roles": [], "skills": [], "achievements": [], "resumes": [], "interestedRoles": [],
}
JOB = {"id": "job-1", "title": "Example test role", "company": "Example Employer",
       "location": "", "url": "https://jobs.example.com/123", "description": "", "notes": "",
       "status": "To review", "added_at": "2026-01-01", "updated_at": "2026-01-01"}


@contextlib.contextmanager
def instance(path):
    store = PortfolioStore(path)
    with mock.patch.object(server, "PORTFOLIO", store):
        http = ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
        service = threading.Thread(target=http.serve_forever, daemon=True)
        service.start()
        try:
            yield http.server_port, store
        finally:
            http.shutdown()
            service.join()
            http.server_close()


def request(port, method="GET", headers=None, body=None, hostname="127.0.0.1", target="/api/portfolio"):
    values = {"Host": f"{hostname}:{port}"}
    if method == "POST":
        values.update({"Origin": f"http://{hostname}:{port}", "Content-Type": "application/json"})
    for key, val in (headers or {}).items():
        if val is None:
            values.pop(key, None)
        else:
            values[key] = val
    socket = HTTPConnection("127.0.0.1", port, timeout=4)
    try:
        socket.request(method, target, body=body, headers=values)
        response = socket.getresponse()
        raw = response.read()
        result = json.loads(raw) if response.getheader("Content-Type") == "application/json" else raw
        assert response.getheader("Access-Control-Allow-Origin") is None
        assert response.getheader("Cache-Control") == "no-store"
        return response.status, result
    finally:
        socket.close()


def save(port, state, revision, hostname="127.0.0.1"):
    return request(port, "POST", hostname=hostname, body=json.dumps({"state": state, "base_revision": revision}))


def main():
    with tempfile.TemporaryDirectory(prefix="cpd-store-test-") as temp:
        directory = Path(temp) / "private"
        with instance(directory) as (port, store):
            assert request(port) == (200, {"state": None, "revision": 0})
            assert not directory.exists()
            results = []
            def initial():
                results.append(save(port, deepcopy(FIXTURE), 0))
            threads = [threading.Thread(target=initial) for _ in range(4)]
            for thread in threads: thread.start()
            for thread in threads: thread.join()
            assert sorted(result[0] for result in results) == [200, 409, 409, 409]
            assert request(port, hostname="localhost") == (200, {"state": FIXTURE, "revision": 1})
            current = deepcopy(FIXTURE)
            current["interestedRoles"] = [deepcopy(JOB)]
            assert save(port, current, 1, hostname="localhost") == (200, {"state": current, "revision": 2})
            assert json.loads(store.previous_path.read_bytes()) == {"state": FIXTURE, "revision": 1}
            assert save(port, current, 2) == (200, {"state": current, "revision": 2})
            assert save(port, FIXTURE, 1)[0] == 409
            current["interestedRoles"][0]["status"] = "Interested"
            assert save(port, current, 2)[1]["revision"] == 3
            uploaded = deepcopy(current)
            raw = b"Example resume"
            uploaded["resumes"] = [{"id": "resume", "name": "Fictional", "target": "", "description": "",
                "summary": "", "updated": "2026-01-01", "roles": [], "skills": [], "achievements": [],
                "kind": "upload", "attachment": {"name": "sample.txt", "type": "text/plain", "size": len(raw),
                    "data": "data:text/plain;base64," + base64.b64encode(raw).decode()}}]
            assert save(port, uploaded, 3) == (200, {"state": uploaded, "revision": 4})
            invalid = deepcopy(uploaded)
            invalid["resumes"][0]["attachment"]["size"] += 1
            assert save(port, invalid, 4)[0] == 400
            invalid = deepcopy(uploaded)
            invalid["interestedRoles"].append(deepcopy(JOB))
            assert save(port, invalid, 4)[0] == 400
            invalid = deepcopy(uploaded)
            invalid["profile"]["api_key"] = "fixture"
            assert save(port, invalid, 4)[0] == 400
            invalid = deepcopy(uploaded)
            invalid["profile"].pop("contact")
            assert save(port, invalid, 4)[0] == 400
            assert request(port,"POST",body='{"state":{},"state":{},"base_revision":4}')[0] == 400
            assert request(port,"POST",body='{"state":NaN,"base_revision":4}')[0] == 400
            assert request(port,"GET",{"Host":"wrong.example"})[0] == 403
            assert request(port,"GET",{"Origin":"https://evil.example"})[0] == 403
            assert request(port,"GET",{"Sec-Fetch-Site":"cross-site"})[0] == 403
            assert request(port,"POST",{"Origin":None},'{}')[0] == 403
            assert request(port,"POST",{"Origin":"null"},'{}')[0] == 403
            assert request(port,"POST",{"Content-Type":"text/plain"},'{}')[0] == 415
            assert request(port,"POST",{"Content-Length":str(MAX_BODY+1)},b"")[0] == 413
            assert request(port,"OPTIONS")[0] != 200
            assert request(port,"GET",target="/portfolio.json")[0] == 404
            assert stat.S_IMODE(directory.stat().st_mode) == 0o700
            assert stat.S_IMODE(store.path.stat().st_mode) == 0o600
            assert stat.S_IMODE(store.previous_path.stat().st_mode) == 0o600
            current["interestedRoles"] = []
            atomic = store._atomic_file
            def fail_authoritative(path, data):
                if path == store.path:
                    raise OSError("simulated failed replacement")
                return atomic(path, data)
            with mock.patch.object(store, "_atomic_file", side_effect=fail_authoritative):
                assert save(port, current, 4)[0] == 503
            assert request(port) == (200, {"state": uploaded, "revision": 4})
            assert save(port, current, 4) == (200, {"state": current, "revision": 5})
            assert json.loads(store.previous_path.read_bytes()) == {"state": uploaded, "revision": 4}
        with instance(directory) as (port, store):
            assert request(port) == (200, {"state": current, "revision": 5})
            assert save(port, FIXTURE, 0)[0] == 409
            with store.path.open("wb") as stored:
                stored.write(b"corrupted")
            assert request(port)[0] == 503
            assert save(port, FIXTURE, 0)[0] == 503
            assert json.loads(store.previous_path.read_bytes()) == {"state": uploaded, "revision": 4}
    print("Passed: explicit initialization, concurrent/stale rejection, same-Mac hosts, saves and removals, upload bytes, request security, private files, rollback snapshot, restart, corruption recovery guard.")


if __name__ == "__main__":
    main()
