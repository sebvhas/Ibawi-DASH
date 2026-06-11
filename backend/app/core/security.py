import secrets
import string
import uuid
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt

from app.core.config import settings
from app.core.errors import unauthorized

ALGO = "HS256"


# ---------- Passwords / PIN ----------

def hash_password(plain: str) -> str:
    return bcrypt.hashpw(plain.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str | None) -> bool:
    if not hashed:
        return False
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except ValueError:
        return False


# ---------- JWT (access + refresh) ----------
# `role` ∈ {customer, staff, platform_admin}; staff lleva business_id en el claim.

def _create_token(sub: str, role: str, secret: str, ttl: int, token_type: str, **extra) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": sub,
        "role": role,
        "type": token_type,
        "iat": now,
        "exp": now + timedelta(seconds=ttl),
        "jti": uuid.uuid4().hex,
        **extra,
    }
    return jwt.encode(payload, secret, algorithm=ALGO)


def create_access_token(sub: str, role: str, **extra) -> str:
    return _create_token(sub, role, settings.JWT_SECRET, settings.ACCESS_TOKEN_TTL, "access", **extra)


def create_refresh_token(sub: str, role: str, **extra) -> str:
    return _create_token(
        sub, role, settings.JWT_REFRESH_SECRET, settings.REFRESH_TOKEN_TTL, "refresh", **extra
    )


def decode_token(token: str, refresh: bool = False) -> dict:
    secret = settings.JWT_REFRESH_SECRET if refresh else settings.JWT_SECRET
    expected_type = "refresh" if refresh else "access"
    try:
        payload = jwt.decode(token, secret, algorithms=[ALGO])
    except jwt.ExpiredSignatureError:
        raise unauthorized("La sesión expiró. Inicia sesión de nuevo.")
    except jwt.InvalidTokenError:
        raise unauthorized()
    if payload.get("type") != expected_type:
        raise unauthorized()
    return payload


# ---------- QR token del cliente ----------
# Firmado con secreto propio; incluye versión para poder rotar/invalidar.
# No expone datos sensibles: solo el user_id y la versión.

def create_qr_token(user_id: str, version: int) -> str:
    payload = {"sub": user_id, "v": version, "type": "qr", "iat": datetime.now(timezone.utc)}
    return jwt.encode(payload, settings.QR_TOKEN_SECRET, algorithm=ALGO)


def decode_qr_token(token: str) -> dict:
    try:
        payload = jwt.decode(token, settings.QR_TOKEN_SECRET, algorithms=[ALGO])
    except jwt.InvalidTokenError:
        raise unauthorized("Código QR inválido o no reconocido.")
    if payload.get("type") != "qr":
        raise unauthorized("Código QR inválido o no reconocido.")
    return payload


# ---------- Códigos ----------

def generate_redeem_code(length: int = 8) -> str:
    alphabet = string.ascii_uppercase + string.digits
    return "".join(secrets.choice(alphabet) for _ in range(length))


def generate_otp(length: int = 6) -> str:
    return "".join(secrets.choice(string.digits) for _ in range(length))


def generate_referral_code(first_name: str) -> str:
    base = "".join(c for c in first_name.upper() if c.isalpha())[:8] or "SUMA"
    return f"{base}{secrets.randbelow(900) + 100}"
