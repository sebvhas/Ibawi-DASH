import uuid

from pydantic import BaseModel, Field, model_validator


class ScanIn(BaseModel):
    qr_token: str | None = None
    membership_number: str | None = None

    @model_validator(mode="after")
    def one_of(self):
        if not self.qr_token and not self.membership_number:
            raise ValueError("Envía qr_token o membership_number.")
        return self


class ScannedCustomerOut(BaseModel):
    user_id: uuid.UUID
    first_name: str
    last_name: str
    membership_number: str
    tier: str
    points_balance: int
    avatar_url: str | None


class EarnIn(BaseModel):
    user_id: uuid.UUID
    amount_spent_pesos: float | None = Field(default=None, gt=0)
    points: int | None = Field(default=None, gt=0)  # acumulación manual
    reference: str | None = None
    client_request_id: str | None = None  # idempotencia (evita doble registro)
    notes: str | None = None

    @model_validator(mode="after")
    def one_of(self):
        if self.amount_spent_pesos is None and self.points is None:
            raise ValueError("Envía amount_spent_pesos o points.")
        return self


class StaffDashboardOut(BaseModel):
    business_id: uuid.UUID
    business_name: str
    staff_name: str
    customers_today: int
    points_awarded_today: int
    redemptions_today: int
