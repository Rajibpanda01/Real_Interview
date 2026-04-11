"""Authentication test cases."""


def test_register_login_and_me(client):
    """Users can register, log in, and fetch their profile."""
    register_response = client.post(
        "/api/auth/register",
        json={
            "full_name": "Test Student",
            "email": "test.student@example.com",
            "password": "Password123",
            "target_role": "Backend Developer",
        },
    )
    assert register_response.status_code == 201
    register_payload = register_response.get_json()
    assert register_payload["success"] is True
    assert register_payload["data"]["user"]["email"] == "test.student@example.com"

    login_response = client.post(
        "/api/auth/login",
        json={"email": "test.student@example.com", "password": "Password123"},
    )
    assert login_response.status_code == 200
    token = login_response.get_json()["data"]["token"]

    me_response = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert me_response.status_code == 200
    assert me_response.get_json()["data"]["full_name"] == "Test Student"


def test_login_rejects_bad_password(client):
    """Login rejects invalid credentials."""
    response = client.post(
        "/api/auth/login",
        json={"email": "student@realinterview.dev", "password": "wrong-password"},
    )
    assert response.status_code == 400
    assert response.get_json()["success"] is False
