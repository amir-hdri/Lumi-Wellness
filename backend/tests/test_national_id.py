"""Iranian national code: sign-up, sign-in, and staff intake.

The code is a login identifier next to email and phone, so these tests pin the
contract the frontend relies on: checksum validation, uniqueness, and the fact
that a 10-digit code and a 10-digit phone form cannot lock each other out.
"""

from uuid import uuid4

API = "/api/v1"


def _valid_code(tag: str) -> str:
    """A checksum-valid 10-digit code, distinct per test/tag."""
    base = f"{uuid4().int % 10**9:09d}"[:9]
    if len(set(base)) == 1:
        base = "1" + base[1:]
    total = sum(int(base[i]) * (10 - i) for i in range(9))
    remainder = total % 11
    return base + str(remainder if remainder < 2 else 11 - remainder)


def _register(client, **overrides):
    payload = {
        "email": f"nid-{uuid4().hex}@example.test",
        "password": "StrongPass123",
        "firstName": "کد",
        "lastName": "ملی",
        "phone": "",
    }
    payload.update(overrides)
    return client.post(f"{API}/auth/register", json=payload)


def test_register_stores_code_and_login_accepts_it(client):
    national_id = _valid_code("signup")
    created = _register(client, nationalId=national_id)
    assert created.status_code == 200, created.text
    assert created.json()["data"]["user"]["nationalId"] == national_id
    password = "StrongPass123"

    # Bare digits, Persian digits and a dashed card-style value all resolve.
    for identifier in (
        national_id,
        national_id.translate(str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹")),
        f"{national_id[:3]}-{national_id[3:6]}-{national_id[6:]}",
    ):
        response = client.post(f"{API}/auth/login", json={"email": identifier, "password": password})
        assert response.status_code == 200, f"{identifier}: {response.text}"


def test_register_rejects_invalid_checksum(client):
    # 1234567890 fails the mod-11 check digit; 1111111111 is never issued.
    for bad in ("1234567890", "1111111111", "12345"):
        response = _register(client, nationalId=bad)
        assert response.status_code == 422, f"{bad!r} should be rejected: {response.text}"


def test_register_rejects_duplicate_code(client):
    national_id = _valid_code("dupe")
    assert _register(client, nationalId=national_id).status_code == 200
    second = _register(client, nationalId=national_id)
    assert second.status_code == 400
    assert second.json()["error"] == "National ID already registered"


def test_digit_only_phone_login_still_works(client):
    """A 10-digit phone form (9xxxxxxxxx) must not be swallowed by the new step."""
    phone = "0912" + f"{uuid4().int % 10**7:07d}"
    created = _register(client, phone=phone)
    assert created.status_code == 200, created.text
    response = client.post(
        f"{API}/auth/login", json={"email": phone[1:], "password": "StrongPass123"}
    )
    assert response.status_code == 200, response.text


def test_staff_can_create_and_correct_the_code(client, seeded):
    national_id = _valid_code("staff")
    created = client.post(
        f"{API}/users",
        headers=seeded["admin_h"],
        json={
            "email": f"staff-{uuid4().hex}@example.test",
            "password": "StrongPass123",
            "firstName": "کارمند",
            "lastName": "ساز",
            "nationalId": national_id,
        },
    )
    assert created.status_code == 200, created.text
    user = created.json()["data"]
    assert user["nationalId"] == national_id

    duplicate = client.post(
        f"{API}/users",
        headers=seeded["admin_h"],
        json={
            "email": f"staff-{uuid4().hex}@example.test",
            "password": "StrongPass123",
            "firstName": "تکراری",
            "lastName": "کد",
            "nationalId": national_id,
        },
    )
    assert duplicate.status_code == 409

    corrected = _valid_code("fixed")
    updated = client.put(
        f"{API}/users/{user['id']}",
        headers=seeded["admin_h"],
        json={"nationalId": corrected},
    )
    assert updated.status_code == 200, updated.text
    assert updated.json()["data"]["nationalId"] == corrected


def test_member_cannot_rekey_their_own_code(client):
    national_id = _valid_code("self")
    created = _register(client, nationalId=national_id).json()["data"]
    headers = {"Authorization": f"Bearer {created['tokens']['accessToken']}"}
    response = client.put(
        f"{API}/users/{created['user']['id']}",
        headers=headers,
        json={"nationalId": _valid_code("hijack")},
    )
    assert response.status_code == 200, response.text
    assert response.json()["data"]["nationalId"] == national_id
