# Real Interview

Real Interview is a mock interview platform with a React frontend, a Flask API,
real-time interview room UI, and OpenAI-powered live interview support.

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
5. Update `backend/.env`
6. `python3 run.py`

## Docker Run

1. `cd /Users/rajibpanda/Desktop/real interview`
2. Review `frontend/.env.example` and `backend/.env.example`
3. Ensure `backend/.env` contains your real values
4. `docker compose up --build`

Frontend will be available at `http://localhost:5173` and the backend health
check at `http://localhost:5000/api/health`.

## Avatar Providers

