"""Alta de clientes: membresía, QR firmado, código de referido."""

import uuid
from datetime import date

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import ApiError
from app.core.security import (
    create_qr_token,
    generate_otp,
    generate_referral_code,
    hash_password,
)
from app.models import Business, Referral, User


async def _next_membership_number(db: AsyncSession) -> str:
    count = (await db.execute(select(func.count(User.id)))).scalar_one()
    for offset in range(1, 50):
        candidate = f"SUMA-{count + offset:06d}"
        exists = (
            await db.execute(select(User.id).where(User.membership_number == candidate))
        ).scalar_one_or_none()
        if exists is None:
            return candidate
    raise ApiError("internal", "No se pudo generar el número de membresía.", 500)


async def _unique_referral_code(db: AsyncSession, first_name: str) -> str:
    for _ in range(20):
        code = generate_referral_code(first_name)
        exists = (
            await db.execute(select(User.id).where(User.referral_code == code))
        ).scalar_one_or_none()
        if exists is None:
            return code
    raise ApiError("internal", "No se pudo generar el código de referido.", 500)


async def create_customer(
    db: AsyncSession,
    *,
    business: Business,
    first_name: str,
    last_name: str,
    email: str,
    password: str,
    phone: str | None = None,
    birthdate: date | None = None,
    referral_code: str | None = None,
    email_verified: bool = False,
) -> User:
    existing = (
        await db.execute(select(User.id).where(User.email == email.lower()))
    ).scalar_one_or_none()
    if existing is not None:
        raise ApiError("email_taken", "Ya existe una cuenta con ese correo.", 409)

    referrer: User | None = None
    if referral_code:
        referrer = (
            await db.execute(select(User).where(User.referral_code == referral_code.upper()))
        ).scalar_one_or_none()
        if referrer is None:
            raise ApiError("invalid_referral", "El código de referido no existe.", 422)

    user_id = uuid.uuid4()
    user = User(
        id=user_id,
        business_id=business.id,
        first_name=first_name,
        last_name=last_name,
        email=email.lower(),
        phone=phone,
        password_hash=hash_password(password),
        birthdate=birthdate,
        qr_token=create_qr_token(str(user_id), 1),
        qr_version=1,
        membership_number=await _next_membership_number(db),
        referral_code=await _unique_referral_code(db, first_name),
        referred_by=referrer.id if referrer else None,
        email_verified=email_verified,
        email_otp=None if email_verified else generate_otp(),
    )
    db.add(user)
    await db.flush()

    if referrer is not None:
        db.add(Referral(referrer_id=referrer.id, referred_id=user.id, status="pending"))
        await db.flush()

    return user


def rotate_qr(user: User) -> str:
    """Regenera el QR del cliente invalidando el anterior (§6.6)."""
    user.qr_version += 1
    user.qr_token = create_qr_token(str(user.id), user.qr_version)
    return user.qr_token
