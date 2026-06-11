import csv
import io
import re
import uuid

from fastapi import APIRouter, Depends, File, Form, Query, UploadFile
from fastapi.responses import StreamingResponse
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import get_current_admin
from app.core.errors import ApiError, not_found
from app.core.ratelimit import rate_limit
from app.core.security import hash_password
from app.db import get_db
from app.models import (
    AuditLog,
    Business,
    MediaAsset,
    PlatformAdmin,
    Promotion,
    Reward,
    Staff,
    TierConfig,
    Transaction,
    User,
)
from app.schemas.admin import (
    AdjustPointsIn,
    AdminUserOut,
    AuditLogOut,
    BusinessCreateIn,
    BusinessOut,
    BusinessRulesIn,
    BusinessUpdateIn,
    MediaOut,
    MetricsOut,
    PromotionIn,
    PromotionUpdateIn,
    RewardIn,
    RewardUpdateIn,
    StaffCreateIn,
    StaffOut,
    StaffUpdateIn,
)
from app.schemas.common import Page, PromotionOut, RewardOut, TransactionOut
from app.services.audit import log_action
from app.services.media import store_image, validate_upload
from app.services.metrics import compute_metrics
from app.services.points import adjust_points

router = APIRouter(
    prefix="/admin", tags=["admin"], dependencies=[Depends(get_current_admin)]
)

upload_limiter = Depends(rate_limit("upload", limit=30, window_seconds=60))


def _slugify(name: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    return slug or "negocio"


async def _get_business(db: AsyncSession, business_id: uuid.UUID) -> Business:
    business = await db.get(Business, business_id)
    if business is None:
        raise not_found("negocio")
    return business


async def _paginate(db: AsyncSession, stmt, page: int, page_size: int):
    total = (await db.execute(select(func.count()).select_from(stmt.subquery()))).scalar_one()
    rows = (
        await db.execute(stmt.offset((page - 1) * page_size).limit(page_size))
    ).scalars().all()
    return rows, total


# ============================== Negocios ==============================

@router.get("/businesses", response_model=Page[BusinessOut])
async def list_businesses(
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    q: str | None = None,
    active: bool | None = None,
):
    stmt = select(Business).order_by(Business.created_at.desc())
    if q:
        stmt = stmt.where(Business.name.ilike(f"%{q}%"))
    if active is not None:
        stmt = stmt.where(Business.active.is_(active))
    rows, total = await _paginate(db, stmt, page, page_size)
    return Page(items=rows, total=total, page=page, page_size=page_size)


@router.post("/businesses", response_model=BusinessOut, status_code=201)
async def create_business(
    body: BusinessCreateIn,
    admin: PlatformAdmin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    slug = body.slug or _slugify(body.name)
    exists = (
        await db.execute(select(Business.id).where(Business.slug == slug))
    ).scalar_one_or_none()
    if exists is not None:
        raise ApiError("slug_taken", "Ya existe un negocio con ese slug.", 409)

    business = Business(
        name=body.name,
        slug=slug,
        description=body.description,
        category=body.category,
        address=body.address,
        phone=body.phone,
        timezone=body.timezone,
        logo_url=body.logo_url,
        cover_url=body.cover_url,
        onboarded_by=admin.id,
    )
    db.add(business)
    await db.flush()
    log_action(db, actor_id=admin.id, action="business.create", entity="business", entity_id=business.id, meta={"name": body.name})
    await db.commit()
    await db.refresh(business)
    return business


@router.get("/businesses/{business_id}", response_model=BusinessOut)
async def get_business(business_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    return await _get_business(db, business_id)


@router.patch("/businesses/{business_id}", response_model=BusinessOut)
async def update_business(
    business_id: uuid.UUID,
    body: BusinessUpdateIn,
    admin: PlatformAdmin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    business = await _get_business(db, business_id)
    changes = body.model_dump(exclude_unset=True)
    for field, value in changes.items():
        setattr(business, field, value)
    log_action(db, actor_id=admin.id, action="business.update", entity="business", entity_id=business.id, meta=changes)
    await db.commit()
    await db.refresh(business)
    return business


@router.delete("/businesses/{business_id}", status_code=204)
async def deactivate_business(
    business_id: uuid.UUID,
    admin: PlatformAdmin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    """Baja lógica: el negocio se desactiva, no se borra (conserva historial)."""
    business = await _get_business(db, business_id)
    business.active = False
    log_action(db, actor_id=admin.id, action="business.deactivate", entity="business", entity_id=business.id)
    await db.commit()
    return None


@router.patch("/businesses/{business_id}/rules", response_model=BusinessOut)
async def update_business_rules(
    business_id: uuid.UUID,
    body: BusinessRulesIn,
    admin: PlatformAdmin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    """Configura tasa de acumulación, valor del punto, regalos y umbrales de niveles."""
    business = await _get_business(db, business_id)
    changes = body.model_dump(exclude_unset=True, exclude={"tiers"})
    for field, value in changes.items():
        setattr(business, field, value)

    if body.tiers:
        for rule in body.tiers:
            if rule.tier not in ("bronce", "plata", "oro"):
                raise ApiError("invalid_tier", f"Nivel desconocido: {rule.tier}", 422)
            existing = (
                await db.execute(
                    select(TierConfig).where(
                        TierConfig.business_id == business_id, TierConfig.tier == rule.tier
                    )
                )
            ).scalar_one_or_none()
            if existing is None:
                db.add(
                    TierConfig(
                        business_id=business_id,
                        tier=rule.tier,
                        min_lifetime_points=rule.min_lifetime_points,
                        benefits=rule.benefits,
                    )
                )
            else:
                existing.min_lifetime_points = rule.min_lifetime_points
                if rule.benefits is not None:
                    existing.benefits = rule.benefits
        changes["tiers"] = [t.model_dump() for t in body.tiers]

    log_action(db, actor_id=admin.id, action="business.rules", entity="business", entity_id=business.id, meta=changes)
    await db.commit()
    await db.refresh(business)
    return business


# ============================== Media ==============================

@router.post("/media", response_model=MediaOut, status_code=201, dependencies=[upload_limiter])
async def upload_media(
    file: UploadFile = File(...),
    kind: str = Form("promo"),
    business_id: uuid.UUID | None = Form(None),
    admin: PlatformAdmin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    if kind not in ("logo", "cover", "promo", "reward", "avatar"):
        raise ApiError("invalid_kind", "kind debe ser logo, cover, promo, reward o avatar.", 422)
    content = await file.read()
    validate_upload(file.content_type, len(content))
    url = await store_image(content, file.content_type, kind)

    asset = MediaAsset(
        business_id=business_id,
        url=url,
        thumb_url=url,
        kind=kind,
        uploaded_by=admin.id,
        size_bytes=len(content),
    )
    db.add(asset)
    await db.flush()
    log_action(db, actor_id=admin.id, action="media.upload", entity="media", entity_id=asset.id, meta={"kind": kind})
    await db.commit()
    await db.refresh(asset)
    return asset


@router.get("/media", response_model=Page[MediaOut])
async def list_media(
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(40, ge=1, le=100),
    business_id: uuid.UUID | None = None,
    kind: str | None = None,
):
    stmt = select(MediaAsset).order_by(MediaAsset.created_at.desc())
    if business_id:
        stmt = stmt.where(MediaAsset.business_id == business_id)
    if kind:
        stmt = stmt.where(MediaAsset.kind == kind)
    rows, total = await _paginate(db, stmt, page, page_size)
    return Page(items=rows, total=total, page=page, page_size=page_size)


@router.delete("/media/{media_id}", status_code=204)
async def delete_media(
    media_id: uuid.UUID,
    admin: PlatformAdmin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    asset = await db.get(MediaAsset, media_id)
    if asset is None:
        raise not_found("archivo")
    await db.delete(asset)
    log_action(db, actor_id=admin.id, action="media.delete", entity="media", entity_id=media_id)
    await db.commit()
    return None


# ============================== Promociones ==============================

@router.get("/promotions", response_model=Page[PromotionOut])
async def admin_list_promotions(
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(30, ge=1, le=100),
    business_id: uuid.UUID | None = None,
    active: bool | None = None,
):
    stmt = select(Promotion).order_by(Promotion.created_at.desc())
    if business_id:
        stmt = stmt.where(Promotion.business_id == business_id)
    if active is not None:
        stmt = stmt.where(Promotion.active.is_(active))
    rows, total = await _paginate(db, stmt, page, page_size)
    return Page(items=rows, total=total, page=page, page_size=page_size)


@router.post("/promotions", response_model=PromotionOut, status_code=201)
async def create_promotion(
    body: PromotionIn,
    admin: PlatformAdmin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    await _get_business(db, body.business_id)
    promo = Promotion(**body.model_dump(), created_by=admin.id)
    db.add(promo)
    await db.flush()
    log_action(db, actor_id=admin.id, action="promotion.create", entity="promotion", entity_id=promo.id, meta={"title": body.title})
    await db.commit()
    await db.refresh(promo)
    return promo


@router.get("/promotions/{promo_id}", response_model=PromotionOut)
async def admin_get_promotion(promo_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    promo = await db.get(Promotion, promo_id)
    if promo is None:
        raise not_found("promoción")
    return promo


@router.patch("/promotions/{promo_id}", response_model=PromotionOut)
async def update_promotion(
    promo_id: uuid.UUID,
    body: PromotionUpdateIn,
    admin: PlatformAdmin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    promo = await db.get(Promotion, promo_id)
    if promo is None:
        raise not_found("promoción")
    changes = body.model_dump(exclude_unset=True)
    for field, value in changes.items():
        setattr(promo, field, value)
    log_action(db, actor_id=admin.id, action="promotion.update", entity="promotion", entity_id=promo.id, meta=changes)
    await db.commit()
    await db.refresh(promo)
    return promo


@router.delete("/promotions/{promo_id}", status_code=204)
async def delete_promotion(
    promo_id: uuid.UUID,
    admin: PlatformAdmin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    promo = await db.get(Promotion, promo_id)
    if promo is None:
        raise not_found("promoción")
    await db.delete(promo)
    log_action(db, actor_id=admin.id, action="promotion.delete", entity="promotion", entity_id=promo_id)
    await db.commit()
    return None


# ============================== Recompensas ==============================

@router.get("/rewards", response_model=Page[RewardOut])
async def admin_list_rewards(
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(30, ge=1, le=100),
    business_id: uuid.UUID | None = None,
    active: bool | None = None,
):
    stmt = select(Reward).order_by(Reward.created_at.desc())
    if business_id:
        stmt = stmt.where(Reward.business_id == business_id)
    if active is not None:
        stmt = stmt.where(Reward.active.is_(active))
    rows, total = await _paginate(db, stmt, page, page_size)
    return Page(items=rows, total=total, page=page, page_size=page_size)


@router.post("/rewards", response_model=RewardOut, status_code=201)
async def create_reward(
    body: RewardIn,
    admin: PlatformAdmin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    await _get_business(db, body.business_id)
    reward = Reward(**body.model_dump(), created_by=admin.id)
    db.add(reward)
    await db.flush()
    log_action(db, actor_id=admin.id, action="reward.create", entity="reward", entity_id=reward.id, meta={"title": body.title})
    await db.commit()
    await db.refresh(reward)
    return reward


@router.get("/rewards/{reward_id}", response_model=RewardOut)
async def admin_get_reward(reward_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    reward = await db.get(Reward, reward_id)
    if reward is None:
        raise not_found("recompensa")
    return reward


@router.patch("/rewards/{reward_id}", response_model=RewardOut)
async def update_reward(
    reward_id: uuid.UUID,
    body: RewardUpdateIn,
    admin: PlatformAdmin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    reward = await db.get(Reward, reward_id)
    if reward is None:
        raise not_found("recompensa")
    changes = body.model_dump(exclude_unset=True)
    for field, value in changes.items():
        setattr(reward, field, value)
    log_action(db, actor_id=admin.id, action="reward.update", entity="reward", entity_id=reward.id, meta=changes)
    await db.commit()
    await db.refresh(reward)
    return reward


@router.delete("/rewards/{reward_id}", status_code=204)
async def delete_reward(
    reward_id: uuid.UUID,
    admin: PlatformAdmin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    reward = await db.get(Reward, reward_id)
    if reward is None:
        raise not_found("recompensa")
    reward.active = False  # baja lógica: puede tener canjes históricos
    log_action(db, actor_id=admin.id, action="reward.deactivate", entity="reward", entity_id=reward_id)
    await db.commit()
    return None


# ============================== Staff ==============================

@router.get("/businesses/{business_id}/staff", response_model=Page[StaffOut])
async def list_staff(
    business_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(30, ge=1, le=100),
):
    await _get_business(db, business_id)
    stmt = select(Staff).where(Staff.business_id == business_id).order_by(Staff.created_at)
    rows, total = await _paginate(db, stmt, page, page_size)
    return Page(items=rows, total=total, page=page, page_size=page_size)


@router.post("/businesses/{business_id}/staff", response_model=StaffOut, status_code=201)
async def create_staff(
    business_id: uuid.UUID,
    body: StaffCreateIn,
    admin: PlatformAdmin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    await _get_business(db, business_id)
    exists = (
        await db.execute(select(Staff.id).where(Staff.email == body.email.lower()))
    ).scalar_one_or_none()
    if exists is not None:
        raise ApiError("email_taken", "Ya existe un staff con ese correo.", 409)
    if body.role not in ("cashier", "manager", "owner"):
        raise ApiError("invalid_role", "Rol inválido: usa cashier, manager u owner.", 422)

    staff = Staff(
        business_id=business_id,
        branch_id=body.branch_id,
        name=body.name,
        email=body.email.lower(),
        password_hash=hash_password(body.password),
        pin_hash=hash_password(body.pin) if body.pin else None,
        role=body.role,
    )
    db.add(staff)
    await db.flush()
    log_action(db, actor_id=admin.id, action="staff.create", entity="staff", entity_id=staff.id, meta={"email": staff.email, "role": staff.role})
    await db.commit()
    await db.refresh(staff)
    return staff


@router.patch("/staff/{staff_id}", response_model=StaffOut)
async def update_staff(
    staff_id: uuid.UUID,
    body: StaffUpdateIn,
    admin: PlatformAdmin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    staff = await db.get(Staff, staff_id)
    if staff is None:
        raise not_found("staff")
    changes = body.model_dump(exclude_unset=True)
    if "password" in changes:
        staff.password_hash = hash_password(changes.pop("password"))
    if "pin" in changes:
        staff.pin_hash = hash_password(changes.pop("pin"))
    for field, value in changes.items():
        setattr(staff, field, value)
    log_action(db, actor_id=admin.id, action="staff.update", entity="staff", entity_id=staff.id, meta={k: v for k, v in changes.items() if k not in ("password", "pin")})
    await db.commit()
    await db.refresh(staff)
    return staff


@router.delete("/staff/{staff_id}", status_code=204)
async def deactivate_staff(
    staff_id: uuid.UUID,
    admin: PlatformAdmin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    staff = await db.get(Staff, staff_id)
    if staff is None:
        raise not_found("staff")
    staff.active = False
    log_action(db, actor_id=admin.id, action="staff.deactivate", entity="staff", entity_id=staff_id)
    await db.commit()
    return None


# ============================== Clientes ==============================

@router.get("/users", response_model=Page[AdminUserOut])
async def list_users(
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(30, ge=1, le=100),
    q: str | None = None,
    business_id: uuid.UUID | None = None,
    tier: str | None = None,
):
    stmt = select(User).order_by(User.created_at.desc())
    if q:
        like = f"%{q}%"
        stmt = stmt.where(
            or_(
                User.first_name.ilike(like),
                User.last_name.ilike(like),
                User.email.ilike(like),
                User.membership_number.ilike(like),
            )
        )
    if business_id:
        stmt = stmt.where(User.business_id == business_id)
    if tier:
        stmt = stmt.where(User.tier == tier)
    rows, total = await _paginate(db, stmt, page, page_size)
    return Page(items=rows, total=total, page=page, page_size=page_size)


@router.get("/users/{user_id}", response_model=AdminUserOut)
async def get_user(user_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    user = await db.get(User, user_id)
    if user is None:
        raise not_found("usuario")
    return user


@router.post("/users/{user_id}/adjust-points", response_model=TransactionOut, status_code=201)
async def admin_adjust_points(
    user_id: uuid.UUID,
    body: AdjustPointsIn,
    admin: PlatformAdmin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    user = await db.get(User, user_id)
    if user is None:
        raise not_found("usuario")
    business = await db.get(Business, user.business_id)
    tx = await adjust_points(
        db,
        user=user,
        business=business,
        points=body.points,
        reason=body.reason,
        actor=f"admin:{admin.email}",
    )
    log_action(
        db,
        actor_id=admin.id,
        action="user.adjust_points",
        entity="user",
        entity_id=user.id,
        meta={"points": body.points, "reason": body.reason, "balance_after": user.points_balance},
    )
    await db.commit()
    return tx


# ============================== Métricas / Reportes / Auditoría ==============================

@router.get("/metrics", response_model=MetricsOut)
async def metrics(
    db: AsyncSession = Depends(get_db), business_id: uuid.UUID | None = None
):
    return await compute_metrics(db, business_id)


@router.get("/reports/export")
async def export_transactions_csv(
    db: AsyncSession = Depends(get_db), business_id: uuid.UUID | None = None
):
    stmt = select(Transaction).order_by(Transaction.created_at.desc()).limit(10000)
    if business_id:
        stmt = stmt.where(Transaction.business_id == business_id)
    rows = (await db.execute(stmt)).scalars().all()

    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(
        ["id", "user_id", "business_id", "type", "source", "amount_spent_pesos", "points", "balance_after", "reference", "created_at"]
    )
    for tx in rows:
        writer.writerow(
            [tx.id, tx.user_id, tx.business_id, tx.type, tx.source, tx.amount_spent_pesos, tx.points, tx.balance_after, tx.reference, tx.created_at.isoformat()]
        )
    buffer.seek(0)
    return StreamingResponse(
        iter([buffer.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=suma-transactions.csv"},
    )


@router.get("/audit-log", response_model=Page[AuditLogOut])
async def audit_log(
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    entity: str | None = None,
):
    stmt = select(AuditLog).order_by(AuditLog.created_at.desc())
    if entity:
        stmt = stmt.where(AuditLog.entity == entity)
    rows, total = await _paginate(db, stmt, page, page_size)
    return Page(items=rows, total=total, page=page, page_size=page_size)
