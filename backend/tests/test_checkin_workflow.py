"""Attendance workflow: QR entry, forgotten checkouts and the session cap.

Scanning in is the only way a session starts. Before the cap existed nothing but
an explicit checkout could end one, so a member who left without scanning stayed
"inside" forever: the next scan was refused as a double check-in and the desk
listed them as present for days. These tests pin the repair.
"""

from datetime import datetime, timedelta, timezone
from uuid import uuid4

import pytest

API = "/api/v1"


def _utcnow() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


@pytest.fixture
def member(client, seeded):
    auth = client.post(f"{API}/auth/register", json={
        "email": f"attendance-{uuid4().hex}@example.test",
        "password": "TestPass123",
        "firstName": "Attendance",
        "lastName": "Probe",
        "phone": "",
    }).json()["data"]
    branch = client.get(f"{API}/branches", headers=seeded["admin_h"]).json()["data"][0]
    return {"userId": auth["user"]["id"], "branchId": branch["id"]}


def _open_checkin(client, seeded, member, started: datetime) -> dict:
    response = client.post(f"{API}/check-ins", headers=seeded["admin_h"], json={
        **member, "checkInTime": started.isoformat(),
    })
    assert response.status_code == 200, response.text
    return response.json()["data"]


def _rows(client, seeded, user_id: str) -> list[dict]:
    response = client.get(
        f"{API}/check-ins",
        headers=seeded["admin_h"],
        params={"userId": user_id, "page_size": 100},
    )
    assert response.status_code == 200, response.text
    return response.json()["data"]


def test_forgotten_checkout_is_capped_and_does_not_block_the_next_entry(
    client, seeded, member, max_workout_hours
):
    stale = _open_checkin(
        client, seeded, member, _utcnow() - timedelta(hours=max_workout_hours + 2)
    )

    again = client.post(f"{API}/check-ins", headers=seeded["admin_h"], json=member)
    assert again.status_code == 200, again.text

    rows = {row["id"]: row for row in _rows(client, seeded, member["userId"])}
    closed = rows[stale["id"]]
    assert closed["checkOutTime"] is not None
    assert closed["durationMinutes"] == max_workout_hours * 60
    assert rows[again.json()["data"]["id"]]["checkOutTime"] is None


def test_an_open_session_within_the_cap_still_blocks_a_second_entry(client, seeded, member):
    _open_checkin(client, seeded, member, _utcnow() - timedelta(minutes=30))

    duplicate = client.post(f"{API}/check-ins", headers=seeded["admin_h"], json=member)
    assert duplicate.status_code == 400
    assert duplicate.json()["success"] is False


def test_qr_scan_closes_a_forgotten_session_and_opens_a_new_one(
    client, seeded, member, max_workout_hours
):
    stale = _open_checkin(
        client, seeded, member, _utcnow() - timedelta(hours=max_workout_hours + 5)
    )

    from app.auth import create_member_qr

    scan = client.post(
        f"{API}/check-ins/qr/check-in",
        headers=seeded["reception_h"],
        json={"code": create_member_qr(member["userId"])[0]},
    )
    assert scan.status_code == 200, scan.text
    assert scan.json()["data"]["userId"] == member["userId"]

    rows = _rows(client, seeded, member["userId"])
    assert [row["id"] for row in rows if row["checkOutTime"] is None] == [scan.json()["data"]["id"]]
    closed = next(row for row in rows if row["id"] == stale["id"])
    assert closed["durationMinutes"] == max_workout_hours * 60


def test_qr_scan_still_refuses_a_member_who_is_inside_now(client, seeded, member):
    _open_checkin(client, seeded, member, _utcnow() - timedelta(minutes=10))

    from app.auth import create_member_qr

    scan = client.post(
        f"{API}/check-ins/qr/check-in",
        headers=seeded["reception_h"],
        json={"code": create_member_qr(member["userId"])[0]},
    )
    assert scan.status_code == 400


def test_reading_attendance_closes_a_long_forgotten_session(client, seeded, member, max_workout_hours):
    stale = _open_checkin(client, seeded, member, _utcnow() - timedelta(days=2))

    row = next(row for row in _rows(client, seeded, member["userId"]) if row["id"] == stale["id"])
    assert row["checkOutTime"] is not None
    assert row["durationMinutes"] == max_workout_hours * 60


def test_a_late_scan_out_records_the_capped_session(client, seeded, member, max_workout_hours):
    stale = _open_checkin(
        client, seeded, member, _utcnow() - timedelta(hours=max_workout_hours + 3)
    )

    closed = client.post(
        f"{API}/check-ins/check-out",
        headers=seeded["admin_h"],
        json={"checkInId": stale["id"]},
    )
    assert closed.status_code == 200, closed.text
    # Swept or scanned out by hand, the same session reports the same workout.
    assert closed.json()["data"]["durationMinutes"] == max_workout_hours * 60


def test_a_backfilled_scan_out_past_the_cap_is_capped(client, seeded, member, max_workout_hours):
    started = _utcnow() - timedelta(hours=max_workout_hours + 3)
    stale = _open_checkin(client, seeded, member, started)

    closed = client.put(
        f"{API}/check-ins/{stale['id']}/checkout",
        headers=seeded["admin_h"],
        json={"checkOutTime": (started + timedelta(hours=max_workout_hours + 2)).isoformat()},
    )
    assert closed.status_code == 200, closed.text
    assert closed.json()["data"]["durationMinutes"] == max_workout_hours * 60
