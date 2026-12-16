import hashlib
import hmac


def generate_certificate_hash(
    user_id: str,
    course_id: str,
    issued_iso: str,
    signing_secret: str,
) -> str:
    payload = f"aiverse-cert:{user_id}:{course_id}:{issued_iso}".encode("utf-8")
    return hmac.new(signing_secret.encode("utf-8"), payload, hashlib.sha256).hexdigest()


def verify_paystack_signature(raw_body: bytes, signature_header: str, secret_key: str) -> bool:
    if not signature_header or not secret_key:
        return False
    expected = hmac.new(secret_key.encode("utf-8"), raw_body, hashlib.sha512).hexdigest()
    return hmac.compare_digest(expected, signature_header.strip())