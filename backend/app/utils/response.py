"""Standard API response helpers."""

from flask import jsonify


def success_response(data=None, message="Success.", status=200):
    """Return a consistent success response."""
    payload = {
        "success": True,
        "message": message,
    }
    if data is not None:
        payload["data"] = data
    return jsonify(payload), status


def list_response(items, *, message="Success.", meta=None, status=200):
    """Return a consistent list response."""
    payload = {
        "success": True,
        "message": message,
        "data": items,
    }
    if meta is not None:
        payload["meta"] = meta
    return jsonify(payload), status


def error_response(message, status=400, details=None):
    """Return a consistent error response."""
    payload = {
        "success": False,
        "message": message,
    }
    if details is not None:
        payload["details"] = details
    return jsonify(payload), status
