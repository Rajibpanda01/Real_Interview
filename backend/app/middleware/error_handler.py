"""Global error handling utilities."""

from __future__ import annotations

from werkzeug.exceptions import HTTPException

from app.utils.response import error_response
from app.utils.validators import ValidationError


def register_error_handlers(app):
    """Register global JSON error handlers."""

    @app.errorhandler(ValidationError)
    def handle_validation_error(error):
        return error_response(str(error), status=400)

    @app.errorhandler(HTTPException)
    def handle_http_error(error):
        return error_response(error.description, status=error.code)

    @app.errorhandler(Exception)
    def handle_unexpected_error(error):
        app.logger.exception("Unhandled application error: %s", error)
        return error_response("An unexpected server error occurred.", status=500)
