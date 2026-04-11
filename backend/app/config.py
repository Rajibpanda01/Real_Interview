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
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
    OPENAI_REALTIME_MODEL = os.getenv("OPENAI_REALTIME_MODEL", "gpt-realtime")
    OPENAI_REALTIME_VOICE = os.getenv("OPENAI_REALTIME_VOICE", "marin")
    OPENAI_TRANSCRIPTION_MODEL = os.getenv(
        "OPENAI_TRANSCRIPTION_MODEL", "gpt-4o-mini-transcribe"
    )
    OPENAI_REALTIME_TTL_SECONDS = int(os.getenv("OPENAI_REALTIME_TTL_SECONDS", "600"))
   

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
