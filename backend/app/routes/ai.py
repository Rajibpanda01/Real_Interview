"""AI routes."""

from flask import Blueprint, request

from app.services.ai_service import (
    create_interview_preview,
    create_realtime_interview_session,
    generate_feedback_summary,
)

from app.utils.response import error_response, success_response

ai_bp = Blueprint("ai", __name__)


@ai_bp.post("/realtime/session")
def create_realtime_session():
    """Create a short-lived Realtime client secret for the interview room."""
    payload = request.get_json(silent=True) or {}

    try:
        session_payload = create_realtime_interview_session(payload)
    except ValueError as exc:
        return error_response(str(exc), status=400)
    except RuntimeError as exc:
        return error_response(str(exc), status=500)

    return success_response(
        data=session_payload,
        message="Realtime interview session created.",
        status=201,
    )


@ai_bp.post("/interview-preview")
def interview_preview():
    """Generate an offline interview preview for the frontend."""
    payload = request.get_json(silent=True) or {}
    preview = create_interview_preview(payload)
    return success_response(data=preview, message="Interview preview created.")


@ai_bp.post("/feedback-summary")
def feedback_summary():
    """Generate a lightweight local feedback summary."""
    payload = request.get_json(silent=True) or {}
    summary = generate_feedback_summary(payload)
    return success_response(data=summary, message="Feedback summary generated.")

