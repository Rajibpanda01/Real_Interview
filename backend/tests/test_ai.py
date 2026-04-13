"""AI route and service test cases."""

from datetime import datetime, timezone

from app.services import ai_service


def test_create_realtime_session_uses_gemini_token(client, app, monkeypatch):
    """Realtime session creation returns a Gemini Live auth token payload."""

    created_clients = []

    class FakeAuthTokens:
        def __init__(self):
            self.last_config = None

        def create(self, *, config=None):
            self.last_config = config
            return type("Token", (), {"name": "auth_tokens/demo-session"})()

    class FakeClient:
        def __init__(self, api_key=None, http_options=None):
            self.api_key = api_key
            self.http_options = http_options
            self.auth_tokens = FakeAuthTokens()
            created_clients.append(self)

    monkeypatch.setattr(ai_service.genai, "Client", FakeClient)
    app.config.update(
        GEMINI_API_KEY="test-gemini-key",
        GEMINI_LIVE_MODEL="gemini-live-test",
        GEMINI_LIVE_VOICE="Aoede",
        GEMINI_LIVE_LANGUAGE_CODE="en-US",
        GEMINI_TRANSCRIPTION_LANGUAGE="en-US",
        GEMINI_AUTH_TOKEN_TTL_SECONDS=900,
        GEMINI_NEW_SESSION_TTL_SECONDS=60,
    )

    response = client.post(
        "/api/ai/realtime/session",
        json={
            "candidateName": "Rajib",
            "role": "Frontend Developer",
            "focusTopics": "React, JavaScript, APIs",
            "durationMinutes": 15,
        },
    )

    assert response.status_code == 201
    payload = response.get_json()
    assert payload["success"] is True
    data = payload["data"]
    assert data["client_secret"] == "auth_tokens/demo-session"
    assert data["session"]["provider"] == "gemini"
    assert data["session"]["model"] == "gemini-live-test"
    assert data["session"]["audio"]["output"]["voice"] == "Aoede"
    assert data["live_config"]["responseModalities"] == ["AUDIO"]
    assert (
        data["live_config"]["speechConfig"]["voiceConfig"]["prebuiltVoiceConfig"]["voiceName"]
        == "Aoede"
    )
    assert data["live_config"]["inputAudioTranscription"] == {}
    assert data["live_config"]["outputAudioTranscription"] == {}
    assert data["kickoff_prompt"].startswith("Start interview.")

    fake_client = created_clients[0]
    assert fake_client.api_key == "test-gemini-key"
    assert fake_client.http_options == {"api_version": ai_service.GEMINI_API_VERSION}
    assert fake_client.auth_tokens.last_config["uses"] == 1
    assert (
        fake_client.auth_tokens.last_config["live_connect_constraints"]["model"]
        == "gemini-live-test"
    )
    assert (
        fake_client.auth_tokens.last_config["live_connect_constraints"]["config"][
            "systemInstruction"
        ].startswith("You are RealInterview")
    )
    assert (
        "languageCodes"
        not in fake_client.auth_tokens.last_config["live_connect_constraints"]["config"][
            "inputAudioTranscription"
        ]
    )
    assert (
        "languageCodes"
        not in fake_client.auth_tokens.last_config["live_connect_constraints"]["config"][
            "outputAudioTranscription"
        ]
    )
    assert fake_client.auth_tokens.last_config["expire_time"] > datetime.now(timezone.utc)


def test_realtime_session_requires_gemini_key(client, app):
    """Realtime session creation fails cleanly without a backend Gemini key."""
    app.config["GEMINI_API_KEY"] = ""

    response = client.post("/api/ai/realtime/session", json={})

    assert response.status_code == 500
    assert response.get_json()["success"] is False
    assert "GEMINI_API_KEY" in response.get_json()["message"]


def test_feedback_summary_flags_short_answers():
    """Local feedback summary highlights brevity for short transcripts."""
    summary = ai_service.generate_feedback_summary(
        {
            "role": "Frontend Developer",
            "focusTopics": "React, JavaScript",
            "transcript": [{"text": "I used hooks and components."}],
        }
    )

    assert any("Responses are too short." in gap for gap in summary["gaps"])
