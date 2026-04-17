"""Production entry point."""

from app import create_app
from app.sockets import socketio

app = create_app()
application = app

__all__ = ["app", "application", "socketio"]
