"""add document_ids to chat_sessions

Revision ID: 9b2626dfb3e9
Revises: 6650b4aa8991
Create Date: 2026-11-25 20:17:39.193343

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = "9b2626dfb3e9"
down_revision: str | Sequence[str] | None = "6650b4aa8991"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Upgrade schema."""
    op.add_column(
        "chat_sessions",
        sa.Column(
            "document_ids", postgresql.JSONB(astext_type=sa.Text()), nullable=True
        ),
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_column("chat_sessions", "document_ids")
