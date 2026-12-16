import secrets
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from app.core.config import Settings, get_settings
from app.core.security import CurrentUser, UserRole, require_roles
from app.services.supabase_client import SupabaseService

router = APIRouter(prefix="/admin", tags=["Superadmin Command"])


class UpdateRoleRequest(BaseModel):
    role: UserRole


class UpdateCourseStatusRequest(BaseModel):
    status: str = Field(pattern="^(draft|in_review|published|suspended)$")


class SimulateSaleRequest(BaseModel):
    course_id: str
    commission_pct: float = Field(default=25.0, ge=0.0, le=100.0)


@router.get("/overview")
async def get_admin_overview(
    _: CurrentUser = Depends(require_roles(UserRole.SUPERADMIN)),
    settings: Settings = Depends(get_settings),
) -> dict:
    sb = SupabaseService(settings)
    profiles = await sb.list_profiles()
    courses = await sb.list_courses()
    applications = await sb.list_creator_applications()
    ledger = await sb.list_payout_ledger()
    live_classes = await sb.list_live_classes()

    gmv_kobo = sum(int(r["gross_kobo"]) for r in ledger)
    platform_kobo = sum(int(r["platform_fee_kobo"]) for r in ledger)
    creator_kobo = sum(int(r["creator_net_kobo"]) for r in ledger)
    pending_apps = sum(1 for a in applications if a["status"] == "pending")

    return {
        "metrics": {
            "total_users": len(profiles),
            "learners": sum(1 for p in profiles if p["role"] == "learner"),
            "creators": sum(1 for p in profiles if p["role"] == "creator_admin"),
            "superadmins": sum(1 for p in profiles if p["role"] == "superadmin"),
            "total_courses": len(courses),
            "published_courses": sum(1 for c in courses if c["status"] == "published"),
            "pending_applications": pending_apps,
            "scheduled_live_classes": len(live_classes),
            "gmv_kobo": gmv_kobo,
            "platform_commission_kobo": platform_kobo,
            "creator_net_kobo": creator_kobo,
            "default_commission_pct": settings.default_platform_commission_pct,
        },
        "profiles": profiles,
        "courses": courses,
        "applications": applications,
        "ledger": ledger,
        "live_classes": live_classes,
    }


@router.patch("/users/{user_id}/role")
async def change_user_role(
    user_id: str,
    body: UpdateRoleRequest,
    _: CurrentUser = Depends(require_roles(UserRole.SUPERADMIN)),
    settings: Settings = Depends(get_settings),
) -> dict:
    sb = SupabaseService(settings)
    updated = await sb.update_user_role(user_id=user_id, new_role=body.role.value)
    return {"message": f"Updated {updated['email']} to {updated['role']}.", "profile": updated}


@router.patch("/courses/{course_id}/status")
async def moderate_course(
    course_id: str,
    body: UpdateCourseStatusRequest,
    _: CurrentUser = Depends(require_roles(UserRole.SUPERADMIN)),
    settings: Settings = Depends(get_settings),
) -> dict:
    sb = SupabaseService(settings)
    updated = await sb.update_course_status(course_id=course_id, new_status=body.status)
    return {"message": f"Course '{updated['title']}' is now {updated['status']}.", "course": updated}


@router.post("/simulate-sale")
async def simulate_paystack_sale(
    body: SimulateSaleRequest,
    admin: CurrentUser = Depends(require_roles(UserRole.SUPERADMIN)),
    settings: Settings = Depends(get_settings),
) -> dict:
    sb = SupabaseService(settings)
    courses = await sb.list_courses()
    course = next((c for c in courses if c["id"] == body.course_id), None)
    if not course:
        raise HTTPException(status_code=404, detail="Create at least one course first.")

    ref = f"AIV-SANDBOX-{secrets.token_hex(6).upper()}"
    entry = await sb.record_sandbox_sale(
        paystack_reference=ref,
        learner_id=admin.user_id,
        course=course,
        commission_pct=body.commission_pct,
    )
    return {"message": f"Recorded split ledger entry ({ref})!", "ledger_entry": entry}