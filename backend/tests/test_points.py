"""Reglas de puntos (§6): floor(monto/10), canje, saldo nunca negativo."""

import pytest

from app.services.points import points_for_amount
from tests.conftest import auth


def test_points_for_amount_floor():
    assert points_for_amount(285, 10) == 28
    assert points_for_amount(99.99, 10) == 9
    assert points_for_amount(10, 10) == 1
    assert points_for_amount(9.99, 10) == 0
    assert points_for_amount(0, 10) == 0


def test_points_for_amount_custom_rate():
    assert points_for_amount(100, 25) == 4  # negocio con $25 = 1 punto
    assert points_for_amount(100, 7) == 14


async def test_earn_by_amount_updates_balance(client, seed_basic):
    user = seed_basic["user"]
    resp = await client.post(
        "/staff/transactions/earn",
        json={"user_id": str(user.id), "amount_spent_pesos": 285},
        headers=auth(seed_basic["staff_token"]),
    )
    assert resp.status_code == 201, resp.text
    tx = resp.json()
    assert tx["points"] == 28
    assert tx["balance_after"] == 28
    assert tx["type"] == "earn"
    assert tx["source"] == "purchase"

    points = await client.get("/me/points", headers=auth(seed_basic["user_token"]))
    body = points.json()
    assert body["points_balance"] == 28
    assert body["lifetime_points"] == 28
    assert body["pesos_equivalent"] == 28  # 1 punto = $1


async def test_earn_manual_points(client, seed_basic):
    user = seed_basic["user"]
    resp = await client.post(
        "/staff/transactions/earn",
        json={"user_id": str(user.id), "points": 50},
        headers=auth(seed_basic["staff_token"]),
    )
    assert resp.status_code == 201
    assert resp.json()["points"] == 50
    assert resp.json()["source"] == "manual"


async def test_redeem_flow_deducts_on_staff_validation(client, seed_basic, db):
    from app.models import Reward

    user = seed_basic["user"]
    business = seed_basic["business"]

    reward = Reward(business_id=business.id, title="Té matcha", points_cost=60)
    db.add(reward)
    await db.commit()

    # Sin saldo → no puede canjear
    resp = await client.post(
        f"/rewards/{reward.id}/redeem", headers=auth(seed_basic["user_token"])
    )
    assert resp.status_code == 409
    assert resp.json()["code"] == "insufficient_points"

    # Acreditar saldo y canjear
    await client.post(
        "/staff/transactions/earn",
        json={"user_id": str(user.id), "amount_spent_pesos": 1000},
        headers=auth(seed_basic["staff_token"]),
    )
    resp = await client.post(
        f"/rewards/{reward.id}/redeem", headers=auth(seed_basic["user_token"])
    )
    assert resp.status_code == 201
    redemption = resp.json()
    assert redemption["status"] == "pending"
    code = redemption["redeem_code"]

    # Pendiente: aún NO se descuenta (§6.7)
    points = (await client.get("/me/points", headers=auth(seed_basic["user_token"]))).json()
    assert points["points_balance"] == 100

    # Staff valida en caja → se descuenta
    resp = await client.post(
        f"/staff/redemptions/{code}/validate", headers=auth(seed_basic["staff_token"])
    )
    assert resp.status_code == 200
    assert resp.json()["status"] == "used"

    points = (await client.get("/me/points", headers=auth(seed_basic["user_token"]))).json()
    assert points["points_balance"] == 40
    assert points["lifetime_points"] == 100  # el canje no resta lifetime

    # El mismo código no se puede usar dos veces
    resp = await client.post(
        f"/staff/redemptions/{code}/validate", headers=auth(seed_basic["staff_token"])
    )
    assert resp.status_code == 409
    assert resp.json()["code"] == "already_used"


async def test_admin_adjust_never_negative(client, seed_basic):
    user = seed_basic["user"]
    resp = await client.post(
        f"/admin/users/{user.id}/adjust-points",
        json={"points": -10, "reason": "prueba de saldo negativo"},
        headers=auth(seed_basic["admin_token"]),
    )
    assert resp.status_code == 409
    assert resp.json()["code"] == "insufficient_points"
