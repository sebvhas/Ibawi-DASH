"""Lógica de puntos: acumular, canjear y ajustar (reglas §6).

Toda mutación de saldo pasa por aquí para garantizar:
  - floor(monto / earn_rate) en acumulaciones por monto
  - saldo nunca negativo
  - lifetime_points solo crece (canjes no restan)
  - balance_after en cada transacción
  - idempotencia vía client_request_id
  - recalculo de nivel + notificación + evento realtime
"""

import math
import uuid
from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import ApiError
from app.models import Business, Notification, Referral, Transaction, User
from app.realtime import socket as rt
from app.services import tiers as tiers_service


def points_for_amount(amount_spent_pesos: float, earn_rate_pesos: float) -> int:
    """Regla §6.1: points = floor(monto / earn_rate). Default floor(monto / 10)."""
    if earn_rate_pesos <= 0:
        raise ApiError("invalid_rule", "La tasa de acumulación del negocio es inválida.", 500)
    return math.floor(float(amount_spent_pesos) / float(earn_rate_pesos))


async def _notify(db: AsyncSession, user: User, title: str, body: str, type_: str, data: dict | None = None):
    db.add(Notification(user_id=user.id, title=title, body=body, type=type_, data=data))


async def _check_idempotency(db: AsyncSession, client_request_id: str | None) -> Transaction | None:
    if not client_request_id:
        return None
    return (
        await db.execute(
            select(Transaction).where(Transaction.client_request_id == client_request_id)
        )
    ).scalar_one_or_none()


async def earn_points(
    db: AsyncSession,
    *,
    user: User,
    business: Business,
    staff_id: uuid.UUID | None = None,
    branch_id: uuid.UUID | None = None,
    amount_spent_pesos: float | None = None,
    points: int | None = None,
    source: str = "purchase",
    reference: str | None = None,
    client_request_id: str | None = None,
    notes: str | None = None,
    emit: bool = True,
) -> Transaction:
    """Acredita puntos por compra (monto), manual (points) o automáticos.

    Idempotente: si client_request_id ya existe, devuelve la transacción original.
    """
    existing = await _check_idempotency(db, client_request_id)
    if existing is not None:
        return existing

    if points is None:
        if amount_spent_pesos is None:
            raise ApiError("invalid_input", "Envía un monto o puntos a acreditar.", 422)
        points = points_for_amount(amount_spent_pesos, business.earn_rate_pesos)

    if points < 0:
        raise ApiError("invalid_input", "Los puntos a acreditar no pueden ser negativos.", 422)

    user.points_balance += points
    user.lifetime_points += points

    tx = Transaction(
        user_id=user.id,
        business_id=business.id,
        branch_id=branch_id,
        staff_id=staff_id,
        type="earn",
        amount_spent_pesos=amount_spent_pesos,
        points=points,
        balance_after=user.points_balance,
        source=source if amount_spent_pesos is not None or source != "purchase" else "manual",
        reference=reference,
        client_request_id=client_request_id,
        notes=notes,
    )
    db.add(tx)

    upgraded = await tiers_service.recalc_tier(db, user)

    await _notify(
        db,
        user,
        "¡Puntos acreditados!",
        f"Ganaste {points} puntos. Tu saldo es {user.points_balance} pts.",
        "points",
        {"points": points, "balance": user.points_balance, "source": source},
    )
    if upgraded:
        await _notify(
            db,
            user,
            "¡Subiste de nivel!",
            f"Ahora eres nivel {user.tier.capitalize()}. Disfruta tus nuevos beneficios.",
            "tier_up",
            {"tier": user.tier},
        )

    # Referidos (§6.8): la primera compra calificada completa el referido.
    if source == "purchase":
        await complete_referral_if_pending(db, user, business)

    await db.flush()

    if emit:
        payload = {
            "user_id": str(user.id),
            "business_id": str(business.id),
            "points": points,
            "balance": user.points_balance,
            "tier": user.tier,
            "transaction_id": str(tx.id),
        }
        await rt.emit_points_earned(str(user.id), str(business.id), payload)
        if upgraded:
            await rt.emit_tier_upgraded(str(user.id), {"user_id": str(user.id), "tier": user.tier})

    return tx


async def deduct_points(
    db: AsyncSession,
    *,
    user: User,
    business: Business,
    points: int,
    source: str,
    staff_id: uuid.UUID | None = None,
    branch_id: uuid.UUID | None = None,
    reference: str | None = None,
    client_request_id: str | None = None,
    notes: str | None = None,
) -> Transaction:
    """Descuenta puntos (canje o pago con puntos). Nunca deja saldo negativo (§6.4)."""
    existing = await _check_idempotency(db, client_request_id)
    if existing is not None:
        return existing

    if points <= 0:
        raise ApiError("invalid_input", "Los puntos a canjear deben ser mayores a cero.", 422)
    if user.points_balance < points:
        raise ApiError(
            "insufficient_points",
            "Saldo de puntos insuficiente.",
            409,
            {"balance": user.points_balance, "requested": points},
        )

    user.points_balance -= points

    tx = Transaction(
        user_id=user.id,
        business_id=business.id,
        branch_id=branch_id,
        staff_id=staff_id,
        type="redeem",
        amount_spent_pesos=None,
        points=-points,
        balance_after=user.points_balance,
        source=source,
        reference=reference,
        client_request_id=client_request_id,
        notes=notes,
    )
    db.add(tx)
    await db.flush()
    return tx


async def adjust_points(
    db: AsyncSession,
    *,
    user: User,
    business: Business,
    points: int,
    reason: str,
    actor: str,
) -> Transaction:
    """Ajuste manual (admin). Positivo o negativo; auditable; nunca saldo negativo."""
    if points == 0:
        raise ApiError("invalid_input", "El ajuste no puede ser cero.", 422)
    if user.points_balance + points < 0:
        raise ApiError(
            "insufficient_points",
            "El ajuste dejaría el saldo en negativo.",
            409,
            {"balance": user.points_balance, "adjust": points},
        )

    user.points_balance += points
    if points > 0:
        user.lifetime_points += points

    tx = Transaction(
        user_id=user.id,
        business_id=business.id,
        type="adjust",
        points=points,
        balance_after=user.points_balance,
        source="manual",
        notes=f"Ajuste por {actor}: {reason}",
    )
    db.add(tx)
    if points > 0:
        upgraded = await tiers_service.recalc_tier(db, user)
        if upgraded:
            await _notify(
                db,
                user,
                "¡Subiste de nivel!",
                f"Ahora eres nivel {user.tier.capitalize()}.",
                "tier_up",
                {"tier": user.tier},
            )
    await db.flush()
    return tx


async def complete_referral_if_pending(db: AsyncSession, referred: User, business: Business):
    """Primera compra calificada del referido → puntos para ambos (§6.8)."""
    referral = (
        await db.execute(
            select(Referral).where(
                Referral.referred_id == referred.id, Referral.status == "pending"
            )
        )
    ).scalar_one_or_none()
    if referral is None:
        return

    referrer = await db.get(User, referral.referrer_id)
    if referrer is None:
        return

    reward = business.referral_points
    referral.status = "completed"
    referral.reward_points = reward
    referral.completed_at = datetime.now(timezone.utc)

    for person in (referrer, referred):
        await earn_points(
            db,
            user=person,
            business=business,
            points=reward,
            source="referral",
            reference=f"referral:{referral.id}",
            emit=False,
        )
