"""Question bank routes."""

from __future__ import annotations

from uuid import uuid4

from flask import Blueprint, request

from app.middleware.auth_middleware import require_auth
from app.models import store
from app.models.question import Question
from app.services.ai_service import create_interview_preview, recommend_questions_from_bank
from app.utils.response import list_response, success_response
from app.utils.validators import (
    ValidationError,
    ensure_required_fields,
    parse_list_field,
)

questions_bp = Blueprint("questions", __name__)


@questions_bp.get("")
def list_questions():
    """List seeded question bank items with simple filtering."""
    domain = request.args.get("domain", "").strip().lower()
    difficulty = request.args.get("difficulty", "").strip().lower()
    items = []
    for question in store.questions.values():
        if domain and question.domain.lower() != domain:
            continue
        if difficulty and question.difficulty.lower() != difficulty:
            continue
        items.append(question.to_dict())
    return list_response(items, message="Question bank fetched.")


@questions_bp.get("/<question_id>")
def get_question(question_id):
    """Fetch a single question entry."""
    question = store.questions.get(question_id)
    if not question:
        raise ValidationError("Question was not found.")
    return success_response(data=question.to_dict(), message="Question fetched.")


@questions_bp.post("")
@require_auth(roles={"interviewer", "admin"})
def create_question():
    """Create a question bank entry."""
    payload = request.get_json(silent=True) or {}
    ensure_required_fields(payload, ("prompt", "domain", "difficulty"))
    question = Question(
        id=str(uuid4()),
        prompt=payload["prompt"].strip(),
        domain=payload["domain"].strip(),
        difficulty=payload["difficulty"].strip(),
        question_type=(payload.get("question_type") or payload.get("questionType") or "technical").strip(),
        tags=parse_list_field(payload.get("tags")),
        answer_guide=(payload.get("answer_guide") or payload.get("answerGuide") or "").strip(),
    )
    store.questions[question.id] = question
    return success_response(data=question.to_dict(), message="Question created.", status=201)


@questions_bp.get("/recommended")
def recommended_questions():
    """Return recommended interview questions based on simple context."""
    payload = {
        "role": request.args.get("role"),
        "focusTopics": request.args.get("focusTopics"),
        "experienceLevel": request.args.get("experienceLevel"),
        "interviewStyle": request.args.get("interviewStyle"),
        "candidateName": request.args.get("candidateName"),
        "durationMinutes": request.args.get("durationMinutes") or 15,
    }
    context = create_interview_preview(payload)["context"]
    items = recommend_questions_from_bank(context, limit=5)
    return list_response(items, message="Recommended questions fetched.")
