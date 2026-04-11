"""Interview test cases."""


def test_create_update_and_feedback_flow(client, auth_headers):
    """A user can create an interview, add transcript entries, and fetch feedback."""
    create_response = client.post(
        "/api/interview/sessions",
        headers=auth_headers,
        json={
            "title": "React Live Mock",
            "targetRole": "Frontend Developer",
            "interviewType": "technical",
            "focusTopics": ["React", "Performance"],
            "durationMinutes": 15,
        },
    )
    assert create_response.status_code == 201
    interview = create_response.get_json()["data"]
    interview_id = interview["id"]
    assert interview["status"] == "scheduled"

    transcript_response = client.post(
        f"/api/interview/sessions/{interview_id}/transcript",
        headers=auth_headers,
        json={"speaker": "candidate", "text": "I would optimize rendering with memoization carefully."},
    )
    assert transcript_response.status_code == 200
    assert transcript_response.get_json()["data"]["transcript"][-1]["speaker"] == "candidate"

    update_response = client.patch(
        f"/api/interview/sessions/{interview_id}",
        headers=auth_headers,
        json={"status": "completed"},
    )
    assert update_response.status_code == 200
    assert update_response.get_json()["data"]["status"] == "completed"

    feedback_response = client.get(
        f"/api/interview/sessions/{interview_id}/feedback",
        headers=auth_headers,
    )
    assert feedback_response.status_code == 200
    payload = feedback_response.get_json()["data"]
    assert payload["scorecard"]["overall"] >= 0
    assert payload["feedback_summary"]["strengths"]
