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
        # Modern sb_secret_ keys authenticate strictly via `apikey`.
        # Legacy JWT service_role keys (eyJ...) also use Authorization: Bearer.
        if self.secret_key.startswith("eyJ"):
            headers["Authorization"] = f"Bearer {self.secret_key}"
        return headers

    async def verify_access_token(self, access_token: str) -> dict[str, Any]:
        """Validates any Supabase JWT (legacy HS256 or modern ECC) via /auth/v1/user."""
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
        self._check_configured()
        async with httpx.AsyncClient(timeout=10.0) as client:
            res = await client.get(
                f"{self.base_url}/rest/v1/profiles",
                params={"id": f"eq.{user_id}", "select": "*"},
                headers=self._service_headers(),
            )
        if res.status_code >= 400:
            raise HTTPException(status_code=res.status_code, detail=res.text)
        rows = res.json()
        return rows[0] if rows else None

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
        self._check_configured()
        async with httpx.AsyncClient(timeout=10.0) as client:
            res = await client.get(
                f"{self.base_url}/rest/v1/creator_applications",
                params={
                    "select": "*,profiles!creator_applications_user_id_fkey(full_name,email,role)",
                    "order": "created_at.desc",
                },
                headers=self._service_headers(),
            )
        if res.status_code >= 400:
            raise HTTPException(status_code=res.status_code, detail=res.text)
        return res.json()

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
                },
            )
            if res.status_code >= 400 or not res.json():
                raise HTTPException(status_code=404, detail="Application not found.")
            app_row = res.json()[0]

            if approve:
                await client.patch(
                    f"{self.base_url}/rest/v1/profiles",
                    params={"id": f"eq.{app_row['user_id']}"},
                    headers=self._service_headers(),
                    json={"role": "creator_admin"},
                )
        return app_row