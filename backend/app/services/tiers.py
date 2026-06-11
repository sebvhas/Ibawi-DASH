"""Cálculo de niveles (Bronce → Plata → Oro) por lifetime_points."""

import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import TierConfig, User

TIER_ORDER = ["bronce", "plata", "oro"]
DEFAULT_THRESHOLDS = {"bronce": 0, "plata": 1500, "oro": 4000}


async def get_thresholds(db: AsyncSession, business_id: uuid.UUID) -> dict[str, int]:
    rows = (
        await db.execute(select(TierConfig).where(TierConfig.business_id == business_id))
    ).scalars().all()
    thresholds = dict(DEFAULT_THRESHOLDS)
    for row in rows:
        if row.tier in thresholds:
            thresholds[row.tier] = row.min_lifetime_points
    return thresholds


def tier_for(lifetime_points: int, thresholds: dict[str, int]) -> str:
    current = "bronce"
    for tier in TIER_ORDER:
        if lifetime_points >= thresholds.get(tier, 0):
            current = tier
    return current


def next_tier_info(lifetime_points: int, thresholds: dict[str, int]) -> tuple[str | None, int | None]:
    """Devuelve (siguiente_nivel, umbral) o (None, None) si ya está en oro."""
    for tier in TIER_ORDER:
        threshold = thresholds.get(tier, 0)
        if lifetime_points < threshold:
            return tier, threshold
    return None, None


async def recalc_tier(db: AsyncSession, user: User) -> bool:
    """Recalcula el nivel del usuario. Devuelve True si subió de nivel.

    Los canjes no restan lifetime, así que el nivel nunca baja (§6.5).
    """
    thresholds = await get_thresholds(db, user.business_id)
    new_tier = tier_for(user.lifetime_points, thresholds)
    if TIER_ORDER.index(new_tier) > TIER_ORDER.index(user.tier):
        user.tier = new_tier
        return True
    return False
