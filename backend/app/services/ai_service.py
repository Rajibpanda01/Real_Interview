"""AI evaluation and question generation logic."""

from __future__ import annotations

import textwrap
from datetime import datetime, timedelta, timezone

from flask import current_app
from google import genai

from app.models import store
from app.utils.validators import coerce_positive_int, parse_list_field

GEMINI_API_VERSION = "v1alpha"


# ==============================
# 🔹 CREATE LIVE INTERVIEW SESSION
# ==============================
def create_realtime_interview_session(payload):
    """Create a short-lived Gemini Live session for a live interview."""

    api_key = current_app.config.get("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("❌ GEMINI_API_KEY is missing on the backend.")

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
        raise RuntimeError(f"❌ Gemini Live session creation failed: {exc}") from exc

    client_secret = getattr(auth_token, "name", None)
    if not client_secret:
        raise RuntimeError("❌ Gemini did not return an auth token.")

    return {
        "client_secret": client_secret,
        "expires_at": expire_time.isoformat(),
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


# ==============================
# 🔹 GEMINI CONFIG
# ==============================
def build_gemini_live_config(instructions):
    """Build Gemini Live configuration."""

    transcription_language = current_app.config.get("GEMINI_TRANSCRIPTION_LANGUAGE")

    speech_config = {
        "voiceConfig": {
            "prebuiltVoiceConfig": {
                "voiceName": current_app.config.get("GEMINI_LIVE_VOICE"),
            }
        }
    }

    if current_app.config.get("GEMINI_LIVE_LANGUAGE_CODE"):
        speech_config["languageCode"] = current_app.config["GEMINI_LIVE_LANGUAGE_CODE"]

    transcription_config = {}
    if transcription_language:
        transcription_config["languageCodes"] = [transcription_language]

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

    return textwrap.dedent(f"""
        You are RealInterview, an AI interviewer.

        Candidate: {context["candidate_name"]}
        Role: {context["role"]}
        Topics: {context["focus_topics"]}

        Rules:
        - Ask one question at a time
        - Keep answers short
        - Give hints only when asked
    """).strip()


def build_kickoff_prompt(context):
    """First prompt."""

    return textwrap.dedent(f"""
        Start interview.
        Greet {context["candidate_name"]}.
        Ask first question on {context["focus_topics"]}.
    """).strip()