import re
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from app.core.config import Settings, get_settings
from app.core.security import CurrentUser, UserRole, require_roles
from app.services.supabase_client import SupabaseService

router = APIRouter(prefix="/courses", tags=["Courses & Live Classes"])


class CreateCourseRequest(BaseModel):
    title: str = Field(min_length=4, max_length=160)
    summary: str = Field(min_length=10, max_length=1000)
    vertical: str = Field(default="student")
    price_ngn: int = Field(default=5000, ge=0, le=500000)


class ScheduleLiveClassRequest(BaseModel):
    course_id: str
    title: str = Field(min_length=4, max_length=160)
    starts_at: str
    duration_min: int = Field(default=60, ge=15, le=300)
    meeting_url: str = Field(min_length=8, max_length=400)


def _slugify(text: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return base[:60] or "ai-course"


@router.get("")
async def get_courses(settings: Settings = Depends(get_settings)) -> list[dict]:
    sb = SupabaseService(settings)
    return await sb.list_courses()


@router.post("")
async def create_course(
    body: CreateCourseRequest,
    user: CurrentUser = Depends(require_roles(UserRole.CREATOR_ADMIN, UserRole.SUPERADMIN)),
    settings: Settings = Depends(get_settings),
) -> dict:
    sb = SupabaseService(settings)
    is_official = user.role == UserRole.SUPERADMIN
    course = await sb.create_course(
        {
            "creator_id": user.user_id,
            "is_official": is_official,
            "title": body.title,
            "slug": _slugify(body.title),
            "summary": body.summary,
            "vertical": body.vertical,
            "price_kobo": body.price_ngn * 100,
            "status": "published" if is_official else "in_review",
        }
    )
    return {"message": "Course saved to Supabase!", "course": course}


@router.get("/live-classes")
async def get_live_classes(settings: Settings = Depends(get_settings)) -> list[dict]:
    sb = SupabaseService(settings)
    return await sb.list_live_classes()


@router.post("/live-classes")
async def schedule_live_class(
    body: ScheduleLiveClassRequest,
    user: CurrentUser = Depends(require_roles(UserRole.CREATOR_ADMIN, UserRole.SUPERADMIN)),
    settings: Settings = Depends(get_settings),
) -> dict:
    sb = SupabaseService(settings)
    row = await sb.create_live_class(
        {
            "course_id": body.course_id,
            "creator_id": user.user_id,
            "title": body.title,
            "starts_at": body.starts_at,
            "duration_min": body.duration_min,
            "meeting_url": body.meeting_url,
        }
    )
    return {"message": "Live class scheduled in Supabase!", "live_class": row}