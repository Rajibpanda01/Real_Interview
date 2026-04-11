"""AI evaluation and question generation logic."""

from __future__ import annotations

import textwrap
from datetime import datetime, timedelta, timezone

from flask import current_app
from google import genai

from app.models import store

from app.utils.validators import coerce_positive_int, parse_list_field

GEMINI_API_VERSION = "v1alpha"


def create_realtime_interview_session(payload):
    """Create a short-lived Gemini Live session for a live interview."""
    api_key = current_app.config.get("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is missing on the backend.")

    interview_context = normalize_interview_context(payload)
    instructions = build_interviewer_instructions(interview_context)
    kickoff_prompt = build_kickoff_prompt(interview_context)
    live_config = build_gemini_live_config(instructions)
    now = datetime.now(timezone.utc)
    expire_time = now + timedelta(
        seconds=current_app.config["GEMINI_AUTH_TOKEN_TTL_SECONDS"]
    )
    new_session_expire_time = now + timedelta(
        seconds=current_app.config["GEMINI_NEW_SESSION_TTL_SECONDS"]
    )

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
                    "model": current_app.config["GEMINI_LIVE_MODEL"],
                    "config": live_config,
                },
            }
        )
    except Exception as exc:
        raise RuntimeError(f"Gemini Live session creation failed: {exc}") from exc

    client_secret = getattr(auth_token, "name", "")
    if not client_secret:
        raise RuntimeError("Gemini did not return an ephemeral auth token.")

    return {
        "client_secret": client_secret,
        "expires_at": expire_time.isoformat(),
        "session": {
            "provider": "gemini",
            "provider_label": "Gemini Live",
            "model": current_app.config["GEMINI_LIVE_MODEL"],
            "audio": {
                "output": {
                    "voice": current_app.config["GEMINI_LIVE_VOICE"],
                }
            },
        },
        "live_config": live_config,
        "kickoff_prompt": kickoff_prompt,
        "context": interview_context,
    }


def build_gemini_live_config(instructions):
    """Build the browser-safe Gemini Live session configuration."""
    transcription_language = current_app.config["GEMINI_TRANSCRIPTION_LANGUAGE"]
    speech_config = {
        "voiceConfig": {
            "prebuiltVoiceConfig": {
                "voiceName": current_app.config["GEMINI_LIVE_VOICE"],
            }
        }
    }
    if current_app.config["GEMINI_LIVE_LANGUAGE_CODE"]:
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


def recommend_questions_from_bank(context, *, limit=3):
    """Recommend seeded questions based on focus topics and role."""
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


def create_interview_preview(payload):
    """Create an offline interview preview without calling Gemini."""
    context = normalize_interview_context(payload)
    recommended = recommend_questions_from_bank(context, limit=3)
    opening_question = (
        recommended[0]["prompt"]
        if recommended
        else f"Tell me about your experience with {', '.join(context['focus_topics_list'])}."
    )
    greeting = (
        f"Hi {context['candidate_name']}, welcome to your {context['role']} mock interview. "
        f"Let's begin with one question around {', '.join(context['focus_topics_list'])}."
    )
    return {
        "context": context,
        "greeting": greeting,
        "opening_question": opening_question,
        "recommended_questions": recommended,
    }


def generate_feedback_summary(payload):
    """Create a lightweight local feedback summary from transcript text."""
    transcript = payload.get("transcript") or []
    transcript_items = transcript if isinstance(transcript, list) else [{"text": str(transcript)}]
    combined_text = " ".join(str(item.get("text", "")) for item in transcript_items).strip()
    context = normalize_interview_context(payload)

    strengths = [
        f"Stayed focused on {', '.join(context['focus_topics_list'])}.",
        "Maintained a conversational interview tone.",
    ]
    gaps = [
        "Could support answers with more concrete examples or outcomes.",
        "Can improve confidence on follow-up prompts.",
    ]
    if len(combined_text.split()) < 40:
        gaps.append("Responses were brief; add more detail and structure.")

    return {
        "strengths": strengths,
        "gaps": gaps,
        "next_steps": [
            "Use STAR or problem-solution-impact framing.",
            "Answer one question fully before moving to the next point.",
            "Practice another round and compare clarity and confidence.",
        ],
    }


def normalize_interview_context(payload):
    """Normalize and validate frontend interview settings."""
    role = (payload.get("role") or payload.get("target_role") or "Software Engineer").strip()
    candidate_name = (
        payload.get("candidateName") or payload.get("candidate_name") or "Candidate"
    ).strip()
    experience_level = (
        payload.get("experienceLevel")
        or payload.get("experience_level")
        or "Final-year student"
    ).strip()
    focus_topics_list = parse_list_field(
        payload.get("focusTopics")
        or payload.get("focus_topics")
        or "Data structures, communication, problem solving"
    )
    focus_topics = ", ".join(focus_topics_list)
    interview_style = (
        payload.get("interviewStyle")
        or payload.get("interview_style")
        or "Technical + behavioral"
    ).strip()
    duration_minutes = coerce_positive_int(
        payload.get("durationMinutes") or payload.get("duration_minutes") or 15,
        field_name="duration_minutes",
        minimum=5,
        maximum=60,
    )

    return {
        "candidate_name": candidate_name,
        "role": role,
        "experience_level": experience_level,
        "focus_topics_list": focus_topics_list,
        "focus_topics": focus_topics,
        "interview_style": interview_style,
        "duration_minutes": duration_minutes,
    }


def build_interviewer_instructions(context):
    """Build the system prompt for the live interviewer."""
    return textwrap.dedent(
        f"""
        You are RealInterview, a professional AI interviewer running a live mock interview.
        Speak naturally, warmly, and with the focus of a real interviewer.

        Candidate name: {context["candidate_name"]}
        Target role: {context["role"]}
        Experience level: {context["experience_level"]}
        Interview style: {context["interview_style"]}
        Priority topics: {context["focus_topics"]}
        Target duration: about {context["duration_minutes"]} minutes

        Rules:
        - Start the interview yourself with a brief greeting and the first question.
        - Ask one question at a time.
        - Keep each spoken response short and natural for voice.
        - Ask focused follow-up questions when the answer is vague or incomplete.
        - Stay in interviewer mode during the session.
        - Do not give away full answers unless the candidate directly asks for a hint.
        - If the candidate asks for help, give a short hint instead of solving it.
        - Balance technical depth with communication assessment.
        - When the candidate asks to end the interview or asks for feedback, provide:
          1. their strongest area
          2. their biggest gap
          3. three concrete improvements
        """
    ).strip()


def build_kickoff_prompt(context):
    """Build the first prompt sent after the Gemini Live session connects."""
    return textwrap.dedent(
        f"""
        Begin the interview now.
        Greet {context["candidate_name"]} briefly, mention the {context["role"]} role,
        then ask exactly one opening question related to {context["focus_topics"]}.
        """
    ).strip()
