"""AI evaluation and question generation logic."""

from __future__ import annotations

import textwrap
from datetime import datetime, timedelta, timezone

from flask import current_app
from google import genai

from app.models import store
from app.utils.validators import coerce_positive_int, parse_list_field

GEMINI_API_VERSION = "v1alpha"


class RealtimeInterviewError(RuntimeError):
    """Typed realtime interview error with an HTTP status for the route layer."""

    def __init__(self, message, *, status_code=500, code=None):
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.code = code


def _build_realtime_session_payload(
    *,
    client_secret,
    interview_context,
    live_config,
    kickoff_prompt,
    auth_mode="ephemeral_token",
):
    """Return a frontend-ready realtime session payload."""

    return {
        "client_secret": client_secret,
        "auth_mode": auth_mode,
        "session": {
            "provider": "gemini",
            "provider_label": "Gemini Live",
            "model": current_app.config.get("GEMINI_LIVE_MODEL"),
            "audio": {
                "output": {
                    "voice": current_app.config.get("GEMINI_LIVE_VOICE"),
                }
            },
        },
        "live_config": live_config,
        "kickoff_prompt": kickoff_prompt,
        "context": interview_context,
    }


def get_realtime_interview_status():
    """Return whether Gemini Live is configured for this backend."""

    api_key = (current_app.config.get("GEMINI_API_KEY") or "").strip()

    if api_key:
        return {
            "available": True,
            "provider": "gemini",
            "provider_label": "Gemini Live",
            "message": "Live AI interview is ready on this machine.",
        }

    return {
        "available": False,
        "provider": "gemini",
        "provider_label": "Gemini Live",
        "message": (
            "Live AI interview is not configured on this machine. "
            "Add GEMINI_API_KEY to backend/.env and restart the backend."
        ),
        "missing": ["GEMINI_API_KEY"],
    }


def _allow_direct_api_key_fallback():
    """Whether local development may expose the real Gemini key to the client."""

    return bool(current_app.config.get("ALLOW_GEMINI_DIRECT_API_KEY_FALLBACK"))


def _get_configured_live_language():
    """Return the configured preferred spoken language code, if any."""

    return (current_app.config.get("GEMINI_LIVE_LANGUAGE_CODE") or "").strip()


def _classify_gemini_session_error(exc):
    """Turn Gemini SDK failures into short setup guidance for the UI."""

    raw_message = str(exc).strip()
    normalized = raw_message.lower()

    if "api key expired" in normalized:
        return RealtimeInterviewError(
            (
                "Gemini Live is unavailable because the backend API key has expired. "
                "Update GEMINI_API_KEY in backend/.env and restart the backend."
            ),
            status_code=503,
            code="gemini_api_key_expired",
        )

    if (
        "api key not valid" in normalized
        or "invalid api key" in normalized
        or "api_key_invalid" in normalized
        or "permission denied" in normalized
        or "authentication" in normalized
    ):
        return RealtimeInterviewError(
            (
                "Gemini Live is unavailable because the backend API key is invalid. "
                "Update GEMINI_API_KEY in backend/.env and restart the backend."
            ),
            status_code=503,
            code="gemini_api_key_invalid",
        )

    if "invalid argument" in normalized:
        return RealtimeInterviewError(
            "Gemini Live token creation failed because the token request was rejected.",
            status_code=502,
            code="gemini_live_token_invalid_argument",
        )

    return RealtimeInterviewError(
        "Gemini Live session creation failed. Check the backend Gemini setup and try again.",
        status_code=502,
        code="gemini_live_session_failed",
    )


# ==============================
# 🔹 CREATE LIVE INTERVIEW SESSION
# ==============================
def create_realtime_interview_session(payload, *, allow_direct_api_key_fallback=False):
    """Create a short-lived Gemini Live session for a live interview."""

    status = get_realtime_interview_status()
    if not status["available"]:
        raise RealtimeInterviewError(
            status["message"],
            status_code=503,
            code="gemini_api_key_missing",
        )

    api_key = current_app.config.get("GEMINI_API_KEY")

    # Normalize data
    interview_context = normalize_interview_context(payload)

    instructions = build_interviewer_instructions(interview_context)
    kickoff_prompt = build_kickoff_prompt(interview_context)
    live_config = build_gemini_live_config(instructions)

    # Time handling
    now = datetime.now(timezone.utc)
    expire_time = now + timedelta(
        seconds=current_app.config.get("GEMINI_AUTH_TOKEN_TTL_SECONDS", 300)
    )
    new_session_expire_time = now + timedelta(
        seconds=current_app.config.get("GEMINI_NEW_SESSION_TTL_SECONDS", 600)
    )

    # Create Gemini client
    client = genai.Client(
        api_key=api_key,
        http_options={"api_version": GEMINI_API_VERSION},
    )

    try:
        auth_token = client.auth_tokens.create(
            config={
                "uses": 1,
                "expire_time": expire_time,
                "new_session_expire_time": new_session_expire_time,
                "live_connect_constraints": {
                    "model": current_app.config.get("GEMINI_LIVE_MODEL"),
                    "config": live_config,
                },
            }
        )
    except Exception as exc:
        classified_error = _classify_gemini_session_error(exc)
        if (
            (allow_direct_api_key_fallback or _allow_direct_api_key_fallback())
            and classified_error.code in {
                "gemini_live_token_invalid_argument",
                "gemini_live_session_failed",
            }
        ):
            return _build_realtime_session_payload(
                client_secret=api_key,
                interview_context=interview_context,
                live_config=live_config,
                kickoff_prompt=kickoff_prompt,
                auth_mode="direct_api_key_fallback",
            )
        raise classified_error from exc

    client_secret = getattr(auth_token, "name", None)
    if not client_secret:
        raise RealtimeInterviewError(
            "Gemini did not return an auth token.",
            status_code=502,
            code="gemini_missing_auth_token",
        )

    payload = _build_realtime_session_payload(
        client_secret=client_secret,
        interview_context=interview_context,
        live_config=live_config,
        kickoff_prompt=kickoff_prompt,
        auth_mode="ephemeral_token",
    )
    payload["expires_at"] = expire_time.isoformat()
    return payload


# ==============================
# 🔹 GEMINI CONFIG
# ==============================
def build_gemini_live_config(instructions):
    """Build Gemini Live configuration."""

    speech_config = {
        "voiceConfig": {
            "prebuiltVoiceConfig": {
                "voiceName": current_app.config.get("GEMINI_LIVE_VOICE"),
            }
        }
    }

    # Gemini's current Live API guidance for native audio models is to let the
    # model infer the spoken language instead of forcing speechConfig.languageCode.
    transcription_config = {}

    return {
        "responseModalities": ["AUDIO"],
        "systemInstruction": instructions,
        "maxOutputTokens": 280,
        "temperature": 0.7,
        "speechConfig": speech_config,
        "realtimeInputConfig": {
            "activityHandling": "START_OF_ACTIVITY_INTERRUPTS",
        },
        "inputAudioTranscription": transcription_config,
        "outputAudioTranscription": transcription_config,
    }


# ==============================
# 🔹 QUESTION RECOMMENDATION
# ==============================
def recommend_questions_from_bank(context, limit=3):
    """Recommend questions based on topics."""

    topics = {topic.lower() for topic in context["focus_topics_list"]}
    role_text = context["role"].lower()

    scored = []

    for question in store.questions.values():
        haystack = {
            question.domain.lower(),
            question.question_type.lower(),
            *[tag.lower() for tag in question.tags],
        }

        overlap = len(topics & haystack)

        if role_text in question.prompt.lower():
            overlap += 1

        scored.append((overlap, question))

    scored.sort(key=lambda item: (item[0], item[1].difficulty), reverse=True)

    return [question.to_dict() for _, question in scored[:limit]]


# ==============================
# 🔹 PREVIEW (OFFLINE MODE)
# ==============================
def create_interview_preview(payload):
    """Create interview preview without Gemini."""

    context = normalize_interview_context(payload)
    recommended = recommend_questions_from_bank(context)

    opening_question = (
        recommended[0]["prompt"]
        if recommended
        else f"Tell me about your experience with {context['focus_topics']}."
    )

    greeting = (
        f"Hi {context['candidate_name']}, welcome to your "
        f"{context['role']} mock interview. "
        f"Let's begin with topics like {context['focus_topics']}."
    )

    return {
        "context": context,
        "greeting": greeting,
        "opening_question": opening_question,
        "recommended_questions": recommended,
    }


# ==============================
# 🔹 FEEDBACK SUMMARY
# ==============================
def generate_feedback_summary(payload):
    """Generate simple feedback."""

    transcript = payload.get("transcript") or []
    transcript_items = (
        transcript if isinstance(transcript, list) else [{"text": str(transcript)}]
    )

    combined_text = " ".join(
        str(item.get("text", "")) for item in transcript_items
    ).strip()

    context = normalize_interview_context(payload)

    strengths = [
        f"Stayed focused on {context['focus_topics']}.",
        "Maintained a conversational tone.",
    ]

    gaps = [
        "Need more concrete examples.",
        "Improve confidence in follow-ups.",
    ]

    if len(combined_text.split()) < 40:
        gaps.append("Responses are too short.")

    return {
        "strengths": strengths,
        "gaps": gaps,
        "next_steps": [
            "Use STAR method.",
            "Answer clearly and completely.",
            "Practice again with feedback.",
        ],
    }


# ==============================
# 🔹 NORMALIZATION
# ==============================
def normalize_interview_context(payload):
    """Normalize frontend input."""

    role = (payload.get("role") or "Software Engineer").strip()

    candidate_name = (
        payload.get("candidateName") or payload.get("candidate_name") or "Candidate"
    ).strip()

    experience_level = (
        payload.get("experienceLevel") or "Final-year student"
    ).strip()

    focus_topics_list = parse_list_field(
        payload.get("focusTopics")
        or "Data structures, communication, problem solving"
    )

    interview_style = (
        payload.get("interviewStyle") or "Technical + behavioral"
    ).strip()

    duration_minutes = coerce_positive_int(
        payload.get("durationMinutes") or 15,
        field_name="duration_minutes",
        minimum=5,
        maximum=60,
    )

    return {
        "candidate_name": candidate_name,
        "role": role,
        "experience_level": experience_level,
        "focus_topics_list": focus_topics_list,
        "focus_topics": ", ".join(focus_topics_list),
        "interview_style": interview_style,
        "duration_minutes": duration_minutes,
    }


# ==============================
# 🔹 PROMPTS
# ==============================
def build_interviewer_instructions(context):
    """System prompt for AI interviewer."""

    preferred_language = _get_configured_live_language()
    rules = [
        "Ask one question at a time",
        "Keep answers short",
        "Give hints only when asked",
    ]

    if preferred_language:
        rules.append(
            f"Reply in {preferred_language} unless the candidate clearly switches languages"
        )

    formatted_rules = "\n".join(f"- {rule}" for rule in rules)

    return textwrap.dedent(f"""
        You are RealInterview, an AI interviewer.

        Candidate: {context["candidate_name"]}
        Role: {context["role"]}
        Topics: {context["focus_topics"]}

        Rules:
        {formatted_rules}
    """).strip()


def build_kickoff_prompt(context):
    """First prompt."""

    return textwrap.dedent(f"""
        Start interview.
        Greet {context["candidate_name"]}.
        Ask first question on {context["focus_topics"]}.
    """).strip()
