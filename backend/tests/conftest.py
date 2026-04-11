"""Shared pytest fixtures for backend tests."""

import os
import sys
from pathlib import Path

import pytest

BACKEND_ROOT = Path(__file__).resolve().parents[1]
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

os.environ["APP_ENV"] = "testing"

from app import create_app
from app.models import store


@pytest.fixture()
def app():
    """Create a fresh Flask app for each test."""
    store.reset()
    flask_app = create_app()
    flask_app.config.update(TESTING=True)
    yield flask_app
    store.reset()


@pytest.fixture()
def client(app):
    """Provide a Flask test client."""
    return app.test_client()


@pytest.fixture()
def auth_headers(client):
    """Log in as the seeded student user and return auth headers."""
    response = client.post(
        "/api/auth/login",
        json={"email": "student@realinterview.dev", "password": "Password123"},
    )
    token = response.get_json()["data"]["token"]
    return {"Authorization": f"Bearer {token}"}
