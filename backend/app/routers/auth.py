from datetime import datetime, timedelta, timezone
import logging
import secrets

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.auth import (
    PASSWORD_RESET_TTL_MINUTES,
    check_login_rate_limit,
    create_access_token,
    create_refresh_token,
    decode_token,
    generate_reset_token,
    get_client_ip,
    get_current_user,
    hash_password,
    hash_reset_token,
    is_valid_national_id,
    normalize_digits,
    normalize_national_id,
    normalize_phone,
    record_rate_limit_attempt,
    session_stamp,
    verify_password,
)
from app.config import settings
from app.database import get_db
from app.models import PasswordResetToken, User
from app.mail import send_password_reset
from app.responses import error_response, success_response
from app.schemas import (
    LoginRequest,
    LogoutRequest,
    PasswordChangeRequest,
    PasswordResetConfirm,
    PasswordResetRequest,
    ProfileUpdate,
    RefreshRequest,
    RegisterRequest,
    TokenData,
    UserResponse,
)

router = APIRouter(prefix="/api/v1/auth", tags=["Auth"])

logger = logging.getLogger("lumi-wellness")


def _utcnow_naive() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


@router.post("/login")
def login(req: LoginRequest, request: Request, db: Session = Depends(get_db)):
    # Rate limit by client IP (X-Forwarded-For only honored when TRUST_PROXY is
    # set, per auth.get_client_ip). The check runs first so an over-quota IP is
    # still 429'd, but the quota is consumed by failed attempts only — a
    # successful login never burns the bucket (test_successful_logins_do_not_consume_quota).
    client_ip = get_client_ip(request)
    check_login_rate_limit(client_ip)

    raw_ident = req.email.strip()
    ident = normalize_digits(raw_ident).lower()
    # Per-account ceiling, charged on failure below. The IP bucket above stops a
    # single source; this one stops a distributed attempt on one account (many
    # addresses, each with a fresh IP quota). Keyed on the identifier as typed,
    # normalized — not on the resolved user, which is unknown until a password
    # has been checked, and not on the raw string, which would let `A@x.com`
    # and `a@x.com` open separate buckets.
    account_bucket = f"account:{ident}"
    check_login_rate_limit(account_bucket, settings.LOGIN_RATE_LIMIT_ACCOUNT)

    def password_matches(candidate: User) -> bool:
        """Plain password, else the same value with Persian digits folded."""
        if verify_password(req.password, candidate.password_hash):
            return True
        norm_pw = normalize_digits(req.password)
        return norm_pw != req.password and verify_password(norm_pw, candidate.password_hash)

    user: User | None = None
    tried: set[str] = set()

    def match_password(candidates) -> bool:
        """Accept the first candidate whose password verifies for this attempt.

        A 10-digit national code and a 10-digit mobile number are the same
        string, so one identifier can legitimately resolve to more than one
        account. Deciding by password (rather than by lookup precedence) keeps
        the owner able to sign in whichever identifier they typed.
        """
        nonlocal user
        for candidate in candidates:
            if candidate is None or candidate.id in tried:
                continue
            tried.add(candidate.id)
            if password_matches(candidate):
                user = candidate
                return True
        return False

    # 1. Exact email match. Stored addresses are normalized to lowercase on
    # write, so the plain equality can use the unique index; the func.lower()
    # arm keeps rows created before that normalization reachable.
    email_match = None
    if "@" in ident:
        email_match = (
            db.query(User)
            .filter((User.email == ident) | (func.lower(User.email) == ident))
            .first()
        )

    # 2. National ID (Iranian 10-digit code). Numerals are folded first, so a
    # code typed on a Persian keyboard — with or without dashes — still matches,
    # and the checksum rejects typos before they reach the database.
    national_id = normalize_national_id(raw_ident)
    national_match = (
        db.query(User).filter(User.national_id == national_id).first()
        if is_valid_national_id(national_id)
        else None
    )

    matched = match_password([email_match, national_match])

    # 3. Phone number match (Iranian standard format normalization)
    if not matched:
        phone_match = None
        phone_norm = normalize_phone(raw_ident)
        if len(phone_norm) >= 10:
            phone_forms = {
                phone_norm,
                phone_norm[1:] if phone_norm.startswith("0") else phone_norm,
                f"+98{phone_norm[1:]}" if phone_norm.startswith("0") else f"+98{phone_norm}",
                f"0098{phone_norm[1:]}" if phone_norm.startswith("0") else f"0098{phone_norm}",
            }
            phone_match = db.query(User).filter(User.phone.in_(phone_forms)).first()
            if not phone_match:
                # Stored numbers are free-form (spaces, prefixes, Persian
                # digits), so normalize the tail in Python — but never over the
                # whole table: the LIKE narrows the scan to the last 9 digits,
                # which is every Iranian mobile number's distinguishing part.
                tail = phone_norm[-9:]
                for u in (
                    db.query(User)
                    .filter(User.phone != "", User.phone.like(f"%{tail}"))
                    .limit(50)
                    .all()
                ):
                    if normalize_phone(u.phone) == phone_norm:
                        phone_match = u
                        break
        matched = match_password([phone_match])

    # 4. Username / Email prefix match (e.g. "sarinakhodaveisi" or "mahshid-amiri")
    if not matched:
        username_match = (
            db.query(User)
            .filter(
                (func.lower(User.email) == ident)
                | (func.lower(User.email) == f"{ident}@gymapp.ir")
                | (func.lower(User.email).like(f"{ident}@%"))
            )
            .first()
        )
        matched = match_password([username_match])

    if not matched or user is None:
        record_rate_limit_attempt(client_ip)
        record_rate_limit_attempt(account_bucket)
        return error_response("Invalid email or password", 401)

    if user.status != "active":
        return error_response("User account is not active", 403)

    user.last_login_at = datetime.now(timezone.utc).replace(tzinfo=None)
    db.commit()

    claims = {"user_id": user.id, "role": user.role, "session": session_stamp(user)}
    access_token, access_exp = create_access_token(claims)
    refresh_token, refresh_exp = create_refresh_token(claims)

    return success_response(
        data={
            "user": UserResponse.model_validate(user).model_dump(by_alias=True),
            "tokens": TokenData(
                accessToken=access_token,
                refreshToken=refresh_token,
                accessTokenExpiry=access_exp,
                refreshTokenExpiry=refresh_exp,
            ).model_dump(),
        },
        message="Login successful",
    )


@router.post("/register")
def register(req: RegisterRequest, request: Request, db: Session = Depends(get_db)):
    # Registration spam protection: same in-memory limiter as login but under a
    # distinct identifier so signups compete with other signups, not with login
    # quota. Every registration attempt consumes quota regardless of outcome —
    # if a future switch to anti-enumeration stops returning tokens on this path,
    # the limiter still protects it.
    client_ip = get_client_ip(request)
    register_id = f"register:{client_ip}"
    check_login_rate_limit(register_id)
    normalized_email = req.email.strip().lower()
    existing = db.query(User).filter(func.lower(User.email) == normalized_email).first()
    if existing:
        record_rate_limit_attempt(register_id)
        return error_response("Email already registered", 400)

    # A national ID is a login identifier, so it has to be unique. Stored
    # normalized by the schema (digits only, checksum verified).
    national_id = req.national_id
    if national_id:
        taken = db.query(User).filter(User.national_id == national_id).first()
        if taken:
            record_rate_limit_attempt(register_id)
            return error_response("National ID already registered", 400)

    # Self-registration is always athlete — role is not accepted from client
    # to prevent privilege escalation. Admins use POST /users with AdminUserCreate.
    # An optional branch pick is honoured only when the branch exists; an
    # unknown id is ignored rather than failing signup.
    branch_id = None
    if req.branch_id:
        from app.models import Branch as _Branch

        if db.query(_Branch).filter(_Branch.id == req.branch_id).first():
            branch_id = req.branch_id
    user = User(
        email=normalized_email,
        password_hash=hash_password(req.password),
        first_name=req.first_name,
        last_name=req.last_name,
        phone=req.phone,
        national_id=national_id,
        role="athlete",
        branch_id=branch_id,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    record_rate_limit_attempt(register_id)

    claims = {"user_id": user.id, "role": user.role, "session": session_stamp(user)}
    access_token, access_exp = create_access_token(claims)
    refresh_token, refresh_exp = create_refresh_token(claims)

    return success_response(
        data={
            "user": UserResponse.model_validate(user).model_dump(by_alias=True),
            "tokens": TokenData(
                accessToken=access_token,
                refreshToken=refresh_token,
                accessTokenExpiry=access_exp,
                refreshTokenExpiry=refresh_exp,
            ).model_dump(),
        },
        message="Registration successful",
    )


@router.post("/refresh")
def refresh(req: RefreshRequest, db: Session = Depends(get_db)):
    try:
        payload = decode_token(req.refreshToken)
    except Exception:
        return error_response("Invalid or expired refresh token", 401)

    if payload.get("type") != "refresh":
        return error_response("Invalid token type", 401)

    user = db.query(User).filter(User.id == payload["user_id"]).first()
    if not user:
        return error_response("User not found", 401)
    if not secrets.compare_digest(str(payload.get("session", "")), session_stamp(user)):
        return error_response("Session expired; sign in again", 401)
    if user.status != "active":
        return error_response("User account is not active", 403)

    claims = {"user_id": user.id, "role": user.role, "session": session_stamp(user)}
    access_token, access_exp = create_access_token(claims)
    refresh_token, refresh_exp = create_refresh_token(claims)

    return success_response(
        data=TokenData(
            accessToken=access_token,
            refreshToken=refresh_token,
            accessTokenExpiry=access_exp,
            refreshTokenExpiry=refresh_exp,
        ).model_dump(),
        message="Token refreshed",
    )


@router.post("/logout")
def logout(req: LogoutRequest | None = None, db: Session = Depends(get_db)):
    """Revoke every token issued to this account before now.

    The path is stateless by default (a JWT cannot be un-issued), so signing
    out only cleared the browser copy and a stolen refresh token stayed valid
    for its full 7-day life. `token_version` is folded into the session stamp
    every token carries, so bumping it invalidates all of them at once.

    The refresh token identifies the account (the frontend passes the one it is
    about to drop). A missing or already-invalid token is not an error and the
    response never reveals whether it matched.
    """
    if req is not None and req.refresh_token:
        try:
            payload = decode_token(req.refresh_token)
        except Exception:
            payload = None
        if payload and payload.get("type") == "refresh":
            user = db.query(User).filter(User.id == payload["user_id"]).first()
            if user is not None and secrets.compare_digest(str(payload.get("session", "")), session_stamp(user)):
                user.token_version = (user.token_version or 0) + 1
                db.commit()
    return success_response(message="Logged out successfully")


@router.get("/profile")
def profile(current_user: User = Depends(get_current_user)):
    return success_response(
        data=UserResponse.model_validate(current_user).model_dump(by_alias=True),
        message="Profile retrieved",
    )


@router.put("/profile")
def update_profile(
    req: ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    update_data = req.model_dump(exclude_unset=True, by_alias=False)
    for key, value in update_data.items():
        setattr(current_user, key, value)
    db.commit()
    db.refresh(current_user)
    return success_response(
        data=UserResponse.model_validate(current_user).model_dump(by_alias=True),
        message="Profile updated",
    )


# ---- Password reset ----
#
# SMTP delivers the real link. Development can also return a local test token.


@router.post("/forgot-password")
def forgot_password(req: PasswordResetRequest, request: Request, db: Session = Depends(get_db)):
    # Every request consumes quota (like registration): the response never
    # reveals whether the email exists, so per-attempt charging cannot leak
    # enumeration signal — and without it this check could never fire.
    reset_id = f"reset:{get_client_ip(request)}"
    check_login_rate_limit(reset_id)
    record_rate_limit_attempt(reset_id)
    if settings.is_production and (not settings.SMTP_HOST or not settings.SMTP_FROM):
        return error_response("Password reset delivery is not configured", 503)
    user = db.query(User).filter(func.lower(User.email) == req.email.strip().lower()).first()
    data = {"sent": True}

    if user is not None:
        now = _utcnow_naive()
        # Prune dead grants (used or expired) so the table cannot grow
        # unboundedly, then invalidate every outstanding one for this user.
        db.query(PasswordResetToken).filter(
            PasswordResetToken.user_id == user.id,
            ((PasswordResetToken.used_at.is_not(None)) | (PasswordResetToken.expires_at <= now)),
        ).delete(synchronize_session="fetch")
        db.query(PasswordResetToken).filter(
            PasswordResetToken.user_id == user.id,
            PasswordResetToken.used_at.is_(None),
        ).update({"used_at": now}, synchronize_session="fetch")

        raw_token = generate_reset_token()
        db.add(
            PasswordResetToken(
                user_id=user.id,
                token_hash=hash_reset_token(raw_token),
                expires_at=now + timedelta(minutes=PASSWORD_RESET_TTL_MINUTES),
            )
        )
        if settings.SMTP_HOST and settings.SMTP_FROM:
            try:
                send_password_reset(user.email, raw_token)
            except Exception:
                db.rollback()
                # Do not include exception details: SMTP diagnostics can carry
                # recipient addresses or the message body containing the token.
                logger.error("Password reset delivery failed")
                return error_response("Password reset delivery failed. Try again later", 503)
        db.commit()
        if not settings.is_production:
            data["devToken"] = raw_token

    # Always 200 with the same shape: never reveal whether the email exists.
    return success_response(data=data, message="If the email exists, a reset link has been sent")


@router.post("/reset-password")
def reset_password(req: PasswordResetConfirm, request: Request, db: Session = Depends(get_db)):
    # Token-guessing protection: failed consumptions burn quota. A success
    # consumes the single-use grant itself, so it needs no extra charge.
    consume_id = f"consume:{get_client_ip(request)}"
    check_login_rate_limit(consume_id)

    def _reject():
        record_rate_limit_attempt(consume_id)
        return error_response("Invalid or expired reset token", 400)

    record = (
        db.query(PasswordResetToken)
        .filter(PasswordResetToken.token_hash == hash_reset_token(req.token))
        .first()
    )
    if record is None or record.used_at is not None:
        return _reject()
    if record.expires_at <= _utcnow_naive():
        return _reject()

    user = db.query(User).filter(User.id == record.user_id).first()
    if user is None:
        return _reject()

    user.password_hash = hash_password(req.password)
    # Single-use: remove the consumed grant instead of accumulating rows.
    db.delete(record)
    db.commit()
    return success_response(data={"reset": True}, message="Password reset")


@router.post("/change-password")
def change_password(
    req: PasswordChangeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not verify_password(req.current_password, current_user.password_hash):
        return error_response("Current password is incorrect", 400)
    current_user.password_hash = hash_password(req.new_password)
    db.commit()
    return success_response(data={"changed": True}, message="Password changed")
