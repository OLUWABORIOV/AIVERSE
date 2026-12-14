from enum import Enum
from typing import Callable
import jwt
from fastapi import Depends, Header, HTTPException, status
from pydantic import BaseModel
from app.core.config import Settings, get_settings


class UserRole(str, Enum):
    LEARNER = "learner"
    CREATOR_ADMIN = "creator_admin"
    SUPERADMIN = "superadmin"


class CurrentUser(BaseModel):
    user_id: str
    email: str
    role: UserRole


def get_current_user(
    authorization: str | None = Header(default=None),
    x_dev_user_id: str | None = Header(default=None),
    x_dev_role: str | None = Header(default=None),
    settings: Settings = Depends(get_settings),
) -> CurrentUser:
    # Local development header shortcut for testing all 3 roles in Swagger UI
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
            role=role,
        )

    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing Bearer token.",
        )

    token = authorization.removeprefix("Bearer ").strip()
    try:
        payload = jwt.decode(
            token,
            settings.supabase_jwt_secret,
            algorithms=["HS256"],
            options={"verify_aud": False},
        )
        role_value = payload.get("app_metadata", {}).get("role", UserRole.LEARNER.value)
        return CurrentUser(
            user_id=str(payload["sub"]),
            email=str(payload.get("email", "")),
            role=UserRole(role_value),
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token.",
        ) from exc


def require_roles(*allowed_roles: UserRole) -> Callable[[CurrentUser], CurrentUser]:
    def dependency(user: CurrentUser = Depends(get_current_user)) -> CurrentUser:
        if user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Role '{user.role.value}' is not authorized for this resource.",
            )
        return user

    return dependency
