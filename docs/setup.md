# Setup

## Local Development

### Frontend

1. `cd /Users/rajibpanda/Desktop/real interview/frontend`
2. Copy values from [frontend/.env.example](/Users/rajibpanda/Desktop/real%20interview/frontend/.env.example) if you need to change the backend URL
3. `npm install`
4. `npm run dev`

### Backend

1. `cd /Users/rajibpanda/Desktop/real interview/backend`
2. `python3 -m venv .venv`
3. `source .venv/bin/activate`
4. `pip install -r requirements.txt`
5. Fill [backend/.env](/Users/rajibpanda/Desktop/real%20interview/backend/.env) using [backend/.env.example](/Users/rajibpanda/Desktop/real%20interview/backend/.env.example)
6. `python3 run.py`
7. Open `http://127.0.0.1:5000/api/health` to confirm the backend is running

If `GEMINI_API_KEY` is not set, the backend still runs and the Coding/MCQ
flows remain available. The Live AI interview button stays disabled until that
key is added and the backend is restarted.

For localhost development, `ALLOW_GEMINI_DIRECT_API_KEY_FALLBACK=true` lets the
backend return the real Gemini API key to the browser if ephemeral token
creation fails. This is useful for local testing only and should not be used in
production deployments.

To enable a talking AI face in the interview room:

- D-ID:
  Set `AVATAR_PROVIDER=d-id`, then fill `DID_API_KEY` and `DID_SOURCE_URL`
- HeyGen:
  Set `AVATAR_PROVIDER=heygen`, then fill `HEYGEN_API_KEY`, `HEYGEN_VOICE_ID`, and either `HEYGEN_AVATAR_ID` or `HEYGEN_TALKING_PHOTO_ID`
- Default:
  Leave `AVATAR_PROVIDER=none` to keep the built-in illustrated interviewer

The avatar feature currently follows an async render flow:

1. Gemini returns the interviewer text
2. Backend sends that text to D-ID or HeyGen
3. Frontend polls the render job
4. The talking avatar video replaces the static AI stage when ready

## Docker Development

1. `cd /Users/rajibpanda/Desktop/real interview`
2. Fill [backend/.env](/Users/rajibpanda/Desktop/real%20interview/backend/.env) with your real API values
3. Run `docker compose up --build`
4. Open `http://localhost:5173`
5. Check `http://localhost:5000/api/health`

The Docker setup uses:

- [docker/Dockerfile.frontend](/Users/rajibpanda/Desktop/real%20interview/docker/Dockerfile.frontend) for the Vite React app
- [docker/Dockerfile.backend](/Users/rajibpanda/Desktop/real%20interview/docker/Dockerfile.backend) for the Flask API
- [docker-compose.yml](/Users/rajibpanda/Desktop/real%20interview/docker-compose.yml) to run both services together

The live interview room uses the Flask endpoint at `/api/ai/realtime/session` to mint a short-lived Gemini Live auth token, and the browser then opens the secure Gemini Live session directly.

## Backend Deployment

To deploy only the backend on a hosting platform:

1. Use [backend](/Users/rajibpanda/Desktop/real%20interview/backend) as the app root
2. Build with `pip install -r requirements.txt`
3. Start with `python -m gunicorn -c gunicorn.conf.py wsgi:app`
4. Configure the health check path as `/api/health`

If the platform only deploys from the repository root, use:

- Build: `pip install -r backend/requirements.txt`
- Start: `python -m gunicorn --chdir backend -c backend/gunicorn.conf.py wsgi:app`

Recommended production environment variables:

- `APP_ENV=production`
- `SECRET_KEY`
- `JWT_SECRET`
- `FRONTEND_URL=https://your-frontend-domain`
- `CORS_ORIGINS=https://your-frontend-domain`
- `SOCKET_CORS_ORIGINS=https://your-frontend-domain`
- `GEMINI_API_KEY` if you want the live Gemini interview flow

Helpful deployment files:

- [backend/gunicorn.conf.py](/Users/rajibpanda/Desktop/real%20interview/backend/gunicorn.conf.py)
- [backend/Procfile](/Users/rajibpanda/Desktop/real%20interview/backend/Procfile)
- [backend/wsgi.py](/Users/rajibpanda/Desktop/real%20interview/backend/wsgi.py)
