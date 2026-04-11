"""Question bank model."""

from __future__ import annotations

from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone


def utc_now_iso():
    """Return a timezone-aware ISO timestamp."""
    return datetime.now(timezone.utc).isoformat()


@dataclass
class Question:
    """Question entry used by the platform question bank."""

    id: str
    prompt: str
    domain: str
    difficulty: str
    question_type: str = "technical"
    tags: list[str] = field(default_factory=list)
    answer_guide: str = ""
    created_at: str = field(default_factory=utc_now_iso)

    def to_dict(self):
        """Serialize the question."""
        return asdict(self)
