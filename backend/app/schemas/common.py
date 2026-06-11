import uuid
from datetime import datetime
from typing import Generic, TypeVar

from pydantic import BaseModel, ConfigDict

T = TypeVar("T")


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class Page(BaseModel, Generic[T]):
    items: list[T]
    total: int
    page: int
    page_size: int


class TransactionOut(ORMModel):
    id: uuid.UUID
    user_id: uuid.UUID
    business_id: uuid.UUID
    branch_id: uuid.UUID | None
    staff_id: uuid.UUID | None
    type: str
    amount_spent_pesos: float | None
    points: int
    balance_after: int
    source: str
    reference: str | None
    notes: str | None
    created_at: datetime


class PromotionOut(ORMModel):
    id: uuid.UUID
    business_id: uuid.UUID
    title: str
    description: str | None
    image_url: str | None
    discount_type: str
    discount_value: float | None
    terms: str | None
    valid_from: datetime | None
    valid_to: datetime | None
    target: str
    active: bool


class RewardOut(ORMModel):
    id: uuid.UUID
    business_id: uuid.UUID
    title: str
    description: str | None
    image_url: str | None
    points_cost: int
    type: str
    active: bool
    valid_from: datetime | None
    valid_to: datetime | None
    stock: int | None


class RedemptionOut(ORMModel):
    id: uuid.UUID
    user_id: uuid.UUID
    reward_id: uuid.UUID
    transaction_id: uuid.UUID | None
    business_id: uuid.UUID
    redeem_code: str
    status: str
    created_at: datetime
    used_at: datetime | None


class NotificationOut(ORMModel):
    id: uuid.UUID
    title: str
    body: str | None
    type: str
    data: dict | None
    read: bool
    created_at: datetime
