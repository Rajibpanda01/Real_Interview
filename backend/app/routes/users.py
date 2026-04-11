"""User profile and history routes."""

from flask import Blueprint, g, request

from app.middleware.auth_middleware import require_auth
from app.models import store
from app.services.auth_service import update_user_profile
from app.services.interview_service import get_user_dashboard, get_user_history
from app.utils.response import list_response, success_response

users_bp = Blueprint("users", __name__)


@users_bp.get("/profile")
@require_auth()
def get_profile():
    """Return the authenticated user's profile."""
    return success_response(data=g.current_user.to_public_dict(), message="Profile fetched.")


@users_bp.patch("/profile")
@require_auth()
def patch_profile():
    """Update the authenticated user's profile."""
    payload = request.get_json(silent=True) or {}
    user = update_user_profile(g.current_user, payload)
    return success_response(data=user, message="Profile updated.")


@users_bp.get("/history")
@require_auth()
def history():
    """Return interview history for the authenticated user."""
    return list_response(get_user_history(g.current_user), message="Interview history fetched.")


@users_bp.get("/dashboard")
@require_auth()
def dashboard():
    """Return a dashboard summary for the current user."""
    return success_response(data=get_user_dashboard(g.current_user), message="Dashboard fetched.")


@users_bp.get("/notifications")
@require_auth()
def notifications():
    """Return queued notifications relevant to the current user."""
    items = [item for item in store.notifications if item["recipient"] == g.current_user.email]
    return list_response(items, message="Notifications fetched.")
