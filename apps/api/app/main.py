from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1 import admin, auth, certificates, courses, health, media, payments, progress
from app.core.config import get_settings

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version=settings.version,
    description="Python domain engine for AIVERSE: Superadmin Command, RBAC, Anti-Skip FSM, Backblaze B2 HMAC, Paystack Ledger & SHA-256 Certificates.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api/v1")
app.include_router(auth.router, prefix="/api/v1")
app.include_router(admin.router, prefix="/api/v1")
app.include_router(courses.router, prefix="/api/v1")
app.include_router(media.router, prefix="/api/v1")
app.include_router(progress.router, prefix="/api/v1")
app.include_router(payments.router, prefix="/api/v1")
app.include_router(certificates.router, prefix="/api/v1")