"""Niveles (§6.5): umbrales, subida automática y notificación."""

from app.services.tiers import next_tier_info, tier_for
from tests.conftest import auth

THRESHOLDS = {"bronce": 0, "plata": 1500, "oro": 4000}


def test_tier_for_thresholds():
    assert tier_for(0, THRESHOLDS) == "bronce"
    assert tier_for(1499, THRESHOLDS) == "bronce"
    assert tier_for(1500, THRESHOLDS) == "plata"
    assert tier_for(3999, THRESHOLDS) == "plata"
    assert tier_for(4000, THRESHOLDS) == "oro"
    assert tier_for(99999, THRESHOLDS) == "oro"


def test_next_tier_info():
    assert next_tier_info(100, THRESHOLDS) == ("plata", 1500)
    assert next_tier_info(2000, THRESHOLDS) == ("oro", 4000)
    assert next_tier_info(5000, THRESHOLDS) == (None, None)


async def test_tier_upgrade_on_earn(client, seed_basic):
    user = seed_basic["user"]

    # $15,000 → 1,500 puntos → cruza el umbral de plata
    resp = await client.post(
        "/staff/transactions/earn",
        json={"user_id": str(user.id), "amount_spent_pesos": 15000},
        headers=auth(seed_basic["staff_token"]),
    )
    assert resp.status_code == 201

    points = (await client.get("/me/points", headers=auth(seed_basic["user_token"]))).json()
    assert points["tier"] == "plata"
    assert points["next_tier"] == "oro"
    assert points["points_to_next_tier"] == 4000 - 1500

    # Notificación de subida de nivel creada
    notifs = (
        await client.get("/me/notifications", headers=auth(seed_basic["user_token"]))
    ).json()
    types = [n["type"] for n in notifs["items"]]
    assert "tier_up" in types
    assert "points" in types


async def test_tier_never_downgrades_on_redeem(client, seed_basic, db):
    from app.models import Reward

    user = seed_basic["user"]
    reward = Reward(business_id=seed_basic["business"].id, title="Combo", points_cost=1000)
    db.add(reward)
    await db.commit()

    await client.post(
        "/staff/transactions/earn",
        json={"user_id": str(user.id), "amount_spent_pesos": 16000},
        headers=auth(seed_basic["staff_token"]),
    )
    redemption = (
        await client.post(f"/rewards/{reward.id}/redeem", headers=auth(seed_basic["user_token"]))
    ).json()
    await client.post(
        f"/staff/redemptions/{redemption['redeem_code']}/validate",
        headers=auth(seed_basic["staff_token"]),
    )

    points = (await client.get("/me/points", headers=auth(seed_basic["user_token"]))).json()
    assert points["points_balance"] == 600
    assert points["lifetime_points"] == 1600
    assert points["tier"] == "plata"  # el canje no baja el nivel
