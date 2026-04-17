"""AI route and service test cases."""

from datetime import datetime, timezone

from app.services import ai_service


def test_create_realtime_session_uses_gemini_token(client, app, monkeypatch, auth_headers):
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
        headers=auth_headers,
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
    assert "languageCode" not in data["live_config"]["speechConfig"]
    assert data["live_config"]["inputAudioTranscription"] == {}
    assert data["live_config"]["outputAudioTranscription"] == {}
    assert data["kickoff_prompt"].startswith("Start interview.")
    assert "Reply in en-US" in data["live_config"]["systemInstruction"]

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
    assert (
        "languageCode"
        not in fake_client.auth_tokens.last_config["live_connect_constraints"]["config"][
            "speechConfig"
        ]
    )
    assert fake_client.auth_tokens.last_config["expire_time"] > datetime.now(timezone.utc)


def test_build_interviewer_instructions_skips_language_rule_without_setting(app):
    """Instructions should omit language forcing when no language is configured."""

    app.config["GEMINI_LIVE_LANGUAGE_CODE"] = ""

    with app.app_context():
        instructions = ai_service.build_interviewer_instructions(
            {
                "candidate_name": "Rajib",
                "role": "Frontend Developer",
                "focus_topics": "React, JavaScript, APIs",
            }
        )

    assert "Reply in" not in instructions


def test_realtime_status_reports_missing_backend_key(client, app):
    """Realtime status should explain when Gemini is not configured."""
    app.config["GEMINI_API_KEY"] = ""

    response = client.get("/api/ai/realtime/status")

    assert response.status_code == 200
    payload = response.get_json()
    assert payload["success"] is True
    assert payload["data"]["available"] is False
    assert payload["data"]["missing"] == ["GEMINI_API_KEY"]


def test_realtime_session_requires_gemini_key(client, app, auth_headers):
    """Realtime session creation fails cleanly without a backend Gemini key."""
    app.config["GEMINI_API_KEY"] = ""

    response = client.post("/api/ai/realtime/session", headers=auth_headers, json={})

    assert response.status_code == 503
    assert response.get_json()["success"] is False
    assert "GEMINI_API_KEY" in response.get_json()["message"]
    assert response.get_json()["details"]["code"] == "gemini_api_key_missing"


def test_realtime_session_surfaces_expired_gemini_key_cleanly(
    client, app, monkeypatch, auth_headers
):
    """Realtime session creation should hide the raw Gemini API error payload."""

    class FakeAuthTokens:
        def create(self, *, config=None):
            raise Exception(
                "400 INVALID_ARGUMENT: API key expired. Please renew the API key."
            )

    class FakeClient:
        def __init__(self, api_key=None, http_options=None):
            self.auth_tokens = FakeAuthTokens()

    monkeypatch.setattr(ai_service.genai, "Client", FakeClient)
    app.config["GEMINI_API_KEY"] = "expired-test-key"

    response = client.post("/api/ai/realtime/session", headers=auth_headers, json={})

    assert response.status_code == 503
    payload = response.get_json()
    assert payload["success"] is False
    assert "backend API key has expired" in payload["message"]
    assert payload["details"]["code"] == "gemini_api_key_expired"


def test_realtime_session_falls_back_to_direct_key_for_authenticated_requests(
    client, app, monkeypatch, auth_headers
):
    """Authenticated requests can fall back to the direct API key when needed."""

    class FakeAuthTokens:
        def create(self, *, config=None):
            raise Exception("400 INVALID_ARGUMENT. Request contains an invalid argument.")

    class FakeClient:
        def __init__(self, api_key=None, http_options=None):
            self.auth_tokens = FakeAuthTokens()

    monkeypatch.setattr(ai_service.genai, "Client", FakeClient)
    app.config.update(
        GEMINI_API_KEY="live-api-key-for-dev",
    )

    response = client.post("/api/ai/realtime/session", headers=auth_headers, json={})

    assert response.status_code == 201
    payload = response.get_json()
    assert payload["success"] is True
    assert payload["data"]["client_secret"] == "live-api-key-for-dev"
    assert payload["data"]["auth_mode"] == "direct_api_key_fallback"


def test_realtime_session_requires_authentication(client):
    """Realtime session creation should require a logged-in user."""

    response = client.post("/api/ai/realtime/session", json={})

    assert response.status_code == 401
    assert response.get_json()["success"] is False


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
