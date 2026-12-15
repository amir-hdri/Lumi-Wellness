from collections import defaultdict
from datetime import datetime, timedelta, timezone
from typing import Optional
import hashlib
import hmac
import secrets
import time

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
import jwt
from jwt import InvalidTokenError
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models import User
# Re-exported: the routers and schemas import these from here.
from app.normalization import (
    NATIONAL_ID_INVALID_MESSAGE,
    NATIONAL_ID_LENGTH,
    is_valid_national_id,
    normalize_digits,
    normalize_national_id,
)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
# `auto_error=False` so a missing Authorization header becomes our own 401
# (below) instead of Starlette's 403 — a 403 tells the client "stay signed in",
# which is the wrong branch for its refresh interceptor.
security = HTTPBearer(auto_error=False)

# Password reset grants live for 30 minutes and are single use.
PASSWORD_RESET_TTL_MINUTES = 30

# Simple in-memory rate limiter for login (per-IP and per-account)
_rate_limit_store: dict[str, list[float]] = defaultdict(list)
_rate_limit_last_sweep: float = 0.0
# Below this many buckets the sweep is skipped: it costs more than it saves.
_RATE_LIMIT_SWEEP_FLOOR = 512


def normalize_phone(raw: str) -> str:
    """Normalize Iranian phone numbers to standard 11-digit 09xxxxxxxxx format."""
    digits = normalize_digits(raw)
    digits = "".join(c for c in digits if c.isdigit())
    if digits.startswith("0098") and len(digits) >= 14:
        digits = "0" + digits[4:]
    elif digits.startswith("98") and len(digits) >= 12:
        digits = "0" + digits[2:]
    elif len(digits) == 10 and digits.startswith("9"):
        digits = "0" + digits
    return digits


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def generate_reset_token() -> str:
    """Raw, URL-safe reset token. Never persisted — only its SHA-256 hash is."""
    return secrets.token_urlsafe(32)


def hash_reset_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def session_stamp(user: User) -> str:
    """Invalidate issued tokens when the password changes or the user signs out.

    Folds the password hash (so a password change kills every session) and the
    revocation counter (so `POST /auth/logout` kills every token issued before
    it) into one short HMAC — neither secret ever leaves the server.
    """
    material = f"{user.password_hash}:{getattr(user, 'token_version', 0)}"
    return hmac.new(settings.SECRET_KEY.encode(), material.encode(), hashlib.sha256).hexdigest()


def _utcnow_naive() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


def create_access_token(data: dict) -> tuple[str, datetime]:
    expiry = _utcnow_naive() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    payload = {**data, "exp": expiry, "type": "access"}
    token = jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return token, expiry


def create_refresh_token(data: dict) -> tuple[str, datetime]:
    expiry = _utcnow_naive() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    payload = {**data, "exp": expiry, "type": "refresh"}
    token = jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return token, expiry


def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM], options={"require": ["exp", "user_id", "type"]})
    except InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
        )


async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
    db: Session = Depends(get_db),
) -> User:
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
            headers={"WWW-Authenticate": "Bearer"},
        )
    payload = decode_token(credentials.credentials)
    if payload.get("type") != "access":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token type",
        )
    user = db.query(User).filter(User.id == payload["user_id"]).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
        )
    if not secrets.compare_digest(str(payload.get("session", "")), session_stamp(user)):
        raise HTTPException(status_code=401, detail="Session expired; sign in again")
    if user.status != "active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is not active",
        )
    return user


async def get_optional_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(HTTPBearer(auto_error=False)),
    db: Session = Depends(get_db),
) -> Optional[User]:
    if credentials is None:
        return None
    try:
        return await get_current_user(credentials, db)
    except HTTPException:
        return None


def require_roles(*roles: str):
    def dependency(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions",
            )
        return current_user

    return dependency


def check_login_rate_limit(identifier: str, limit: int | None = None) -> None:
    """Raises 429 if identifier has exceeded its per-minute ceiling.

    Quota is consumed by callers via record_rate_limit_attempt on failure only,
    so successful logins never burn the bucket. `limit` defaults to the per-IP
    setting; the login handler passes the smaller per-account ceiling for the
    identifier the caller typed.
    """
    now = time.time()
    window = 60.0
    _sweep_rate_limit_store(now, window)
    # prune
    _rate_limit_store[identifier] = [t for t in _rate_limit_store[identifier] if now - t < window]
    ceiling = settings.LOGIN_RATE_LIMIT if limit is None else limit
    if len(_rate_limit_store[identifier]) >= ceiling:
        raise HTTPException(status_code=429, detail="Too many login attempts. Try again later.")


def record_rate_limit_attempt(identifier: str) -> None:
    """Charges one failed attempt against `identifier`. Call after the failure."""
    _rate_limit_store[identifier].append(time.time())


def _sweep_rate_limit_store(now: float, window: float) -> None:
    """Drop buckets whose last failure has aged out.

    Without this the store only ever pruned the identifier being checked, so a
    stream of distinct IPs (or distinct typed identifiers) grew the dict for the
    process's whole lifetime. The sweep is amortised: it runs at most once per
    window, and only walks the store when it has grown past a floor, so normal
    traffic never pays for it.
    """
    global _rate_limit_last_sweep
    if now - _rate_limit_last_sweep < window:
        return
    _rate_limit_last_sweep = now
    if len(_rate_limit_store) <= _RATE_LIMIT_SWEEP_FLOOR:
        return
    for key in [k for k, stamps in _rate_limit_store.items() if not stamps or now - stamps[-1] >= window]:
        _rate_limit_store.pop(key, None)


def get_client_ip(request) -> str:
    """Client IP for rate limiting, honoring TRUST_PROXY.

    X-Forwarded-For is the one header a caller fully controls, so it is only
    trusted when the deployment is actually behind a reverse proxy that
    sanitizes it (TRUST_PROXY=true). Default false keeps a spoofed header from
    rotating buckets and bypassing the limiter."""
    if settings.TRUST_PROXY:
        xff = request.headers.get("x-forwarded-for")
        if xff:
            return xff.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


# --- Member QR codes -------------------------------------------------------
#
# The member's QR used to *be* their user id: a static value, so a screenshot
# of someone else's code checked them in from anywhere, and the code could be
# replayed forever. The code is now a short-lived HMAC over (user id, expiry),
# rotated by the client every couple of minutes. Staff still type identifiers
# by hand at the desk, which the endpoint resolves separately.

QR_CODE_TTL_SECONDS = 120


def create_member_qr(user_id: str, ttl_seconds: int = QR_CODE_TTL_SECONDS) -> tuple[str, datetime]:
    """Signed member code plus its (naive UTC) expiry."""
    expires = _utcnow_naive() + timedelta(seconds=ttl_seconds)
    stamp = int(expires.replace(tzinfo=timezone.utc).timestamp())
    signature = hmac.new(
        settings.SECRET_KEY.encode(), f"qr|{user_id}|{stamp}".encode(), hashlib.sha256
    ).hexdigest()[:32]
    return f"lumi:{user_id}:{stamp}:{signature}", expires


def resolve_member_qr(code: str) -> Optional[str]:
    """The user id inside a valid code, or None when it is expired/forged.

    Returns None (never raises) for anything that is not a well-formed,
    correctly signed, still-valid member code — the caller falls back to
    treating the value as a plain identifier, which is what the front desk
    types when the member's phone is dead.
    """
    parts = code.strip().split(":")
    if len(parts) != 4 or parts[0] != "lumi":
        return None
    _, user_id, stamp, signature = parts
    try:
        expires_at = int(stamp)
    except ValueError:
        return None
    if expires_at <= int(datetime.now(timezone.utc).timestamp()):
        return None
    if len(signature) != 32 or not signature.isascii():
        return None
    expected = hmac.new(
        settings.SECRET_KEY.encode(), f"qr|{user_id}|{expires_at}".encode(), hashlib.sha256
    ).hexdigest()[:32]
    if not secrets.compare_digest(signature, expected):
        return None
    return user_id
