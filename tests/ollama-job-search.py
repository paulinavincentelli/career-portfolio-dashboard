"""Test the local Ollama answers to the job search endpoints."""
import json, os, shutil, socket, subprocess, sys, tempfile, threading, time, unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent.parent

def free_port():
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]

class FakeOllama(BaseHTTPRequestHandler):
    """A stand-in Ollama that answers each request with the JSON the schema asks for."""
    chats = []
    urls = ["https://careers.example.com/jobs/wireless-lead"]
    evidence = "The page shows an Apply button."
    def log_message(self, *_): pass
    def reply(self, payload, status=200):
        data = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)
    def do_GET(self):
        if self.path == "/api/tags":
            return self.reply({"models": [{"name": "test-chat:latest"}]})
        self.reply({"error": "not found"}, 404)
    def do_POST(self):
        length = int(self.headers.get("Content-Length", 0))
        body = json.loads(self.rfile.read(length) or b"{}")
        if self.path == "/api/show":
            return self.reply({"capabilities": ["completion"]})
        if self.path == "/api/chat":
            FakeOllama.chats.append(body)
            prompt = body.get("messages", [{}])[-1].get("content", "")
            properties = (body.get("format") or {}).get("properties", {})
            data = {}
            marker = "The data to work from:\n"
            if marker in prompt:
                try:
                    data = json.loads(prompt.split(marker, 1)[1])
                except ValueError:
                    data = {}
            if "matches" in properties:
                content = json.dumps({"matches": [{"id": candidate.get("id"), "score": 72,
                    "matched_skills": ["Python"], "strengths": ["Shipped firmware validation"],
                    "gaps": ["No cloud examples"],
                    "explanation": "A good fit for wireless validation."}
                    for candidate in data.get("candidates", [])]})
            elif "outcome" in properties:
                content = json.dumps({"outcome": "Cut firmware validation escapes",
                    "measurement": "42 escaped defects", "approach": "Automating regression coverage"})
            elif "urls" in properties:
                content = json.dumps({"career_url": "https://careers.example.com", "urls": FakeOllama.urls})
            else:
                content = json.dumps({"career_url": "https://careers.example.com",
                    "summary": "One open role found.",
                    "jobs": [{"title": "Wireless Quality Engineering Lead", "company": "Example employer",
                        "location": "Remote", "url": FakeOllama.urls[0],
                        "description": "Lead enterprise wireless firmware validation.",
                        "requirements": ["Python"], "basic_qualifications": ["5 years of validation experience"],
                        "preferred_qualifications": ["Kubernetes"], "preferred_qualifications_note": "",
                        "compensation": "$150,000–$190,000 USD / year",
                        "active_evidence": FakeOllama.evidence}]})
            return self.reply({"model": body.get("model"),
                "message": {"role": "assistant", "content": content}, "done": True})
        self.reply({"error": "not found"}, 404)

def start_dashboard(environment):
    """Run the real server.py on a free port with the given environment."""
    port = free_port()
    env = dict(os.environ, CPD_PORT=str(port), **environment)
    process = subprocess.Popen([sys.executable, str(ROOT / "server.py")], env=env, cwd=str(ROOT),
        stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    deadline = time.time() + 30
    while time.time() < deadline:
        try:
            with urlopen("http://127.0.0.1:%d/api/status" % port, timeout=1) as response:
                response.read()
            return process, port
        except OSError:
            if process.poll() is not None:
                raise RuntimeError("The dashboard server stopped: " + (process.stdout.read() or b"").decode())
            time.sleep(0.1)
    process.terminate()
    raise RuntimeError("The dashboard server did not start in time.")

def post(port, path, payload):
    request = Request("http://127.0.0.1:%d%s" % (port, path),
        data=json.dumps(payload).encode(), headers={"Content-Type": "application/json"})
    try:
        with urlopen(request, timeout=60) as response:
            return response.status, json.load(response)
    except HTTPError as error:
        return error.code, json.load(error)

class JobSearchOllamaTests(unittest.TestCase):
    """The job search answers come from the local model when no OpenAI key is connected."""
    @classmethod
    def setUpClass(cls):
        cls.ollama = ThreadingHTTPServer(("127.0.0.1", 0), FakeOllama)
        threading.Thread(target=cls.ollama.serve_forever, daemon=True).start()
        cls.directory = tempfile.mkdtemp(prefix="cpd-ollama-search-")
        os.environ["CPD_OLLAMA_URL"] = "http://127.0.0.1:%d" % cls.ollama.server_address[1]
        os.environ["CPD_PORTFOLIO_DIR"] = cls.directory
        os.environ.pop("OPENAI_API_KEY", None)
        sys.path.insert(0, str(ROOT))
        import server
        cls.server = server
        cls.process, cls.port = start_dashboard({
            "OPENAI_API_KEY": "",
            "CPD_OLLAMA_URL": "http://127.0.0.1:%d" % cls.ollama.server_address[1],
            "CPD_PORTFOLIO_DIR": cls.directory})
    @classmethod
    def tearDownClass(cls):
        cls.process.terminate()
        cls.process.wait(timeout=10)
        cls.process.stdout.close()
        cls.ollama.shutdown()
        cls.ollama.server_close()
        shutil.rmtree(cls.directory, ignore_errors=True)

    def setUp(self):
        FakeOllama.urls = ["https://careers.example.com/jobs/wireless-lead"]
        FakeOllama.evidence = "The page shows an Apply button."

    def stub_pages(self, pages):
        """Replace the page reader with a stub that records what it was asked for."""
        original = self.server.fetch_public_page
        fetched = []
        def fake_fetch(url, max_chars=20000):
            fetched.append(url)
            return pages
        self.server.fetch_public_page = fake_fetch
        self.addCleanup(setattr, self.server, "fetch_public_page", original)
        return fetched

    def test_the_match_is_answered_by_the_local_model(self):
        status, result = post(self.port, "/api/match", {"job": {"title": "Wireless Lead", "description": "Python"},
            "candidates": [{"id": "portfolio", "name": "Full career portfolio", "text": "Python, firmware"}]})
        self.assertEqual(status, 200)
        self.assertEqual(result["method"], "AI analysis")
        self.assertEqual([match["id"] for match in result["matches"]], ["portfolio"])
        self.assertEqual(result["matches"][0]["score"], 72)
        self.assertEqual(result["matches"][0]["matched_skills"], ["Python"])

    def test_the_model_is_asked_for_json_that_follows_the_schema(self):
        FakeOllama.chats.clear()
        post(self.port, "/api/match", {"job": {"title": "Wireless Lead", "description": "Python"},
            "candidates": [{"id": "portfolio", "name": "Full career portfolio", "text": "Python"}]})
        body = FakeOllama.chats[-1]
        self.assertIs(body["stream"], False)
        self.assertEqual(body["format"]["type"], "object")
        self.assertIn("matches", body["format"]["properties"])

    def test_the_achievement_suggestions_come_from_the_local_model(self):
        status, result = post(self.port, "/api/achievement-suggestions", {"bullet": "Cut firmware validation escapes"})
        self.assertEqual(status, 200)
        self.assertEqual(result["outcome"], "Cut firmware validation escapes")
        self.assertEqual(result["measurement"], "42 escaped defects")

    def test_the_status_reports_the_local_engine(self):
        with urlopen("http://127.0.0.1:%d/api/status" % self.port, timeout=30) as response:
            result = json.load(response)
        self.assertEqual(result["engine"], "ollama")
        self.assertFalse(result["connected"])
        self.assertTrue(result["ollama"]["available"])
        self.assertEqual(result["ollama"]["model"], "test-chat:latest")

    def test_a_search_reads_the_pages_the_model_names(self):
        fetched = self.stub_pages("Wireless Quality Engineering Lead\nApply now\nPython firmware validation")
        result = self.server.run("/api/search", {"query": "Example employer", "candidate": {"name": "Paula"}})
        self.assertEqual(fetched, ["https://careers.example.com/jobs/wireless-lead"])
        self.assertEqual(len(result["jobs"]), 1)
        self.assertEqual(result["jobs"][0]["title"], "Wireless Quality Engineering Lead")
        self.assertEqual(result["jobs"][0]["source"], "Live career search")
        self.assertTrue(result["jobs"][0]["checked_at"])

    def test_a_posting_is_read_by_the_local_model(self):
        fetched = self.stub_pages("Apply now for the Wireless Quality Engineering Lead role")
        result = self.server.run("/api/posting", {"url": "https://careers.example.com/jobs/wireless-lead"})
        self.assertEqual(fetched, ["https://careers.example.com/jobs/wireless-lead"])
        self.assertEqual(len(result["jobs"]), 1)
        self.assertEqual(result["jobs"][0]["source"], "Imported job link")

    def test_a_posting_without_open_evidence_is_dropped(self):
        FakeOllama.evidence = ""
        self.stub_pages("Wireless Quality Engineering Lead")
        result = self.server.run("/api/search", {"query": "Example employer", "candidate": {}})
        self.assertEqual(result["jobs"], [])

    def test_a_private_address_is_never_read(self):
        FakeOllama.urls = ["http://127.0.0.1:9/jobs"]
        fetched = self.stub_pages("Anything at all")
        with self.assertRaises(ValueError) as error:
            self.server.run("/api/search", {"query": "Example employer", "candidate": {}})
        self.assertEqual(fetched, [])
        self.assertIn("Paste a job link", str(error.exception))

    def test_a_search_without_a_reachable_page_explains_the_next_step(self):
        original = self.server.fetch_public_page
        def failing(url, max_chars=20000):
            raise OSError("The page could not be read.")
        self.server.fetch_public_page = failing
        self.addCleanup(setattr, self.server, "fetch_public_page", original)
        with self.assertRaises(ValueError) as error:
            self.server.run("/api/search", {"query": "Example employer", "candidate": {}})
        self.assertIn("Paste a job link", str(error.exception))

class ConnectedKeyTests(unittest.TestCase):
    def test_a_connected_key_keeps_the_openai_engine(self):
        directory = tempfile.mkdtemp(prefix="cpd-ollama-openai-")
        process, port = start_dashboard({"OPENAI_API_KEY": "sk-test-not-used", "CPD_PORTFOLIO_DIR": directory})
        try:
            with urlopen("http://127.0.0.1:%d/api/status" % port, timeout=30) as response:
                result = json.load(response)
            self.assertEqual(result["engine"], "openai")
            self.assertTrue(result["connected"])
        finally:
            process.terminate()
            process.wait(timeout=10)
            process.stdout.close()
            shutil.rmtree(directory, ignore_errors=True)

if __name__ == "__main__":
    unittest.main()


