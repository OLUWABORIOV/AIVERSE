import hashlib
import hmac
import time
from urllib.parse import urlencode


def compute_content_sha256(data: bytes) -> str:
    """Content-addressed SHA-256 key for private Backblaze B2 media storage."""
    return hashlib.sha256(data).hexdigest()


def build_b2_hls_prefix(content_sha256: str) -> str:
    return f"/v1/{content_sha256}"


def mint_signed_hls_url(
    cdn_base_url: str,
    content_sha256: str,
    user_id: str,
    lesson_id: str,
    signing_secret: str,
    ttl_seconds: int = 900,
    now_ts: int | None = None,
) -> dict[str, str | int]:
    """
    Mints a short-lived HMAC-SHA256 signed HLS manifest URL validated by
    the Cloudflare Edge Worker before fetching chunks from private Backblaze B2.
    """
    current_ts = int(now_ts if now_ts is not None else time.time())
    expires_at = current_ts + ttl_seconds
    object_prefix = build_b2_hls_prefix(content_sha256)
    payload = f"{object_prefix}:{user_id}:{lesson_id}:{expires_at}".encode("utf-8")
    signature = hmac.new(
        signing_secret.encode("utf-8"),
        payload,
        hashlib.sha256,
    ).hexdigest()

    query = urlencode(
        {
            "uid": user_id,
            "lid": lesson_id,
            "exp": expires_at,
            "sig": signature,
        }
    )
    base = cdn_base_url.rstrip("/")
    return {
        "manifest_url": f"{base}{object_prefix}/master.m3u8?{query}",
        "expires_at": expires_at,
        "object_prefix": object_prefix,
        "signature": signature,
    }


def verify_hls_signature(
    object_prefix: str,
    user_id: str,
    lesson_id: str,
    expires_at: int,
    provided_sig: str,
    signing_secret: str,
    now_ts: int | None = None,
) -> bool:
    current_ts = int(now_ts if now_ts is not None else time.time())
    if current_ts > expires_at:
        return False

    payload = f"{object_prefix}:{user_id}:{lesson_id}:{expires_at}".encode("utf-8")
    expected_sig = hmac.new(
        signing_secret.encode("utf-8"),
        payload,
        hashlib.sha256,
    ).hexdigest()
    return hmac.compare_digest(expected_sig, provided_sig)
