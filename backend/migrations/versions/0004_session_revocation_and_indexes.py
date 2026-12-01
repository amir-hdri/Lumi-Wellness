"""Server-side session revocation counter and hot-path indexes."""
from alembic import op
import sqlalchemy as sa

revision = "0004"
down_revision = "0003"
branch_labels = None
depends_on = None


def upgrade():
    # Folded into the session stamp every token carries, so bumping it
    # invalidates all tokens issued before a logout.
    with op.batch_alter_table("users") as batch:
        batch.add_column(
            sa.Column("token_version", sa.Integer(), nullable=False, server_default="0")
        )

    # Login looks users up by phone; every list read filters on the owner
    # foreign key and orders by a timestamp.
    op.create_index("ix_users_phone", "users", ["phone"])
    op.create_index("ix_memberships_user_id", "memberships", ["user_id"])
    op.create_index("ix_payments_user_id", "payments", ["user_id"])
    op.create_index("ix_checkins_user_id", "checkins", ["user_id"])
    op.create_index("ix_checkins_user_time", "checkins", ["user_id", "check_in_time"])
    op.create_index("ix_notifications_user_id", "notifications", ["user_id"])
    op.create_index("ix_notifications_user_read", "notifications", ["user_id", "is_read"])
    op.create_index("ix_goals_athlete_id", "goals", ["athlete_id"])
    op.create_index("ix_training_programs_coach_id", "training_programs", ["coach_id"])


def downgrade():
    op.drop_index("ix_training_programs_coach_id", table_name="training_programs")
    op.drop_index("ix_goals_athlete_id", table_name="goals")
    op.drop_index("ix_notifications_user_read", table_name="notifications")
    op.drop_index("ix_notifications_user_id", table_name="notifications")
    op.drop_index("ix_checkins_user_time", table_name="checkins")
    op.drop_index("ix_checkins_user_id", table_name="checkins")
    op.drop_index("ix_payments_user_id", table_name="payments")
    op.drop_index("ix_memberships_user_id", table_name="memberships")
    op.drop_index("ix_users_phone", table_name="users")
    with op.batch_alter_table("users") as batch:
        batch.drop_column("token_version")
