"""Pure identifier normalization shared by the API contracts and the auth layer.

Deliberately dependency-free: `app.schemas` imports these helpers, and any import
of `app.auth`/`app.database` at collection time would bind the engine to the
default database before the tests redirect it (see tests/conftest.py).
"""

PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹"
ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩"

_DIGIT_TRANSLATION = str.maketrans(
    {
        **{c: str(i) for i, c in enumerate(PERSIAN_DIGITS)},
        **{c: str(i) for i, c in enumerate(ARABIC_DIGITS)},
    }
)

NATIONAL_ID_LENGTH = 10
NATIONAL_ID_INVALID_MESSAGE = "National ID must be a valid 10-digit Iranian national code"


def normalize_digits(s: str) -> str:
    """Convert Persian and Arabic digits to standard ASCII digits (0-9)."""
    if not s:
        return ""
    return s.translate(_DIGIT_TRANSLATION)


def normalize_national_id(raw: str) -> str:
    """Iranian national code as bare digits.

    Persian/Arabic numerals are folded and separators (spaces, dashes) dropped,
    the same way phone numbers are normalized, so a code copied from a form or
    an ID card matches the stored value.
    """
    if not raw:
        return ""
    return "".join(c for c in normalize_digits(raw) if c.isdigit())


def is_valid_national_id(raw: str) -> bool:
    """Iranian national code: 10 digits with the official mod-11 check digit.

    Repeated-digit codes (0000000000, 1111111111, …) satisfy the checksum but
    are never issued, so they are rejected too. Kept in step with
    `validateIranianNationalCode` in apps/web/src/lib/utils.ts.
    """
    code = normalize_national_id(raw)
    if len(code) != NATIONAL_ID_LENGTH or len(set(code)) == 1:
        return False
    check_digit = int(code[9])
    total = sum(int(code[i]) * (10 - i) for i in range(9))
    remainder = total % 11
    return check_digit == (remainder if remainder < 2 else 11 - remainder)
