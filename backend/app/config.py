"""Application configuration classes."""

import os


def parse_origin_list(value, default="*"):
    """Normalize CORS origin env vars into '*' or a list of origins."""
    raw_value = str(value or default).strip()
    if not raw_value:
        return "*"
    if raw_value == "*":
        return "*"
    origins = [item.strip() for item in raw_value.split(",") if item.strip()]
    return origins or "*"


class Config:
    """Base configuration shared across environments."""

    DEBUG = False
    TESTING = False
    SECRET_KEY = os.getenv("SECRET_KEY", "real-interview-secret")
    JWT_SECRET = os.getenv("JWT_SECRET", SECRET_KEY)
    ACCESS_TOKEN_MAX_AGE = int(os.getenv("ACCESS_TOKEN_MAX_AGE", "86400"))
    FRONTEND_URL = os.getenv("FRONTEND_URL", "http://127.0.0.1:5173")
    CORS_ORIGINS = parse_origin_list(os.getenv("CORS_ORIGINS", FRONTEND_URL))
    SOCKET_CORS_ORIGINS = parse_origin_list(
        os.getenv("SOCKET_CORS_ORIGINS", os.getenv("CORS_ORIGINS", FRONTEND_URL))
    )
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
    GEMINI_LIVE_MODEL = os.getenv(
        "GEMINI_LIVE_MODEL", "gemini-2.5-flash-native-audio-preview-12-2025"
    )
    GEMINI_LIVE_VOICE = os.getenv("GEMINI_LIVE_VOICE", "Aoede")
    GEMINI_LIVE_LANGUAGE_CODE = os.getenv("GEMINI_LIVE_LANGUAGE_CODE", "en-US")
    GEMINI_TRANSCRIPTION_LANGUAGE = os.getenv("GEMINI_TRANSCRIPTION_LANGUAGE", "en-US")
    GEMINI_AUTH_TOKEN_TTL_SECONDS = int(
        os.getenv("GEMINI_AUTH_TOKEN_TTL_SECONDS", "1800")
    )
    GEMINI_NEW_SESSION_TTL_SECONDS = int(
        os.getenv("GEMINI_NEW_SESSION_TTL_SECONDS", "120")
    )
    ALLOW_GEMINI_DIRECT_API_KEY_FALLBACK = (
        os.getenv("ALLOW_GEMINI_DIRECT_API_KEY_FALLBACK", "false").lower() == "true"
    )


class DevelopmentConfig(Config):
    """Development configuration."""

    DEBUG = True
    ALLOW_GEMINI_DIRECT_API_KEY_FALLBACK = (
        os.getenv("ALLOW_GEMINI_DIRECT_API_KEY_FALLBACK", "true").lower() == "true"
    )


class ProductionConfig(Config):
    """Production configuration."""

    ALLOW_GEMINI_DIRECT_API_KEY_FALLBACK = False


class TestingConfig(Config):
    """Testing configuration."""

    TESTING = True


config_by_name = {
    "development": DevelopmentConfig,
    "production": ProductionConfig,
    "testing": TestingConfig,
}
