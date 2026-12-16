from fastapi import APIRouter, Depends, File, UploadFile
from pydantic import BaseModel, Field
from app.core.config import Settings, get_settings
from app.core.security import CurrentUser, UserRole, require_roles
from app.services.media_signer import (
    build_b2_hls_prefix,
    compute_content_sha256,
    mint_signed_hls_url,
)

router = APIRouter(prefix="/media", tags=["Media Security"])


class PlaybackLeaseRequest(BaseModel):
    lesson_id: str
    content_sha256: str = Field(min_length=64, max_length=64)


@router.post("/hash-asset")
async def hash_uploaded_media_for_b2(
    file: UploadFile = File(...),
    user: CurrentUser = Depends(require_roles(UserRole.CREATOR_ADMIN, UserRole.SUPERADMIN)),
    settings: Settings = Depends(get_settings),
) -> dict:
    """
    Computes a real SHA-256 content digest for Backblaze B2 content-addressed storage
    and returns the private B2 key + a sample 15-min HMAC playback lease.
    """
    raw_bytes = await file.read()
    digest = compute_content_sha256(raw_bytes)
    prefix = build_b2_hls_prefix(digest)
    lease = mint_signed_hls_url(
        cdn_base_url=settings.media_cdn_base_url,
        content_sha256=digest,
        user_id=user.user_id,
        lesson_id="preview-lesson",
        signing_secret=settings.media_hmac_secret,
        ttl_seconds=settings.media_token_ttl_seconds,
    )
    return {
        "filename": file.filename,
        "size_bytes": len(raw_bytes),
        "content_sha256": digest,
        "b2_private_object_path": f"b2://{settings.b2_bucket_name}{prefix}/master.m3u8",
        "signed_preview_url": lease["manifest_url"],
    }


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