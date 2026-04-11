"""Collaborative code editor socket events."""

from __future__ import annotations

from flask_socketio import emit, join_room

from app.models import store


def register_code_socket(socketio):
    """Register collaborative editor socket handlers."""

    @socketio.on("code:join")
    def handle_code_join(payload):
        room_id = (payload or {}).get("room_id", "shared-editor")
        join_room(room_id)
        store.code_rooms.setdefault(
            room_id,
            {
                "language": "javascript",
                "content": "// Start coding here",
                "updated_by": "system",
            },
        )
        emit("code:sync", {"room_id": room_id, **store.code_rooms[room_id]})

    @socketio.on("code:update")
    def handle_code_update(payload):
        room_id = (payload or {}).get("room_id", "shared-editor")
        state = store.code_rooms.setdefault(
            room_id,
            {
                "language": "javascript",
                "content": "",
                "updated_by": "system",
            },
        )
        state["language"] = (payload or {}).get("language", state["language"])
        state["content"] = (payload or {}).get("content", state["content"])
        state["updated_by"] = (payload or {}).get("updated_by", "anonymous")
        emit("code:sync", {"room_id": room_id, **state}, room=room_id, include_self=False)
