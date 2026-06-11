import uuid
from datetime import datetime, time, timezone

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import get_current_staff
from app.core.errors import ApiError, not_found
from app.core.ratelimit import rate_limit
from app.core.security import decode_qr_token
from app.db import get_db
from app.models import Business, Redemption, Reward, Staff, Transaction, User
from app.realtime import socket as rt
from app.schemas.common import Page, RedemptionOut, TransactionOut
from app.schemas.staff import EarnIn, ScanIn, ScannedCustomerOut, StaffDashboardOut
from app.services.points import deduct_points, earn_points

router = APIRouter(prefix="/staff", tags=["staff"])

scan_limiter = Depends(rate_limit("scan", limit=60, window_seconds=60))
earn_limiter = Depends(rate_limit("earn", limit=60, window_seconds=60))


def _today_start() -> datetime:
    now = datetime.now(timezone.utc)
    return datetime.combine(now.date(), time.min, tzinfo=timezone.utc)


def _ensure_same_business(staff: Staff, user: User):
    if user.business_id != staff.business_id:
        raise ApiError(
            "wrong_business", "Este cliente pertenece a otro negocio.", 403
        )


@router.get("/dashboard", response_model=StaffDashboardOut)
async def dashboard(
    staff: Staff = Depends(get_current_staff), db: AsyncSession = Depends(get_db)
):
    business = await db.get(Business, staff.business_id)
    since = _today_start()
    customers_today = (
        await db.execute(
            select(func.count(func.distinct(Transaction.user_id))).where(
                Transaction.business_id == staff.business_id,
                Transaction.created_at >= since,
            )
        )
    ).scalar_one()
    points_awarded = (
        await db.execute(
            select(func.coalesce(func.sum(Transaction.points), 0)).where(
                Transaction.business_id == staff.business_id,
                Transaction.created_at >= since,
                Transaction.points > 0,
            )
        )
    ).scalar_one()
    redemptions_today = (
        await db.execute(
            select(func.count(Redemption.id)).where(
                Redemption.business_id == staff.business_id,
                Redemption.status == "used",
                Redemption.used_at >= since,
            )
        )
    ).scalar_one()
    return StaffDashboardOut(
        business_id=staff.business_id,
        business_name=business.name if business else "",
        staff_name=staff.name,
        customers_today=customers_today,
        points_awarded_today=int(points_awarded),
        redemptions_today=redemptions_today,
    )


@router.post("/scan", response_model=ScannedCustomerOut, dependencies=[scan_limiter])
async def scan(
    body: ScanIn,
    staff: Staff = Depends(get_current_staff),
    db: AsyncSession = Depends(get_db),
):
    """Resuelve el QR (o nº de membresía manual) a un cliente del negocio."""
    user: User | None = None
    if body.qr_token:
        payload = decode_qr_token(body.qr_token)
        user = await db.get(User, uuid.UUID(payload["sub"]))
        if user is not None and payload.get("v") != user.qr_version:
            raise ApiError("qr_rotated", "El código QR fue regenerado. Pide al cliente actualizarlo.", 409)
    elif body.membership_number:
        user = (
            await db.execute(
                select(User).where(User.membership_number == body.membership_number.upper())
            )
        ).scalar_one_or_none()

    if user is None or user.status != "active":
        raise ApiError("customer_not_found", "Cliente no encontrado.", 404)
    _ensure_same_business(staff, user)

    return ScannedCustomerOut(
        user_id=user.id,
        first_name=user.first_name,
        last_name=user.last_name,
        membership_number=user.membership_number,
        tier=user.tier,
        points_balance=user.points_balance,
        avatar_url=user.avatar_url,
    )


@router.post("/transactions/earn", response_model=TransactionOut, status_code=201, dependencies=[earn_limiter])
async def register_earn(
    body: EarnIn,
    staff: Staff = Depends(get_current_staff),
    db: AsyncSession = Depends(get_db),
):
    """Registra un consumo: puntos = floor(monto / earn_rate) o puntos manuales."""
    user = await db.get(User, body.user_id)
    if user is None or user.status != "active":
        raise ApiError("customer_not_found", "Cliente no encontrado.", 404)
    _ensure_same_business(staff, user)

    business = await db.get(Business, staff.business_id)
    source = "purchase" if body.amount_spent_pesos is not None else "manual"
    tx = await earn_points(
        db,
        user=user,
        business=business,
        staff_id=staff.id,
        branch_id=staff.branch_id,
        amount_spent_pesos=body.amount_spent_pesos,
        points=body.points,
        source=source,
        reference=body.reference,
        client_request_id=body.client_request_id,
        notes=body.notes,
    )
    await db.commit()
    return tx


@router.post("/redemptions/{redeem_code}/validate", response_model=RedemptionOut)
async def validate_redemption(
    redeem_code: str,
    staff: Staff = Depends(get_current_staff),
    db: AsyncSession = Depends(get_db),
):
    """Confirma un canje en caja: descuenta los puntos y marca el código como usado."""
    redemption = (
        await db.execute(
            select(Redemption).where(Redemption.redeem_code == redeem_code.upper())
        )
    ).scalar_one_or_none()
    if redemption is None:
        raise not_found("código de canje")
    if redemption.business_id != staff.business_id:
        raise ApiError("wrong_business", "Este canje pertenece a otro negocio.", 403)
    if redemption.status == "used":
        raise ApiError("already_used", "Este código de canje ya fue utilizado.", 409)
    if redemption.status in ("expired", "cancelled"):
        raise ApiError("invalid_redemption", "Este código de canje ya no es válido.", 409)

    user = await db.get(User, redemption.user_id)
    reward = await db.get(Reward, redemption.reward_id)
    business = await db.get(Business, staff.business_id)
    if user is None or reward is None:
        raise not_found("canje")

    tx = await deduct_points(
        db,
        user=user,
        business=business,
        points=reward.points_cost,
        source="reward",
        staff_id=staff.id,
        branch_id=staff.branch_id,
        reference=f"redemption:{redemption.redeem_code}",
        client_request_id=f"redemption:{redemption.id}",
        notes=reward.title,
    )
    redemption.status = "used"
    redemption.used_at = datetime.now(timezone.utc)
    redemption.staff_id = staff.id
    redemption.transaction_id = tx.id
    if reward.stock is not None and reward.stock > 0:
        reward.stock -= 1

    await db.commit()
    await db.refresh(redemption)

    await rt.emit_reward_redeemed(
        str(user.id),
        str(staff.business_id),
        {
            "user_id": str(user.id),
            "reward": reward.title,
            "points": reward.points_cost,
            "balance": user.points_balance,
            "redeem_code": redemption.redeem_code,
        },
    )
    return redemption


@router.get("/transactions", response_model=Page[TransactionOut])
async def business_transactions(
    staff: Staff = Depends(get_current_staff),
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(30, ge=1, le=100),
    type: str | None = Query(None, pattern="^(earn|redeem|adjust)$"),
    today_only: bool = Query(True),
):
    stmt = select(Transaction).where(Transaction.business_id == staff.business_id)
    if type:
        stmt = stmt.where(Transaction.type == type)
    if today_only:
        stmt = stmt.where(Transaction.created_at >= _today_start())
    total = (await db.execute(select(func.count()).select_from(stmt.subquery()))).scalar_one()
    rows = (
        await db.execute(
            stmt.order_by(Transaction.created_at.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
    ).scalars().all()
    return Page(items=rows, total=total, page=page, page_size=page_size)
