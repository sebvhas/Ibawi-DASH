"""RBAC de tres niveles (§3.1): cada rol solo accede a lo suyo."""

from tests.conftest import auth


async def test_no_token_is_401(client, seed_basic):
    for path in ("/me/points", "/staff/dashboard", "/admin/businesses"):
        resp = await client.get(path)
        assert resp.status_code == 401, path


async def test_customer_cannot_access_staff_or_admin(client, seed_basic):
    headers = auth(seed_basic["user_token"])
    assert (await client.get("/staff/dashboard", headers=headers)).status_code == 403
    assert (await client.get("/admin/businesses", headers=headers)).status_code == 403
    assert (await client.get("/admin/audit-log", headers=headers)).status_code == 403


async def test_staff_cannot_access_admin_or_customer(client, seed_basic):
    headers = auth(seed_basic["staff_token"])
    assert (await client.get("/admin/businesses", headers=headers)).status_code == 403
    assert (await client.get("/me/points", headers=headers)).status_code == 403


async def test_admin_cannot_use_customer_endpoints(client, seed_basic):
    headers = auth(seed_basic["admin_token"])
    assert (await client.get("/me/points", headers=headers)).status_code == 403
    assert (await client.get("/admin/businesses", headers=headers)).status_code == 200


async def test_staff_scoped_to_own_business(client, seed_basic, db):
    """Un staff no puede operar clientes de otro negocio."""
    import uuid as uuid_mod

    from app.core.security import create_access_token, create_qr_token, hash_password
    from app.models import Business, User

    other = Business(name="Otro Café", slug="otro-cafe")
    db.add(other)
    await db.flush()
    other_user_id = uuid_mod.uuid4()
    other_user = User(
        id=other_user_id,
        business_id=other.id,
        first_name="Pablo",
        last_name="Sosa",
        email="pablo@test.mx",
        password_hash=hash_password("Cliente123"),
        qr_token=create_qr_token(str(other_user_id), 1),
        membership_number="SUMA-000099",
        referral_code="PABLO123",
    )
    db.add(other_user)
    await db.commit()

    resp = await client.post(
        "/staff/transactions/earn",
        json={"user_id": str(other_user.id), "amount_spent_pesos": 100},
        headers=auth(seed_basic["staff_token"]),
    )
    assert resp.status_code == 403
    assert resp.json()["code"] == "wrong_business"

    resp = await client.post(
        "/staff/scan",
        json={"qr_token": other_user.qr_token},
        headers=auth(seed_basic["staff_token"]),
    )
    assert resp.status_code == 403


async def test_scan_resolves_customer_and_rejects_rotated_qr(client, seed_basic):
    user = seed_basic["user"]
    staff_headers = auth(seed_basic["staff_token"])

    resp = await client.post(
        "/staff/scan", json={"qr_token": user.qr_token}, headers=staff_headers
    )
    assert resp.status_code == 200
    assert resp.json()["membership_number"] == "SUMA-000001"

    # El cliente regenera su QR → el QR viejo deja de funcionar
    old_qr = user.qr_token
    new_qr = (
        await client.post("/me/qr/regenerate", headers=auth(seed_basic["user_token"]))
    ).json()["qr_token"]

    resp = await client.post("/staff/scan", json={"qr_token": old_qr}, headers=staff_headers)
    assert resp.status_code == 409

    resp = await client.post("/staff/scan", json={"qr_token": new_qr}, headers=staff_headers)
    assert resp.status_code == 200


async def test_register_verify_welcome_and_referral_flow(client, seed_basic, db):
    """Flujo completo: registro con referido → OTP → bienvenida → primera compra → referido completado."""
    resp = await client.post(
        "/auth/register",
        json={
            "first_name": "Diego",
            "last_name": "Vega",
            "email": "diego@test.mx",
            "password": "Cliente123",
            "referral_code": "MARIANA100",
            "business_slug": "lucky-sushi",
        },
    )
    assert resp.status_code == 201, resp.text
    assert resp.json()["membership_number"].startswith("SUMA-")

    from sqlalchemy import select

    from app.models import User

    diego = (
        await db.execute(select(User).where(User.email == "diego@test.mx"))
    ).scalar_one()
    otp = diego.email_otp
    assert otp

    # Verificación → regalo de bienvenida (+200)
    resp = await client.post("/auth/verify-email", json={"email": "diego@test.mx", "code": otp})
    assert resp.status_code == 200
    assert resp.json()["points_balance"] == 200

    # Login del nuevo cliente
    tokens = (
        await client.post("/auth/login", json={"email": "diego@test.mx", "password": "Cliente123"})
    ).json()

    # Primera compra calificada → ambos reciben puntos de referido (+100)
    resp = await client.post(
        "/staff/transactions/earn",
        json={"user_id": str(diego.id), "amount_spent_pesos": 150},
        headers=auth(seed_basic["staff_token"]),
    )
    assert resp.status_code == 201

    diego_points = (
        await client.get("/me/points", headers=auth(tokens["access_token"]))
    ).json()
    assert diego_points["points_balance"] == 200 + 15 + 100

    mariana = (
        await client.get("/me/referrals", headers=auth(seed_basic["user_token"]))
    ).json()
    assert mariana["friends_invited"] == 1
    assert mariana["points_earned"] == 100
