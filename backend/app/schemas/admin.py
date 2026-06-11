import uuid
from datetime import datetime

from pydantic import BaseModel, EmailStr, Field

from app.schemas.common import ORMModel


# ---------- Negocios ----------

class BusinessCreateIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    slug: str | None = None  # se genera del nombre si se omite
    description: str | None = None
    category: str | None = None
    address: str | None = None
    phone: str | None = None
    timezone: str = "America/Mexico_City"
    logo_url: str | None = None
    cover_url: str | None = None


class BusinessUpdateIn(BaseModel):
    name: str | None = None
    description: str | None = None
    category: str | None = None
    address: str | None = None
    phone: str | None = None
    timezone: str | None = None
    logo_url: str | None = None
    cover_url: str | None = None
    active: bool | None = None


class TierRuleIn(BaseModel):
    tier: str  # bronce | plata | oro
    min_lifetime_points: int = Field(ge=0)
    benefits: dict | None = None


class BusinessRulesIn(BaseModel):
    earn_rate_pesos: float | None = Field(default=None, gt=0)
    point_value_pesos: float | None = Field(default=None, gt=0)
    welcome_points: int | None = Field(default=None, ge=0)
    birthday_points: int | None = Field(default=None, ge=0)
    referral_points: int | None = Field(default=None, ge=0)
    tiers: list[TierRuleIn] | None = None


class BusinessOut(ORMModel):
    id: uuid.UUID
    name: str
    slug: str
    logo_url: str | None
    cover_url: str | None
    description: str | None
    category: str | None
    address: str | None
    phone: str | None
    timezone: str
    earn_rate_pesos: float
    point_value_pesos: float
    welcome_points: int
    birthday_points: int
    referral_points: int
    active: bool
    created_at: datetime


# ---------- Promos / Recompensas ----------

class PromotionIn(BaseModel):
    business_id: uuid.UUID
    title: str = Field(min_length=1, max_length=160)
    description: str | None = None
    image_url: str | None = None
    discount_type: str = "info"  # percent | amount | 2x1 | free_item | info
    discount_value: float | None = None
    terms: str | None = None
    valid_from: datetime | None = None
    valid_to: datetime | None = None
    target: str = "all"  # all | tier | birthday | new
    active: bool = True


class PromotionUpdateIn(BaseModel):
    title: str | None = None
    description: str | None = None
    image_url: str | None = None
    discount_type: str | None = None
    discount_value: float | None = None
    terms: str | None = None
    valid_from: datetime | None = None
    valid_to: datetime | None = None
    target: str | None = None
    active: bool | None = None


class RewardIn(BaseModel):
    business_id: uuid.UUID
    title: str = Field(min_length=1, max_length=160)
    description: str | None = None
    image_url: str | None = None
    points_cost: int = Field(gt=0)
    type: str = "dish"  # dish | discount | experience | pay_with_points
    valid_from: datetime | None = None
    valid_to: datetime | None = None
    stock: int | None = None
    active: bool = True


class RewardUpdateIn(BaseModel):
    title: str | None = None
    description: str | None = None
    image_url: str | None = None
    points_cost: int | None = Field(default=None, gt=0)
    type: str | None = None
    valid_from: datetime | None = None
    valid_to: datetime | None = None
    stock: int | None = None
    active: bool | None = None


# ---------- Staff ----------

class StaffCreateIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8)
    pin: str | None = Field(default=None, min_length=4, max_length=8)
    role: str = "cashier"  # cashier | manager | owner
    branch_id: uuid.UUID | None = None


class StaffUpdateIn(BaseModel):
    name: str | None = None
    password: str | None = Field(default=None, min_length=8)
    pin: str | None = Field(default=None, min_length=4, max_length=8)
    role: str | None = None
    branch_id: uuid.UUID | None = None
    active: bool | None = None


class StaffOut(ORMModel):
    id: uuid.UUID
    business_id: uuid.UUID
    branch_id: uuid.UUID | None
    name: str
    email: str
    role: str
    active: bool


# ---------- Clientes / ajustes ----------

class AdjustPointsIn(BaseModel):
    points: int  # positivo o negativo
    reason: str = Field(min_length=3, max_length=300)


class AdminUserOut(ORMModel):
    id: uuid.UUID
    business_id: uuid.UUID
    first_name: str
    last_name: str
    email: str
    phone: str | None
    membership_number: str
    tier: str
    points_balance: int
    lifetime_points: int
    referral_code: str
    status: str
    email_verified: bool
    created_at: datetime


# ---------- Media / Métricas / Auditoría ----------

class MediaOut(ORMModel):
    id: uuid.UUID
    business_id: uuid.UUID | None
    url: str
    thumb_url: str | None
    kind: str
    width: int | None
    height: int | None
    size_bytes: int | None
    created_at: datetime


class MetricsOut(BaseModel):
    business_id: uuid.UUID | None
    total_customers: int
    active_customers_30d: int
    points_earned: int
    points_redeemed: int
    transactions_count: int
    redemptions_used: int
    top_customers: list[dict]


class AuditLogOut(ORMModel):
    id: uuid.UUID
    actor_id: uuid.UUID | None
    action: str
    entity: str
    entity_id: str | None
    meta: dict | None
    created_at: datetime
