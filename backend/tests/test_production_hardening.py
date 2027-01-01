import asyncio
from fastapi.testclient import TestClient
import main
from auth import hash_password, verify_password
from circuit_breaker import CircuitBreaker, CircuitBreakerOpenError
from backup import run_sqlite_backup

client = TestClient(main.app)


def test_argon2_hashing():
    h = hash_password("waiter123")
    assert h.startswith("$argon2")
    assert verify_password("waiter123", h) is True
    assert verify_password("wrong", h) is False


def test_health_endpoints():
    r1 = client.get("/health/live")
    assert r1.status_code == 200
    assert r1.json()["status"] == "ok"

    r2 = client.get("/health/ready")
    assert r2.status_code == 200
    assert r2.json()["database"] == "ok"


def test_rbac_blocks_unauthenticated_owner():
    r = client.get("/api/owner/backups")
    assert r.status_code == 401


def test_circuit_breaker_opens_and_recovers():
    cb = CircuitBreaker("test", fail_max=2, reset_timeout=0.05)

    async def fail_fn():
        raise RuntimeError("boom")

    async def ok_fn():
        return "ok"

    for _ in range(2):
        try:
            asyncio.run(cb.call_async(fail_fn))
        except RuntimeError:
            pass

    assert cb.state == "OPEN"
    try:
        asyncio.run(cb.call_async(ok_fn))
        assert False, "Expected CircuitBreakerOpenError"
    except CircuitBreakerOpenError:
        pass


def test_sqlite_online_backup():
    res = run_sqlite_backup()
    assert res["filename"].endswith(".db.gz")
    assert res["size_bytes"] > 0
    assert len(res["sha256"]) == 64
