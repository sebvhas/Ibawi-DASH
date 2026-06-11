"""Rate limiting en memoria (ventana deslizante simple).

Suficiente para una instancia; en producción multi-instancia cámbialo por
Redis (mismo contrato de dependencia).
"""

import time
from collections import defaultdict, deque

from fastapi import Request

from app.core.errors import ApiError

_hits: dict[str, deque] = defaultdict(deque)


def rate_limit(scope: str, limit: int, window_seconds: int = 60):
    async def dependency(request: Request):
        client = request.client.host if request.client else "unknown"
        key = f"{scope}:{client}"
        now = time.monotonic()
        q = _hits[key]
        while q and now - q[0] > window_seconds:
            q.popleft()
        if len(q) >= limit:
            raise ApiError(
                "rate_limited",
                "Demasiadas solicitudes. Intenta de nuevo en unos segundos.",
                429,
            )
        q.append(now)

    return dependency
