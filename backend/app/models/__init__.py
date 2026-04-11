"""In-memory platform data models and seeded store."""

from __future__ import annotations

from collections import defaultdict
from copy import deepcopy
from datetime import datetime, timedelta, timezone
from uuid import uuid4

from werkzeug.security import generate_password_hash

from app.models.interview import InterviewSession
from app.models.question import Question
from app.models.user import User


def utc_now_iso():
    """Return a timezone-aware ISO timestamp."""
    return datetime.now(timezone.utc).isoformat()


class InMemoryStore:
    """Small in-memory store to keep the starter platform functional."""

    def __init__(self):
        self.reset()

    def reset(self):
        """Reset all runtime state and seed sample platform data."""
        self.users = {}
        self.users_by_email = {}
        self.questions = {}
        self.interviews = {}
        self.notifications = []
        self.chat_messages = defaultdict(list)
        self.code_rooms = {}
        self.interview_events = defaultdict(list)
        self.room_presence = defaultdict(set)
        self.revoked_tokens = set()
        self.seed()

    def seed(self):
        """Seed demo users, questions, and one interview session."""
        student = User(
            id=str(uuid4()),
            full_name="Rajib Panda",
            email="student@realinterview.dev",
            password_hash=generate_password_hash("Password123"),
            role="student",
            target_role="Frontend Developer",
            experience_level="Final-year student",
            skills=["React", "JavaScript", "APIs"],
            bio="Preparing for frontend and product-engineering interviews.",
        )
        interviewer = User(
            id=str(uuid4()),
            full_name="Ava Sharma",
            email="interviewer@realinterview.dev",
            password_hash=generate_password_hash("Password123"),
            role="interviewer",
            target_role="AI Interview Lead",
            experience_level="Senior interviewer",
            skills=["Interview design", "Feedback", "System design"],
            bio="Guides students through realistic mock interviews.",
        )
        admin = User(
            id=str(uuid4()),
            full_name="Platform Admin",
            email="admin@realinterview.dev",
            password_hash=generate_password_hash("Password123"),
            role="admin",
            target_role="Platform Manager",
            experience_level="Administrator",
            skills=["Operations", "Analytics"],
        )

        for user in (student, interviewer, admin):
            self.users[user.id] = user
            self.users_by_email[user.email] = user.id

        seeded_questions = [
            Question(
                id=str(uuid4()),
                prompt="Explain how React's virtual DOM improves UI updates.",
                domain="frontend",
                difficulty="medium",
                question_type="technical",
                tags=["react", "rendering", "performance"],
                answer_guide="Cover diffing, batching, and minimizing direct DOM operations.",
            ),
            Question(
                id=str(uuid4()),
                prompt="Tell me about a time you handled a difficult team situation.",
                domain="behavioral",
                difficulty="easy",
                question_type="behavioral",
                tags=["communication", "leadership"],
                answer_guide="Use a clear STAR structure with action and measurable result.",
            ),
            Question(
                id=str(uuid4()),
                prompt="How would you design a collaborative code editor for interviews?",
                domain="system-design",
                difficulty="hard",
                question_type="system-design",
                tags=["architecture", "websockets", "collaboration"],
                answer_guide="Discuss real-time sync, presence, persistence, and scalability.",
            ),
        ]

        for question in seeded_questions:
            self.questions[question.id] = question

        upcoming_at = (datetime.now(timezone.utc) + timedelta(days=1)).isoformat()
        seeded_interview = InterviewSession(
            id=str(uuid4()),
            student_id=student.id,
            title="Frontend Mock Interview",
            target_role="Frontend Developer",
            interview_type="technical + behavioral",
            status="scheduled",
            scheduled_at=upcoming_at,
            duration_minutes=20,
            focus_topics=["React", "JavaScript", "APIs"],
            current_question=seeded_questions[0].prompt,
            transcript=[
                {
                    "speaker": "assistant",
                    "text": "Hi Rajib, let's begin with a React fundamentals question.",
                    "created_at": utc_now_iso(),
                }
            ],
            notes=[
                {
                    "label": "Prep hint",
                    "text": "Focus on performance tradeoffs and practical examples.",
                }
            ],
        )
        self.interviews[seeded_interview.id] = seeded_interview
        student.interview_ids.append(seeded_interview.id)
        student.stats["upcoming_interviews"] = 1

    def snapshot(self):
        """Return a deep copy of the current store for debugging/tests."""
        return deepcopy(
            {
                "users": self.users,
                "questions": self.questions,
                "interviews": self.interviews,
            }
        )


store = InMemoryStore()

__all__ = ["InterviewSession", "Question", "User", "store"]
