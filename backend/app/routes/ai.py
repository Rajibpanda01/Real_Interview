"""AI routes."""

from flask import Blueprint, request

from app.middleware.auth_middleware import require_auth
from app.services.ai_service import (
    RealtimeInterviewError,
    create_interview_preview,
    create_realtime_interview_session,
    generate_feedback_summary,
    get_realtime_interview_status,
)

from app.utils.response import error_response, success_response

ai_bp = Blueprint("ai", __name__)


@ai_bp.get("/realtime/status")
def realtime_status():
    """Report whether live AI interviews are configured."""
    status_payload = get_realtime_interview_status()
    message = (
        "Realtime interview is available."
        if status_payload["available"]
        else "Realtime interview requires backend setup."
    )
    return success_response(data=status_payload, message=message)


@ai_bp.post("/realtime/session")
@require_auth()
def create_realtime_session():
    """Create a short-lived Gemini Live auth token for the interview room."""
    payload = request.get_json(silent=True) or {}
    status_payload = get_realtime_interview_status()

    if not status_payload["available"]:
        return error_response(
            status_payload["message"],
            status=503,
            details={
                "code": "gemini_api_key_missing",
                "missing": status_payload.get("missing", []),
            },
        )

    try:
        session_payload = create_realtime_interview_session(
            payload,
            allow_direct_api_key_fallback=True,
        )
    except ValueError as exc:
        return error_response(str(exc), status=400)
    except RealtimeInterviewError as exc:
        details = {"code": exc.code} if exc.code else None
        return error_response(exc.message, status=exc.status_code, details=details)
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
