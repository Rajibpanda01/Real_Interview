# Real Interview

Real Interview is a mock interview platform with a React frontend, a Flask API,
real-time interview room UI, and Gemini-powered live interview support.

## Project Structure

- `frontend/`: React + Vite app for landing, auth, dashboard, and interview UI
- `backend/`: Flask + Socket.IO API for auth, interviews, questions, users, and AI
- `docs/`: setup and architecture notes
- `docker/`: Dockerfiles for the frontend and backend services
- `docker-compose.yml`: local multi-container development setup

## Local Run

Frontend:

1. `cd /Users/rajibpanda/Desktop/real interview/frontend`
2. `npm install`
3. `npm run dev`

Backend:

1. `cd /Users/rajibpanda/Desktop/real interview/backend`
2. `python3 -m venv .venv`
3. `source .venv/bin/activate`
4. `pip install -r requirements.txt`
5. Copy `backend/.env.example` to `backend/.env` and fill the values you need
6. `python3 run.py`

## Backend Deployment

The backend is now set up so it can be deployed directly on common Python hosts
such as Render, Railway, Fly.io, Koyeb, or a plain VPS.

For Render specifically, this repo now includes
[render.yaml](/Users/rajibpanda/Desktop/real%20interview/render.yaml), which
creates both:

- a backend web service from `backend/`
- a frontend static site from `frontend/`

The Blueprint links the frontend to the backend automatically using Render's
default `onrender.com` URLs.

Use the `backend/` folder as the service root with:

- Build command: `pip install -r requirements.txt`
- Start command: `python -m gunicorn -c gunicorn.conf.py wsgi:app`
- Health check path: `/api/health`

If your host deploys from the repository root and does not support setting a
service subdirectory, use:

- Build command: `pip install -r backend/requirements.txt`
- Start command: `python -m gunicorn --chdir backend -c backend/gunicorn.conf.py wsgi:app`

Set these environment variables on the platform:

- `APP_ENV=production`
- `SECRET_KEY=<strong-random-secret>`
- `JWT_SECRET=<strong-random-secret>`
- `FRONTEND_URL=<your-frontend-url>`
- `CORS_ORIGINS=<your-frontend-url>`
- `SOCKET_CORS_ORIGINS=<your-frontend-url>`
- `GEMINI_API_KEY=<optional, needed only for live Gemini interview features>`

Notes:

- `backend/Procfile` is included for platforms that auto-detect Procfiles.
- `backend/gunicorn.conf.py` reads the platform `PORT` automatically.
- The backend keeps a single Gunicorn worker by default because interview data is
  stored in memory. If you later move to a real database and message queue, you
  can increase worker count safely.
- The included Render Blueprint uses the `free` plan for easy first deployment.
  Render free web services can spin down on idle, so switch the plan to
  `starter` in [render.yaml](/Users/rajibpanda/Desktop/real%20interview/render.yaml)
  if you want the backend to stay awake more reliably.
- If you later add a custom frontend domain on Render, update the backend
  `FRONTEND_URL`, `CORS_ORIGINS`, and `SOCKET_CORS_ORIGINS` values in Render to
  match that custom domain, because the Blueprint auto-links only the default
  Render URLs.

## Docker Run

1. `cd /Users/rajibpanda/Desktop/real interview`
2. Review `frontend/.env.example` and `backend/.env.example`
3. Ensure `backend/.env` contains your real values
4. `docker compose up --build`

Frontend will be available at `http://localhost:5173` and the backend health
check at `http://localhost:5000/api/health`.

If `GEMINI_API_KEY` is missing, the Coding and MCQ flows still work, but the
Live AI round will stay disabled and explain what needs to be configured.

In local development, if Gemini ephemeral token creation fails but the API key
itself is valid, the backend can fall back to using the real Gemini API key
directly for the browser connection. This is controlled by
`ALLOW_GEMINI_DIRECT_API_KEY_FALLBACK` and should stay disabled outside local
development.

## Avatar Providers
