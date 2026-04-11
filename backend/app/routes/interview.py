"""Interview routes."""

from flask import Blueprint, g, request

from app.middleware.auth_middleware import require_auth
from app.services.interview_service import (
    append_transcript_entry,
    create_interview_for_user,
    get_feedback_for_user,
    get_interview_for_user,
    list_interviews_for_user,
    update_interview_for_user,
)
from app.utils.response import list_response, success_response

interview_bp = Blueprint("interview", __name__)


@interview_bp.get("/sessions")
@require_auth()
def list_interviews():
    """List interviews for the current user."""
    status = request.args.get("status")
    interviews = list_interviews_for_user(g.current_user, status=status)
    return list_response(interviews, message="Interview sessions fetched.")


@interview_bp.post("/sessions")
@require_auth()
def create_interview():
    """Create a new interview session."""
    payload = request.get_json(silent=True) or {}
    interview = create_interview_for_user(g.current_user, payload)
    return success_response(data=interview, message="Interview session created.", status=201)


@interview_bp.get("/sessions/<interview_id>")
@require_auth()
def get_interview(interview_id):
    """Fetch a single interview session."""
    interview = get_interview_for_user(interview_id, g.current_user)
    return success_response(data=interview, message="Interview session fetched.")


@interview_bp.patch("/sessions/<interview_id>")
@require_auth()
def update_interview(interview_id):
    """Update an interview session."""
    payload = request.get_json(silent=True) or {}
    interview = update_interview_for_user(interview_id, payload, g.current_user)
    return success_response(data=interview, message="Interview session updated.")


@interview_bp.post("/sessions/<interview_id>/transcript")
@require_auth()
def add_transcript_entry(interview_id):
    """Append a transcript message to an interview."""
    payload = request.get_json(silent=True) or {}
    interview = append_transcript_entry(interview_id, payload, g.current_user)
    return success_response(data=interview, message="Transcript updated.")


@interview_bp.get("/sessions/<interview_id>/feedback")
@require_auth()
def get_feedback(interview_id):
    """Return feedback for an interview session."""
    feedback = get_feedback_for_user(interview_id, g.current_user)
    return success_response(data=feedback, message="Interview feedback fetched.")
