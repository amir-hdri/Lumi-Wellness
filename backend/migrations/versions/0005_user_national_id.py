"""Iranian national ID on accounts, usable as a login identifier.

The column is nullable: accounts created before this revision, and staff intake
that has no code on hand, stay valid. Where it is set it is unique — it joins
email and phone as an identifier `POST /auth/login` accepts.
"""
from alembic import op
import sqlalchemy as sa

revision = "0005"
down_revision = "0004"
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table("users") as batch:
        batch.add_column(sa.Column("national_id", sa.String(), nullable=True))
    op.create_index("ix_users_national_id", "users", ["national_id"], unique=True)


def downgrade():
    op.drop_index("ix_users_national_id", table_name="users")
    with op.batch_alter_table("users") as batch:
        batch.drop_column("national_id")
