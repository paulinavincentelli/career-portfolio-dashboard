"""Durable same-machine portfolio data, never included in served assets."""
import base64
import binascii
from datetime import date
import errno
import fcntl
import json
import os
from pathlib import Path
import re
import stat
import tempfile
import threading
from urllib.parse import urlsplit

MAX_BODY = 24 * 1024 * 1024  # Allows several base64-encoded 2 MiB résumé uploads.
MAX_REVISION = 2**53 - 1
RECORDS = {
    "roles": ("id", "title", "company", "dates", "location"),
    "achievements": ("id", "role", "title", "category", "metric", "detail", "source"),
    "skills": ("id", "name", "category"),
    "resumes": ("id", "name", "target", "description", "summary", "updated"),
    "interestedRoles": ("id", "title", "company", "location", "url", "description", "notes", "status", "added_at", "updated_at"),
}
ROOT_FIELDS = {"profile", *RECORDS, "installedDrafts", "competencyRevision"}
SECRET_FIELDS = {"apikey", "openaikey", "openaiapikey", "accesstoken", "refreshtoken",
                 "authorization", "password", "secret", "clientsecret", "bearertoken"}
STATUSES = {"To review", "Interested", "Applied", "Interviewing", "Archived"}
RESUME_TYPES = {"application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "text/plain"}


def load_json(data):
    def unique(pairs):
        result = {}
        for key, val in pairs:
            if key in result:
                raise ValueError("Duplicate JSON keys are not allowed.")
            result[key] = val
        return result

    def invalid(_):
        raise ValueError("Non-finite JSON values are not allowed.")

    return json.loads(data, object_pairs_hook=unique, parse_constant=invalid)


def checked_fields(obj, names):
    return isinstance(obj, dict) and all(isinstance(obj.get(key), str) for key in names)


def validate_tree(obj, depth=0):
    if depth > 30:
        raise ValueError("Portfolio data is nested too deeply.")
    if isinstance(obj, dict):
        for key, value in obj.items():
            safe_key = re.sub("[^a-z]", "", key.lower())
            if key in {"__proto__", "constructor", "prototype"} or safe_key in SECRET_FIELDS:
                raise ValueError("Unsupported field in portfolio data.")
            validate_tree(value, depth + 1)
    elif isinstance(obj, list):
        for value in obj:
            validate_tree(value, depth + 1)
    elif not isinstance(obj, (str, int, float, bool, type(None))):
        raise ValueError("Unsupported portfolio value.")


def validate_attachment(item):
    if not checked_fields(item, ("name", "type", "data")) or item["type"] not in RESUME_TYPES:
        raise ValueError("Invalid résumé attachment.")
    size = item.get("size")
    if type(size) is not int or not 0 < size <= 2 * 1024 * 1024:
        raise ValueError("Invalid résumé attachment size.")
    prefix = "data:" + item["type"] + ";base64,"
    if not item["data"].startswith(prefix):
        raise ValueError("Invalid résumé attachment encoding.")
    try:
        blob = base64.b64decode(item["data"][len(prefix):], validate=True)
    except (binascii.Error, ValueError) as exc:
        raise ValueError("Invalid résumé attachment encoding.") from exc
    if len(blob) != size:
        raise ValueError("Invalid résumé attachment size.")


def validate_workspace(state, snapshot=False):
    if not isinstance(state, dict) or (not snapshot and not set(state) <= ROOT_FIELDS):
        raise ValueError("Unrecognized portfolio data.")
    if not checked_fields(state.get("profile"), ("name", "contact", "summary", "education")):
        raise ValueError("Invalid résumé profile.")
    for collection, required in RECORDS.items():
        optional = collection == "interestedRoles" or (snapshot and collection == "resumes")
        values = state.get(collection, [] if optional else None)
        if not isinstance(values, list) or len(values) > 25000 or (snapshot and collection == "resumes" and values):
            raise ValueError("Invalid portfolio collection: " + collection)
        ids = set()
        for record in values:
            if not checked_fields(record, required) or not record["id"].strip() or record["id"] in ids:
                raise ValueError("Invalid or duplicate record in " + collection + ".")
            ids.add(record["id"])
            if collection == "achievements" and record.get("date", "") != "":
                value = record["date"]
                if not isinstance(value, str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", value):
                    raise ValueError("Invalid achievement date.")
                date.fromisoformat(value)
            elif collection == "interestedRoles":
                if not record["title"].strip() or not record["company"].strip() or record["status"] not in STATUSES:
                    raise ValueError("Invalid saved job.")
                if record["url"]:
                    parsed = urlsplit(record["url"])
                    if parsed.scheme not in {"http", "https"} or not parsed.hostname or parsed.username or parsed.password:
                        raise ValueError("Invalid saved job URL.")
            elif collection == "resumes":
                for field in ("roles", "achievements", "skills"):
                    if not isinstance(record.get(field), list) or not all(isinstance(ref, str) for ref in record[field]):
                        raise ValueError("Invalid résumé selection.")
                if record.get("kind") == "upload":
                    validate_attachment(record.get("attachment"))
                supporting = record.get("supporting")
                if supporting is not None:
                    if not isinstance(supporting, list) or len(supporting) > 20:
                        raise ValueError("Invalid supporting documents.")
                    seen = set()
                    for document in supporting:
                        if (not checked_fields(document, ("id", "name", "type", "data"))
                                or not document["id"].strip() or document["id"] in seen):
                            raise ValueError("Invalid supporting document.")
                        seen.add(document["id"])
                        if not isinstance(document.get("title", ""), str) or not isinstance(document.get("added", ""), str):
                            raise ValueError("Invalid supporting document.")
                        validate_attachment(document)
                if record.get("snapshot") is not None:
                    validate_workspace(record["snapshot"], snapshot=True)
    if not snapshot:
        drafts = state.get("installedDrafts", [])
        if not isinstance(drafts, list) or not all(isinstance(item, str) for item in drafts):
            raise ValueError("Invalid installed draft metadata.")


def validate_state(state):
    validate_tree(state)
    validate_workspace(state)


class Conflict(Exception):
    def __init__(self, current):
        self.current = current
        super().__init__("This portfolio changed in another browser. Review the latest version before saving.")


class PortfolioStore:
    def __init__(self, directory):
        self.directory = Path(directory)
        self.path = self.directory / "portfolio.json"
        self.previous_path = self.directory / "portfolio.previous.json"
        self.lock = threading.Lock()

    def _ensure_private(self):
        self.directory.mkdir(mode=0o700, parents=True, exist_ok=True)
        mode = self.directory.lstat()
        if not stat.S_ISDIR(mode.st_mode) or mode.st_uid != os.getuid() or stat.S_IMODE(mode.st_mode) & 0o077:
            raise OSError("The portfolio directory is not private.")

    def _read_file(self):
        try:
            desc = os.open(self.path, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
        except FileNotFoundError:
            return None, {"state": None, "revision": 0}
        with os.fdopen(desc, "rb") as source:
            info = os.fstat(source.fileno())
            if not stat.S_ISREG(info.st_mode) or info.st_uid != os.getuid() or stat.S_IMODE(info.st_mode) & 0o077:
                raise OSError("The stored portfolio is not a private file.")
            raw = source.read(MAX_BODY + 1)
        if len(raw) > MAX_BODY:
            raise ValueError("Stored portfolio is too large.")
        current = load_json(raw)
        if not isinstance(current, dict) or set(current) != {"state", "revision"} or type(current["revision"]) is not int or not 1 <= current["revision"] <= MAX_REVISION:
            raise ValueError("Stored portfolio metadata is invalid.")
        # Writes fully validate the workspace. Validate reads too, so corruption never looks like an empty workspace.
        validate_state(current["state"])
        return raw, current

    def read(self):
        if self.directory.exists():
            info = self.directory.lstat()
            if not stat.S_ISDIR(info.st_mode) or info.st_uid != os.getuid() or stat.S_IMODE(info.st_mode) & 0o077:
                raise OSError("The portfolio directory is not private.")
        with self.lock:
            return self._read_file()[1]

    def _atomic_file(self, path, raw):
        pending = None
        try:
            with tempfile.NamedTemporaryFile(dir=self.directory, prefix=".portfolio-", delete=False) as target:
                pending = target.name
                target.write(raw)
                target.flush()
                os.fsync(target.fileno())
            os.replace(pending, path)
            pending = None
            directory_fd = os.open(self.directory, os.O_RDONLY | os.O_DIRECTORY)
            try:
                try:
                    os.fsync(directory_fd)
                except OSError as exc:
                    if exc.errno not in (errno.EINVAL, errno.ENOTSUP):
                        raise
            finally:
                os.close(directory_fd)
        finally:
            if pending is not None:
                os.unlink(pending)

    def write(self, payload):
        if not isinstance(payload, dict) or set(payload) != {"state", "base_revision"}:
            raise ValueError("Send a portfolio state and its base revision.")
        base = payload["base_revision"]
        if type(base) is not int or not 0 <= base < MAX_REVISION:
            raise ValueError("Invalid portfolio base revision.")
        state = payload["state"]
        validate_state(state)
        with self.lock:
            self._ensure_private()
            lock_fd = os.open(self.directory / ".write.lock", os.O_CREAT | os.O_RDWR | os.O_NOFOLLOW, 0o600)
            try:
                fcntl.flock(lock_fd, fcntl.LOCK_EX)
                try:
                    previous_raw, current = self._read_file()
                except (ValueError, RecursionError) as exc:
                    raise OSError("The existing portfolio file is invalid.") from exc
                if base != current["revision"]:
                    raise Conflict(current)
                if current["state"] == state:
                    return current
                updated = {"state": state, "revision": base + 1}
                encoded = json.dumps(updated, ensure_ascii=True, allow_nan=False, separators=(",", ":")).encode()
                if len(encoded) > MAX_BODY:
                    raise ValueError("Portfolio is too large to store.")
                if previous_raw is not None:
                    self._atomic_file(self.previous_path, previous_raw)
                self._atomic_file(self.path, encoded)
                return updated
            finally:
                os.close(lock_fd)
