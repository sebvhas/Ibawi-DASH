import uuid
from datetime import date

from sqlalchemy import Boolean, Date, ForeignKey, Integer, Numeric, String, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db import Base, TimestampMixin, UUIDPkMixin


class PlatformAdmin(Base, UUIDPkMixin, TimestampMixin):
    """Operadores de Suma (super-admin de la plataforma)."""

    __tablename__ = "platform_admins"

    name: Mapped[str] = mapped_column(String(120))
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    role: Mapped[str] = mapped_column(String(30), default="superadmin")  # superadmin | staff_plataforma
    active: Mapped[bool] = mapped_column(Boolean, default=True)


class Business(Base, UUIDPkMixin, TimestampMixin):
    """Restaurantes/negocios. Los da de alta el platform_admin."""

    __tablename__ = "businesses"

    name: Mapped[str] = mapped_column(String(120))
    slug: Mapped[str] = mapped_column(String(140), unique=True, index=True)
    logo_url: Mapped[str | None] = mapped_column(String(500))
    cover_url: Mapped[str | None] = mapped_column(String(500))
    description: Mapped[str | None] = mapped_column(Text)
    category: Mapped[str | None] = mapped_column(String(60))
    address: Mapped[str | None] = mapped_column(String(300))
    phone: Mapped[str | None] = mapped_column(String(30))
    timezone: Mapped[str] = mapped_column(String(60), default="America/Mexico_City")
    # Reglas de puntos configurables por negocio: $earn_rate_pesos = 1 punto; 1 punto = $point_value_pesos
    earn_rate_pesos: Mapped[float] = mapped_column(Numeric(10, 2), default=10)
    point_value_pesos: Mapped[float] = mapped_column(Numeric(10, 2), default=1)
    welcome_points: Mapped[int] = mapped_column(Integer, default=200)
    birthday_points: Mapped[int] = mapped_column(Integer, default=100)
    referral_points: Mapped[int] = mapped_column(Integer, default=100)
    active: Mapped[bool] = mapped_column(Boolean, default=True)
    onboarded_by: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("platform_admins.id"))

    branches: Mapped[list["Branch"]] = relationship(back_populates="business")


class Branch(Base, UUIDPkMixin, TimestampMixin):
    __tablename__ = "branches"

    business_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("businesses.id"), index=True)
    name: Mapped[str] = mapped_column(String(120))
    address: Mapped[str | None] = mapped_column(String(300))

    business: Mapped[Business] = relationship(back_populates="branches")


class User(Base, UUIDPkMixin, TimestampMixin):
    """Clientes finales.

    Decisión de modelo (piloto mono-negocio): el saldo vive en `users` y cada
    cliente pertenece a un `business_id`. Si Suma se vuelve compartido entre
    negocios, migrar a una tabla `memberships` (user_id + business_id +
    points_balance + tier) — ver README.
    """

    __tablename__ = "users"

    business_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("businesses.id"), index=True)
    first_name: Mapped[str] = mapped_column(String(80))
    last_name: Mapped[str] = mapped_column(String(80))
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    phone: Mapped[str | None] = mapped_column(String(30))
    password_hash: Mapped[str] = mapped_column(String(255))
    birthdate: Mapped[date | None] = mapped_column(Date)
    qr_token: Mapped[str] = mapped_column(String(500), unique=True)
    qr_version: Mapped[int] = mapped_column(Integer, default=1)
    membership_number: Mapped[str] = mapped_column(String(20), unique=True, index=True)
    tier: Mapped[str] = mapped_column(String(20), default="bronce")  # bronce | plata | oro
    points_balance: Mapped[int] = mapped_column(Integer, default=0)
    lifetime_points: Mapped[int] = mapped_column(Integer, default=0)
    referral_code: Mapped[str] = mapped_column(String(20), unique=True, index=True)
    referred_by: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("users.id"))
    avatar_url: Mapped[str | None] = mapped_column(String(500))
    status: Mapped[str] = mapped_column(String(20), default="active")  # active | blocked | deleted
    email_verified: Mapped[bool] = mapped_column(Boolean, default=False)
    email_otp: Mapped[str | None] = mapped_column(String(10))
    reset_token: Mapped[str | None] = mapped_column(String(255))
    last_birthday_gift_year: Mapped[int | None] = mapped_column(Integer)


class Staff(Base, UUIDPkMixin, TimestampMixin):
    """Empleados del restaurante (cajero/gerente/dueño)."""

    __tablename__ = "staff"

    business_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("businesses.id"), index=True)
    branch_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("branches.id"))
    name: Mapped[str] = mapped_column(String(120))
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    pin_hash: Mapped[str | None] = mapped_column(String(255))
    role: Mapped[str] = mapped_column(String(20), default="cashier")  # cashier | manager | owner
    active: Mapped[bool] = mapped_column(Boolean, default=True)
