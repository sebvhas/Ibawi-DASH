import uuid

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import forbidden, unauthorized
from app.core.security import decode_token
from app.db import get_db
from app.models import PlatformAdmin, Staff, User

bearer = HTTPBearer(auto_error=False)


async def get_token_payload(
    creds: HTTPAuthorizationCredentials | None = Depends(bearer),
) -> dict:
    if creds is None:
        raise unauthorized("Falta el token de autenticación.")
    return decode_token(creds.credentials)


async def get_current_customer(
    payload: dict = Depends(get_token_payload), db: AsyncSession = Depends(get_db)
) -> User:
    if payload.get("role") != "customer":
        raise forbidden("Solo clientes pueden acceder a este recurso.")
    user = await db.get(User, uuid.UUID(payload["sub"]))
    if user is None or user.status != "active":
        raise unauthorized("Cuenta no encontrada o inactiva.")
    return user


async def get_current_staff(
    payload: dict = Depends(get_token_payload), db: AsyncSession = Depends(get_db)
) -> Staff:
    if payload.get("role") != "staff":
        raise forbidden("Solo el staff del negocio puede acceder a este recurso.")
    staff = await db.get(Staff, uuid.UUID(payload["sub"]))
    if staff is None or not staff.active:
        raise unauthorized("Cuenta de staff no encontrada o inactiva.")
    return staff


async def get_current_admin(
    payload: dict = Depends(get_token_payload), db: AsyncSession = Depends(get_db)
) -> PlatformAdmin:
    if payload.get("role") != "platform_admin":
        raise forbidden("Solo el operador de la plataforma puede acceder a este recurso.")
    admin = await db.get(PlatformAdmin, uuid.UUID(payload["sub"]))
    if admin is None or not admin.active:
        raise unauthorized("Cuenta de administrador no encontrada o inactiva.")
    return admin
