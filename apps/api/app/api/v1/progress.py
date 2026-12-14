from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from app.core.security import CurrentUser, UserRole, require_roles
from app.services.antiskip import (
    WatchInterval,
    evaluate_lesson_state,
    merge_watched_intervals,
)

router = APIRouter(prefix="/progress", tags=["Anti-Skip Engine"])


class TelemetryRequest(BaseModel):
    lesson_id: str
    duration_sec: int = Field(gt=0)
    intervals: list[WatchInterval]
    quiz_passed: bool = False


@router.post("/evaluate")
def evaluate_progress(
    body: TelemetryRequest,
    user: CurrentUser = Depends(
        require_roles(UserRole.LEARNER, UserRole.CREATOR_ADMIN, UserRole.SUPERADMIN)
    ),
) -> dict:
    raw = [(i.start_sec, i.end_sec) for i in body.intervals]
    merged, verified_pct = merge_watched_intervals(raw, body.duration_sec)
    state = evaluate_lesson_state(verified_pct=verified_pct, quiz_passed=body.quiz_passed)
    return {
        "user_id": user.user_id,
        "lesson_id": body.lesson_id,
        "merged_intervals": merged,
        "verified_pct": verified_pct,
        "state": state.value,
        "can_unlock_next_lesson": state.value == "completed",
    }
