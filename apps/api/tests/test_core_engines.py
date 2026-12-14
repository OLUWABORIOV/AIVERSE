from app.services.antiskip import LessonState, evaluate_lesson_state, merge_watched_intervals
from app.services.media_signer import (
    compute_content_sha256,
    mint_signed_hls_url,
    verify_hls_signature,
)


def test_scrubbing_to_end_cannot_unlock_checkpoint():
    # Learner watches 0-5s, then scrubs directly to 595-600s of a 10-min video
    merged, pct = merge_watched_intervals([(0, 5), (595, 600)], duration_sec=600)
    assert merged == [(0, 5), (595, 600)]
    assert pct < 2.0
    assert evaluate_lesson_state(pct, quiz_passed=True) == LessonState.IN_PROGRESS


def test_verified_watch_plus_quiz_unlocks_next_lesson():
    merged, pct = merge_watched_intervals([(0, 200), (195, 420), (418, 540)], duration_sec=600)
    assert merged == [(0, 540)]
    assert pct == 90.0
    assert evaluate_lesson_state(pct, quiz_passed=False) == LessonState.CHECKPOINT_READY
    assert evaluate_lesson_state(pct, quiz_passed=True) == LessonState.COMPLETED


def test_b2_hmac_token_validates_and_rejects_expiry_or_tampering():
    digest = compute_content_sha256(b"sample-video-bytes")
    assert len(digest) == 64

    lease = mint_signed_hls_url(
        cdn_base_url="https://media.aiverse.app",
        content_sha256=digest,
        user_id="learner-123",
        lesson_id="lesson-01",
        signing_secret="super-secret-key",
        ttl_seconds=900,
        now_ts=1_700_000_000,
    )

    assert verify_hls_signature(
        object_prefix=str(lease["object_prefix"]),
        user_id="learner-123",
        lesson_id="lesson-01",
        expires_at=int(lease["expires_at"]),
        provided_sig=str(lease["signature"]),
        signing_secret="super-secret-key",
        now_ts=1_700_000_500,
    )

    # Expired after TTL
    assert not verify_hls_signature(
        object_prefix=str(lease["object_prefix"]),
        user_id="learner-123",
        lesson_id="lesson-01",
        expires_at=int(lease["expires_at"]),
        provided_sig=str(lease["signature"]),
        signing_secret="super-secret-key",
        now_ts=1_700_001_000,
    )

    # Tampered user_id
    assert not verify_hls_signature(
        object_prefix=str(lease["object_prefix"]),
        user_id="attacker-999",
        lesson_id="lesson-01",
        expires_at=int(lease["expires_at"]),
        provided_sig=str(lease["signature"]),
        signing_secret="super-secret-key",
        now_ts=1_700_000_500,
    )
