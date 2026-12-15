from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from app.core.config import Settings, get_settings
from app.core.security import CurrentUser, UserRole, get_current_user, require_roles
from app.services.supabase_client import SupabaseService

router = APIRouter(prefix="/auth", tags=["Auth & Creator Onboarding"])


class CreatorApplyRequest(BaseModel):
    bio: str = Field(min_length=10, max_length=1000)
    portfolio_url: str = Field(min_length=5, max_length=300)
    sample_topic: str = Field(min_length=3, max_length=200)
    bank_name: str = Field(default="", max_length=100)
    account_number: str = Field(default="", max_length=30)


class ReviewDecisionRequest(BaseModel):
    approve: bool
    platform_commission_pct: float = Field(default=25.0, ge=0.0, le=100.0)


@router.get("/me")
async def get_me(user: CurrentUser = Depends(get_current_user)) -> dict:
    return {
        "user_id": user.user_id,
        "email": user.email,
        "full_name": user.full_name,
        "role": user.role.value,
    }


@router.post("/creator-apply")
async def apply_as_creator(
    body: CreatorApplyRequest,
    user: CurrentUser = Depends(get_current_user),
    settings: Settings = Depends(get_settings),
) -> dict:
    sb = SupabaseService(settings)
    row = await sb.upsert_creator_application(
        {
            "user_id": user.user_id,
            "bio": body.bio,
            "portfolio_url": body.portfolio_url,
            "sample_topic": body.sample_topic,
            "bank_name": body.bank_name,
            "account_number": body.account_number,
            "status": "pending",
        }
    )
    return {"message": "Application submitted for Superadmin review.", "application": row}


@router.get("/creator-applications")
async def list_applications(
    _: CurrentUser = Depends(require_roles(UserRole.SUPERADMIN)),
    settings: Settings = Depends(get_settings),
) -> list[dict]:
    sb = SupabaseService(settings)
    return await sb.list_creator_applications()


@router.post("/creator-applications/{app_id}/decision")
async def decide_application(
    app_id: str,
    body: ReviewDecisionRequest,
    admin: CurrentUser = Depends(require_roles(UserRole.SUPERADMIN)),
    settings: Settings = Depends(get_settings),
) -> dict:
    sb = SupabaseService(settings)
    updated = await sb.review_creator_application(
        app_id=app_id,
        reviewer_id=admin.user_id,
        approve=body.approve,
        commission_pct=body.platform_commission_pct,
    )
    return {"message": f"Application {updated['status']}.", "application": updated}