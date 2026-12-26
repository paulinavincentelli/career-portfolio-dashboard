"""Test the local Ollama connection behind POST /api/ai."""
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
    """A stand-in Ollama: an embedding model first, then a chat model."""
    chats = []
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
            return self.reply({"models": [{"name": "nomic-embed-text:latest"},
                {"name": "broken-vision:latest"}, {"name": "broken-chat:latest"},
                {"name": "test-chat:latest"}]})
        self.reply({"error": "not found"}, 404)
    def do_POST(self):
        length = int(self.headers.get("Content-Length", 0))
        body = json.loads(self.rfile.read(length) or b"{}")
        if self.path == "/api/show":
            if body.get("model") == "test-chat:latest":
                return self.reply({"capabilities": ["completion", "tools"]})
            if body.get("model") == "broken-chat:latest":
                return self.reply({"capabilities": ["completion"]})
            if body.get("model") == "broken-vision:latest":
                return self.reply({"capabilities": ["completion", "vision"]})
            return self.reply({"details": {"family": "nomic-bert"}})
        if self.path == "/api/chat":
            FakeOllama.chats.append(body)
            if body.get("model") in ("broken-chat:latest", "broken-vision:latest"):
                return self.reply({"error": "error loading model: unknown model architecture"}, 500)
            prompt = body.get("messages", [{}])[-1].get("content", "")
            return self.reply({"model": body.get("model"),
                "message": {"role": "assistant", "content": "Stub reply for: " + prompt}, "done": True})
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

def post(port, path, payload, origin=None):
    headers = {"Content-Type": "application/json"}
    if origin:
        headers["Origin"] = origin
    request = Request("http://127.0.0.1:%d%s" % (port, path),
        data=json.dumps(payload).encode(), headers=headers)
    try:
        with urlopen(request, timeout=60) as response:
            return response.status, json.load(response)
    except HTTPError as error:
        return error.code, json.load(error)

class OllamaEndpointTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.ollama = ThreadingHTTPServer(("127.0.0.1", 0), FakeOllama)
        threading.Thread(target=cls.ollama.serve_forever, daemon=True).start()
        cls.directory = tempfile.mkdtemp(prefix="cpd-ollama-")
        cls.process, cls.port = start_dashboard({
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

    def test_the_prompt_is_answered_by_the_local_model(self):
        status, result = post(self.port, "/api/ai", {"prompt": "Summarise my experience"})
        self.assertEqual(status, 200)
        self.assertEqual(result["reply"], "Stub reply for: Summarise my experience")
        self.assertEqual(result["model"], "test-chat:latest")

    def test_ollama_receives_a_non_streaming_chat_request(self):
        FakeOllama.chats.clear()
        status, _ = post(self.port, "/api/ai", {"prompt": "Hello", "system": "Be brief"})
        self.assertEqual(status, 200)
        body = FakeOllama.chats[-1]
        self.assertEqual(body["model"], "test-chat:latest")
        self.assertIs(body["stream"], False)
        self.assertEqual(body["messages"][0], {"role": "system", "content": "Be brief"})
        self.assertEqual(body["messages"][-1], {"role": "user", "content": "Hello"})

    def test_the_embedding_model_is_never_used_to_chat(self):
        FakeOllama.chats.clear()
        post(self.port, "/api/ai", {"prompt": "Hello"})
        self.assertNotIn("nomic-embed-text:latest", [body["model"] for body in FakeOllama.chats])

    def test_a_model_that_will_not_load_is_skipped(self):
        FakeOllama.chats.clear()
        status, result = post(self.port, "/api/ai", {"prompt": "Hello"})
        self.assertEqual(status, 200)
        self.assertEqual(result["model"], "test-chat:latest")
        self.assertIn("broken-chat:latest", [body["model"] for body in FakeOllama.chats])

    def test_a_text_model_is_preferred_over_a_vision_model(self):
        FakeOllama.chats.clear()
        post(self.port, "/api/ai", {"prompt": "Hello"})
        self.assertNotIn("broken-vision:latest", [body["model"] for body in FakeOllama.chats])

    def test_an_empty_prompt_is_rejected(self):
        status, result = post(self.port, "/api/ai", {"prompt": "   "})
        self.assertEqual(status, 400)
        self.assertIn("prompt", result["error"].lower())

    def test_a_prompt_from_another_origin_is_refused(self):
        status, result = post(self.port, "/api/ai", {"prompt": "Hello"}, origin="http://elsewhere.example")
        self.assertEqual(status, 403)
        self.assertIn("error", result)

    def test_the_status_endpoint_reports_the_model(self):
        with urlopen("http://127.0.0.1:%d/api/ollama" % self.port, timeout=30) as response:
            result = json.load(response)
        self.assertTrue(result["available"])
        self.assertEqual(result["model"], "test-chat:latest")

class MissingOllamaTests(unittest.TestCase):
    def test_a_stopped_ollama_explains_how_to_start_it(self):
        directory = tempfile.mkdtemp(prefix="cpd-ollama-off-")
        process, port = start_dashboard({
            "CPD_OLLAMA_URL": "http://127.0.0.1:%d" % free_port(),
            "CPD_PORTFOLIO_DIR": directory})
        try:
            status, result = post(port, "/api/ai", {"prompt": "Hello"})
            self.assertEqual(status, 400)
            self.assertIn("ollama serve", result["error"].lower())
            with urlopen("http://127.0.0.1:%d/api/ollama" % port, timeout=30) as response:
                status_result = json.load(response)
            self.assertFalse(status_result["available"])
            self.assertIn("ollama serve", status_result["error"].lower())
        finally:
            process.terminate()
            process.wait(timeout=10)
            process.stdout.close()
            shutil.rmtree(directory, ignore_errors=True)

if __name__ == "__main__":
    unittest.main()
