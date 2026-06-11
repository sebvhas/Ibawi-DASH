import uuid
from datetime import date

from pydantic import BaseModel, EmailStr, Field

from app.schemas.common import ORMModel


class RegisterIn(BaseModel):
    first_name: str = Field(min_length=1, max_length=80)
    last_name: str = Field(min_length=1, max_length=80)
    email: EmailStr
    phone: str | None = None
    password: str = Field(min_length=8, max_length=128)
    birthdate: date | None = None
    referral_code: str | None = None
    business_slug: str | None = None  # si se omite, se usa el primer negocio activo (piloto)
    accept_terms: bool = True


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class StaffPinLoginIn(BaseModel):
    email: EmailStr
    pin: str = Field(min_length=4, max_length=8)


class RefreshIn(BaseModel):
    refresh_token: str


class TokenPair(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class VerifyEmailIn(BaseModel):
    email: EmailStr
    code: str = Field(min_length=4, max_length=10)


class ResendOtpIn(BaseModel):
    email: EmailStr


class ForgotPasswordIn(BaseModel):
    email: EmailStr


class ResetPasswordIn(BaseModel):
    token: str
    new_password: str = Field(min_length=8, max_length=128)


class MeOut(BaseModel):
    id: uuid.UUID
    role: str
    name: str
    email: str
    business_id: uuid.UUID | None = None


class CustomerOut(ORMModel):
    id: uuid.UUID
    business_id: uuid.UUID
    first_name: str
    last_name: str
    email: str
    phone: str | None
    birthdate: date | None
    membership_number: str
    tier: str
    points_balance: int
    lifetime_points: int
    referral_code: str
    avatar_url: str | None
    email_verified: bool
