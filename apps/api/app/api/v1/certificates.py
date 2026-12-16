from datetime import datetime, timezone
import httpx
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.core.config import Settings, get_settings
from app.core.security import CurrentUser, get_current_user
from app.services.certificates import generate_certificate_hash
from app.services.supabase_client import SupabaseService

router = APIRouter(prefix="/certificates", tags=["Verifiable Certificates"])


class IssueCertRequest(BaseModel):
    course_slug: str


@router.post("/issue")
async def issue_certificate(
    body: IssueCertRequest,
    user: CurrentUser = Depends(get_current_user),
    settings: Settings = Depends(get_settings),
) -> dict:
    sb = SupabaseService(settings)
    courses = await sb.list_courses()
    course = next((c for c in courses if c["slug"] == body.course_slug), None)
    if not course and courses:
        course = courses[0]
    if not course:
        raise HTTPException(
            status_code=404,
            detail="No published course found in Supabase yet. Publish one in Creator Studio first!",
        )

    # Check if already issued (idempotent per user + course)
    existing = await sb._get(
        "certificates",
        {"user_id": f"eq.{user.user_id}", "course_id": f"eq.{course['id']}", "select": "*"},
    )
    if existing:
        row = existing[0]
        return {
            "message": "Certificate already issued!",
            "certificate": row,
            "verify_path": f"/verify/{row['cert_sha256_hash']}",
        }

    issued_iso = datetime.now(timezone.utc).isoformat()
    cert_hash = generate_certificate_hash(
        user_id=user.user_id,
        course_id=course["id"],
        issued_iso=issued_iso,
        signing_secret=settings.media_hmac_secret,
    )

    async with httpx.AsyncClient(timeout=10.0) as client:
        res = await client.post(
            f"{sb.base_url}/rest/v1/certificates",
            headers=sb._service_headers(),
            json={
                "user_id": user.user_id,
                "course_id": course["id"],
                "cert_sha256_hash": cert_hash,
                "pdf_b2_key": f"b2://{settings.b2_bucket_name}/certs/{cert_hash}.pdf",
                "issued_at": issued_iso,
            },
        )
    if res.status_code >= 400:
        raise HTTPException(status_code=res.status_code, detail=res.text)

    row = res.json()[0]
    return {
        "message": "Automatic verified certificate minted in Supabase!",
        "certificate": row,
        "verify_path": f"/verify/{cert_hash}",
    }


@router.get("/verify/{cert_hash}")
async def verify_certificate_public(
    cert_hash: str,
    settings: Settings = Depends(get_settings),
) -> dict:
    """Public endpoint — employers/schools/ministries verify authenticity by SHA-256 hash."""
    sb = SupabaseService(settings)
    rows = await sb._get(
        "certificates",
        {
            "cert_sha256_hash": f"eq.{cert_hash}",
            "select": "*,profiles(full_name,email),courses(title,vertical)",
        },
    )
    if not rows:
        raise HTTPException(status_code=404, detail="Certificate hash not found or invalid.")
    c = rows[0]
    return {
        "valid": True,
        "cert_sha256_hash": c["cert_sha256_hash"],
        "issued_at": c["issued_at"],
        "learner_name": (c.get("profiles") or {}).get("full_name") or (c.get("profiles") or {}).get("email"),
        "course_title": (c.get("courses") or {}).get("title"),
        "vertical": (c.get("courses") or {}).get("vertical"),
        "pdf_b2_key": c["pdf_b2_key"],
    }