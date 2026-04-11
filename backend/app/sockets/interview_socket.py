"""Interview room and signaling socket events."""

from __future__ import annotations

from flask_socketio import emit, join_room, leave_room

from app.models import store


def register_interview_socket(socketio):
    """Register interview session socket handlers."""

    @socketio.on("interview:join")
    def handle_interview_join(payload):
        room_id = (payload or {}).get("room_id", "interview-room")
        join_room(room_id)
        store.interview_events[room_id].append({"type": "join", "payload": payload or {}})
        emit(
            "interview:presence",
            {"room_id": room_id, "message": "Joined interview room."},
            room=room_id,
        )

    @socketio.on("interview:leave")
    def handle_interview_leave(payload):
        room_id = (payload or {}).get("room_id", "interview-room")
        leave_room(room_id)
        emit(
            "interview:presence",
            {"room_id": room_id, "message": "Left interview room."},
            room=room_id,
        )

    @socketio.on("interview:signal")
    def handle_interview_signal(payload):
        room_id = (payload or {}).get("room_id", "interview-room")
        signal_payload = {
            "type": (payload or {}).get("type", "offer"),
            "signal": (payload or {}).get("signal", {}),
            "sender": (payload or {}).get("sender", "unknown"),
        }
        store.interview_events[room_id].append(signal_payload)
        emit("interview:signal", {"room_id": room_id, **signal_payload}, room=room_id)
