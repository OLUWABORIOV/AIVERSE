import hashlib
import hmac
from app.services.certificates import generate_certificate_hash, verify_paystack_signature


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