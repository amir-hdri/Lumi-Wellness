from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.auth import get_current_user, require_roles
from app.config import settings
from app.database import get_db
from app.models import Branch, CheckIn, TrainingProgram, User
from app.responses import error_response, paginated_response, success_response
from app.schemas import CheckInCreate, CheckInResponse, CheckOutRequest, CheckOutUpdate, QRCheckInRequest, QRCheckInResponse

router = APIRouter(prefix="/api/v1/check-ins", tags=["Check-Ins"])


def _utcnow() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


def close_stale_sessions(db: Session, now: datetime | None = None, user_id: str | None = None) -> int:
    """Close sessions left open past `MAX_WORKOUT_HOURS`.

    Scanning in is the only way a session starts, and nothing used to end one
    except an explicit checkout. A member who walked out without scanning (or
    whose phone died) stayed "inside" for good: the next QR scan was refused as
    a double check-in, the desk listed them as present for days, and any
    checkout eventually stamped a multi-day duration. Past the configured cap
    the session is closed at `check_in + cap` instead, which is the capped
    attendance rather than an invented one.

    Returns the number of sessions closed, so callers can report it.
    """
    now = now or _utcnow()
    cutoff = now - timedelta(hours=settings.MAX_WORKOUT_HOURS)
    query = db.query(CheckIn).filter(
        CheckIn.check_out_time.is_(None),
        CheckIn.check_in_time < cutoff,
    )
    if user_id:
        query = query.filter(CheckIn.user_id == user_id)
    stale = query.all()
    for checkin in stale:
        checkin.check_out_time = checkin.check_in_time + timedelta(hours=settings.MAX_WORKOUT_HOURS)
    if stale:
        db.commit()
    return len(stale)


def _capped_checkout(checkin: CheckIn, requested: datetime) -> datetime:
    """Close a session no later than `check_in + MAX_WORKOUT_HOURS`.

    The sweep closes a forgotten session at the cap, so a checkout given later
    has to land on that same instant. Otherwise one session would record four
    hours when the sweep closed it and twelve when a receptionist closed it by
    hand — the same record reporting two different workouts.
    """
    cap = checkin.check_in_time + timedelta(hours=settings.MAX_WORKOUT_HOURS)
    return min(requested, cap)


@router.get("")
def list_checkins(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    user_id: str = None,
    userId: str = None,
    branch_id: str = None,
    date_from: str = None,
    date_to: str = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Accept both camelCase and snake_case filter spellings (the frontend mixes them).
    user_id = user_id or userId
    # Athletes see only their own check-ins.
    if current_user.role not in {"admin", "coach", "receptionist"} and user_id and user_id != current_user.id:
        return error_response("Insufficient permissions", 403)
    if current_user.role not in {"admin", "coach", "receptionist"}:
        user_id = user_id or current_user.id

    # Housekeeping before reading: a forgotten checkout must not be served as a
    # session that is still running (it would show the member at the gym for
    # days and keep the athlete's own screen stuck in "checked in").
    close_stale_sessions(db, user_id=user_id)

    query = db.query(CheckIn)
    # A coach's visibility stops at the athletes they actually coach (plus their
    # own attendance) — the same scope `GET /payments` already applied. Asking
    # for someone outside that scope is a 403, not an empty list.
    if current_user.role == "coach":
        coached_ids = {
            row[0]
            for row in db.query(TrainingProgram.athlete_id).filter(
                TrainingProgram.coach_id == current_user.id
            )
        }
        if user_id and user_id != current_user.id and user_id not in coached_ids:
            return error_response("Insufficient permissions", 403)
        query = query.filter(
            (CheckIn.user_id.in_(coached_ids)) | (CheckIn.user_id == current_user.id)
        )
    if user_id:
        query = query.filter(CheckIn.user_id == user_id)
    if branch_id:
        query = query.filter(CheckIn.branch_id == branch_id)
    if date_from:
        try:
            parsed_from = datetime.fromisoformat(date_from)
        except ValueError:
            return error_response("Invalid date_from format. Use ISO format (e.g. 2024-01-01T00:00:00)", 400)
        query = query.filter(CheckIn.check_in_time >= parsed_from)
    if date_to:
        try:
            parsed_to = datetime.fromisoformat(date_to)
        except ValueError:
            return error_response("Invalid date_to format. Use ISO format (e.g. 2024-01-01T00:00:00)", 400)
        query = query.filter(CheckIn.check_in_time <= parsed_to)
    query = query.order_by(CheckIn.check_in_time.desc())
    total = query.count()
    checkins = query.offset((page - 1) * page_size).limit(page_size).all()

    data = []
    for c in checkins:
        d = CheckInResponse.model_validate(c).model_dump(by_alias=True)
        if c.check_out_time and c.check_in_time:
            duration = int((c.check_out_time - c.check_in_time).total_seconds() / 60)
            d["durationMinutes"] = duration
        data.append(d)
    return paginated_response(data=data, total=total, page=page, page_size=page_size)


@router.post("")
def check_in(
    req: CheckInCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Validate references
    user = db.query(User).filter(User.id == req.user_id).first()
    if not user:
        return error_response("User not found", 404)
    branch = db.query(Branch).filter(Branch.id == req.branch_id).first()
    if not branch:
        return error_response("Branch not found", 404)
    # Athletes can only check themselves in
    if current_user.role == "athlete" and req.user_id != current_user.id:
        return error_response("Insufficient permissions", 403)
    # A session left open past the cap is closed first, so yesterday's forgotten
    # checkout does not block today's entry.
    close_stale_sessions(db, user_id=req.user_id)
    # Prevent double check-in (open session exists)
    open_session = (
        db.query(CheckIn)
        .filter(CheckIn.user_id == req.user_id, CheckIn.check_out_time.is_(None))
        .first()
    )
    if open_session:
        return error_response("User already checked in", 400)
    checkin = CheckIn(
        user_id=req.user_id,
        branch_id=req.branch_id,
        check_in_time=req.check_in_time or datetime.now(timezone.utc).replace(tzinfo=None),
    )
    db.add(checkin)
    db.commit()
    db.refresh(checkin)
    return success_response(
        data=CheckInResponse.model_validate(checkin).model_dump(by_alias=True),
        message="Checked in",
    )


@router.post("/check-out")
def check_out_post(
    req: CheckOutRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    checkin = db.query(CheckIn).filter(CheckIn.id == req.checkin_id).first()
    if not checkin:
        return error_response("Check-in not found", 404)
    if checkin.check_out_time:
        return error_response("Already checked out", 400)
    # Athletes can only check out their own sessions
    if current_user.role == "athlete" and checkin.user_id != current_user.id:
        return error_response("Insufficient permissions", 403)
    checkin.check_out_time = _capped_checkout(checkin, _utcnow())
    db.commit()
    db.refresh(checkin)
    d = CheckInResponse.model_validate(checkin).model_dump(by_alias=True)
    duration = int((checkin.check_out_time - checkin.check_in_time).total_seconds() / 60)
    d["durationMinutes"] = duration
    return success_response(data=d, message="Checked out")


@router.put("/{checkin_id}/checkout")
def check_out(
    checkin_id: str,
    req: CheckOutUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    checkin = db.query(CheckIn).filter(CheckIn.id == checkin_id).first()
    if not checkin:
        return error_response("Check-in not found", 404)
    if checkin.check_out_time:
        return error_response("Already checked out", 400)
    if current_user.role == "athlete" and checkin.user_id != current_user.id:
        return error_response("Insufficient permissions", 403)
    out_time = req.check_out_time.replace(tzinfo=None) if req.check_out_time.tzinfo else req.check_out_time
    in_time = checkin.check_in_time.replace(tzinfo=None) if checkin.check_in_time.tzinfo else checkin.check_in_time
    if out_time <= in_time:
        return error_response("Check-out time must be after check-in time", 400)
    checkin.check_out_time = _capped_checkout(checkin, out_time)
    db.commit()
    db.refresh(checkin)

    d = CheckInResponse.model_validate(checkin).model_dump(by_alias=True)
    duration = int((checkin.check_out_time - checkin.check_in_time).total_seconds() / 60)
    d["durationMinutes"] = duration
    return success_response(data=d, message="Checked out")


STAFF_ROLES = {"admin", "coach", "receptionist"}


@router.delete("/{checkin_id}")
def void_check_in(
    checkin_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "receptionist")),
):
    """Void an erroneous check-in record (wrong member, accidental scan).
    There was previously no way to correct one short of direct DB access."""
    checkin = db.query(CheckIn).filter(CheckIn.id == checkin_id).first()
    if not checkin:
        return error_response("Check-in not found", 404)
    db.delete(checkin)
    db.commit()
    return success_response(message="Check-in voided")


@router.post("/qr/check-in")
def qr_check_in(
    req: QRCheckInRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role not in STAFF_ROLES:
        return error_response("Forbidden: Only staff can check in members via QR", 403)

    member = db.query(User).filter(User.id == req.code).first()
    if not member:
        return error_response("Member not found", 404)

    branch_id = current_user.branch_id
    if not branch_id:
        return error_response("Staff member has no assigned branch", 400)

    # Close a session the member forgot to end before deciding this scan is a
    # duplicate — otherwise the very first scan of a new day is refused.
    close_stale_sessions(db, user_id=member.id)

    # Prevent double check-in for member
    open_session = (
        db.query(CheckIn)
        .filter(CheckIn.user_id == member.id, CheckIn.check_out_time.is_(None))
        .first()
    )
    if open_session:
        return error_response("Member already checked in", 400)

    checkin = CheckIn(
        user_id=member.id,
        branch_id=branch_id,
        check_in_time=datetime.now(timezone.utc).replace(tzinfo=None),
    )
    db.add(checkin)
    db.commit()
    db.refresh(checkin)

    return success_response(
        data=QRCheckInResponse(
            id=checkin.id,
            user_id=checkin.user_id,
            branch_id=checkin.branch_id,
            check_in_time=checkin.check_in_time,
            message=f"Member {member.first_name} {member.last_name} checked in successfully",
        ).model_dump(by_alias=True),
        message="QR check-in successful",
    )
