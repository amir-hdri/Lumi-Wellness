"""Coach athlete intake: a coach may create an athlete in their own branch and
file that athlete's first membership term.

Covers:
1. `POST /users` accepts a coach for `role="athlete"` and files the new account
   under the coach's own branch — the only branch that coach can read and enrol.
2. A coach cannot create a staff account, nor an athlete in another branch.
3. `POST /memberships` accepts a coach for an athlete in their own branch. A
   brand-new athlete has no `TrainingProgram` yet, so the program-based check
   alone left the intake flow unable to file the very term it existed for.
4. That coach is still refused for an athlete outside both their programs and
   their own branch.

Runs against its own tmp sqlite DB (lifespan seeds it) and uses a unique email
suffix, so the module is order-independent.
"""

import os
import uuid

import pytest
from fastapi.testclient import TestClient

API = "/api/v1"
SUFFIX = uuid.uuid4().hex[:8]


def _email(tag: str) -> str:
    return f"{tag}-{SUFFIX}@intake.ir"


@pytest.fixture(scope="module")
def client(tmp_path_factory):
    db = tmp_path_factory.mktemp("db") / "intake.db"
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


def _login(client, email: str, password: str) -> dict:
    r = client.post(f"{API}/auth/login", json={"email": email, "password": password})
    assert r.status_code == 200, r.text
    return r.json()["data"]


def _auth(payload: dict) -> dict:
    return {"Authorization": f"Bearer {payload['tokens']['accessToken']}"}


@pytest.fixture(scope="module")
def people(client):
    admin = _login(client, "admin@gymapp.ir", "admin123")
    coach = _login(client, "coach1@gymapp.ir", "coach123")
    branches = client.get(f"{API}/branches", headers=_auth(admin)).json()["data"]
    coach_branch = coach["user"].get("branchId")
    other = next((b for b in branches if b["id"] != coach_branch), None)
    assert coach_branch, "seed gives coach1 a branch"
    assert other is not None, "seed gives the gym a second branch"
    return {
        "admin_h": _auth(admin),
        "coach_h": _auth(coach),
        "coach_id": coach["user"]["id"],
        "coach_branch": coach_branch,
        "other_branch": other["id"],
    }


def _athlete_body(tag: str, branch_id: str = None) -> dict:
    body = {
        "email": _email(tag),
        "password": "secret12",
        "firstName": "Intake",
        "lastName": tag,
        "phone": "",
        "role": "athlete",
    }
    if branch_id is not None:
        body["branchId"] = branch_id
    return body


def _membership_body(user_id: str, plan_id: str, branch_id: str) -> dict:
    return {
        "userId": user_id,
        "planId": plan_id,
        "branchId": branch_id,
        "startDate": "2026-11-05T00:00:00",
        "endDate": "2026-12-05T00:00:00",
        "sessionsTotal": 10,
        "sessionsUsed": 0,
        "price": 1000,
        "discountAmount": 0,
        "finalPrice": 1000,
    }


def test_a_coach_creates_an_athlete_in_their_own_branch(client, people):
    created = client.post(
        f"{API}/users", headers=people["coach_h"], json=_athlete_body("own", people["coach_branch"])
    )
    assert created.status_code == 200, created.text
    athlete = created.json()["data"]
    assert athlete["role"] == "athlete"
    assert athlete["branchId"] == people["coach_branch"]
    # The branch half of the coach's read scope is what makes the new account
    # visible at all; without it a coach-created athlete would vanish.
    assert client.get(f"{API}/users/{athlete['id']}", headers=people["coach_h"]).status_code == 200


def test_a_coach_athlete_lands_in_their_branch_even_when_none_is_sent(client, people):
    created = client.post(f"{API}/users", headers=people["coach_h"], json=_athlete_body("nobranch"))
    assert created.status_code == 200, created.text
    assert created.json()["data"]["branchId"] == people["coach_branch"]


def test_a_coach_cannot_create_an_athlete_in_another_branch(client, people):
    created = client.post(
        f"{API}/users",
        headers=people["coach_h"],
        json=_athlete_body("foreign", people["other_branch"]),
    )
    assert created.status_code == 403


def test_a_coach_cannot_create_a_staff_account(client, people):
    body = _athlete_body("staff", people["coach_branch"])
    body["role"] = "coach"
    created = client.post(f"{API}/users", headers=people["coach_h"], json=body)
    assert created.status_code == 403


def test_a_coach_files_the_first_term_of_their_new_athlete(client, people):
    created = client.post(
        f"{API}/users", headers=people["coach_h"], json=_athlete_body("term", people["coach_branch"])
    )
    assert created.status_code == 200, created.text
    athlete_id = created.json()["data"]["id"]
    plans = client.get(f"{API}/membership-plans", headers=people["admin_h"]).json()["data"]
    plan = next(p for p in plans if p["isActive"])
    response = client.post(
        f"{API}/memberships",
        headers=people["coach_h"],
        json=_membership_body(athlete_id, plan["id"], people["coach_branch"]),
    )
    assert response.status_code == 200, response.text
    membership = response.json()["data"]
    assert membership["userId"] == athlete_id
    assert membership["planId"] == plan["id"]
    assert membership["finalPrice"] == 1000
    assert membership["status"] == "active"
    # The intake redirects the coach to this athlete's profile, which lists the
    # term through `GET /memberships` — so the coach has to read back what they
    # just filed (a program-based read scope hid it, the athlete having no
    # TrainingProgram yet).
    listed = client.get(f"{API}/memberships", headers=people["coach_h"], params={"page_size": 100})
    assert listed.status_code == 200, listed.text
    assert membership["id"] in {row["id"] for row in listed.json()["data"]}
    single = client.get(f"{API}/memberships/{membership['id']}", headers=people["coach_h"])
    assert single.status_code == 200, single.text


def test_a_coach_cannot_file_a_term_under_another_branch(client, people):
    # The athlete is in the coach's own branch, so the coach may enrol them — but
    # the term itself must not be written into a branch the coach cannot read.
    created = client.post(
        f"{API}/users",
        headers=people["coach_h"],
        json=_athlete_body("wrongbranch", people["coach_branch"]),
    )
    assert created.status_code == 200, created.text
    athlete_id = created.json()["data"]["id"]
    plans = client.get(f"{API}/membership-plans", headers=people["admin_h"]).json()["data"]
    plan = next(p for p in plans if p["isActive"])
    response = client.post(
        f"{API}/memberships",
        headers=people["coach_h"],
        json=_membership_body(athlete_id, plan["id"], people["other_branch"]),
    )
    assert response.status_code == 403, response.text
    # Nothing was filed: the athlete still has no term on file.
    listed = client.get(
        f"{API}/memberships",
        headers=people["admin_h"],
        params={"user_id": athlete_id},
    ).json()["data"]
    assert listed == []


def test_a_coach_cannot_enrol_an_athlete_outside_their_branch(client, people):
    created = client.post(
        f"{API}/users", headers=people["admin_h"], json=_athlete_body("outside", people["other_branch"])
    )
    assert created.status_code == 200, created.text
    stranger_id = created.json()["data"]["id"]
    plans = client.get(f"{API}/membership-plans", headers=people["admin_h"]).json()["data"]
    plan = next(p for p in plans if p["isActive"])
    response = client.post(
        f"{API}/memberships",
        headers=people["coach_h"],
        json=_membership_body(stranger_id, plan["id"], people["other_branch"]),
    )
    assert response.status_code == 403
