import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import get_current_customer
from app.core.errors import ApiError, not_found
from app.core.security import generate_redeem_code
from app.db import get_db
from app.models import (
    Business,
    Notification,
    Promotion,
    PushToken,
    Redemption,
    Referral,
    Reward,
    Transaction,
    User,
)
from app.schemas.auth import CustomerOut
from app.schemas.common import (
    NotificationOut,
    Page,
    PromotionOut,
    RedemptionOut,
    RewardOut,
    TransactionOut,
)
from app.schemas.customer import (
    PointsOut,
    ProfileUpdateIn,
    PushTokenIn,
    QrOut,
    RedeemRequestIn,
    ReferralOut,
)
from app.services import tiers as tiers_service
from app.services.accounts import rotate_qr

router = APIRouter(tags=["customer"])


def _now():
    return datetime.now(timezone.utc)


# ---------- Perfil ----------

@router.get("/me/profile", response_model=CustomerOut)
async def get_profile(user: User = Depends(get_current_customer)):
    return user


@router.patch("/me/profile", response_model=CustomerOut)
async def update_profile(
    body: ProfileUpdateIn,
    user: User = Depends(get_current_customer),
    db: AsyncSession = Depends(get_db),
):
    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(user, field, value)
    await db.commit()
    await db.refresh(user)
    return user


# ---------- QR ----------

@router.get("/me/qr", response_model=QrOut)
async def get_qr(user: User = Depends(get_current_customer)):
    return QrOut(
        qr_token=user.qr_token,
        membership_number=user.membership_number,
        first_name=user.first_name,
        last_name=user.last_name,
    )


@router.post("/me/qr/regenerate", response_model=QrOut)
async def regenerate_qr(
    user: User = Depends(get_current_customer), db: AsyncSession = Depends(get_db)
):
    rotate_qr(user)
    await db.commit()
    return QrOut(
        qr_token=user.qr_token,
        membership_number=user.membership_number,
        first_name=user.first_name,
        last_name=user.last_name,
    )


# ---------- Puntos / Historial ----------

@router.get("/me/points", response_model=PointsOut)
async def get_points(
    user: User = Depends(get_current_customer), db: AsyncSession = Depends(get_db)
):
    business = await db.get(Business, user.business_id)
    point_value = float(business.point_value_pesos) if business else 1.0
    thresholds = await tiers_service.get_thresholds(db, user.business_id)
    next_tier, next_at = tiers_service.next_tier_info(user.lifetime_points, thresholds)
    return PointsOut(
        points_balance=user.points_balance,
        lifetime_points=user.lifetime_points,
        tier=user.tier,
        next_tier=next_tier,
        next_tier_at=next_at,
        points_to_next_tier=(next_at - user.lifetime_points) if next_at is not None else None,
        point_value_pesos=point_value,
        pesos_equivalent=user.points_balance * point_value,
    )


@router.get("/me/transactions", response_model=Page[TransactionOut])
async def my_transactions(
    user: User = Depends(get_current_customer),
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    type: str | None = Query(None, pattern="^(earn|redeem|adjust)$"),
):
    stmt = select(Transaction).where(Transaction.user_id == user.id)
    if type:
        stmt = stmt.where(Transaction.type == type)
    total = (await db.execute(select(func.count()).select_from(stmt.subquery()))).scalar_one()
    rows = (
        await db.execute(
            stmt.order_by(Transaction.created_at.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
    ).scalars().all()
    return Page(items=rows, total=total, page=page, page_size=page_size)


@router.get("/me/transactions/{tx_id}", response_model=TransactionOut)
async def my_transaction(
    tx_id: uuid.UUID,
    user: User = Depends(get_current_customer),
    db: AsyncSession = Depends(get_db),
):
    tx = await db.get(Transaction, tx_id)
    if tx is None or tx.user_id != user.id:
        raise not_found("movimiento")
    return tx


# ---------- Promociones ----------

@router.get("/promotions", response_model=Page[PromotionOut])
async def promotions(
    user: User = Depends(get_current_customer),
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
):
    now = _now()
    stmt = select(Promotion).where(
        Promotion.business_id == user.business_id,
        Promotion.active.is_(True),
    )
    total = (await db.execute(select(func.count()).select_from(stmt.subquery()))).scalar_one()
    rows = (
        await db.execute(
            stmt.order_by(Promotion.created_at.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
    ).scalars().all()
    # Vigencia se muestra en cliente; aquí solo filtramos las claramente expiradas
    rows = [p for p in rows if p.valid_to is None or p.valid_to >= now]
    return Page(items=rows, total=total, page=page, page_size=page_size)


@router.get("/promotions/{promo_id}", response_model=PromotionOut)
async def promotion_detail(
    promo_id: uuid.UUID,
    user: User = Depends(get_current_customer),
    db: AsyncSession = Depends(get_db),
):
    promo = await db.get(Promotion, promo_id)
    if promo is None or promo.business_id != user.business_id or not promo.active:
        raise not_found("promoción")
    return promo


# ---------- Recompensas / Canje ----------

@router.get("/rewards", response_model=Page[RewardOut])
async def rewards(
    user: User = Depends(get_current_customer),
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
):
    stmt = select(Reward).where(
        Reward.business_id == user.business_id, Reward.active.is_(True)
    )
    total = (await db.execute(select(func.count()).select_from(stmt.subquery()))).scalar_one()
    rows = (
        await db.execute(
            stmt.order_by(Reward.points_cost).offset((page - 1) * page_size).limit(page_size)
        )
    ).scalars().all()
    return Page(items=rows, total=total, page=page, page_size=page_size)


@router.get("/rewards/{reward_id}", response_model=RewardOut)
async def reward_detail(
    reward_id: uuid.UUID,
    user: User = Depends(get_current_customer),
    db: AsyncSession = Depends(get_db),
):
    reward = await db.get(Reward, reward_id)
    if reward is None or reward.business_id != user.business_id:
        raise not_found("recompensa")
    return reward


@router.post("/rewards/{reward_id}/redeem", response_model=RedemptionOut, status_code=201)
async def redeem_reward(
    reward_id: uuid.UUID,
    body: RedeemRequestIn | None = None,
    user: User = Depends(get_current_customer),
    db: AsyncSession = Depends(get_db),
):
    """Crea un canje `pending` con redeem_code. Los puntos se descuentan cuando
    el staff valida el código en caja (§6.7)."""
    reward = await db.get(Reward, reward_id)
    if reward is None or reward.business_id != user.business_id or not reward.active:
        raise not_found("recompensa")

    now = _now()
    if reward.valid_to is not None and reward.valid_to < now:
        raise ApiError("reward_expired", "La recompensa ya no está vigente.", 409)
    if reward.stock is not None and reward.stock <= 0:
        raise ApiError("out_of_stock", "La recompensa se agotó.", 409)
    if user.points_balance < reward.points_cost:
        raise ApiError(
            "insufficient_points",
            "Saldo de puntos insuficiente para esta recompensa.",
            409,
            {"balance": user.points_balance, "cost": reward.points_cost},
        )

    redemption = Redemption(
        user_id=user.id,
        reward_id=reward.id,
        business_id=user.business_id,
        redeem_code=generate_redeem_code(),
        status="pending",
    )
    db.add(redemption)
    await db.commit()
    await db.refresh(redemption)
    return redemption


@router.get("/me/redemptions", response_model=Page[RedemptionOut])
async def my_redemptions(
    user: User = Depends(get_current_customer),
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
):
    stmt = select(Redemption).where(Redemption.user_id == user.id)
    total = (await db.execute(select(func.count()).select_from(stmt.subquery()))).scalar_one()
    rows = (
        await db.execute(
            stmt.order_by(Redemption.created_at.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
    ).scalars().all()
    return Page(items=rows, total=total, page=page, page_size=page_size)


# ---------- Notificaciones ----------

@router.get("/me/notifications", response_model=Page[NotificationOut])
async def my_notifications(
    user: User = Depends(get_current_customer),
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(30, ge=1, le=100),
):
    stmt = select(Notification).where(Notification.user_id == user.id)
    total = (await db.execute(select(func.count()).select_from(stmt.subquery()))).scalar_one()
    rows = (
        await db.execute(
            stmt.order_by(Notification.created_at.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
    ).scalars().all()
    return Page(items=rows, total=total, page=page, page_size=page_size)


@router.post("/me/notifications/{notification_id}/read", response_model=NotificationOut)
async def mark_notification_read(
    notification_id: uuid.UUID,
    user: User = Depends(get_current_customer),
    db: AsyncSession = Depends(get_db),
):
    notif = await db.get(Notification, notification_id)
    if notif is None or notif.user_id != user.id:
        raise not_found("notificación")
    notif.read = True
    await db.commit()
    await db.refresh(notif)
    return notif


# ---------- Referidos / Push ----------

@router.get("/me/referrals", response_model=ReferralOut)
async def my_referrals(
    user: User = Depends(get_current_customer), db: AsyncSession = Depends(get_db)
):
    completed = (
        await db.execute(
            select(Referral).where(
                Referral.referrer_id == user.id, Referral.status == "completed"
            )
        )
    ).scalars().all()
    invited = (
        await db.execute(
            select(func.count(Referral.id)).where(Referral.referrer_id == user.id)
        )
    ).scalar_one()
    return ReferralOut(
        referral_code=user.referral_code,
        friends_invited=invited,
        points_earned=sum(r.reward_points for r in completed),
    )


@router.post("/me/push-token", status_code=204)
async def register_push_token(
    body: PushTokenIn,
    user: User = Depends(get_current_customer),
    db: AsyncSession = Depends(get_db),
):
    existing = (
        await db.execute(select(PushToken).where(PushToken.token == body.token))
    ).scalar_one_or_none()
    if existing is None:
        db.add(PushToken(user_id=user.id, token=body.token, platform=body.platform))
    else:
        existing.user_id = user.id
        existing.active = True
    await db.commit()
    return None
