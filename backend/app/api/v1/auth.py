import secrets
import uuid

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.deps import get_token_payload
from app.core.errors import ApiError, not_found, unauthorized
from app.core.ratelimit import rate_limit
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    generate_otp,
    hash_password,
    verify_password,
)
from app.db import get_db
from app.models import Business, PlatformAdmin, Staff, User
from app.schemas.auth import (
    CustomerOut,
    ForgotPasswordIn,
    LoginIn,
    MeOut,
    RefreshIn,
    RegisterIn,
    ResendOtpIn,
    ResetPasswordIn,
    StaffPinLoginIn,
    TokenPair,
    VerifyEmailIn,
)
from app.services.accounts import create_customer
from app.services.gifts import grant_welcome_gift

router = APIRouter(prefix="/auth", tags=["auth"])
me_router = APIRouter(tags=["auth"])  # GET /me a nivel raíz de /api/v1

login_limiter = Depends(rate_limit("login", limit=10, window_seconds=60))


def _pair(sub: str, role: str, **extra) -> TokenPair:
    return TokenPair(
        access_token=create_access_token(sub, role, **extra),
        refresh_token=create_refresh_token(sub, role, **extra),
    )


@router.post("/register", response_model=CustomerOut, status_code=201)
async def register(body: RegisterIn, db: AsyncSession = Depends(get_db)):
    if not body.accept_terms:
        raise ApiError("terms_required", "Debes aceptar los términos y condiciones.", 422)

    if body.business_slug:
        business = (
            await db.execute(select(Business).where(Business.slug == body.business_slug))
        ).scalar_one_or_none()
    else:
        # Piloto mono-negocio: primer negocio activo
        business = (
            await db.execute(
                select(Business).where(Business.active.is_(True)).order_by(Business.created_at)
            )
        ).scalars().first()
    if business is None or not business.active:
        raise not_found("negocio")

    user = await create_customer(
        db,
        business=business,
        first_name=body.first_name,
        last_name=body.last_name,
        email=body.email,
        password=body.password,
        phone=body.phone,
        birthdate=body.birthdate,
        referral_code=body.referral_code,
    )
    await db.commit()

    # En dev el OTP se expone en logs para probar sin servicio de correo.
    if not settings.is_prod and user.email_otp:
        print(f"[dev] OTP para {user.email}: {user.email_otp}")

    return user


@router.post("/login", response_model=TokenPair, dependencies=[login_limiter])
async def login(body: LoginIn, db: AsyncSession = Depends(get_db)):
    user = (
        await db.execute(select(User).where(User.email == body.email.lower()))
    ).scalar_one_or_none()
    if user is None or not verify_password(body.password, user.password_hash):
        raise unauthorized("Correo o contraseña incorrectos.")
    if user.status != "active":
        raise unauthorized("La cuenta está inactiva.")
    return _pair(str(user.id), "customer")


@router.post("/staff/login", response_model=TokenPair, dependencies=[login_limiter])
async def staff_login(body: LoginIn, db: AsyncSession = Depends(get_db)):
    staff = (
        await db.execute(select(Staff).where(Staff.email == body.email.lower()))
    ).scalar_one_or_none()
    if staff is None or not staff.active or not verify_password(body.password, staff.password_hash):
        raise unauthorized("Correo o contraseña incorrectos.")
    return _pair(str(staff.id), "staff", business_id=str(staff.business_id))


@router.post("/staff/pin", response_model=TokenPair, dependencies=[login_limiter])
async def staff_pin_login(body: StaffPinLoginIn, db: AsyncSession = Depends(get_db)):
    """PIN rápido para cambio de turno en caja."""
    staff = (
        await db.execute(select(Staff).where(Staff.email == body.email.lower()))
    ).scalar_one_or_none()
    if staff is None or not staff.active or not verify_password(body.pin, staff.pin_hash):
        raise unauthorized("PIN incorrecto.")
    return _pair(str(staff.id), "staff", business_id=str(staff.business_id))


@router.post("/admin/login", response_model=TokenPair, dependencies=[login_limiter])
async def admin_login(body: LoginIn, db: AsyncSession = Depends(get_db)):
    admin = (
        await db.execute(select(PlatformAdmin).where(PlatformAdmin.email == body.email.lower()))
    ).scalar_one_or_none()
    if admin is None or not admin.active or not verify_password(body.password, admin.password_hash):
        raise unauthorized("Correo o contraseña incorrectos.")
    return _pair(str(admin.id), "platform_admin")


@router.post("/refresh", response_model=TokenPair)
async def refresh(body: RefreshIn):
    payload = decode_token(body.refresh_token, refresh=True)
    extra = {}
    if payload.get("business_id"):
        extra["business_id"] = payload["business_id"]
    return _pair(payload["sub"], payload["role"], **extra)


@router.post("/logout", status_code=204)
async def logout():
    """JWT stateless: el cliente descarta sus tokens. (Para revocación dura,
    agregar denylist de jti en Redis.)"""
    return None


@router.post("/verify-email", response_model=CustomerOut)
async def verify_email(body: VerifyEmailIn, db: AsyncSession = Depends(get_db)):
    user = (
        await db.execute(select(User).where(User.email == body.email.lower()))
    ).scalar_one_or_none()
    if user is None:
        raise not_found("usuario")
    if user.email_verified:
        return user
    if not user.email_otp or not secrets.compare_digest(user.email_otp, body.code):
        raise ApiError("invalid_otp", "El código de verificación es incorrecto.", 422)

    user.email_verified = True
    user.email_otp = None

    # Regalo de bienvenida (§6.9) al verificar la cuenta
    business = await db.get(Business, user.business_id)
    if business is not None:
        await grant_welcome_gift(db, user, business)

    await db.commit()
    await db.refresh(user)
    return user


@router.post("/resend-otp", status_code=204)
async def resend_otp(body: ResendOtpIn, db: AsyncSession = Depends(get_db)):
    user = (
        await db.execute(select(User).where(User.email == body.email.lower()))
    ).scalar_one_or_none()
    if user is not None and not user.email_verified:
        user.email_otp = generate_otp()
        await db.commit()
        if not settings.is_prod:
            print(f"[dev] OTP para {user.email}: {user.email_otp}")
    return None


@router.post("/forgot-password", status_code=204)
async def forgot_password(body: ForgotPasswordIn, db: AsyncSession = Depends(get_db)):
    user = (
        await db.execute(select(User).where(User.email == body.email.lower()))
    ).scalar_one_or_none()
    # Respuesta uniforme: no revelar si el correo existe.
    if user is not None:
        user.reset_token = secrets.token_urlsafe(32)
        await db.commit()
        if not settings.is_prod:
            print(f"[dev] Reset token para {user.email}: {user.reset_token}")
    return None


@router.post("/reset-password", status_code=204)
async def reset_password(body: ResetPasswordIn, db: AsyncSession = Depends(get_db)):
    user = (
        await db.execute(select(User).where(User.reset_token == body.token))
    ).scalar_one_or_none()
    if user is None or not body.token:
        raise ApiError("invalid_token", "El enlace de recuperación es inválido o expiró.", 422)
    user.password_hash = hash_password(body.new_password)
    user.reset_token = None
    await db.commit()
    return None


@me_router.get("/me", response_model=MeOut)
async def me(payload: dict = Depends(get_token_payload), db: AsyncSession = Depends(get_db)):
    role = payload["role"]
    sub = uuid.UUID(payload["sub"])
    if role == "customer":
        user = await db.get(User, sub)
        if user is None:
            raise not_found("usuario")
        return MeOut(
            id=user.id,
            role=role,
            name=f"{user.first_name} {user.last_name}",
            email=user.email,
            business_id=user.business_id,
        )
    if role == "staff":
        staff = await db.get(Staff, sub)
        if staff is None:
            raise not_found("staff")
        return MeOut(
            id=staff.id, role=role, name=staff.name, email=staff.email, business_id=staff.business_id
        )
    admin = await db.get(PlatformAdmin, sub)
    if admin is None:
        raise not_found("administrador")
    return MeOut(id=admin.id, role=role, name=admin.name, email=admin.email)
