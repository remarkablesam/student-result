# EBSU Course Registration Portal

Course registration demonstration for Ebonyi State University. Run the included Python server to share student requests with the registrar queue. Registration records are stored in a local SQLite database.

## Run locally

From the workspace root, start the portal server:

```powershell
python university-results\ebsu-registration-portal\server.py
```

Open `http://localhost:8765/ebsu-registration-portal/` for the welcome page, `http://localhost:8765/ebsu-registration-portal/student-login.html` for student sign-in, or `http://localhost:8765/ebsu-registration-portal/admin.html` for registrar review. Student course selections are autosaved as drafts and appear in the registrar queue. Students must submit a draft before the registrar can approve or return it. The registrar queue refreshes automatically.

For a local demonstration between devices on the same network, open the portal using the server computer's local IP address and allow Python through the local firewall if prompted.

## Demonstration accounts

- Student: `EBSU/2022/0418` / `Student@123`
- Registrar: `registrar@ebsu.edu.ng` / `Registrar@123`

The catalogue contains 20 course offerings. Demo seat counts use synthetic figures for a 100,000-student planning target; they are not live EBSU enrolment data. The included credentials and server are for demonstration only and are not suitable for real student records. Institutional deployment requires server-side identity and authorization, a secured and backed-up database, privacy review and load/security testing.