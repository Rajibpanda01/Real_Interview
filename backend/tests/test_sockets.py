"""Socket test cases."""

from app.sockets import socketio


def test_chat_and_code_socket_events(app, client):
    """Socket handlers broadcast expected starter events."""
    socket_client = socketio.test_client(app, flask_test_client=client)
    assert socket_client.is_connected()

    socket_client.emit("chat:join", {"room_id": "demo-room"})
    chat_join_events = socket_client.get_received()
    assert any(event["name"] == "chat:system" for event in chat_join_events)

    socket_client.emit(
        "code:join",
        {"room_id": "editor-room"},
    )
    code_join_events = socket_client.get_received()
    assert any(event["name"] == "code:sync" for event in code_join_events)

    socket_client.emit(
        "interview:join",
        {"room_id": "interview-room"},
    )
    socket_client.get_received()

    socket_client.emit(
        "interview:signal",
        {
            "room_id": "interview-room",
            "type": "offer",
            "signal": {"sdp": "demo"},
            "sender": "candidate",
        },
    )
    interview_events = socket_client.get_received()
    assert any(event["name"] == "interview:signal" for event in interview_events)

    socket_client.disconnect()
