"""JWT-like token helpers backed by itsdangerous."""

from __future__ import annotations

from flask import current_app
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer


def _serializer():
    """Build a serializer using the configured signing secret."""
    secret = current_app.config.get("JWT_SECRET") or current_app.config["SECRET_KEY"]
    return URLSafeTimedSerializer(secret_key=secret, salt="real-interview-auth")


def generate_access_token(user):
    """Create a signed access token for a user."""
    payload = {
        "sub": user.id,
        "email": user.email,
        "role": user.role,
    }
    return _serializer().dumps(payload)


def decode_access_token(token):
    """Decode and validate an access token."""
    try:
        return _serializer().loads(
            token,
            max_age=current_app.config["ACCESS_TOKEN_MAX_AGE"],
        )
    except SignatureExpired as exc:
        raise ValueError("Access token expired.") from exc
    except BadSignature as exc:
        raise ValueError("Invalid access token.") from exc
