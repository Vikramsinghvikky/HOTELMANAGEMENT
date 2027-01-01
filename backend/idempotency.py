import hashlib
import json
from datetime import datetime, timezone
from typing import Optional
from fastapi import HTTPException
from sqlalchemy.orm import Session
from models import IdempotencyKey


def compute_request_hash(payload: dict) -> str:
    canonical = json.dumps(payload, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def check_idempotency(
    db: Session,
    key: Optional[str],
    scope: str,
    request_hash: str,
) -> Optional[dict]:
    if not key:
        return None
    row = (
        db.query(IdempotencyKey)
        .filter(IdempotencyKey.key == key, IdempotencyKey.scope == scope)
        .first()
    )
    if not row:
        return None
    if row.request_hash != request_hash:
        raise HTTPException(
            status_code=409,
            detail="Idempotency key reused with different payload",
        )
    return {
        "status_code": row.status_code,
        "body": json.loads(row.response_json),
    }


def save_idempotency(
    db: Session,
    key: Optional[str],
    scope: str,
    request_hash: str,
    status_code: int,
    response_body: dict,
):
    if not key:
        return
    existing = db.query(IdempotencyKey).filter(IdempotencyKey.key == key).first()
    if existing:
        return
    db.add(
        IdempotencyKey(
            key=key,
            scope=scope,
            request_hash=request_hash,
            status_code=status_code,
            response_json=json.dumps(response_body),
            created_at=datetime.now(timezone.utc).isoformat(),
        )
    )
    db.commit()
