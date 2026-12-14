from enum import Enum
from pydantic import BaseModel, Field


class LessonState(str, Enum):
    LOCKED = "locked"
    UNLOCKED = "unlocked"
    IN_PROGRESS = "in_progress"
    CHECKPOINT_READY = "checkpoint_ready"
    COMPLETED = "completed"


class WatchInterval(BaseModel):
    start_sec: int = Field(ge=0)
    end_sec: int = Field(gt=0)


def merge_watched_intervals(
    intervals: list[tuple[int, int]],
    duration_sec: int,
    jitter_sec: int = 2,
) -> tuple[list[tuple[int, int]], float]:
    """
    Merges watched playback segments and computes unique percentage covered.
    Prevents learners from scrubbing straight to the end to fake completion.
    """
    if duration_sec <= 0 or not intervals:
        return [], 0.0

    normalized = sorted(
        (max(0, start), min(duration_sec, end))
        for start, end in intervals
        if end > start
    )
    if not normalized:
        return [], 0.0

    merged: list[list[int]] = [[normalized[0][0], normalized[0][1]]]
    for start, end in normalized[1:]:
        if start <= merged[-1][1] + jitter_sec:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])

    unique_seconds = sum(end - start for start, end in merged)
    verified_pct = round(min(100.0, (unique_seconds / duration_sec) * 100.0), 2)
    return [(s, e) for s, e in merged], verified_pct


def evaluate_lesson_state(
    verified_pct: float,
    quiz_passed: bool,
    min_watch_pct: float = 85.0,
) -> LessonState:
    if verified_pct >= min_watch_pct and quiz_passed:
        return LessonState.COMPLETED
    if verified_pct >= min_watch_pct:
        return LessonState.CHECKPOINT_READY
    if verified_pct > 0:
        return LessonState.IN_PROGRESS
    return LessonState.UNLOCKED
