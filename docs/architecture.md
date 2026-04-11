# Architecture

## Overview

The platform is split into two main applications:

- `frontend/`: a React + Vite client for the landing page, auth flows, dashboards, and live interview UI
- `backend/`: a Flask + Flask-SocketIO API that serves auth, interview management, question bank, user profile data, and AI session orchestration

## Frontend Layers

- `components/`: reusable UI blocks and interview-specific screens
- `pages/`: route-level pages for landing, login, dashboard, and interview views
- `context/`: shared state for auth, interview session data, and sockets
- `services/`: API wrappers for auth, interviews, users, questions, and realtime session setup
- `hooks/`: custom hooks for auth, sockets, and live interview state

## Backend Layers

- `routes/`: Flask blueprints for auth, users, interviews, questions, and AI
- `services/`: business logic for auth, interviews, email, and AI realtime session creation
- `models/`: lightweight in-memory platform models and seed data
- `middleware/`: auth guards and error handling helpers
- `sockets/`: Socket.IO room, chat, and collaborative code events
- `utils/`: validators, JWT helpers, and API response formatting

## Runtime Flow

1. The frontend calls the Flask API for auth, interview data, and AI session setup.
2. For live interviews, the backend creates a short-lived OpenAI Realtime client secret.
3. The browser uses that secret to establish the actual WebRTC interview connection.
## Container Layout

- [docker/Dockerfile.frontend](/Users/rajibpanda/Desktop/real%20interview/docker/Dockerfile.frontend) runs the Vite frontend on port `5173`
- [docker/Dockerfile.backend](/Users/rajibpanda/Desktop/real%20interview/docker/Dockerfile.backend) runs Flask-SocketIO on port `5000`
- [docker-compose.yml](/Users/rajibpanda/Desktop/real%20interview/docker-compose.yml) links both services for local development
