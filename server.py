import json
import os
import sqlite3
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit


PORTAL_DIR = Path(__file__).resolve().parent
WEB_ROOT = PORTAL_DIR.parent
DATABASE_PATH = Path(
    os.environ.get("EBSU_REGISTRATION_DB", PORTAL_DIR / "registrations.sqlite3")
)
API_PREFIX = f"/{PORTAL_DIR.name}/api/registrations"
MAX_REQUEST_BYTES = 1_000_000
PORT = int(os.environ.get("PORT", "8765"))


def allowed_origins():
    return {
        origin.strip()
        for origin in os.environ.get("EBSU_ALLOWED_ORIGINS", "").split(",")
        if origin.strip()
    }


def initialize_database():
    DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(DATABASE_PATH) as connection:
        connection.execute(
            "CREATE TABLE IF NOT EXISTS registrations "
            "(id TEXT PRIMARY KEY, payload TEXT NOT NULL)"
        )


class PortalHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WEB_ROOT), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        origin = self.headers.get("Origin")
        if origin in allowed_origins():
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Access-Control-Allow-Methods", "GET, PUT, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
            self.send_header("Vary", "Origin")
        super().end_headers()

    def do_GET(self):
        if urlsplit(self.path).path == API_PREFIX:
            self.send_registrations()
            return
        super().do_GET()

    def do_OPTIONS(self):
        path = urlsplit(self.path).path
        if path != API_PREFIX and self.registration_id_from_path() is None:
            self.send_error(404, "Unknown API endpoint")
            return
        origin = self.headers.get("Origin")
        if origin and origin not in allowed_origins():
            self.send_error(403, "Origin is not allowed")
            return
        self.send_response(204)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_PUT(self):
        registration_id = self.registration_id_from_path()
        if registration_id is None:
            self.send_error(404, "Unknown API endpoint")
            return

        content_length = self.headers.get("Content-Length")
        try:
            request_size = int(content_length or "")
        except ValueError:
            self.send_error(411, "Content-Length is required")
            return
        if request_size <= 0 or request_size > MAX_REQUEST_BYTES:
            self.send_error(413, "Invalid registration size")
            return

        try:
            registration = json.loads(self.rfile.read(request_size))
        except (UnicodeDecodeError, json.JSONDecodeError):
            self.send_error(400, "Request body must be valid JSON")
            return

        if (
            not isinstance(registration, dict)
            or registration.get("id") != registration_id
            or not isinstance(registration.get("courseCodes"), list)
            or registration.get("status")
            not in {"draft", "pending", "approved", "returned"}
        ):
            self.send_error(400, "Invalid registration record")
            return

        payload = json.dumps(registration, separators=(",", ":"))
        with sqlite3.connect(DATABASE_PATH) as connection:
            connection.execute(
                "INSERT INTO registrations (id, payload) VALUES (?, ?) "
                "ON CONFLICT(id) DO UPDATE SET payload = excluded.payload",
                (registration_id, payload),
            )
        self.send_json({"registration": registration}, status=200)

    def registration_id_from_path(self):
        prefix = f"{API_PREFIX}/"
        path = urlsplit(self.path).path
        if not path.startswith(prefix):
            return None
        registration_id = unquote(path[len(prefix) :])
        return registration_id if registration_id and "/" not in registration_id else None

    def send_registrations(self):
        with sqlite3.connect(DATABASE_PATH) as connection:
            rows = connection.execute(
                "SELECT payload FROM registrations ORDER BY rowid DESC"
            ).fetchall()
        self.send_json({"registrations": [json.loads(row[0]) for row in rows]})

    def send_json(self, payload, status=200):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    initialize_database()
    server = ThreadingHTTPServer(("0.0.0.0", PORT), PortalHandler)
    print(f"EBSU Course Registration Portal running on port {PORT}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down portal server.", flush=True)
    finally:
        server.server_close()
