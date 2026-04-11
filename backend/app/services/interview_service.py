"""Interview scheduling business logic."""

from __future__ import annotations

from statistics import mean
from uuid import uuid4

from app.models import store
from app.models.interview import InterviewSession, utc_now_iso
from app.services.email_service import send_interview_confirmation
from app.utils.validators import ValidationError, coerce_positive_int, parse_list_field


VALID_STATUSES = {"scheduled", "in_progress", "completed", "cancelled"}


def _select_opening_question(focus_topics):
    """Pick a reasonable opening question from the seeded bank."""
    lowered_topics = {topic.lower() for topic in focus_topics}
    for question in store.questions.values():
        haystack = {question.domain.lower(), question.question_type.lower(), *[tag.lower() for tag in question.tags]}
        if lowered_topics & haystack:
            return question.prompt
    return next(iter(store.questions.values())).prompt


def _ensure_interview_access(interview, user):
    """Ensure the current user can access the interview."""
    if user.role == "admin":
        return
    if interview.student_id != user.id:
        raise ValidationError("You do not have access to this interview session.")


def _serialize_interview(interview):
    """Serialize an interview with lightweight student metadata."""
    payload = interview.to_dict()
    student = store.users.get(interview.student_id)
    payload["student"] = student.to_public_dict() if student else None
    return payload


def _refresh_user_stats(user):
    """Update user-level interview summary stats."""
    interviews = [
        store.interviews[interview_id]
        for interview_id in user.interview_ids
        if interview_id in store.interviews
    ]
    completed = [item for item in interviews if item.status == "completed"]
    upcoming = [item for item in interviews if item.status == "scheduled"]
    user.stats["completed_interviews"] = len(completed)
    user.stats["upcoming_interviews"] = len(upcoming)
    user.stats["average_score"] = round(
        mean([item.scorecard.get("overall", 0) for item in completed]) if completed else 0,
        2,
    )


def build_feedback_report(interview):
    """Create a simple feedback summary for an interview session."""
    topics_text = ", ".join(interview.focus_topics) or interview.target_role
    transcript_size = len(interview.transcript)
    strengths = [
        f"Showed preparation around {topics_text}.",
        "Maintained a structured response format during the mock interview.",
    ]
    gaps = [
        "Could add sharper examples and metrics to strengthen answers.",
        "Needs stronger confidence during follow-up questions.",
    ]
    if transcript_size < 3:
        gaps.append("The session needs more response depth before a full evaluation.")

    next_steps = [
        "Practice one-minute introductions for target roles.",
        "Use STAR or problem-solution-impact framing for major answers.",
        "Re-run the interview and improve clarity on follow-up questions.",
    ]

    overall = 78 if transcript_size >= 3 else 68
    return {
        "strengths": strengths,
        "gaps": gaps,
        "next_steps": next_steps,
        "scorecard": {
            "communication": 80 if transcript_size >= 2 else 70,
            "technical_depth": 76 if "technical" in interview.interview_type else 72,
            "confidence": 74 if transcript_size >= 3 else 66,
            "overall": overall,
        },
    }


def list_interviews_for_user(user, *, status=None):
    """List interviews visible to the given user."""
    if user.role == "admin":
        interviews = list(store.interviews.values())
    else:
        interviews = [
            store.interviews[interview_id]
            for interview_id in user.interview_ids
            if interview_id in store.interviews
        ]

    if status:
        interviews = [item for item in interviews if item.status == status]
    return [_serialize_interview(interview) for interview in interviews]


def create_interview_for_user(user, payload):
    """Create a scheduled interview session for a user."""
    focus_topics = parse_list_field(payload.get("focus_topics", payload.get("focusTopics")))
    duration_minutes = coerce_positive_int(
        payload.get("duration_minutes", payload.get("durationMinutes", 20)),
        field_name="duration_minutes",
        minimum=5,
        maximum=90,
    )
    interview = InterviewSession(
        id=str(uuid4()),
        student_id=user.id,
        title=(payload.get("title") or f"{user.target_role} Mock Interview").strip(),
        target_role=(payload.get("target_role") or payload.get("targetRole") or user.target_role).strip(),
        interview_type=(payload.get("interview_type") or payload.get("interviewType") or "technical + behavioral").strip(),
        status="scheduled",
        scheduled_at=(payload.get("scheduled_at") or payload.get("scheduledAt") or utc_now_iso()).strip(),
        duration_minutes=duration_minutes,
        focus_topics=focus_topics or parse_list_field(user.skills),
        current_question=_select_opening_question(focus_topics or parse_list_field(user.skills)),
    )

    store.interviews[interview.id] = interview
    user.interview_ids.append(interview.id)
    _refresh_user_stats(user)
    send_interview_confirmation(user, interview)
    return _serialize_interview(interview)


def get_interview_for_user(interview_id, user):
    """Fetch a single interview if the user has access."""
    interview = store.interviews.get(interview_id)
    if not interview:
        raise ValidationError("Interview session was not found.")
    _ensure_interview_access(interview, user)
    return _serialize_interview(interview)


def update_interview_for_user(interview_id, payload, user):
    """Update an interview session."""
    interview = store.interviews.get(interview_id)
    if not interview:
        raise ValidationError("Interview session was not found.")
    _ensure_interview_access(interview, user)

    if "status" in payload:
        next_status = str(payload["status"]).strip().lower()
        if next_status not in VALID_STATUSES:
            raise ValidationError("Invalid interview status.")
        interview.status = next_status

    if "scheduled_at" in payload or "scheduledAt" in payload:
        interview.scheduled_at = str(
            payload.get("scheduled_at", payload.get("scheduledAt", interview.scheduled_at))
        ).strip()
    if "focus_topics" in payload or "focusTopics" in payload:
        interview.focus_topics = parse_list_field(
            payload.get("focus_topics", payload.get("focusTopics"))
        )
    if "current_question" in payload or "currentQuestion" in payload:
        interview.current_question = str(
            payload.get(
                "current_question",
                payload.get("currentQuestion", interview.current_question),
            )
        ).strip()

    if interview.status == "completed":
        feedback = build_feedback_report(interview)
        interview.feedback_summary = {
            "strengths": feedback["strengths"],
            "gaps": feedback["gaps"],
            "next_steps": feedback["next_steps"],
        }
        interview.scorecard = feedback["scorecard"]

    interview.updated_at = utc_now_iso()
    _refresh_user_stats(store.users[interview.student_id])
    return _serialize_interview(interview)


def append_transcript_entry(interview_id, payload, user):
    """Append a transcript entry to an interview session."""
    interview = store.interviews.get(interview_id)
    if not interview:
        raise ValidationError("Interview session was not found.")
    _ensure_interview_access(interview, user)

    speaker = str(payload.get("speaker") or "candidate").strip().lower()
    text = str(payload.get("text") or "").strip()
    if not text:
        raise ValidationError("Transcript text is required.")

    entry = {
        "speaker": speaker,
        "text": text,
        "created_at": utc_now_iso(),
    }
    interview.transcript.append(entry)
    interview.updated_at = utc_now_iso()
    return _serialize_interview(interview)


def get_feedback_for_user(interview_id, user):
    """Return the computed feedback summary for an interview."""
    interview = store.interviews.get(interview_id)
    if not interview:
        raise ValidationError("Interview session was not found.")
    _ensure_interview_access(interview, user)
    if not interview.feedback_summary["strengths"]:
        feedback = build_feedback_report(interview)
        interview.feedback_summary = {
            "strengths": feedback["strengths"],
            "gaps": feedback["gaps"],
            "next_steps": feedback["next_steps"],
        }
        interview.scorecard = feedback["scorecard"]
    return {
        "interview_id": interview.id,
        "feedback_summary": interview.feedback_summary,
        "scorecard": interview.scorecard,
    }


def get_user_history(user):
    """Return a flattened history view for the authenticated user."""
    return list_interviews_for_user(user)


def get_user_dashboard(user):
    """Build a dashboard summary for the authenticated user."""
    _refresh_user_stats(user)
    interviews = [
        store.interviews[interview_id]
        for interview_id in user.interview_ids
        if interview_id in store.interviews
    ]
    recent_interviews = [_serialize_interview(item) for item in interviews[-3:]]
    return {
        "user": user.to_public_dict(),
        "stats": user.stats,
        "recent_interviews": recent_interviews,
        "recommended_questions": [question.to_dict() for question in list(store.questions.values())[:3]],
    }
