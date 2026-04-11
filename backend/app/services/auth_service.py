"""Authentication business logic."""

from __future__ import annotations

from uuid import uuid4

from werkzeug.security import check_password_hash, generate_password_hash

from app.models import store
from app.models.user import User, utc_now_iso
from app.services.email_service import send_welcome_email
from app.utils.jwt_helper import generate_access_token
from app.utils.validators import (
    ValidationError,
    ensure_required_fields,
    normalize_role,
    parse_list_field,
    validate_email,
    validate_password_strength,
)


def get_user_by_id(user_id):
    """Fetch a user by identifier."""
    return store.users.get(user_id)


def get_user_by_email(email):
    """Fetch a user by email address."""
    user_id = store.users_by_email.get(validate_email(email))
    return store.users.get(user_id) if user_id else None


def register_user(payload):
    """Register a new platform user and issue an access token."""
    ensure_required_fields(payload, ("full_name", "email", "password"))
    email = validate_email(payload["email"])
    if email in store.users_by_email:
        raise ValidationError("An account already exists for this email.")

    password = validate_password_strength(payload["password"])
    user = User(
        id=str(uuid4()),
        full_name=payload["full_name"].strip(),
        email=email,
        password_hash=generate_password_hash(password),
        role=normalize_role(payload.get("role")),
        target_role=(payload.get("target_role") or payload.get("targetRole") or "Software Engineer").strip(),
        experience_level=(
            payload.get("experience_level")
            or payload.get("experienceLevel")
            or "Final-year student"
        ).strip(),
        bio=(payload.get("bio") or "").strip(),
        skills=parse_list_field(payload.get("skills")),
    )

    store.users[user.id] = user
    store.users_by_email[user.email] = user.id
    send_welcome_email(user)

    return {
        "token": generate_access_token(user),
        "user": user.to_public_dict(),
    }


def login_user(payload):
    """Authenticate a user and return an access token."""
    ensure_required_fields(payload, ("email", "password"))
    email = validate_email(payload["email"])
    user_id = store.users_by_email.get(email)
    if not user_id:
        raise ValidationError("Invalid email or password.")

    user = store.users[user_id]
    if not check_password_hash(user.password_hash, payload["password"]):
        raise ValidationError("Invalid email or password.")

    user.last_login_at = utc_now_iso()
    return {
        "token": generate_access_token(user),
        "user": user.to_public_dict(),
    }


def logout_user(token):
    """Revoke an access token."""
    if token:
        store.revoked_tokens.add(token)


def update_user_profile(user, payload):
    """Update editable profile fields for a user."""
    if "full_name" in payload:
        user.full_name = str(payload["full_name"]).strip() or user.full_name
    if "target_role" in payload or "targetRole" in payload:
        user.target_role = str(
            payload.get("target_role", payload.get("targetRole", user.target_role))
        ).strip() or user.target_role
    if "experience_level" in payload or "experienceLevel" in payload:
        user.experience_level = str(
            payload.get(
                "experience_level", payload.get("experienceLevel", user.experience_level)
            )
        ).strip() or user.experience_level
    if "bio" in payload:
        user.bio = str(payload["bio"]).strip()
    if "skills" in payload:
        user.skills = parse_list_field(payload["skills"])

    return user.to_public_dict()
