"""AI evaluation and question generation logic."""

from __future__ import annotations

import textwrap

import requests
from flask import current_app

from app.models import store

from app.utils.validators import coerce_positive_int, parse_list_field

OPENAI_REALTIME_CLIENT_SECRET_URL = "https://api.openai.com/v1/realtime/client_secrets"


def create_realtime_interview_session(payload):
    """Create a short-lived Realtime session for a live interview."""
    api_key = current_app.config.get("OPENAI_API_KEY")
    if not api_key:
        raise RuntimeError("OPENAI_API_KEY is missing on the backend.")

    interview_context = normalize_interview_context(payload)
    instructions = build_interviewer_instructions(interview_context)
    kickoff_prompt = build_kickoff_prompt(interview_context)

    response = requests.post(
        OPENAI_REALTIME_CLIENT_SECRET_URL,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        json={
            "expires_after": {
                "anchor": "created_at",
                "seconds": current_app.config["OPENAI_REALTIME_TTL_SECONDS"],
            },
            "session": {
                "type": "realtime",
                "model": current_app.config["OPENAI_REALTIME_MODEL"],
                "instructions": instructions,
                "output_modalities": ["audio"],
                "max_output_tokens": 280,
                "audio": {
                    "input": {
                        "transcription": {
                            "model": current_app.config["OPENAI_TRANSCRIPTION_MODEL"],
                        },
                        "turn_detection": {
                            "type": "server_vad",
                            "threshold": 0.5,
                            "prefix_padding_ms": 300,
                            "silence_duration_ms": 500,
                            "create_response": True,
                            "interrupt_response": True,
                        },
                    },
                    "output": {
                        "voice": current_app.config["OPENAI_REALTIME_VOICE"],
                        "speed": 1.0,
                    },
                },
            },
        },
        timeout=30,
    )

    response_data = parse_openai_response(response)
    client_secret = response_data.get("value")
    if not client_secret:
        raise RuntimeError("OpenAI did not return a Realtime client secret.")

    return {
        "client_secret": client_secret,
        "expires_at": response_data.get("expires_at"),
        "session": response_data.get("session", {}),
        "kickoff_prompt": kickoff_prompt,
        "context": interview_context,
        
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
    """Create an offline interview preview without calling OpenAI."""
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
    """Build the first prompt sent after the WebRTC data channel opens."""
    return textwrap.dedent(
        f"""
        Begin the interview now.
        Greet {context["candidate_name"]} briefly, mention the {context["role"]} role,
        then ask exactly one opening question related to {context["focus_topics"]}.
        """
    ).strip()


def parse_openai_response(response):
    """Parse OpenAI API responses and surface clean errors."""
    try:
        data = response.json()
    except ValueError as exc:
        raise RuntimeError("OpenAI returned a non-JSON response.") from exc

    if response.ok:
        return data

    error = data.get("error", {})
    message = error.get("message") or "OpenAI Realtime session creation failed."
    raise RuntimeError(message)
