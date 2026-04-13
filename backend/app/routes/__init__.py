"""Flask route blueprints."""

from app.routes.ai import ai_bp
from app.routes.auth import auth_bp
from app.routes.interview import interview_bp
from app.routes.questions import questions_bp
from app.routes.users import users_bp
from app.utils.response import success_response


def register_blueprints(app):
    """Register application blueprints."""

    @app.get("/")
    def index():
        """Helpful backend landing route for local development."""
        return success_response(
            data={
                "service": "real-interview-backend",
                "status": "ok",
                "message": "Backend is running. Use the API routes below.",
                "endpoints": {
                    "health": "/api/health",
                    "auth": "/api/auth",
                    "users": "/api/users",
                    "interview": "/api/interview",
                    "questions": "/api/questions",
                    "ai": "/api/ai",
                },
            },
            message="Backend is running.",
        )

    @app.get("/api/health")
    def health_check():
        """Lightweight health endpoint for local verification."""
        return success_response(
            data={
                "service": "real-interview-backend",
                "status": "ok",
                "modules": ["auth", "users", "interviews", "questions", "ai", "sockets"],
            },
            message="Backend is running.",
        )

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(interview_bp, url_prefix="/api/interview")
    app.register_blueprint(questions_bp, url_prefix="/api/questions")
    app.register_blueprint(users_bp, url_prefix="/api/users")
    app.register_blueprint(ai_bp, url_prefix="/api/ai")
