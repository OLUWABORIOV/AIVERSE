import json
import httpx
from fastapi import APIRouter, Depends, Header, HTTPException, Request
from pydantic import BaseModel
from app.core.config import Settings, get_settings
from app.core.security import CurrentUser, UserRole, get_current_user
from app.services.certificates import verify_paystack_signature
from app.services.supabase_client import SupabaseService

router = APIRouter(prefix="/payments", tags=["Paystack Commerce & Ledger"])


class CheckoutRequest(BaseModel):
    course_id: str
    callback_url: str | None = None


@router.get("/enrollments/me")
async def get_my_enrollments(
    user: CurrentUser = Depends(get_current_user),
    settings: Settings = Depends(get_settings),
) -> list[dict]:
    sb = SupabaseService(settings)
    return await sb.list_user_enrollments(user.user_id)


@router.post("/checkout/initialize")
async def initialize_paystack_checkout(
    body: CheckoutRequest,
    user: CurrentUser = Depends(get_current_user),
    settings: Settings = Depends(get_settings),
) -> dict:
    sb = SupabaseService(settings)
    courses = await sb.list_courses()
    course = next((c for c in courses if c["id"] == body.course_id), None)
    if not course:
        raise HTTPException(status_code=404, detail="Course not found.")

    price_kobo = int(course["price_kobo"])
    if price_kobo == 0:
        enrollment = await sb.ensure_enrollment(user.user_id, course["id"])
        return {
            "free": True,
            "enrolled": True,
            "course_slug": course["slug"],
            "enrollment": enrollment,
            "message": "Enrolled in free course!",
        }

    if not settings.paystack_secret_key or settings.paystack_secret_key.startswith("sk_test_replace"):
        return {
            "sandbox_mode": True,
            "amount_kobo": price_kobo,
            "course_slug": course["slug"],
            "note": "Add your Paystack secret key (sk_test_... or sk_live_...) to enable hosted checkout.",
        }

    resolved_callback = (
        body.callback_url or f"{settings.frontend_base_url.rstrip('/')}/courses/{course['slug']}"
    )

    async with httpx.AsyncClient(timeout=10.0) as client:
        res = await client.post(
            "https://api.paystack.co/transaction/initialize",
            headers={"Authorization": f"Bearer {settings.paystack_secret_key}"},
            json={
                "email": user.email,
                "amount": price_kobo,
                "currency": "NGN",
                "callback_url": resolved_callback,
                "metadata": {
                    "user_id": user.user_id,
                    "course_id": course["id"],
                    "course_slug": course["slug"],
                },
            },
        )
    if res.status_code >= 400:
        raise HTTPException(status_code=res.status_code, detail=res.text)
    return res.json()


@router.get("/verify/{reference}")
async def verify_paystack_transaction(
    reference: str,
    user: CurrentUser = Depends(get_current_user),
    settings: Settings = Depends(get_settings),
) -> dict:
    if not settings.paystack_secret_key or settings.paystack_secret_key.startswith("sk_test_replace"):
        raise HTTPException(
            status_code=503,
            detail="Paystack secret key is not configured yet.",
        )

    async with httpx.AsyncClient(timeout=10.0) as client:
        res = await client.get(
            f"https://api.paystack.co/transaction/verify/{reference}",
            headers={"Authorization": f"Bearer {settings.paystack_secret_key}"},
        )
    if res.status_code >= 400:
        raise HTTPException(status_code=res.status_code, detail=res.text)

    payload = res.json()
    data = payload.get("data") or {}
    if not payload.get("status") or data.get("status") != "success":
        raise HTTPException(status_code=400, detail="Payment has not been completed yet.")

    meta = data.get("metadata") or {}
    course_id = meta.get("course_id")
    meta_user_id = str(meta.get("user_id") or "")
    if not course_id:
        raise HTTPException(status_code=400, detail="Missing course metadata on transaction.")

    if meta_user_id and meta_user_id != user.user_id and user.role != UserRole.SUPERADMIN:
        raise HTTPException(status_code=403, detail="Transaction belongs to a different account.")

    sb = SupabaseService(settings)
    courses = await sb.list_courses()
    course = next((c for c in courses if c["id"] == course_id), None)
    if not course:
        raise HTTPException(status_code=404, detail="Course not found.")

    paid_amount_kobo = int(data.get("amount") or 0)
    if paid_amount_kobo < int(course["price_kobo"]):
        raise HTTPException(status_code=400, detail="Paid amount is less than course price.")

    commission_pct = await sb.get_creator_commission_pct(
        course["creator_id"], settings.default_platform_commission_pct
    )
    result = await sb.record_paid_enrollment(
        paystack_reference=reference,
        learner_id=meta_user_id or user.user_id,
        course=course,
        commission_pct=commission_pct,
        paid_amount_kobo=paid_amount_kobo,
    )
    return {
        "verified": True,
        "already_processed": result["already_processed"],
        "course_id": course["id"],
        "course_slug": course["slug"],
        "enrollment": result["enrollment"],
    }


@router.post("/paystack/webhook")
async def paystack_webhook(
    request: Request,
    x_paystack_signature: str = Header(default=""),
    settings: Settings = Depends(get_settings),
) -> dict:
    raw_body = await request.body()
    if not verify_paystack_signature(raw_body, x_paystack_signature, settings.paystack_secret_key):
        raise HTTPException(status_code=401, detail="Invalid Paystack HMAC-SHA512 signature.")

    event = json.loads(raw_body.decode("utf-8"))
    if event.get("event") != "charge.success":
        return {"ignored": True, "event": event.get("event")}

    data = event.get("data", {})
    reference = str(data.get("reference", ""))
    paid_amount_kobo = int(data.get("amount") or 0)
    meta = data.get("metadata") or {}
    user_id = meta.get("user_id")
    course_id = meta.get("course_id")
    if not reference or not user_id or not course_id:
        raise HTTPException(status_code=400, detail="Missing reference or metadata.")

    sb = SupabaseService(settings)
    courses = await sb.list_courses()
    course = next((c for c in courses if c["id"] == course_id), None)
    if not course:
        raise HTTPException(status_code=404, detail="Course not found.")

    commission_pct = await sb.get_creator_commission_pct(
        course["creator_id"], settings.default_platform_commission_pct
    )
    result = await sb.record_paid_enrollment(
        paystack_reference=reference,
        learner_id=str(user_id),
        course=course,
        commission_pct=commission_pct,
        paid_amount_kobo=paid_amount_kobo or None,
    )
    return {
        "status": "already_processed" if result["already_processed"] else "processed",
        "enrollment_id": (result.get("enrollment") or {}).get("id"),
        "ledger_entry_id": (result.get("ledger_entry") or {}).get("id"),
    }
