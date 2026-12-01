import os
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

from app.config import settings

# Resolve DB path relative to backend/ dir, not CWD
def _resolve_db_url(url: str) -> str:
    if url.startswith("sqlite:///"):
        raw = url.replace("sqlite:///", "", 1)
        if not os.path.isabs(raw) and raw != ":memory:":
            # Resolve relative to backend/ directory
            backend_dir = Path(__file__).resolve().parent.parent
            abs_path = (backend_dir / raw).resolve()
            return f"sqlite:///{abs_path}"
    return url


_resolved_url = _resolve_db_url(settings.DATABASE_URL)

# SQLite needs check_same_thread=False only for that driver
connect_args = {"check_same_thread": False} if _resolved_url.startswith("sqlite") else {}

engine = create_engine(
    _resolved_url,
    connect_args=connect_args,
    # Pool pre-ping for resilience
    pool_pre_ping=True,
)


if _resolved_url.startswith("sqlite"):
    # SQLite ignores every FOREIGN KEY / ON DELETE clause unless this pragma is
    # on for the connection. Without it the model's CASCADE/SET NULL rules are
    # decorative here while Postgres would enforce them — deleting a user left
    # orphaned rows and the same schema behaved differently after a migration.
    from sqlalchemy import event

    @event.listens_for(engine, "connect")
    def _enable_sqlite_foreign_keys(dbapi_connection, _connection_record):
        cursor = dbapi_connection.cursor()
        try:
            cursor.execute("PRAGMA foreign_keys=ON")
        finally:
            cursor.close()
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
