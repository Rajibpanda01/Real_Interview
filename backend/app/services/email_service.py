"""Email notification helpers."""

from __future__ import annotations

from uuid import uuid4

from app.models import store


def queue_email(recipient, *, subject, template, context=None):
    """Store an email notification job for later processing."""
    job = {
        "id": str(uuid4()),
        "recipient": recipient,
        "subject": subject,
        "template": template,
        "context": context or {},
        "status": "queued",
    }
    store.notifications.append(job)
    return job


def send_welcome_email(user):
    """Queue the welcome email sent after registration."""
    return queue_email(
        user.email,
        subject="Welcome to Real Interview",
        template="welcome",
        context={
            "full_name": user.full_name,
            "target_role": user.target_role,
        },
    )


def send_interview_confirmation(user, interview):
    """Queue the confirmation email for a scheduled interview."""
    return queue_email(
        user.email,
        subject="Interview session scheduled",
        template="interview_confirmation",
        context={
            "full_name": user.full_name,
            "title": interview.title,
            "scheduled_at": interview.scheduled_at,
            "duration_minutes": interview.duration_minutes,
        },
    )
