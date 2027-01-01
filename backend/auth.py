import os
from datetime import datetime, timedelta, timezone
from typing import Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
from pwdlib import PasswordHash
from config import JWT_SECRET_KEY, JWT_ALGORITHM, JWT_EXPIRE_HOURS

password_hash = PasswordHash.recommended()
bearer_scheme = HTTPBearer(auto_error=False)


def hash_password(password: str) -> str:
    return password_hash.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return password_hash.verify(plain_password, hashed_password)
    except Exception:
        return False


def verify_and_update_password(plain_password: str, hashed_password: str) -> tuple[bool, Optional[str]]:
    """Verify password and return (is_valid, new_argon2_hash_if_rehash_needed)."""
    try:
        if hasattr(password_hash, "verify_and_update"):
            return password_hash.verify_and_update(plain_password, hashed_password)
        ok = password_hash.verify(plain_password, hashed_password)
        return ok, None
    except Exception:
        return False, None


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (expires_delta or timedelta(hours=JWT_EXPIRE_HOURS))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)


def require_role(*roles):
    allowed_roles = set()
    for r in roles:
        if isinstance(r, (list, tuple, set)):
            allowed_roles.update(r)
        elif r is not None:
            allowed_roles.add(r)

    def role_checker(
        credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    ):
        if credentials is None or not credentials.credentials:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Missing authentication token",
            )
        try:
            payload = jwt.decode(
                credentials.credentials, JWT_SECRET_KEY, algorithms=[JWT_ALGORITHM]
            )
            role = payload.get("role")
            if role not in allowed_roles:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=f"Access denied for role '{role}'",
                )
            return payload
        except JWTError:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired token",
            )

    return role_checker
