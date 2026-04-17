"""Development entry point."""

import os
from dotenv import load_dotenv

from app import create_app
from app.sockets import socketio

# Load environment variables from .env
load_dotenv()
os.environ.setdefault("APP_ENV", "development")

app = create_app()

if __name__ == "__main__":
    port = int(os.getenv("PORT", os.getenv("FLASK_PORT", 5000)))
    debug_enabled = os.getenv(
        "FLASK_DEBUG",
        "true" if os.getenv("APP_ENV") == "development" else "false",
    ).lower() == "true"
    socketio.run(
        app,
        host=os.getenv("FLASK_HOST", "0.0.0.0"),
        port=port,
        debug=debug_enabled,
        use_reloader=os.getenv("FLASK_USE_RELOADER", "false").lower() == "true",
        allow_unsafe_werkzeug=debug_enabled,
    )
