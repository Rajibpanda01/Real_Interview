"""Authentication routes."""

from flask import Blueprint, g, request

from app.middleware.auth_middleware import require_auth
from app.services.auth_service import login_user, logout_user, register_user
from app.utils.response import success_response

auth_bp = Blueprint("auth", __name__)


@auth_bp.post("/register")
def register():
    """Register a new user."""
    payload = request.get_json(silent=True) or {}
    result = register_user(payload)
    return success_response(data=result, message="Account created successfully.", status=201)


@auth_bp.post("/login")
def login():
    """Authenticate a user."""
    payload = request.get_json(silent=True) or {}
    result = login_user(payload)
    return success_response(data=result, message="Logged in successfully.")


@auth_bp.post("/logout")
@require_auth()
def logout():
    """Revoke the current access token."""
    logout_user(g.access_token)
    return success_response(message="Logged out successfully.")


@auth_bp.get("/me")
@require_auth()
def get_me():
    """Return the authenticated user."""
    return success_response(data=g.current_user.to_public_dict(), message="Authenticated user.")
