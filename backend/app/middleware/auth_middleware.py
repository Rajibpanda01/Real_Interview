"""Authentication middleware and guards."""

from __future__ import annotations

from functools import wraps

from flask import g, request

from app.models import store
from app.utils.jwt_helper import decode_access_token
from app.utils.response import error_response


def extract_bearer_token():
    """Extract a bearer token from the Authorization header."""
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return None
    return auth_header.split(" ", 1)[1].strip()


def get_current_user():
    """Return the authenticated user stored in the request context."""
    return getattr(g, "current_user", None)


def require_auth(roles=None):
    """Protect a route with token authentication and optional role checks."""
    allowed_roles = set(roles or [])

    def decorator(view_func):
        @wraps(view_func)
        def wrapped(*args, **kwargs):
            token = extract_bearer_token()
            if not token:
                return error_response("Authorization bearer token is required.", status=401)
            if token in store.revoked_tokens:
                return error_response("This token has been revoked.", status=401)

            try:
                payload = decode_access_token(token)
            except ValueError as exc:
                return error_response(str(exc), status=401)

            user = store.users.get(payload["sub"])
            if not user:
                return error_response("Authenticated user was not found.", status=401)

            if allowed_roles and user.role not in allowed_roles:
                return error_response("You do not have access to this resource.", status=403)

            g.current_user = user
            g.access_token = token
            return view_func(*args, **kwargs)

        return wrapped

    return decorator
