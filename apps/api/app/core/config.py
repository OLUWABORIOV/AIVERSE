from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "AIVERSE Core API"
    version: str = "0.3.0"
    environment: str = "development"
    allow_dev_auth_bypass: bool = True
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    frontend_base_url: str = "https://aiverse-gamma.vercel.app"

    supabase_url: str = ""
    supabase_anon_key: str = ""
    supabase_service_role_key: str = ""
    supabase_jwt_secret: str = "dev-only-jwt-secret"

    b2_bucket_name: str = "aiverse-media-vault"
    media_cdn_base_url: str = "https://media.aiverse.app"
    media_hmac_secret: str = "dev-only-hmac-secret-replace-in-prod"
    media_token_ttl_seconds: int = 900

    paystack_secret_key: str = "sk_test_replace_me"
    default_platform_commission_pct: float = 25.0

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()