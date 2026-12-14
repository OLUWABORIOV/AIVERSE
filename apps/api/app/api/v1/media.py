from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from app.core.config import Settings, get_settings
from app.core.security import CurrentUser, UserRole, require_roles
from app.services.media_signer import mint_signed_hls_url

router = APIRouter(prefix="/media", tags=["Media Security"])


class PlaybackLeaseRequest(BaseModel):
    lesson_id: str
    content_sha256: str = Field(min_length=64, max_length=64)


@router.post("/playback-lease")
def create_playback_lease(
    body: PlaybackLeaseRequest,
    user: CurrentUser = Depends(
        require_roles(UserRole.LEARNER, UserRole.CREATOR_ADMIN, UserRole.SUPERADMIN)
    ),
    settings: Settings = Depends(get_settings),
) -> dict[str, str | int]:
    lease = mint_signed_hls_url(
        cdn_base_url=settings.media_cdn_base_url,
        content_sha256=body.content_sha256,
        user_id=user.user_id,
        lesson_id=body.lesson_id,
        signing_secret=settings.media_hmac_secret,
        ttl_seconds=settings.media_token_ttl_seconds,
    )
    return {
        "lesson_id": body.lesson_id,
        "watermark_identity": user.email,
        **lease,
    }
