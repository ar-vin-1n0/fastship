"""add_new

Revision ID: 44f74ac4d5bd
Revises: b7f156c17b7e
Create Date: 2026-11-23 12:27:50.180252

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '44f74ac4d5bd'
down_revision: Union[str, Sequence[str], None] = 'b7f156c17b7e'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.alter_column(
        "delivery_partner",
        "is_verified",
        new_column_name="email_verified",
        existing_type=sa.Boolean(),
        existing_nullable=False,
    )
    op.alter_column(
        "seller",
        "is_verified",
        new_column_name="email_verified",
        existing_type=sa.Boolean(),
        existing_nullable=False,
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.alter_column(
        "seller",
        "email_verified",
        new_column_name="is_verified",
        existing_type=sa.Boolean(),
        existing_nullable=False,
    )
    op.alter_column(
        "delivery_partner",
        "email_verified",
        new_column_name="is_verified",
        existing_type=sa.Boolean(),
        existing_nullable=False,
    )
