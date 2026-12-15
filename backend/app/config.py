import logging
import os

from pydantic import Field
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./gymapp.db"
    SECRET_KEY: str = Field(default="dev-only-change-me")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # CORS — environment-based origin list (comma-separated). Both loopback
    # spellings are in the default: the frontend must bind 127.0.0.1, so a
    # browser opened there sends `Origin: http://127.0.0.1:3000` and the
    # preflight was rejected while only `localhost` was listed.
    CORS_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000"
    # Optional regex for origins that cannot be enumerated — every Vercel
    # preview deployment gets its own hostname, so the frontend origin varies
    # per deploy. Matched against the full Origin header.
    CORS_ALLOW_ORIGIN_REGEX: str = ""

    # Environment toggle — controls seeding and error detail in responses
    ENVIRONMENT: str = "development"

    # Root logging level for the app logger ("DEBUG", "INFO", "WARNING", ...).
    # The request log (method, path, status, duration) is written at INFO, so
    # WARNING silences it.
    LOG_LEVEL: str = "INFO"

    # Longest plausible training session. A member who scans in and forgets to
    # scan out otherwise stays "inside" forever: the next scan is refused as a
    # double check-in and every open-session list shows them at the gym. Past
    # this many hours an open session is closed automatically and its duration
    # is capped at this value.
    MAX_WORKOUT_HOURS: int = 4

    # Rate limiting (simple in-memory, per-minute)
    LOGIN_RATE_LIMIT: int = 5
    # Per-account login ceiling, independent of the per-IP one.
    #
    # The IP bucket alone lets a distributed attempt spray the same account from
    # many addresses, each starting with a full quota. This bucket is keyed on
    # the identifier the caller typed (the normalized email/national code), so
    # guessing one account's password is bounded however many IPs are used. It
    # is deliberately larger than the IP limit: a household or a gym's shared
    # network can legitimately produce several failures for one person, while a
    # script walking a wordlist still hits the ceiling.
    LOGIN_RATE_LIMIT_ACCOUNT: int = 15
    FRONTEND_URL: str = "http://localhost:3000"

    # Seed demo data (default admin/coach/athlete credentials) on startup in
    # non-production environments. Local dev seeds by default (ENVIRONMENT
    # defaults to "development"); staging/production-like environments only
    # seed when explicitly opted in via SEED_DEMO_DATA=true, so staging never
    # gets default credentials by accident.
    SEED_DEMO_DATA: bool = False

    # Proxy trust — the login rate limiter keys on client IP. X-Forwarded-For
    # is only honored when this is true (i.e. the app really sits behind a
    # trusted reverse proxy that sets/sanitizes the header). Default false:
    # an attacker can otherwise bypass the limiter by rotating a spoofed
    # X-Forwarded-For on every request.
    TRUST_PROXY: bool = False

    SMTP_HOST: str = ""
    SMTP_PORT: int = 587
    SMTP_USERNAME: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM: str = ""
    SMTP_STARTTLS: bool = True
    SMTP_SSL: bool = False

    model_config = {"env_file": ".env", "extra": "ignore"}

    @property
    def cors_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    @property
    def cors_origin_regex(self) -> str | None:
        pattern = self.CORS_ALLOW_ORIGIN_REGEX.strip()
        return pattern or None

    @property
    def is_production(self) -> bool:
        return self.ENVIRONMENT == "production"

    @property
    def log_level(self) -> int:
        return getattr(logging, self.LOG_LEVEL.strip().upper(), logging.INFO)


settings = Settings()

if settings.is_production and settings.SECRET_KEY in ("dev-only-change-me", "change-me", ""):
    raise RuntimeError("SECRET_KEY must be set to a strong random value in production")
if settings.is_production and len(settings.SECRET_KEY) < 32:
    raise RuntimeError("SECRET_KEY must be at least 32 characters in production")
