"""Application route coverage."""


def test_root_route_returns_backend_status(client):
    """The backend root should be useful when opened directly in a browser."""
    response = client.get("/")

    assert response.status_code == 200
    payload = response.get_json()
    assert payload["success"] is True
    assert payload["message"] == "Backend is running."
    assert payload["data"]["service"] == "real-interview-backend"
    assert payload["data"]["status"] == "ok"
    assert payload["data"]["endpoints"]["health"] == "/api/health"


def test_health_route_returns_backend_status(client):
    """The health route should remain available for checks."""
    response = client.get("/api/health")

    assert response.status_code == 200
    payload = response.get_json()
    assert payload["success"] is True
    assert payload["data"]["service"] == "real-interview-backend"
    assert payload["data"]["status"] == "ok"
