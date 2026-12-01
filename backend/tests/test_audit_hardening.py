"""Regression suite for the full-stack audit hardening batch.

Covers:
1. `POST /auth/logout` now revokes server-side: a `token_version` counter is
   folded into the session stamp, so every access/refresh token issued before
   the logout is dead (previously logout was client-side only and a stolen
   refresh token stayed valid for its full 7-day life).
2. Password-reset lookup is trimmed and case-insensitive like login.
3. A coach reads only the check-ins of the athletes they coach (plus their own).
4. A coach reads only the profile of an athlete they coach or share a branch
   with — not any athlete in the gym.
5. Deleting an account with payment history is refused (409) instead of
   leaving unattributable rows behind.
6. SQLite enforces the model's foreign keys (PRAGMA foreign_keys=ON).

Runs against an isolated tmp sqlite DB (lifespan seeds it). Created users use
a unique suffix so this module is order-independent vs. the other modules.
"""

import os
import uuid

import pytest
from fastapi.testclient import TestClient

API = "/api/v1"
SUFFIX = uuid.uuid4().hex[:8]


@pytest.fixture(scope="module")
def client(tmp_path_factory):
    db = tmp_path_factory.mktemp("db") / "audit.db"
    os.environ["SECRET_KEY"] = "test-only-key-with-at-least-32-bytes"
    os.environ["DATABASE_URL"] = f"sqlite:///{db}"
    os.environ["ENVIRONMENT"] = "development"
    os.environ["SEED_ADMIN_PASSWORD"] = "admin123"
    os.environ["SEED_COACH_PASSWORD"] = "coach123"
    os.environ["SEED_ATHLETE_PASSWORD"] = "athlete123"
    os.environ["LOGIN_RATE_LIMIT"] = "500"
    from app.main import app

    with TestClient(app) as c:
        yield c


@pytest.fixture(autouse=True)
def _clear_rate_limits():
    from app.auth import _rate_limit_store

    _rate_limit_store.clear()
    yield
    _rate_limit_store.clear()


def _email(tag: str) -> str:
    return f"{tag}-{SUFFIX}@audit.ir"


def _authz(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


def _login(client, email: str, password: str) -> dict:
    r = client.post(f"{API}/auth/login", json={"email": email, "password": password})
    assert r.status_code == 200, f"login failed for {email}: {r.status_code} {r.text}"
    return r.json()["data"]


# ------------------------------------------------- 1. server-side logout


def test_logout_revokes_access_and_refresh_tokens(client):
    # A dedicated account: revoking a seeded user would invalidate the tokens
    # other modules captured at setup (they share one app and one database).
    email = _email("logout")
    admin = _login(client, "admin@gymapp.ir", "admin123")
    created = client.post(
        f"{API}/users",
        headers=_authz(admin["tokens"]["accessToken"]),
        json={
            "email": email,
            "password": "secret12",
            "firstName": "Log",
            "lastName": "Out",
            "phone": "",
            "role": "athlete",
        },
    )
    assert created.status_code == 200, created.text

    session = _login(client, email, "secret12")
    access = session["tokens"]["accessToken"]
    refresh = session["tokens"]["refreshToken"]

    assert client.get(f"{API}/auth/profile", headers=_authz(access)).status_code == 200

    r = client.post(f"{API}/auth/logout", json={"refreshToken": refresh})
    assert r.status_code == 200, r.text

    assert client.get(f"{API}/auth/profile", headers=_authz(access)).status_code == 401
    r = client.post(f"{API}/auth/refresh", json={"refreshToken": refresh})
    assert r.status_code == 401, r.text

    # The account can sign in again afterwards — only old tokens were revoked.
    again = _login(client, email, "secret12")
    assert client.get(f"{API}/auth/profile", headers=_authz(again["tokens"]["accessToken"])).status_code == 200


def test_logout_without_a_token_is_idempotent(client):
    r = client.post(f"{API}/auth/logout", json={})
    assert r.status_code == 200
    r = client.post(f"{API}/auth/logout", json={"refreshToken": "not-a-jwt"})
    assert r.status_code == 200


# ------------------------------------------------- 2. reset lookup


def test_forgot_password_ignores_case_and_surrounding_space(client):
    r = client.post(
        f"{API}/auth/forgot-password",
        json={"email": "  ATHLETE2@GymApp.IR  "},
    )
    assert r.status_code == 200, r.text
    body = r.json()
    # Non-production returns the raw token so the flow is testable without SMTP;
    # an empty value here means the lookup missed the stored (lowercase) address.
    assert body["data"].get("devToken"), body


def test_forgot_password_unknown_address_stays_200_without_token(client):
    r = client.post(f"{API}/auth/forgot-password", json={"email": _email("ghost")})
    assert r.status_code == 200
    assert not r.json()["data"].get("devToken")


# ------------------------------------------------- 3. coach check-in scope


def test_coach_only_reads_checkins_of_coached_athletes(client):
    from app.database import SessionLocal
    from app.models import CheckIn, TrainingProgram, User

    coach = _login(client, "coach1@gymapp.ir", "coach123")
    headers = _authz(coach["tokens"]["accessToken"])
    coach_id = coach["user"]["id"]

    db = SessionLocal()
    try:
        coached = {
            row[0]
            for row in db.query(TrainingProgram.athlete_id).filter(
                TrainingProgram.coach_id == coach_id
            )
        }
        # An athlete with attendance but no program with this coach.
        outsider = (
            db.query(User)
            .join(CheckIn, CheckIn.user_id == User.id)
            .filter(User.role == "athlete", User.id.notin_(coached))
            .first()
        )
    finally:
        db.close()

    assert outsider is not None, "seed data has no uncoached athlete with attendance"
    r = client.get(f"{API}/check-ins", headers=headers, params={"userId": outsider.id})
    assert r.status_code == 403, r.text

    r = client.get(f"{API}/check-ins", headers=headers, params={"page_size": 100})
    assert r.status_code == 200, r.text
    visible = {row["userId"] for row in r.json()["data"]}
    assert visible <= coached | {coach_id}, visible - (coached | {coach_id})


# ------------------------------------------------- 4. coach user scope


def test_coach_cannot_read_athlete_outside_their_scope(client):
    admin = _login(client, "admin@gymapp.ir", "admin123")
    admin_h = _authz(admin["tokens"]["accessToken"])
    branches = client.get(f"{API}/branches", headers=admin_h).json()["data"]
    coach = _login(client, "coach1@gymapp.ir", "coach123")
    coach_h = _authz(coach["tokens"]["accessToken"])
    coach_branch = coach["user"].get("branchId")
    other = next((b for b in branches if b["id"] != coach_branch), None)
    assert other is not None, "seed has a single branch"

    created = client.post(
        f"{API}/users",
        headers=admin_h,
        json={
            "email": _email("foreign"),
            "password": "secret12",
            "firstName": "Other",
            "lastName": "Branch",
            "phone": "",
            "role": "athlete",
            "branchId": other["id"],
        },
    )
    assert created.status_code == 200, created.text
    stranger = created.json()["data"]["id"]

    r = client.get(f"{API}/users/{stranger}", headers=coach_h)
    assert r.status_code == 403, r.text

    listing = client.get(f"{API}/users", headers=coach_h, params={"role": "athlete", "page_size": 100})
    assert listing.status_code == 200, listing.text
    assert stranger not in {u["id"] for u in listing.json()["data"]}


# ------------------------------------------------- 5. delete guard


def test_delete_account_with_payment_history_is_refused(client):
    from app.database import SessionLocal
    from app.models import Payment

    admin = _login(client, "admin@gymapp.ir", "admin123")
    admin_h = _authz(admin["tokens"]["accessToken"])
    created = client.post(
        f"{API}/users",
        headers=admin_h,
        json={
            "email": _email("payer"),
            "password": "secret12",
            "firstName": "Pay",
            "lastName": "Er",
            "phone": "",
            "role": "athlete",
        },
    )
    assert created.status_code == 200, created.text
    uid = created.json()["data"]["id"]

    payment = client.post(
        f"{API}/payments",
        headers=admin_h,
        json={"userId": uid, "amount": 250000},
    )
    assert payment.status_code == 200, payment.text

    r = client.delete(f"{API}/users/{uid}", headers=admin_h)
    assert r.status_code == 409, r.text
    assert "deactivate" in r.json()["error"]

    db = SessionLocal()
    try:
        assert db.query(Payment).filter(Payment.user_id == uid).count() == 1
    finally:
        db.close()


# ------------------------------------------------- 6. FK enforcement


def test_sqlite_enforces_foreign_keys(client):
    from sqlalchemy import text

    from app.database import engine

    with engine.connect() as connection:
        assert connection.execute(text("PRAGMA foreign_keys")).scalar() == 1
