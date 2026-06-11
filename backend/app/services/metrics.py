"""Métricas globales y por negocio para el panel de plataforma."""

import uuid
from datetime import datetime, timedelta, timezone

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Redemption, Transaction, User


async def compute_metrics(db: AsyncSession, business_id: uuid.UUID | None = None) -> dict:
    def scoped(stmt, column):
        return stmt.where(column == business_id) if business_id else stmt

    total_customers = (
        await db.execute(scoped(select(func.count(User.id)), User.business_id))
    ).scalar_one()

    since = datetime.now(timezone.utc) - timedelta(days=30)
    active_customers = (
        await db.execute(
            scoped(
                select(func.count(func.distinct(Transaction.user_id))).where(
                    Transaction.created_at >= since
                ),
                Transaction.business_id,
            )
        )
    ).scalar_one()

    points_earned = (
        await db.execute(
            scoped(
                select(func.coalesce(func.sum(Transaction.points), 0)).where(
                    Transaction.points > 0
                ),
                Transaction.business_id,
            )
        )
    ).scalar_one()

    points_redeemed = (
        await db.execute(
            scoped(
                select(func.coalesce(func.sum(-Transaction.points), 0)).where(
                    Transaction.points < 0
                ),
                Transaction.business_id,
            )
        )
    ).scalar_one()

    tx_count = (
        await db.execute(scoped(select(func.count(Transaction.id)), Transaction.business_id))
    ).scalar_one()

    redemptions_used = (
        await db.execute(
            scoped(
                select(func.count(Redemption.id)).where(Redemption.status == "used"),
                Redemption.business_id,
            )
        )
    ).scalar_one()

    top_rows = (
        await db.execute(
            scoped(
                select(
                    User.id,
                    User.first_name,
                    User.last_name,
                    User.membership_number,
                    User.lifetime_points,
                    User.points_balance,
                ),
                User.business_id,
            )
            .order_by(User.lifetime_points.desc())
            .limit(10)
        )
    ).all()

    return {
        "business_id": business_id,
        "total_customers": total_customers,
        "active_customers_30d": active_customers,
        "points_earned": int(points_earned),
        "points_redeemed": int(points_redeemed),
        "transactions_count": tx_count,
        "redemptions_used": redemptions_used,
        "top_customers": [
            {
                "user_id": str(r.id),
                "name": f"{r.first_name} {r.last_name}",
                "membership_number": r.membership_number,
                "lifetime_points": r.lifetime_points,
                "points_balance": r.points_balance,
            }
            for r in top_rows
        ],
    }
