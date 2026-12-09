"""buat tabel matkul

Revision ID: 3a1441f3a6d6
Revises: 
Create Date: 2026-12-09 15:57:27.131428

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '3a1441f3a6d6'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table(
        "matkul",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("kode", sa.String(12), nullable=False, unique=True),
        sa.Column("nama", sa.Text(), nullable=False),
        sa.Column("sks", sa.Integer(), nullable=False),
    )

def downgrade() -> None:
    """Downgrade schema."""
    op.drop_table("matkul")