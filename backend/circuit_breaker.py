import logging
import time
from typing import Any, Callable, Coroutine

logger = logging.getLogger("smartdine.circuit_breaker")


class CircuitBreakerOpenError(Exception):
    pass


class CircuitBreaker:
    def __init__(self, name: str, fail_max: int = 5, reset_timeout: float = 30.0):
        self.name = name
        self.fail_max = fail_max
        self.reset_timeout = reset_timeout
        self.state = "CLOSED"  # CLOSED | OPEN | HALF_OPEN
        self.failure_count = 0
        self.opened_at: float | None = None
        self.last_error: str | None = None

    def _check_state(self):
        if self.state == "OPEN":
            if self.opened_at and (time.monotonic() - self.opened_at) >= self.reset_timeout:
                self.state = "HALF_OPEN"
                logger.info("CircuitBreaker[%s] -> HALF_OPEN", self.name)
            else:
                raise CircuitBreakerOpenError(f"CircuitBreaker '{self.name}' is OPEN")

    def record_success(self):
        if self.state != "CLOSED":
            logger.info("CircuitBreaker[%s] -> CLOSED", self.name)
        self.state = "CLOSED"
        self.failure_count = 0
        self.opened_at = None
        self.last_error = None

    def record_failure(self, exc: Exception):
        self.failure_count += 1
        self.last_error = str(exc)
        if self.state == "HALF_OPEN" or self.failure_count >= self.fail_max:
            self.state = "OPEN"
            self.opened_at = time.monotonic()
            logger.warning("CircuitBreaker[%s] -> OPEN (%s)", self.name, exc)

    async def call_async(self, fn: Callable[..., Coroutine[Any, Any, Any]], *args, **kwargs):
        self._check_state()
        try:
            res = await fn(*args, **kwargs)
            self.record_success()
            return res
        except Exception as exc:
            self.record_failure(exc)
            raise

    def state_dict(self) -> dict:
        return {
            "name": self.name,
            "state": self.state,
            "failure_count": self.failure_count,
            "last_error": self.last_error,
        }


redis_breaker = CircuitBreaker("redis", fail_max=5, reset_timeout=30.0)
vpn_breaker = CircuitBreaker("vpn_lookup", fail_max=5, reset_timeout=30.0)
webhook_breaker = CircuitBreaker("webhook", fail_max=5, reset_timeout=30.0)
