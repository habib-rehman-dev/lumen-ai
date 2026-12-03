"""chat pinned

Revision ID: 024247bf79df
Revises: 9b2626dfb3e9
Create Date: 2026-11-25 22:05:53.724515

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '024247bf79df'
down_revision: Union[str, Sequence[str], None] = '9b2626dfb3e9'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.add_column('chat_sessions', sa.Column('pinned', sa.Boolean(), server_default=sa.text('false'), nullable=False))


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_column('chat_sessions', 'pinned')