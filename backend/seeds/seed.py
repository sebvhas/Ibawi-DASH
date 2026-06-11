"""Seed de demo: Lucky Sushi (Pachuca) con staff, clientes, promos y recompensas.

Uso:  python -m seeds.seed
Idempotente: si el negocio ya existe, no duplica datos.

Credenciales de demo:
  platform_admin → admin@suma.mx / SumaAdmin123
  staff (cajero) → carlos@luckysushi.mx / LuckyStaff123  (PIN 1234)
  cliente        → mariana@example.com / Cliente123  (verificada, nivel plata)
"""

import asyncio
import uuid
from datetime import datetime, timedelta, timezone

from sqlalchemy import select

from app.core.security import hash_password
from app.db import Base, SessionLocal, engine
from app.models import (
    Branch,
    Business,
    PlatformAdmin,
    Promotion,
    Reward,
    Staff,
    TierConfig,
    Transaction,
    User,
)
from app.services.accounts import create_customer


async def seed():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with SessionLocal() as db:
        existing = (
            await db.execute(select(Business).where(Business.slug == "lucky-sushi"))
        ).scalar_one_or_none()
        if existing is not None:
            print("Seed ya aplicado (lucky-sushi existe). Nada que hacer.")
            return

        # ---- Platform admin ----
        admin = PlatformAdmin(
            name="Operador Suma",
            email="admin@suma.mx",
            password_hash=hash_password("SumaAdmin123"),
            role="superadmin",
        )
        db.add(admin)
        await db.flush()

        # ---- Negocio piloto ----
        business = Business(
            name="Lucky Sushi",
            slug="lucky-sushi",
            description="Sushi de barrio en Pachuca: rollos clásicos, matcha y ambiente tranquilo.",
            category="restaurante",
            address="Av. Revolución 120, Centro, Pachuca, Hgo.",
            phone="771-555-0123",
            earn_rate_pesos=10,   # $10 = 1 punto
            point_value_pesos=1,  # 1 punto = $1
            welcome_points=200,
            birthday_points=100,
            referral_points=100,
            onboarded_by=admin.id,
        )
        db.add(business)
        await db.flush()

        centro = Branch(business_id=business.id, name="Centro", address="Av. Revolución 120, Centro")
        revolucion = Branch(business_id=business.id, name="Revolución", address="Blvd. Revolución 880")
        db.add_all([centro, revolucion])
        await db.flush()

        # ---- Niveles (umbrales del diseño) ----
        db.add_all(
            [
                TierConfig(business_id=business.id, tier="bronce", min_lifetime_points=0,
                           benefits={"items": ["Acumulación base", "Promos generales"]}),
                TierConfig(business_id=business.id, tier="plata", min_lifetime_points=1500,
                           benefits={"items": ["Doble puntos en tu cumpleaños", "Promos exclusivas"]}),
                TierConfig(business_id=business.id, tier="oro", min_lifetime_points=4000,
                           benefits={"items": ["Postre de cortesía mensual", "Acceso anticipado a promos"]}),
            ]
        )

        # ---- Staff ----
        carlos = Staff(
            business_id=business.id,
            branch_id=centro.id,
            name="Carlos Méndez",
            email="carlos@luckysushi.mx",
            password_hash=hash_password("LuckyStaff123"),
            pin_hash=hash_password("1234"),
            role="cashier",
        )
        owner = Staff(
            business_id=business.id,
            branch_id=centro.id,
            name="Yolanda Ruiz",
            email="yolanda@luckysushi.mx",
            password_hash=hash_password("LuckyOwner123"),
            role="owner",
        )
        db.add_all([carlos, owner])
        await db.flush()

        # ---- Recompensas (catálogo del diseño) ----
        valid_to = datetime.now(timezone.utc) + timedelta(days=45)
        rewards = [
            ("Rollo California", "8 piezas", 120, "dish"),
            ("Té matcha helado", "Grande", 60, "dish"),
            ("Edamame con sal", "Porción", 45, "dish"),
            ("Gyoza de cerdo", "5 piezas", 90, "dish"),
            ("Combo dúo", "2 rollos + 2 tés", 320, "dish"),
            ("Mochi de postre", "3 piezas", 70, "dish"),
        ]
        db.add_all(
            [
                Reward(
                    business_id=business.id,
                    title=title,
                    description=desc,
                    points_cost=cost,
                    type=type_,
                    valid_to=valid_to,
                    created_by=admin.id,
                )
                for title, desc, cost, type_ in rewards
            ]
        )

        # ---- Promociones ----
        db.add_all(
            [
                Promotion(
                    business_id=business.id,
                    title="2x1 en rollos clásicos",
                    description="Solo martes. Aplica en sucursal Centro.",
                    discount_type="2x1",
                    target="all",
                    valid_to=valid_to,
                    created_by=admin.id,
                ),
                Promotion(
                    business_id=business.id,
                    title="Doble puntos en bebidas",
                    description="Toda la semana en tés y bebidas frías.",
                    discount_type="info",
                    target="all",
                    valid_to=valid_to,
                    created_by=admin.id,
                ),
                Promotion(
                    business_id=business.id,
                    title="Postre gratis en tu cumpleaños",
                    description="Mochi de cortesía durante tu mes de cumpleaños.",
                    discount_type="free_item",
                    target="birthday",
                    valid_to=valid_to,
                    created_by=admin.id,
                ),
            ]
        )

        # ---- Clientes de demo ----
        mariana = await create_customer(
            db,
            business=business,
            first_name="Mariana",
            last_name="Rangel",
            email="mariana@example.com",
            password="Cliente123",
            phone="771-555-0427",
            birthdate=datetime(1990, 6, 15).date(),
            email_verified=True,
        )
        jose = await create_customer(
            db,
            business=business,
            first_name="José",
            last_name="Luna",
            email="jose@example.com",
            password="Cliente123",
            email_verified=True,
        )
        andrea = await create_customer(
            db,
            business=business,
            first_name="Andrea",
            last_name="Morales",
            email="andrea@example.com",
            password="Cliente123",
            email_verified=True,
        )

        # Saldos del diseño: Mariana plata 1240/3180, José 340, Andrea 905
        def tx(user, *, type_, points, balance_after, amount=None, source="purchase",
               staff_id=None, branch_id=None, days_ago=0, notes=None):
            return Transaction(
                user_id=user.id,
                business_id=business.id,
                branch_id=branch_id,
                staff_id=staff_id,
                type=type_,
                amount_spent_pesos=amount,
                points=points,
                balance_after=balance_after,
                source=source,
                notes=notes,
                created_at=datetime.now(timezone.utc) - timedelta(days=days_ago),
            )

        mariana.points_balance, mariana.lifetime_points, mariana.tier = 1240, 3180, "plata"
        jose.points_balance, jose.lifetime_points = 340, 400
        andrea.points_balance, andrea.lifetime_points = 905, 905

        db.add_all(
            [
                tx(mariana, type_="earn", points=52, balance_after=1325, amount=520,
                   staff_id=carlos.id, branch_id=centro.id, days_ago=13),
                tx(mariana, type_="redeem", points=-45, balance_after=1280,
                   source="reward", staff_id=carlos.id, branch_id=centro.id,
                   days_ago=9, notes="Edamame con sal"),
                tx(mariana, type_="earn", points=15, balance_after=1295, amount=150,
                   staff_id=carlos.id, branch_id=revolucion.id, days_ago=6),
                tx(mariana, type_="earn", points=41, balance_after=1336, amount=410,
                   staff_id=carlos.id, branch_id=centro.id, days_ago=3),
                tx(mariana, type_="redeem", points=-60, balance_after=1276,
                   source="reward", staff_id=carlos.id, branch_id=centro.id,
                   days_ago=1, notes="Té matcha helado"),
                tx(mariana, type_="earn", points=28, balance_after=1240, amount=285,
                   staff_id=carlos.id, branch_id=centro.id, days_ago=0),
                tx(jose, type_="earn", points=40, balance_after=340, amount=400,
                   staff_id=carlos.id, branch_id=centro.id, days_ago=2),
                tx(andrea, type_="earn", points=41, balance_after=905, amount=410,
                   staff_id=carlos.id, branch_id=centro.id, days_ago=0),
            ]
        )

        await db.commit()
        print("Seed aplicado ✔")
        print(f"  Negocio:  Lucky Sushi ({business.id})")
        print("  Admin:    admin@suma.mx / SumaAdmin123")
        print("  Staff:    carlos@luckysushi.mx / LuckyStaff123 (PIN 1234)")
        print("  Clientes: mariana@example.com · jose@example.com · andrea@example.com / Cliente123")


if __name__ == "__main__":
    asyncio.run(seed())
