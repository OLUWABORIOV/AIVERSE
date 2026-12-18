import hashlib
import hmac
import json
from fastapi.testclient import TestClient
from app.core.config import Settings, get_settings
from app.main import app
from app.services.certificates import generate_certificate_hash, verify_paystack_signature
from app.services.supabase_client import SupabaseService, calculate_paystack_fee_kobo


def test_paystack_hmac_sha512_verification():
    body = b'{"event":"charge.success","data":{"reference":"REF-123"}}'
    secret = "sk_test_secret_123"
    valid_sig = hmac.new(secret.encode(), body, hashlib.sha512).hexdigest()
    assert verify_paystack_signature(body, valid_sig, secret)
    assert not verify_paystack_signature(body, "tampered-sig", secret)


def test_certificate_sha256_hash_is_deterministic_and_64_hex():
    h1 = generate_certificate_hash("u1", "c1", "2026-12-16T00:00:00Z", "secret")
    h2 = generate_certificate_hash("u1", "c1", "2026-12-16T00:00:00Z", "secret")
    h3 = generate_certificate_hash("u2", "c1", "2026-12-16T00:00:00Z", "secret")
    assert len(h1) == 64
    assert h1 == h2
    assert h1 != h3


def test_calculate_paystack_fee_kobo():
    # Under ₦2,500: ₦100 flat fee is waived -> 1.5% of ₦2,000 (200_000 kobo) = 3,000 kobo
    assert calculate_paystack_fee_kobo(200_000) == 3_000
    # ₦5,000 (500_000 kobo): 1.5% (7,500) + ₦100 (10,000) = 17,500 kobo
    assert calculate_paystack_fee_kobo(500_000) == 17_500
    # ₦200,000 (20_000_000 kobo): capped at ₦2,000 (200_000 kobo)
    assert calculate_paystack_fee_kobo(20_000_000) == 200_000


def test_free_course_checkout_creates_enrollment(monkeypatch):
    courses = [
        {
            "id": "course-free-1",
            "slug": "ai-book-creation",
            "title": "Create Your First AI Book",
            "creator_id": "creator-1",
            "price_kobo": 0,
        }
    ]
    enrollments: list[dict] = []

    async def fake_list_courses(self):
        return courses

    async def fake_ensure_enrollment(self, user_id: str, course_id: str):
        row = {"id": "enr-1", "user_id": user_id, "course_id": course_id, "status": "active"}
        enrollments.append(row)
        return row

    monkeypatch.setattr(SupabaseService, "list_courses", fake_list_courses)
    monkeypatch.setattr(SupabaseService, "ensure_enrollment", fake_ensure_enrollment)
    app.dependency_overrides[get_settings] = lambda: Settings(
        environment="development",
        allow_dev_auth_bypass=True,
    )

    try:
        client = TestClient(app)
        res = client.post(
            "/api/v1/payments/checkout/initialize",
            headers={"X-Dev-Role": "learner", "X-Dev-User-Id": "learner-1"},
            json={"course_id": "course-free-1"},
        )
        assert res.status_code == 200
        body = res.json()
        assert body["free"] is True
        assert body["enrolled"] is True
        assert body["course_slug"] == "ai-book-creation"
        assert len(enrollments) == 1
    finally:
        app.dependency_overrides.clear()


def test_paid_checkout_uses_real_price_and_callback_url(monkeypatch):
    courses = [
        {
            "id": "course-4k",
            "slug": "ai-for-schools",
            "title": "AI for Schools",
            "creator_id": "creator-1",
            "price_kobo": 400_000,  # ₦4,000 (below old ₦5,000 floor)
        }
    ]
    captured_payload: dict = {}

    async def fake_list_courses(self):
        return courses

    class FakeResponse:
        status_code = 200

        def json(self):
            return {
                "status": True,
                "data": {
                    "authorization_url": "https://checkout.paystack.com/test123",
                    "reference": "ref-4k",
                },
            }

    class FakeAsyncClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

        async def post(self, url, headers=None, json=None):
            captured_payload["url"] = url
            captured_payload["json"] = json
            return FakeResponse()

    monkeypatch.setattr(SupabaseService, "list_courses", fake_list_courses)
    monkeypatch.setattr("app.api.v1.payments.httpx.AsyncClient", FakeAsyncClient)
    app.dependency_overrides[get_settings] = lambda: Settings(
        environment="development",
        allow_dev_auth_bypass=True,
        paystack_secret_key="sk_test_real_key_for_unit_test",
        frontend_base_url="https://aiverse-gamma.vercel.app",
    )

    try:
        client = TestClient(app)
        res = client.post(
            "/api/v1/payments/checkout/initialize",
            headers={"X-Dev-Role": "learner", "X-Dev-User-Id": "learner-1"},
            json={"course_id": "course-4k"},
        )
        assert res.status_code == 200
        assert captured_payload["json"]["amount"] == 400_000
        assert (
            captured_payload["json"]["callback_url"]
            == "https://aiverse-gamma.vercel.app/courses/ai-for-schools"
        )
    finally:
        app.dependency_overrides.clear()


def test_webhook_idempotency_and_verify_endpoint(monkeypatch):
    courses = [
        {
            "id": "course-4k",
            "slug": "ai-for-schools",
            "title": "AI for Schools",
            "creator_id": "creator-1",
            "price_kobo": 400_000,
        }
    ]
    seen_refs: dict[str, dict] = {}
    enrollments: dict[tuple[str, str], dict] = {}

    async def fake_list_courses(self):
        return courses

    async def fake_get_commission(self, creator_id: str, default_pct: float):
        return 25.0

    async def fake_record_paid_enrollment(
        self,
        paystack_reference: str,
        learner_id: str,
        course: dict,
        commission_pct: float,
        paid_amount_kobo: int | None = None,
    ):
        already = paystack_reference in seen_refs
        if not already:
            seen_refs[paystack_reference] = {
                "id": f"tx-{paystack_reference}",
                "gross_kobo": paid_amount_kobo or course["price_kobo"],
            }
        enr = {
            "id": f"enr-{learner_id}-{course['id']}",
            "user_id": learner_id,
            "course_id": course["id"],
            "status": "active",
        }
        enrollments[(learner_id, course["id"])] = enr
        return {
            "already_processed": already,
            "transaction": seen_refs[paystack_reference],
            "ledger_entry": {"id": f"led-{paystack_reference}"},
            "enrollment": enr,
        }

    class FakeVerifyResponse:
        status_code = 200

        def json(self):
            return {
                "status": True,
                "data": {
                    "status": "success",
                    "reference": "PAY-REF-999",
                    "amount": 400_000,
                    "metadata": {"user_id": "learner-1", "course_id": "course-4k"},
                },
            }

    class FakeAsyncClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

        async def get(self, url, headers=None):
            return FakeVerifyResponse()

    secret = "sk_test_real_key_for_unit_test"
    monkeypatch.setattr(SupabaseService, "list_courses", fake_list_courses)
    monkeypatch.setattr(SupabaseService, "get_creator_commission_pct", fake_get_commission)
    monkeypatch.setattr(SupabaseService, "record_paid_enrollment", fake_record_paid_enrollment)
    monkeypatch.setattr("app.api.v1.payments.httpx.AsyncClient", FakeAsyncClient)
    app.dependency_overrides[get_settings] = lambda: Settings(
        environment="development",
        allow_dev_auth_bypass=True,
        paystack_secret_key=secret,
    )

    try:
        client = TestClient(app)
        payload = json.dumps(
            {
                "event": "charge.success",
                "data": {
                    "reference": "PAY-REF-999",
                    "amount": 400_000,
                    "metadata": {"user_id": "learner-1", "course_id": "course-4k"},
                },
            }
        ).encode("utf-8")
        sig = hmac.new(secret.encode("utf-8"), payload, hashlib.sha512).hexdigest()

        # First webhook creates enrollment & ledger
        r1 = client.post(
            "/api/v1/payments/paystack/webhook",
            content=payload,
            headers={"X-Paystack-Signature": sig, "Content-Type": "application/json"},
        )
        assert r1.status_code == 200
        assert r1.json()["status"] == "processed"
        assert ("learner-1", "course-4k") in enrollments

        # Duplicate webhook is idempotent
        r2 = client.post(
            "/api/v1/payments/paystack/webhook",
            content=payload,
            headers={"X-Paystack-Signature": sig, "Content-Type": "application/json"},
        )
        assert r2.status_code == 200
        assert r2.json()["status"] == "already_processed"

        # Returning learner verifies reference cleanly
        r3 = client.get(
            "/api/v1/payments/verify/PAY-REF-999",
            headers={"X-Dev-Role": "learner", "X-Dev-User-Id": "learner-1"},
        )
        assert r3.status_code == 200
        assert r3.json()["verified"] is True
        assert r3.json()["already_processed"] is True
        assert r3.json()["course_slug"] == "ai-for-schools"
    finally:
        app.dependency_overrides.clear()
