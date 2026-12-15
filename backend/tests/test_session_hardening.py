"""Session hardening: signed QR codes, a desk that resolves an identifier and
login throttling per account.

Three holes from the review are pinned here:
- the member QR *was* the user id — static, screenshot-able, replayable forever;
- the desk compared what staff typed with `User.id` only, so a national code,
  phone or email came back "Member not found";
- the login ceiling was per-IP only, so one account could be sprayed from many
  addresses.
"""

import time
from datetime import datetime, timedelta, timezone
from uuid import uuid4

API = "/api/v1"
PASSWORD = "StrongPass123"


def _valid_code() -> str:
    """A checksum-valid 10-digit national code, distinct per call."""
    base = f"{uuid4().int % 10**9:09d}"[:9]
    if len(set(base)) == 1:
        base = "1" + base[1:]
    total = sum(int(base[i]) * (10 - i) for i in range(9))
    remainder = total % 11
    return base + str(remainder if remainder < 2 else 11 - remainder)


def _phone() -> str:
    return "0912" + f"{uuid4().int % 10**7:07d}"


def _register_athlete(client, **overrides):
    payload = {
        "email": f"qr-{uuid4().hex}@example.test",
        "password": PASSWORD,
        "firstName": "کیو",
        "lastName": "آر",
        "phone": "",
    }
    payload.update(overrides)
    response = client.post(f"{API}/auth/register", json=payload)
    assert response.status_code == 200, response.text
    return response.json()["data"]


def _bearer(tokens: dict) -> dict:
    return {"Authorization": f"Bearer {tokens['accessToken']}"}


# ------------------------------------------------------------- member QR


def test_member_qr_is_signed_short_lived_and_scans(client, seeded):
    athlete = _register_athlete(client)
    athlete_h = _bearer(athlete["tokens"])

    issued = client.get(f"{API}/check-ins/qr/code", headers=athlete_h)
    assert issued.status_code == 200, issued.text
    assert issued.headers.get("cache-control") == "no-store"
    code = issued.json()["data"]["code"]
    assert code.startswith("lumi:")
    # The code carries the id (so the desk needs no extra lookup) but is not the
    # id: a screenshot of it dies within minutes instead of working forever.
    assert athlete["user"]["id"] in code
    assert code != athlete["user"]["id"]
    expires = datetime.fromisoformat(issued.json()["data"]["expiresAt"])
    remaining = expires - datetime.now(timezone.utc)
    assert timedelta(seconds=30) < remaining < timedelta(minutes=5)

    scan = client.post(
        f"{API}/check-ins/qr/check-in", headers=seeded["reception_h"], json={"code": code}
    )
    assert scan.status_code == 200, scan.text
    assert scan.json()["data"]["userId"] == athlete["user"]["id"]


def test_the_raw_user_id_no_longer_opens_a_session(client, seeded):
    athlete = _register_athlete(client)
    refused = client.post(
        f"{API}/check-ins/qr/check-in",
        headers=seeded["reception_h"],
        json={"code": athlete["user"]["id"]},
    )
    assert refused.status_code == 400, refused.text
    assert refused.json()["success"] is False


def test_expired_and_tampered_codes_are_refused(client, seeded):
    from app.auth import create_member_qr

    athlete = _register_athlete(client)
    member_id = athlete["user"]["id"]

    expired, _ = create_member_qr(member_id, ttl_seconds=-5)
    for code in (expired,):
        response = client.post(
            f"{API}/check-ins/qr/check-in", headers=seeded["reception_h"], json={"code": code}
        )
        assert response.status_code == 400, response.text

    valid, _ = create_member_qr(member_id)
    tampered = valid[:-1] + ("0" if valid[-1] != "0" else "1")
    assert client.post(
        f"{API}/check-ins/qr/check-in", headers=seeded["reception_h"], json={"code": tampered}
    ).status_code == 400

    # A correctly signed code for a user id that does not exist resolves to no
    # member — the desk gets "Member not found", not a session.
    stranger, _ = create_member_qr(f"ghost-{uuid4().hex}")
    assert client.post(
        f"{API}/check-ins/qr/check-in", headers=seeded["reception_h"], json={"code": stranger}
    ).status_code == 404


def test_the_qr_code_endpoint_is_the_members_own(client, seeded):
    # Staff have no code of their own, and nobody unauthenticated gets one.
    assert client.get(f"{API}/check-ins/qr/code", headers=seeded["admin_h"]).status_code == 403
    assert client.get(f"{API}/check-ins/qr/code").status_code == 401


# ------------------------------------------------------------- desk lookup


def test_desk_lookup_resolves_what_staff_can_type(client, seeded):
    national_id = _valid_code()
    phone = _phone()
    athlete = _register_athlete(client, nationalId=national_id, phone=phone)
    member_id = athlete["user"]["id"]

    for typed in (member_id, national_id, phone, athlete["user"]["email"]):
        found = client.post(
            f"{API}/check-ins/desk/lookup", headers=seeded["reception_h"], json={"code": typed}
        )
        assert found.status_code == 200, f"{typed}: {found.text}"
        assert found.json()["data"]["id"] == member_id

    # A value nobody owns is a 404, not a 200 with an empty card.
    missing = client.post(
        f"{API}/check-ins/desk/lookup",
        headers=seeded["reception_h"],
        json={"code": f"no-such-member-{uuid4().hex}"},
    )
    assert missing.status_code == 404


def test_desk_check_in_by_phone_and_open_only_list(client, seeded):
    phone = _phone()
    athlete = _register_athlete(client, phone=phone)
    member_id = athlete["user"]["id"]

    opened = client.post(
        f"{API}/check-ins/desk/check-in", headers=seeded["reception_h"], json={"code": phone}
    )
    assert opened.status_code == 200, opened.text
    assert opened.json()["data"]["userId"] == member_id

    again = client.post(
        f"{API}/check-ins/desk/check-in", headers=seeded["reception_h"], json={"code": phone}
    )
    assert again.status_code == 400
    assert again.json()["success"] is False

    open_rows = client.get(
        f"{API}/check-ins",
        headers=seeded["admin_h"],
        params={"open_only": "true", "page_size": 100},
    )
    assert open_rows.status_code == 200, open_rows.text
    rows = open_rows.json()["data"]
    assert all(row["checkOutTime"] is None for row in rows)
    assert opened.json()["data"]["id"] in {row["id"] for row in rows}

    closed = client.get(
        f"{API}/check-ins",
        headers=seeded["admin_h"],
        params={"open_only": "false", "userId": member_id, "page_size": 100},
    )
    assert closed.status_code == 200

    # Clean up: this member must not be left inside for later tests.
    checkout = client.post(
        f"{API}/check-ins/check-out",
        headers=seeded["admin_h"],
        json={"checkInId": opened.json()["data"]["id"]},
    )
    assert checkout.status_code == 200, checkout.text


# --------------------------------------------------------- ledger totals


def test_payments_summary_aggregates_the_ledger(client, seeded):
    def summary():
        response = client.get(f"{API}/payments/summary", headers=seeded["admin_h"])
        assert response.status_code == 200, response.text
        return response.json()["data"]

    before = summary()
    athlete = _register_athlete(client)
    created = client.post(
        f"{API}/payments",
        headers=seeded["admin_h"],
        json={"userId": athlete["user"]["id"], "amount": 250_000},
    )
    assert created.status_code == 200, created.text
    payment = created.json()["data"]

    pending = summary()
    assert pending["count"] == before["count"] + 1
    assert pending["pendingTotal"] == before["pendingTotal"] + 250_000
    assert pending["completedTotal"] == before["completedTotal"]

    settled = client.patch(
        f"{API}/payments/{payment['id']}/status",
        headers=seeded["admin_h"],
        json={"status": "completed"},
    )
    assert settled.status_code == 200, settled.text

    after = summary()
    assert after["pendingTotal"] == before["pendingTotal"]
    assert after["completedTotal"] == before["completedTotal"] + 250_000
    assert after["totalAmount"] == before["totalAmount"] + 250_000


# --------------------------------------------------------- login throttling


def test_account_ceiling_bounds_a_spray_from_many_addresses(client, monkeypatch):
    from app.config import settings

    monkeypatch.setattr(settings, "TRUST_PROXY", True)
    email = f"spray-{uuid4().hex}@example.test"
    assert client.post(
        f"{API}/auth/register",
        json={"email": email, "password": PASSWORD, "firstName": "A", "lastName": "B"},
    ).status_code == 200

    ceiling = settings.LOGIN_RATE_LIMIT_ACCOUNT
    for index in range(ceiling):
        response = client.post(
            f"{API}/auth/login",
            json={"email": email, "password": "wrongpw1"},
            headers={"X-Forwarded-For": f"10.20.0.{index}"},
        )
        assert response.status_code == 401, f"attempt {index}: {response.text}"

    # A fresh address still finds the account's own bucket full — and the
    # correct password does not slip past it.
    blocked = client.post(
        f"{API}/auth/login",
        json={"email": email, "password": PASSWORD},
        headers={"X-Forwarded-For": "10.20.1.1"},
    )
    assert blocked.status_code == 429, blocked.text


def test_the_rate_limit_store_sweeps_old_buckets(client, monkeypatch):
    from app import auth as auth_module

    monkeypatch.setattr(auth_module, "_rate_limit_last_sweep", 0.0)
    stale = time.time() - 300
    for index in range(auth_module._RATE_LIMIT_SWEEP_FLOOR + 10):
        auth_module._rate_limit_store[f"192.0.2.{index}"] = [stale]

    auth_module.check_login_rate_limit("203.0.113.7")

    # The stale IPs are gone; only the bucket just touched remains.
    assert all(key == "203.0.113.7" for key in auth_module._rate_limit_store)


# --------------------------------------------------------------- logout


def test_logout_with_a_stale_token_cannot_revoke_the_current_session(client):
    athlete = _register_athlete(client)
    old_tokens = athlete["tokens"]

    changed = client.post(
        f"{API}/auth/change-password",
        headers=_bearer(old_tokens),
        json={"currentPassword": PASSWORD, "newPassword": "AnotherPass123"},
    )
    assert changed.status_code == 200, changed.text

    fresh = client.post(
        f"{API}/auth/login",
        json={"email": athlete["user"]["email"], "password": "AnotherPass123"},
    )
    assert fresh.status_code == 200, fresh.text
    fresh_tokens = fresh.json()["data"]["tokens"]

    # An old refresh token that has already lost its session stamp may still
    # call logout (it is idempotent) — but it must not bump `token_version`
    # and so cannot sign the owner out of every device.
    stale = client.post(f"{API}/auth/logout", json={"refreshToken": old_tokens["refreshToken"]})
    assert stale.status_code == 200, stale.text

    still_valid = client.get(f"{API}/auth/profile", headers=_bearer(fresh_tokens))
    assert still_valid.status_code == 200, still_valid.text

    # The current session's own logout is what ends every device.
    assert client.post(
        f"{API}/auth/logout", json={"refreshToken": fresh_tokens["refreshToken"]}
    ).status_code == 200
    assert client.get(f"{API}/auth/profile", headers=_bearer(fresh_tokens)).status_code == 401
