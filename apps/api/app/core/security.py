from enum import Enum
from typing import Callable
from fastapi import Depends, Header, HTTPException, status
from pydantic import BaseModel
from app.core.config import Settings, get_settings
from app.services.supabase_client import SupabaseService


class UserRole(str, Enum):
    LEARNER = "learner"
    CREATOR_ADMIN = "creator_admin"
    SUPERADMIN = "superadmin"


class CurrentUser(BaseModel):
    user_id: str
    email: str
    full_name: str = ""
    role: UserRole


async def get_current_user(
    authorization: str | None = Header(default=None),
    x_dev_user_id: str | None = Header(default=None),
    x_dev_role: str | None = Header(default=None),
    settings: Settings = Depends(get_settings),
) -> CurrentUser:
    # 1. Real Supabase Bearer token takes priority
    if authorization and authorization.startswith("Bearer "):
        token = authorization.removeprefix("Bearer ").strip()
        sb = SupabaseService(settings)
        auth_user = await sb.verify_access_token(token)
        user_id = str(auth_user["id"])
        profile = await sb.get_profile(user_id)
        role_str = (profile or {}).get("role", UserRole.LEARNER.value)
        return CurrentUser(
            user_id=user_id,
            email=str(auth_user.get("email", "")),
            full_name=str((profile or {}).get("full_name", "")),
            role=UserRole(role_str),
        )

    # 2. Local dev bypass for Swagger testing without signing in
    if settings.environment == "development" and settings.allow_dev_auth_bypass and x_dev_role:
        try:
            role = UserRole(x_dev_role)
        except ValueError as exc:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid X-Dev-Role. Use learner, creator_admin, or superadmin.",
            ) from exc
        return CurrentUser(
            user_id=x_dev_user_id or "00000000-0000-0000-0000-000000000001",
            email=f"{role.value}@aiverse.local",
            full_name=f"Dev {role.value}",
            role=role,
        )

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Missing Bearer token.",
    )


def require_roles(*allowed_roles: UserRole) -> Callable[[CurrentUser], CurrentUser]:
    def dependency(user: CurrentUser = Depends(get_current_user)) -> CurrentUser:
        if user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Role '{user.role.value}' is not authorized for this resource.",
            )
        return user

    return dependency