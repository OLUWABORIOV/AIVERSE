from datetime import datetime, timedelta, timezone
from typing import Any
import httpx
from fastapi import HTTPException, status
from app.core.config import Settings


class SupabaseService:
    def __init__(self, settings: Settings) -> None:
        self.base_url = settings.supabase_url.rstrip("/")
        self.anon_key = settings.supabase_anon_key
        self.secret_key = settings.supabase_service_role_key

    def _check_configured(self) -> None:
        if not self.base_url or not self.secret_key:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Supabase credentials are not configured in apps/api/.env",
            )

    def _service_headers(self) -> dict[str, str]:
        headers = {
            "apikey": self.secret_key,
            "Content-Type": "application/json",
            "Prefer": "return=representation",
        }
        if self.secret_key.startswith("eyJ"):
            headers["Authorization"] = f"Bearer {self.secret_key}"
        return headers

    async def _get(self, table: str, params: dict[str, str]) -> list[dict[str, Any]]:
        self._check_configured()
        async with httpx.AsyncClient(timeout=10.0) as client:
            res = await client.get(
                f"{self.base_url}/rest/v1/{table}",
                params=params,
                headers=self._service_headers(),
            )
        if res.status_code >= 400:
            raise HTTPException(status_code=res.status_code, detail=res.text)
        return res.json()

    async def verify_access_token(self, access_token: str) -> dict[str, Any]:
        self._check_configured()
        async with httpx.AsyncClient(timeout=10.0) as client:
            res = await client.get(
                f"{self.base_url}/auth/v1/user",
                headers={
                    "apikey": self.anon_key or self.secret_key,
                    "Authorization": f"Bearer {access_token}",
                },
            )
        if res.status_code != 200:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired Supabase session token.",
            )
        return res.json()

    async def get_profile(self, user_id: str) -> dict[str, Any] | None:
        rows = await self._get("profiles", {"id": f"eq.{user_id}", "select": "*"})
        return rows[0] if rows else None

    async def list_profiles(self) -> list[dict[str, Any]]:
        return await self._get("profiles", {"select": "*", "order": "created_at.desc"})

    async def update_user_role(self, user_id: str, new_role: str) -> dict[str, Any]:
        self._check_configured()
        async with httpx.AsyncClient(timeout=10.0) as client:
            res = await client.patch(
                f"{self.base_url}/rest/v1/profiles",
                params={"id": f"eq.{user_id}"},
                headers=self._service_headers(),
                json={"role": new_role},
            )
        if res.status_code >= 400 or not res.json():
            raise HTTPException(status_code=404, detail="Profile not found.")
        return res.json()[0]

    async def upsert_creator_application(self, payload: dict[str, Any]) -> dict[str, Any]:
        self._check_configured()
        headers = self._service_headers()
        headers["Prefer"] = "resolution=merge-duplicates,return=representation"
        async with httpx.AsyncClient(timeout=10.0) as client:
            res = await client.post(
                f"{self.base_url}/rest/v1/creator_applications",
                params={"on_conflict": "user_id"},
                headers=headers,
                json=payload,
            )
        if res.status_code >= 400:
            raise HTTPException(status_code=res.status_code, detail=res.text)
        rows = res.json()
        return rows[0] if rows else payload

    async def list_creator_applications(self) -> list[dict[str, Any]]:
        return await self._get(
            "creator_applications",
            {
                "select": "*,profiles!creator_applications_user_id_fkey(full_name,email,role)",
                "order": "created_at.desc",
            },
        )

    async def review_creator_application(
        self, app_id: str, reviewer_id: str, approve: bool, commission_pct: float = 25.0
    ) -> dict[str, Any]:
        self._check_configured()
        new_status = "approved" if approve else "rejected"
        async with httpx.AsyncClient(timeout=10.0) as client:
            res = await client.patch(
                f"{self.base_url}/rest/v1/creator_applications",
                params={"id": f"eq.{app_id}"},
                headers=self._service_headers(),
                json={
                    "status": new_status,
                    "platform_commission_pct": commission_pct,
                    "reviewed_by": reviewer_id,
                    "reviewed_at": datetime.now(timezone.utc).isoformat(),
                },
            )
            if res.status_code >= 400 or not res.json():
                raise HTTPException(status_code=404, detail="Application not found.")
            app_row = res.json()[0]

            if approve and app_row["user_id"] != reviewer_id:
                await client.patch(
                    f"{self.base_url}/rest/v1/profiles",
                    params={"id": f"eq.{app_row['user_id']}"},
                    headers=self._service_headers(),
                    json={"role": "creator_admin"},
                )
        return app_row

    async def list_courses(self) -> list[dict[str, Any]]:
        return await self._get("courses", {"select": "*", "order": "created_at.desc"})

    async def create_course(self, payload: dict[str, Any]) -> dict[str, Any]:
        self._check_configured()
        async with httpx.AsyncClient(timeout=10.0) as client:
            res = await client.post(
                f"{self.base_url}/rest/v1/courses",
                headers=self._service_headers(),
                json=payload,
            )
        if res.status_code >= 400:
            raise HTTPException(status_code=res.status_code, detail=res.text)
        return res.json()[0]

    async def update_course_status(self, course_id: str, new_status: str) -> dict[str, Any]:
        self._check_configured()
        async with httpx.AsyncClient(timeout=10.0) as client:
            res = await client.patch(
                f"{self.base_url}/rest/v1/courses",
                params={"id": f"eq.{course_id}"},
                headers=self._service_headers(),
                json={"status": new_status},
            )
        if res.status_code >= 400 or not res.json():
            raise HTTPException(status_code=404, detail="Course not found.")
        return res.json()[0]

    async def list_live_classes(self) -> list[dict[str, Any]]:
        return await self._get("live_classes", {"select": "*", "order": "starts_at.asc"})

    async def create_live_class(self, payload: dict[str, Any]) -> dict[str, Any]:
        self._check_configured()
        async with httpx.AsyncClient(timeout=10.0) as client:
            res = await client.post(
                f"{self.base_url}/rest/v1/live_classes",
                headers=self._service_headers(),
                json=payload,
            )
        if res.status_code >= 400:
            raise HTTPException(status_code=res.status_code, detail=res.text)
        return res.json()[0]

    async def list_payout_ledger(self) -> list[dict[str, Any]]:
        return await self._get("payout_ledger", {"select": "*", "order": "created_at.desc"})

    async def record_sandbox_sale(
        self,
        paystack_reference: str,
        learner_id: str,
        course: dict[str, Any],
        commission_pct: float,
    ) -> dict[str, Any]:
        """Writes an idempotent sandbox transaction + double-entry commission split into Supabase."""
        self._check_configured()
        gross_kobo = max(int(course["price_kobo"]), 500_000)  # min ₦5,000 for demo
        # Nigerian Paystack local fee: 1.5% + ₦100 (capped at ₦2,000)
        gateway_fee_kobo = min(int(gross_kobo * 0.015) + 10_000, 200_000)
        distributable = gross_kobo - gateway_fee_kobo
        platform_fee_kobo = int(round(distributable * (commission_pct / 100.0)))
        creator_net_kobo = distributable - platform_fee_kobo
        now = datetime.now(timezone.utc)
        eligible_at = now + timedelta(days=7)

        async with httpx.AsyncClient(timeout=10.0) as client:
            tx_res = await client.post(
                f"{self.base_url}/rest/v1/transactions",
                headers=self._service_headers(),
                json={
                    "paystack_reference": paystack_reference,
                    "learner_id": learner_id,
                    "course_id": course["id"],
                    "gross_kobo": gross_kobo,
                    "gateway_fee_kobo": gateway_fee_kobo,
                    "status": "paid",
                    "paid_at": now.isoformat(),
                },
            )
            if tx_res.status_code >= 400:
                raise HTTPException(status_code=tx_res.status_code, detail=tx_res.text)
            tx_row = tx_res.json()[0]

            ledger_res = await client.post(
                f"{self.base_url}/rest/v1/payout_ledger",
                headers=self._service_headers(),
                json={
                    "transaction_id": tx_row["id"],
                    "creator_id": course["creator_id"],
                    "course_id": course["id"],
                    "gross_kobo": gross_kobo,
                    "gateway_fee_kobo": gateway_fee_kobo,
                    "platform_commission_pct": commission_pct,
                    "platform_fee_kobo": platform_fee_kobo,
                    "creator_net_kobo": creator_net_kobo,
                    "eligible_at": eligible_at.isoformat(),
                },
            )
            if ledger_res.status_code >= 400:
                raise HTTPException(status_code=ledger_res.status_code, detail=ledger_res.text)
            return ledger_res.json()[0]