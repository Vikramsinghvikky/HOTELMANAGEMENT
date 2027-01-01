import json
import logging
import time
from typing import Any, Optional
from config import REDIS_URL
from circuit_breaker import redis_breaker

logger = logging.getLogger("smartdine.cache")

_redis_client = None
_redis_warned = False
_memory_cache: dict[str, tuple[float, str]] = {}


async def get_redis():
    global _redis_client, _redis_warned
    if not REDIS_URL:
        return None
    if _redis_client is not None:
        return _redis_client
    try:
        import redis.asyncio as aioredis
        _redis_client = aioredis.from_url(
            REDIS_URL,
            socket_connect_timeout=1.0,
            socket_timeout=1.5,
            decode_responses=True,
        )
        return _redis_client
    except Exception as exc:
        if not _redis_warned:
            logger.warning("Redis unavailable (%s) — using in-memory fallback", exc)
            _redis_warned = True
        return None


async def cache_get(key: str) -> tuple[Optional[Any], str]:
    """Returns (value_or_None, 'HIT' | 'MISS' | 'BYPASS')."""
    client = await get_redis()
    if client is not None:
        try:
            raw = await redis_breaker.call_async(client.get, key)
            if raw is not None:
                return json.loads(raw), "HIT"
            return None, "MISS"
        except Exception:
            pass

    entry = _memory_cache.get(key)
    if entry:
        exp, raw = entry
        if time.monotonic() < exp:
            return json.loads(raw), "HIT"
        _memory_cache.pop(key, None)
    return None, "MISS"


async def cache_set(key: str, value: Any, ttl_seconds: int = 300):
    raw = json.dumps(value)
    _memory_cache[key] = (time.monotonic() + ttl_seconds, raw)
    client = await get_redis()
    if client is not None:
        try:
            await redis_breaker.call_async(client.set, key, raw, ex=ttl_seconds)
        except Exception:
            pass


async def cache_invalidate_prefix(prefix: str):
    for k in list(_memory_cache.keys()):
        if k.startswith(prefix):
            _memory_cache.pop(k, None)
    client = await get_redis()
    if client is not None:
        try:
            keys = await redis_breaker.call_async(client.keys, f"{prefix}*")
            if keys:
                await redis_breaker.call_async(client.delete, *keys)
        except Exception:
            pass
