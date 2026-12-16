import json
import httpx
from fastapi import APIRouter, Depends, Header, HTTPException, Request
from pydantic import BaseModel
from app.core.config import Settings, get_settings
from app.core.security import CurrentUser, get_current_user
from app.services.certificates import verify_paystack_signature
from app.services.supabase_client import SupabaseService

router = APIRouter(prefix="/payments", tags=["Paystack Commerce & Ledger"])


class CheckoutRequest(BaseModel):
    course_id: str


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

    if int(course["price_kobo"]) == 0:
        return {"free": True, "message": "Free course — enroll immediately without Paystack."}

    if settings.paystack_secret_key.startswith("sk_test_replace"):
        return {
            "sandbox_mode": True,
            "amount_kobo": course["price_kobo"],
            "note": "Add your real Paystack sk_test_... key to apps/api/.env to launch hosted Paystack checkout.",
        }

    async with httpx.AsyncClient(timeout=10.0) as client:
        res = await client.post(
            "https://api.paystack.co/transaction/initialize",
            headers={"Authorization": f"Bearer {settings.paystack_secret_key}"},
            json={
                "email": user.email,
                "amount": int(course["price_kobo"]),
                "currency": "NGN",
                "metadata": {"user_id": user.user_id, "course_id": course["id"]},
            },
        )
    if res.status_code >= 400:
        raise HTTPException(status_code=res.status_code, detail=res.text)
    return res.json()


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

    entry = await sb.record_sandbox_sale(
        paystack_reference=reference,
        learner_id=str(user_id),
        course=course,
        commission_pct=settings.default_platform_commission_pct,
    )
    return {"status": "processed", "ledger_entry_id": entry["id"]}