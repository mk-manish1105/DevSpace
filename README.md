# DevSpace

DevSpace is a browser-based collaborative coding platform I built after getting tired of juggling a separate editor, a call, a code-runner, and a version-control tab just to pair-program with someone. The idea was to put editing, execution, code review, and version history into one place — you open a project, invite people, and everyone's editing and running code together without leaving the browser.

**Live demo:** https://dev-space-eight-jade.vercel.app/

> Code together. See it happen live.

## What it does

- Multi-file projects with a VS Code–grade editor (Monaco) running entirely in the browser
- Real-time collaborative editing — changes broadcast over WebSockets so everyone sees updates as they happen
- Live presence and cursor tracking, so you can see who's online and roughly where they're working
- Role-based access per project (Owner / Editor / Viewer) with proper permission checks on the backend, not just hidden UI buttons
- Run code in Python, C++, JavaScript, and Java directly from the editor, with stdin support and stdout/stderr shown separately
- File versioning — save a snapshot, come back later, restore it if an experiment goes wrong
- Threaded, line-level code comments for actual code review inside a project
- JWT auth with short-lived access tokens + revocable refresh tokens, and Redis-backed rate limiting on login/register

## Architecture

```
React (Vite) + Monaco ── Axios/REST ──▶  FastAPI
        │                                   │
        └──────────── WebSocket ────────────┘
                                             │
                              ┌──────────────┼──────────────┐
                              │                              │
                        PostgreSQL                        Redis
                    (projects, files,                (rate limiting,
                  members, versions,                  refresh-token
                    comments, users)                  state/blacklist)
                                             │
                                        JDoodle API
                                (Python / C++ / JS / Java)
```

The backend follows a fairly standard layered structure — routes call services, services call repositories, repositories talk to SQLAlchemy models. It's more boilerplate than a single fat `routes.py`, but it kept things sane once auth, permissions, files, versions, and comments all needed to interact with each other.

Code execution goes through JDoodle rather than running arbitrary user code locally. I went back and forth on this — running code in Docker containers directly would feel more "IDE-native," but delegating execution to an external sandboxed API meant I didn't have to build and secure my own execution sandbox to ship this, and it keeps the FastAPI server from ever running untrusted code itself.

## Stack

**Frontend** — React 19, Vite, React Router, Monaco Editor, Tailwind, Axios (with an interceptor that handles access-token refresh and request retry automatically, so components don't deal with auth headers directly)

**Backend** — FastAPI, SQLAlchemy, Alembic for migrations, Pydantic/Pydantic Settings, Passlib + bcrypt for password hashing, `python-jose` for JWT

**Data layer** — PostgreSQL for persistent data, Redis (Upstash) for refresh-token state, token blacklisting, and rate limiting

**Realtime** — FastAPI's native WebSocket support with an in-memory connection manager per project

## How the pieces fit together

A typical session: create a project → you become the Owner → invite teammates as Editors or Viewers → open a file in Monaco → start typing. Every keystroke updates local state and gets broadcast over the project's WebSocket so collaborators see it live, but the app doesn't hit Postgres on every keystroke — it debounces saves by about a second so you're not hammering the database while someone's mid-sentence. Run the file and it goes to JDoodle, comes back with stdout/stderr/exit code, and shows up in the console. Save a version whenever you want a checkpoint; restoring one just swaps the file content back.

## Worth knowing if you're reading the code

A few honest notes on where this stands architecturally, since I'd rather be upfront about it than have someone find these while reviewing:

- **No CRDT/OT.** Concurrent edits use last-write-wins broadcast, not a proper conflict-resolution algorithm like Yjs. Fine for the pair-programming/small-team use case it's built for; not what you'd want for Google-Docs-style simultaneous typing in the exact same line.
- **WebSocket state is in-memory**, scoped to a single server process. Scaling this horizontally would need Redis Pub/Sub (or similar) to sync connections across instances — Redis is already used for auth/rate-limiting here but not yet for WebSocket fan-out.
- **"Sandboxed execution"** means JDoodle, not a local Docker sandbox. Good for security (nothing untrusted runs on my server), but it does mean execution depends on an external provider and its language/version support.

## Running it locally

```bash
# backend
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload

# frontend
cd frontend
npm install
npm run dev
```

You'll need a PostgreSQL database, a Redis instance (Upstash works fine on the free tier), and a JDoodle API client ID/secret for code execution. Set these in `.env` files for both `backend` and `frontend` — check `.env.example` in each for the exact variable names.
