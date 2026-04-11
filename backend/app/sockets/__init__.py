"""Socket event handlers."""

from flask_socketio import SocketIO

from app.sockets.chat_socket import register_chat_socket
from app.sockets.code_socket import register_code_socket
from app.sockets.interview_socket import register_interview_socket

socketio = SocketIO(async_mode="threading", cors_allowed_origins="*")


def init_socketio(app):
    """Initialize Socket.IO for the application."""
    socketio.init_app(app, cors_allowed_origins=app.config["SOCKET_CORS_ORIGINS"])
    register_socket_handlers(socketio)
    return socketio


def register_socket_handlers(socketio_instance):
    """Register all socket event groups."""
    register_interview_socket(socketio_instance)
    register_chat_socket(socketio_instance)
    register_code_socket(socketio_instance)
