"""Development entry point."""

import os
from dotenv import load_dotenv

from app import create_app
from app.sockets import socketio

# Load environment variables from .env
load_dotenv()

app = create_app()

if __name__ == "__main__":
    socketio.run(
        app,
        host=os.getenv("FLASK_HOST", "127.0.0.1"),
        port=int(os.getenv("FLASK_PORT", 5000)),
        debug=os.getenv("FLASK_DEBUG", "true").lower() == "true",
        use_reloader=os.getenv("FLASK_USE_RELOADER", "false").lower() == "true",
        allow_unsafe_werkzeug=True
    )