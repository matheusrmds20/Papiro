"""converte colunas de dinheiro de double precision para numeric(10,2)

Revision ID: a1b2c3d4e5f7
Revises: 79e7e5c655ad
Create Date: 2026-12-21 18:00:00.000000

Colunas de dinheiro eram ``Float`` (Postgres ``double precision``), o que
introduz erro binário na leitura/soma (ex.: 0.1 + 0.2 -> 0.30000000000000004).
O domínio já calcula em ``Decimal`` (``app/domain/pricing.py``); o banco passa
a guardar ``NUMERIC(10,2)``, que é exato em centavos:

- products.price
- orders.subtotal, discount_amount, shipping_cost, total
- order_items.price
- payments.amount
- coupons.discount_value, min_purchase, max_discount

ANOTAÇÃO: a migration usa ``USING coluna::numeric(10,2)`` para garantir o cast
explícito no Postgres (double -> numeric pode falhar sem ele em alguns casos);
valores já gravados com mais de 2 casas são arredondados pelo cast.

``down_revision`` = 79e7e5c655ad (add refresh_tokens), o HEAD anterior.
"""
from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "a1b2c3d4e5f7"
down_revision: str | Sequence[str] | None = "79e7e5c655ad"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

# (tabela, coluna, nullable) — as mesmas 10 colunas dos models.
COLUNAS: tuple[tuple[str, str, bool], ...] = (
    ("products", "price", False),
    ("orders", "subtotal", False),
    ("orders", "discount_amount", False),
    ("orders", "shipping_cost", False),
    ("orders", "total", False),
    ("order_items", "price", False),
    ("payments", "amount", False),
    ("coupons", "discount_value", False),
    ("coupons", "min_purchase", True),
    ("coupons", "max_discount", True),
)


def upgrade() -> None:
    """Converte as 10 colunas de dinheiro para NUMERIC(10,2)."""
    for tabela, coluna, nullable in COLUNAS:
        op.alter_column(
            tabela,
            coluna,
            type_=sa.Numeric(10, 2),
            existing_type=sa.Float(),
            existing_nullable=nullable,
            postgresql_using=f"{coluna}::numeric(10,2)",
        )


def downgrade() -> None:
    """Volta para double precision (perde a exatidão de centavos)."""
    for tabela, coluna, nullable in COLUNAS:
        op.alter_column(
            tabela,
            coluna,
            type_=sa.Float(),
            existing_type=sa.Numeric(10, 2),
            existing_nullable=nullable,
            postgresql_using=f"{coluna}::double precision",
        )
