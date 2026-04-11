"""Student and interviewer models."""

from __future__ import annotations

from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone


def utc_now_iso():
    """Return a timezone-aware ISO timestamp."""
    return datetime.now(timezone.utc).isoformat()


@dataclass
class User:
    """Simple user model for the interview platform."""

    id: str
    full_name: str
    email: str
    password_hash: str
    role: str = "student"
    target_role: str = "Software Engineer"
    experience_level: str = "Final-year student"
    bio: str = ""
    skills: list[str] = field(default_factory=list)
    interview_ids: list[str] = field(default_factory=list)
    created_at: str = field(default_factory=utc_now_iso)
    last_login_at: str | None = None
    stats: dict = field(
        default_factory=lambda: {
            "completed_interviews": 0,
            "upcoming_interviews": 0,
            "average_score": 0,
        }
    )

    def to_dict(self):
        """Serialize the full model."""
        return asdict(self)

    def to_public_dict(self):
        """Serialize the user without the password hash."""
        payload = asdict(self)
        payload.pop("password_hash", None)
        return payload
