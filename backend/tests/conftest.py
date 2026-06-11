import os
import uuid

# Config de pruebas ANTES de importar la app (settings se cachea al importar)
os.environ["DATABASE_URL"] = "sqlite+aiosqlite:///./test_suma.db"
os.environ["ENV"] = "test"
os.environ["ENABLE_SCHEDULER"] = "false"
os.environ["JWT_SECRET"] = "test-access"
os.environ["JWT_REFRESH_SECRET"] = "test-refresh"
os.environ["QR_TOKEN_SECRET"] = "test-qr"

import pytest
from httpx import ASGITransport, AsyncClient

from app.core.security import create_access_token, create_qr_token, hash_password
from app.db import Base, SessionLocal, engine
from app.main import app
from app.models import Business, PlatformAdmin, Staff, TierConfig, User


@pytest.fixture(autouse=True)
async def fresh_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
    yield


@pytest.fixture
async def db():
    async with SessionLocal() as session:
        yield session


@pytest.fixture
async def client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test/api/v1") as c:
        yield c


@pytest.fixture
async def seed_basic(db):
    """Negocio + admin + staff + cliente listos para operar."""
    admin = PlatformAdmin(
        name="Admin", email="admin@test.mx", password_hash=hash_password("Admin12345")
    )
    db.add(admin)
    await db.flush()

    business = Business(
        name="Lucky Sushi",
        slug="lucky-sushi",
        earn_rate_pesos=10,
        point_value_pesos=1,
        welcome_points=200,
        birthday_points=100,
        referral_points=100,
        onboarded_by=admin.id,
    )
    db.add(business)
    await db.flush()

    db.add_all(
        [
            TierConfig(business_id=business.id, tier="bronce", min_lifetime_points=0),
            TierConfig(business_id=business.id, tier="plata", min_lifetime_points=1500),
            TierConfig(business_id=business.id, tier="oro", min_lifetime_points=4000),
        ]
    )

    staff = Staff(
        business_id=business.id,
        name="Carlos",
        email="carlos@test.mx",
        password_hash=hash_password("Staff12345"),
        pin_hash=hash_password("1234"),
        role="cashier",
    )
    db.add(staff)

    user_id = uuid.uuid4()
    user = User(
        id=user_id,
        business_id=business.id,
        first_name="Mariana",
        last_name="Rangel",
        email="mariana@test.mx",
        password_hash=hash_password("Cliente123"),
        qr_token=create_qr_token(str(user_id), 1),
        qr_version=1,
        membership_number="SUMA-000001",
        referral_code="MARIANA100",
        email_verified=True,
    )
    db.add(user)
    await db.commit()

    return {
        "admin": admin,
        "business": business,
        "staff": staff,
        "user": user,
        "admin_token": create_access_token(str(admin.id), "platform_admin"),
        "staff_token": create_access_token(
            str(staff.id), "staff", business_id=str(business.id)
        ),
        "user_token": create_access_token(str(user.id), "customer"),
    }


def auth(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}
