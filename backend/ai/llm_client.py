import json
import logging
import httpx
from config import LLM_API_KEY, LLM_MODEL, LLM_PROVIDER
from circuit_breaker import CircuitBreaker

logger = logging.getLogger("smartdine.llm")
llm_breaker = CircuitBreaker("llm_api", fail_max=4, reset_timeout=45.0)


async def call_llm_json(system_prompt: str, user_prompt: str) -> dict:
    """Call Groq or Gemini REST API with CircuitBreaker & 12s timeout; return {mode, data}."""
    if not LLM_API_KEY:
        return {"mode": "rule_fallback", "data": None}

    async def _do_call():
        timeout = httpx.Timeout(connect=2.0, read=12.0, write=5.0, pool=2.0)
        async with httpx.AsyncClient(timeout=timeout) as client:
            if LLM_PROVIDER == "gemini":
                model = LLM_MODEL or "gemini-2.0-flash"
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={LLM_API_KEY}"
                resp = await client.post(
                    url,
                    json={
                        "contents": [{"parts": [{"text": f"{system_prompt}\n\n{user_prompt}"}]}],
                        "generationConfig": {"responseMimeType": "application/json", "temperature": 0.3},
                    },
                )
                resp.raise_for_status()
                text = resp.json()["candidates"][0]["content"]["parts"][0]["text"]
                return json.loads(text)
            else:
                url = "https://api.groq.com/openai/v1/chat/completions"
                resp = await client.post(
                    url,
                    headers={"Authorization": f"Bearer {LLM_API_KEY}"},
                    json={
                        "model": LLM_MODEL or "openai/gpt-oss-20b",
                        "messages": [
                            {"role": "system", "content": system_prompt},
                            {"role": "user", "content": user_prompt},
                        ],
                        "response_format": {"type": "json_object"},
                        "temperature": 0.3,
                    },
                )
                resp.raise_for_status()
                text = resp.json()["choices"][0]["message"]["content"]
                return json.loads(text)

    try:
        data = await llm_breaker.call_async(_do_call)
        return {"mode": "llm", "data": data}
    except Exception as exc:
        logger.warning("LLM call failed (%s), falling back to rule engine", exc)
        return {"mode": "rule_fallback", "data": None}
