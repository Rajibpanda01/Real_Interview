"""Real-time chat socket events."""

from __future__ import annotations

from flask import request
from flask_socketio import emit, join_room, leave_room

from app.models import store


def register_chat_socket(socketio):
    """Register chat room socket handlers."""

    @socketio.on("chat:join")
    def handle_chat_join(payload):
        room_id = (payload or {}).get("room_id", "global-chat")
        join_room(room_id)
        store.room_presence[room_id].add(request.sid)
        emit(
            "chat:system",
            {"room_id": room_id, "message": "Joined chat room."},
            to=request.sid,
        )

    @socketio.on("chat:leave")
    def handle_chat_leave(payload):
        room_id = (payload or {}).get("room_id", "global-chat")
        leave_room(room_id)
        store.room_presence[room_id].discard(request.sid)
        emit(
            "chat:system",
            {"room_id": room_id, "message": "Left chat room."},
            to=request.sid,
        )

    @socketio.on("chat:message")
    def handle_chat_message(payload):
        room_id = (payload or {}).get("room_id", "global-chat")
        message = {
            "sender": (payload or {}).get("sender", "anonymous"),
            "text": (payload or {}).get("text", "").strip(),
        }
        if not message["text"]:
            return

        store.chat_messages[room_id].append(message)
        emit("chat:message", {"room_id": room_id, "message": message}, room=room_id)
