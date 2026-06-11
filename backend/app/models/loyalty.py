import uuid
from datetime import datetime

from sqlalchemy import (
    JSON,
    Boolean,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    String,
    Text,
    UniqueConstraint,
    Uuid,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db import Base, TimestampMixin, UUIDPkMixin, utcnow


class Transaction(Base, UUIDPkMixin):
    """Núcleo del sistema: cada movimiento de puntos (earn/redeem/adjust)."""

    __tablename__ = "transactions"
    __table_args__ = (
        UniqueConstraint("client_request_id", name="uq_tx_client_request_id"),
        Index("ix_tx_user_created", "user_id", "created_at"),
        Index("ix_tx_business_created", "business_id", "created_at"),
    )

    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"), index=True)
    business_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("businesses.id"), index=True)
    branch_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("branches.id"))
    staff_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("staff.id"))
    type: Mapped[str] = mapped_column(String(10))  # earn | redeem | adjust
    amount_spent_pesos: Mapped[float | None] = mapped_column(Numeric(10, 2))
    points: Mapped[int] = mapped_column(Integer)  # positivo o negativo
    balance_after: Mapped[int] = mapped_column(Integer)
    # purchase | manual | reward | referral | birthday | welcome | pay_with_points | adjust
    source: Mapped[str] = mapped_column(String(20), default="purchase")
    reference: Mapped[str | None] = mapped_column(String(120))
    client_request_id: Mapped[str | None] = mapped_column(String(120))  # idempotencia
    notes: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, server_default=func.now(), index=True
    )


class Reward(Base, UUIDPkMixin, TimestampMixin):
    """Catálogo de canje (platillos/beneficios)."""

    __tablename__ = "rewards"

    business_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("businesses.id"), index=True)
    title: Mapped[str] = mapped_column(String(160))
    description: Mapped[str | None] = mapped_column(Text)
    image_url: Mapped[str | None] = mapped_column(String(500))
    points_cost: Mapped[int] = mapped_column(Integer)
    type: Mapped[str] = mapped_column(String(20), default="dish")  # dish | discount | experience | pay_with_points
    active: Mapped[bool] = mapped_column(Boolean, default=True)
    valid_from: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    valid_to: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    stock: Mapped[int | None] = mapped_column(Integer)
    created_by: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("platform_admins.id"))


class Redemption(Base, UUIDPkMixin):
    """Canjes: pendientes hasta que el staff los confirma en caja.

    Los puntos NO se descuentan al crear el canje; se descuentan al validar
    el `redeem_code` en caja (regla de negocio §6.7).
    """

    __tablename__ = "redemptions"

    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"), index=True)
    reward_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("rewards.id"))
    transaction_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("transactions.id"))
    business_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("businesses.id"), index=True)
    staff_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("staff.id"))
    redeem_code: Mapped[str] = mapped_column(String(16), unique=True, index=True)
    status: Mapped[str] = mapped_column(String(12), default="pending")  # pending | used | expired | cancelled
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, server_default=func.now()
    )
    used_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class Promotion(Base, UUIDPkMixin, TimestampMixin):
    """Promos/descuentos informativos que ve el cliente."""

    __tablename__ = "promotions"

    business_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("businesses.id"), index=True)
    title: Mapped[str] = mapped_column(String(160))
    description: Mapped[str | None] = mapped_column(Text)
    image_url: Mapped[str | None] = mapped_column(String(500))
    discount_type: Mapped[str] = mapped_column(String(20), default="info")  # percent | amount | 2x1 | free_item | info
    discount_value: Mapped[float | None] = mapped_column(Numeric(10, 2))
    terms: Mapped[str | None] = mapped_column(Text)
    valid_from: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    valid_to: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    target: Mapped[str] = mapped_column(String(20), default="all")  # all | tier | birthday | new
    active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_by: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("platform_admins.id"))


class TierConfig(Base, UUIDPkMixin, TimestampMixin):
    """Umbrales y beneficios de niveles por negocio."""

    __tablename__ = "tiers_config"
    __table_args__ = (UniqueConstraint("business_id", "tier", name="uq_tier_business"),)

    business_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("businesses.id"), index=True)
    tier: Mapped[str] = mapped_column(String(20))  # bronce | plata | oro
    min_lifetime_points: Mapped[int] = mapped_column(Integer, default=0)
    benefits: Mapped[dict | None] = mapped_column(JSON)


class Referral(Base, UUIDPkMixin):
    __tablename__ = "referrals"

    referrer_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"), index=True)
    referred_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"), unique=True)
    reward_points: Mapped[int] = mapped_column(Integer, default=0)
    status: Mapped[str] = mapped_column(String(12), default="pending")  # pending | completed
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, server_default=func.now()
    )
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
