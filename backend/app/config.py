"""Application configuration classes."""

import os


class Config:
    """Base configuration shared across environments."""

    DEBUG = False
    TESTING = False
    SECRET_KEY = os.getenv("SECRET_KEY", "real-interview-secret")
    JWT_SECRET = os.getenv("JWT_SECRET", SECRET_KEY)
    ACCESS_TOKEN_MAX_AGE = int(os.getenv("ACCESS_TOKEN_MAX_AGE", "86400"))
    FRONTEND_URL = os.getenv("FRONTEND_URL", "http://127.0.0.1:5173")
    SOCKET_CORS_ORIGINS = os.getenv("SOCKET_CORS_ORIGINS", "*")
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


class DevelopmentConfig(Config):
    """Development configuration."""

    DEBUG = True


class ProductionConfig(Config):
    """Production configuration."""


class TestingConfig(Config):
    """Testing configuration."""

    TESTING = True


config_by_name = {
    "development": DevelopmentConfig,
    "production": ProductionConfig,
    "testing": TestingConfig,
}
