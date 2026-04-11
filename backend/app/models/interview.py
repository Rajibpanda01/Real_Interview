"""Interview session model."""

from __future__ import annotations

from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone


def utc_now_iso():
    """Return a timezone-aware ISO timestamp."""
    return datetime.now(timezone.utc).isoformat()


@dataclass
class InterviewSession:
    """Interview session record for scheduled and completed interviews."""

    id: str
    student_id: str
    title: str
    target_role: str
    interview_type: str
    status: str
    scheduled_at: str
    duration_minutes: int
    focus_topics: list[str] = field(default_factory=list)
    interviewer_mode: str = "ai"
    current_question: str = ""
    transcript: list[dict] = field(default_factory=list)
    notes: list[dict] = field(default_factory=list)
    scorecard: dict = field(
        default_factory=lambda: {
            "communication": 0,
            "technical_depth": 0,
            "confidence": 0,
            "overall": 0,
        }
    )
    feedback_summary: dict = field(
        default_factory=lambda: {
            "strengths": [],
            "gaps": [],
            "next_steps": [],
        }
    )
    created_at: str = field(default_factory=utc_now_iso)
    updated_at: str = field(default_factory=utc_now_iso)

    def to_dict(self):
        """Serialize the interview session."""
        return asdict(self)
