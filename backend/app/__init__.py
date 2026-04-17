"""Flask application package."""

import os
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask
from flask_cors import CORS

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

from app.config import config_by_name
from app.middleware.error_handler import register_error_handlers
from app.models import store
from app.routes import register_blueprints
from app.sockets import init_socketio


def create_app():
    """Create and configure the Flask app."""
    app = Flask(__name__)
    env_name = os.getenv("APP_ENV", "production")
    app.config.from_object(config_by_name.get(env_name, config_by_name["development"]))
    app.config["JSON_SORT_KEYS"] = False

    CORS(app, resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}})
    register_blueprints(app)
    register_error_handlers(app)
    init_socketio(app)
    app.extensions["store"] = store

    return app
