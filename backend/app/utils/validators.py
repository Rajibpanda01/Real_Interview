"""Input validation helpers."""

from __future__ import annotations

import re


EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
VALID_ROLES = {"student", "interviewer", "admin"}


class ValidationError(ValueError):
    """Application-level validation error."""


def ensure_required_fields(payload, fields):
    """Ensure a JSON payload contains required fields."""
    missing = [field for field in fields if not str(payload.get(field, "")).strip()]
    if missing:
        raise ValidationError(f"Missing required fields: {', '.join(missing)}.")


def validate_email(email):
    """Normalize and validate an email address."""
    normalized = (email or "").strip().lower()
    if not EMAIL_RE.match(normalized):
        raise ValidationError("A valid email address is required.")
    return normalized


def validate_password_strength(password):
    """Apply a lightweight password policy."""
    value = password or ""
    if len(value) < 8:
        raise ValidationError("Password must be at least 8 characters long.")
    return value


def normalize_role(role):
    """Validate and normalize a user role."""
    normalized = (role or "student").strip().lower()
    if normalized not in VALID_ROLES:
        raise ValidationError("Role must be one of: student, interviewer, admin.")
    return normalized


def parse_list_field(value):
    """Normalize comma-separated or list inputs into a clean list of strings."""
    if value is None:
        return []
    if isinstance(value, list):
        return [str(item).strip() for item in value if str(item).strip()]
    return [part.strip() for part in str(value).split(",") if part.strip()]


def coerce_positive_int(value, *, field_name, minimum=1, maximum=None):
    """Parse and constrain positive integers."""
    try:
        parsed = int(value)
    except (TypeError, ValueError) as exc:
        raise ValidationError(f"{field_name} must be an integer.") from exc

    if parsed < minimum:
        raise ValidationError(f"{field_name} must be at least {minimum}.")
    if maximum is not None and parsed > maximum:
        raise ValidationError(f"{field_name} must be at most {maximum}.")
    return parsed
