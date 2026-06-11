"""Socket.IO: eventos en vivo para cliente, negocio y plataforma.

Rooms:
  - user:{user_id}        → saldo en vivo, tier up, canjes del cliente
  - business:{business_id} → dashboard del negocio
  - platform              → feed global del panel de plataforma

Auth del socket: JWT en `auth.token` al conectar.
"""

import socketio

from app.core.config import settings
from app.core.security import decode_token

sio = socketio.AsyncServer(
    async_mode="asgi",
    cors_allowed_origins=settings.cors_origins_list or "*",
)


@sio.event
async def connect(sid, environ, auth):
    token = (auth or {}).get("token")
    if not token:
        raise socketio.exceptions.ConnectionRefusedError("missing token")
    try:
        payload = decode_token(token)
    except Exception:
        raise socketio.exceptions.ConnectionRefusedError("invalid token")

    role = payload.get("role")
    sub = payload.get("sub")
    if role == "customer":
        await sio.enter_room(sid, f"user:{sub}")
    elif role == "staff":
        await sio.enter_room(sid, f"business:{payload.get('business_id')}")
    elif role == "platform_admin":
        await sio.enter_room(sid, "platform")
    else:
        raise socketio.exceptions.ConnectionRefusedError("unknown role")


# ---------- Emisores usados por los servicios ----------

async def emit_points_earned(user_id: str, business_id: str, data: dict):
    await sio.emit("points:earned", data, room=f"user:{user_id}")
    await sio.emit("staff:transaction", data, room=f"business:{business_id}")
    await sio.emit("admin:activity", {"event": "points:earned", **data}, room="platform")


async def emit_tier_upgraded(user_id: str, data: dict):
    await sio.emit("tier:upgraded", data, room=f"user:{user_id}")
    await sio.emit("admin:activity", {"event": "tier:upgraded", **data}, room="platform")


async def emit_reward_redeemed(user_id: str, business_id: str, data: dict):
    await sio.emit("reward:redeemed", data, room=f"user:{user_id}")
    await sio.emit("reward:redeemed", data, room=f"business:{business_id}")
    await sio.emit("admin:activity", {"event": "reward:redeemed", **data}, room="platform")
