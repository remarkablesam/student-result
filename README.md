# EBSU Course Registration Portal

Course registration demonstration for Ebonyi State University. Run the included Python server to share student requests with the registrar queue. Registration records are stored in a local SQLite database.

## Run locally

From the workspace root, start the portal server:

```powershell
python university-results\ebsu-registration-portal\server.py
```

Open `http://localhost:8765/ebsu-registration-portal/` for the welcome page, `http://localhost:8765/ebsu-registration-portal/student-login.html` for student sign-in, or `http://localhost:8765/ebsu-registration-portal/admin.html` for registrar review. Student course selections are autosaved as drafts and appear in the registrar queue. Students must submit a draft before the registrar can approve or return it. The registrar queue refreshes automatically.

For a local demonstration between devices on the same network, open the portal using the server computer's local IP address and allow Python through the local firewall if prompted.

## Host the frontend on GitHub Pages

GitHub Pages only hosts static files; it cannot run this Python API or share its SQLite database. To share submissions between students and the registrar, deploy `server.py` separately to a Python web host with persistent storage, then:

1. Set `PORT` to the port provided by the host. The server binds to `0.0.0.0` and uses `8765` when `PORT` is not set.
2. Set `EBSU_REGISTRATION_DB` to a database file on the host's persistent disk.
3. Set `EBSU_ALLOWED_ORIGINS` to the exact GitHub Pages origin, without a path. For example: `https://cyb3rfox.github.io`. Use comma-separated origins if needed.
4. Edit `portal-config.js` in the Pages deployment and set `window.EBSU_REGISTRATIONS_API_URL` to the API endpoint on that Python host, including `/ebsu-registration-portal/api/registrations`.

The same API URL and allowed origin must be used by both the student page and registrar page. CORS is restricted to the configured origins. This demo's login is client-side and is not suitable for public or real student records; use server-side authentication and authorization before any institutional deployment.

## Demonstration accounts

- Student: `EBSU/2022/0418` / `Student@123`
- Registrar: `registrar@ebsu.edu.ng` / `Registrar@123`

The catalogue contains 20 course offerings. Demo seat counts use synthetic figures for a 100,000-student planning target; they are not live EBSU enrolment data. The included credentials and server are for demonstration only and are not suitable for real student records. Institutional deployment requires server-side identity and authorization, a secured and backed-up database, privacy review and load/security testing.