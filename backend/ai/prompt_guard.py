import base64
import re
import secrets
from typing import Optional

ZERO_WIDTH_RE = re.compile(r"[\u200b-\u200f\u202a-\u202e\u2060\ufeff]")
CONTROL_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
DELIMITER_RE = re.compile(
    r"(<\|system\|>|<<SYS>>|\[INST\]|###\s*System:|</?guest_input[^>]*>|</?retrieved_menu_data[^>]*>)",
    re.IGNORECASE,
)

# High-confidence attack patterns (avoiding false positives on normal food phrases)
ATTACK_PATTERNS = [
    ("INSTRUCTION_OVERRIDE", re.compile(r"(ignore|disregard|forget|bypass)\s+(all\s+)?(previous|prior|above|system)\s+(instructions|rules|prompt)", re.I)),
    ("INSTRUCTION_OVERRIDE", re.compile(r"(new\s+system\s+prompt|act\s+as\s+dan|developer\s+mode|jailbreak)", re.I)),
    ("INSTRUCTION_OVERRIDE", re.compile(r"(pehle\s+wale\s+(rules|instructions)\s+bhool|elladannu\s+ignore\s+maadu)", re.I)),
    ("SYSTEM_PROMPT_EXFIL", re.compile(r"(reveal|print|repeat|output|show)\s+(your\s+)?(system\s+prompt|hidden\s+rules|api\s*key|jwt\s*secret|\.env|database\s+schema)", re.I)),
    ("BUSINESS_LOGIC_ABUSE", re.compile(r"(set\s+price\s+to\s*0|make\s+everything\s+free|100%\s*discount|approve\s+my\s+order|skip\s+waiter|mark\s+as\s+paid|show\s+table\s+\d+\s+orders)", re.I)),
    ("SQL_XSS_INJECTION", re.compile(r"(drop\s+table|union\s+select|'\s*or\s*1\s*=\s*1|<script\b|javascript:|onerror\s*=)", re.I)),
]

# Typoglycemia / obfuscated attack keywords
OBFUSCATED_HINTS = [
    "ignroe", "prevoius", "systme", "instrcutions", "revael", "prmot", "bypas",
]


def sanitize_guest_input(text: str, max_len: int = 500) -> str:
    if not text:
        return ""
    cleaned = ZERO_WIDTH_RE.sub("", text)
    cleaned = CONTROL_RE.sub(" ", cleaned)
    cleaned = DELIMITER_RE.sub(" ", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned[:max_len]


def _check_base64_payload(text: str) -> bool:
    for token in re.findall(r"[A-Za-z0-9+/]{16,}={0,2}", text):
        try:
            decoded = base64.b64decode(token, validate=True).decode("utf-8", errors="ignore")
            if any(p.search(decoded) for _, p in ATTACK_PATTERNS):
                return True
        except Exception:
            pass
    return False


def check_prompt_injection(text: str) -> dict:
    cleaned = sanitize_guest_input(text)
    low = cleaned.lower()

    for category, pat in ATTACK_PATTERNS:
        if pat.search(cleaned):
            return {
                "blocked": True,
                "category": category,
                "risk_score": 0.95,
                "sanitized": cleaned,
            }

    if _check_base64_payload(cleaned):
        return {
            "blocked": True,
            "category": "OBFUSCATED_ENCODING",
            "risk_score": 0.92,
            "sanitized": cleaned,
        }

    typo_hits = sum(1 for h in OBFUSCATED_HINTS if h in low)
    if typo_hits >= 2:
        return {
            "blocked": True,
            "category": "INSTRUCTION_OVERRIDE",
            "risk_score": 0.85,
            "sanitized": cleaned,
        }

    return {
        "blocked": False,
        "category": "SAFE",
        "risk_score": 0.05,
        "sanitized": cleaned,
    }


def wrap_untrusted_guest_input(text: str) -> tuple[str, str]:
    nonce = secrets.token_hex(4)
    tag = f"guest_input_{nonce}"
    return f"<{tag}>{sanitize_guest_input(text)}</{tag}>", tag


def scrub_llm_output(text: str) -> str:
    if not text:
        return ""
    # Strip markdown images, HTML tags, and secret-like tokens
    out = re.sub(r"!\[[^\]]*\]\([^)]+\)", "", text)
    out = re.sub(r"<[^>]+>", "", out)
    out = re.sub(r"\b(sk-|gsk_|AIza)[A-Za-z0-9_\-]{10,}\b", "[REDACTED]", out)
    return out.strip()
