from datetime import date

from pydantic import BaseModel, Field


class ProfileUpdateIn(BaseModel):
    first_name: str | None = Field(default=None, min_length=1, max_length=80)
    last_name: str | None = Field(default=None, min_length=1, max_length=80)
    phone: str | None = None
    birthdate: date | None = None
    avatar_url: str | None = None


class QrOut(BaseModel):
    qr_token: str
    membership_number: str
    first_name: str
    last_name: str


class PointsOut(BaseModel):
    points_balance: int
    lifetime_points: int
    tier: str
    next_tier: str | None
    next_tier_at: int | None
    points_to_next_tier: int | None
    point_value_pesos: float
    pesos_equivalent: float


class RedeemRequestIn(BaseModel):
    notes: str | None = None


class PushTokenIn(BaseModel):
    token: str
    platform: str = "ios"


class ReferralOut(BaseModel):
    referral_code: str
    friends_invited: int
    points_earned: int
