"""Idempotencia (§6.10): el mismo client_request_id no duplica acumulaciones."""

from tests.conftest import auth


async def test_duplicate_client_request_id_returns_same_transaction(client, seed_basic):
    user = seed_basic["user"]
    payload = {
        "user_id": str(user.id),
        "amount_spent_pesos": 285,
        "client_request_id": "ticket-0001",
    }

    first = await client.post(
        "/staff/transactions/earn", json=payload, headers=auth(seed_basic["staff_token"])
    )
    second = await client.post(
        "/staff/transactions/earn", json=payload, headers=auth(seed_basic["staff_token"])
    )
    assert first.status_code == 201
    assert second.status_code == 201
    assert first.json()["id"] == second.json()["id"]

    # El saldo solo se acreditó una vez
    points = (await client.get("/me/points", headers=auth(seed_basic["user_token"]))).json()
    assert points["points_balance"] == 28

    # Y solo existe una transacción
    txs = (await client.get("/me/transactions", headers=auth(seed_basic["user_token"]))).json()
    assert txs["total"] == 1


async def test_different_request_ids_create_separate_transactions(client, seed_basic):
    user = seed_basic["user"]
    for req_id in ("ticket-A", "ticket-B"):
        resp = await client.post(
            "/staff/transactions/earn",
            json={
                "user_id": str(user.id),
                "amount_spent_pesos": 100,
                "client_request_id": req_id,
            },
            headers=auth(seed_basic["staff_token"]),
        )
        assert resp.status_code == 201

    points = (await client.get("/me/points", headers=auth(seed_basic["user_token"]))).json()
    assert points["points_balance"] == 20


async def test_welcome_gift_is_idempotent(client, seed_basic, db):
    """El regalo de bienvenida usa client_request_id welcome:{user_id}."""
    from app.models import Business, User
    from app.services.gifts import grant_welcome_gift

    user = await db.get(User, seed_basic["user"].id)
    business = await db.get(Business, seed_basic["business"].id)

    await grant_welcome_gift(db, user, business)
    await grant_welcome_gift(db, user, business)
    await db.commit()

    points = (await client.get("/me/points", headers=auth(seed_basic["user_token"]))).json()
    assert points["points_balance"] == 200
