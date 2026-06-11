"""Regalos automáticos: bienvenida (al verificar cuenta) y cumpleaños (job diario)."""

from datetime import date, datetime, timezone

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Business, User
from app.services.points import earn_points


async def grant_welcome_gift(db: AsyncSession, user: User, business: Business):
    """+welcome_points al verificar la cuenta (idempotente vía client_request_id)."""
    if business.welcome_points <= 0:
        return None
    return await earn_points(
        db,
        user=user,
        business=business,
        points=business.welcome_points,
        source="welcome",
        reference="welcome-gift",
        client_request_id=f"welcome:{user.id}",
    )


async def grant_birthday_gifts(db: AsyncSession, today: date | None = None) -> int:
    """Job diario: acredita puntos de cumpleaños a quienes cumplen hoy.

    Usa last_birthday_gift_year para no duplicar dentro del mismo año.
    Devuelve cuántos regalos otorgó.
    """
    today = today or datetime.now(timezone.utc).date()
    users = (
        await db.execute(
            select(User).where(
                User.birthdate.is_not(None),
                User.status == "active",
                User.email_verified.is_(True),
            )
        )
    ).scalars().all()

    granted = 0
    for user in users:
        if (user.birthdate.month, user.birthdate.day) != (today.month, today.day):
            continue
        if user.last_birthday_gift_year == today.year:
            continue
        business = await db.get(Business, user.business_id)
        if business is None or not business.active or business.birthday_points <= 0:
            continue
        await earn_points(
            db,
            user=user,
            business=business,
            points=business.birthday_points,
            source="birthday",
            reference=f"birthday:{today.year}",
            client_request_id=f"birthday:{user.id}:{today.year}",
        )
        user.last_birthday_gift_year = today.year
        granted += 1

    return granted
