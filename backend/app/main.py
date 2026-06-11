import asyncio
from contextlib import asynccontextmanager
from pathlib import Path

import socketio
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from app.api.v1 import admin, auth, customer, staff
from app.core.config import settings
from app.core.errors import ApiError
from app.db import SessionLocal
from app.realtime.socket import sio
from app.services.gifts import grant_birthday_gifts


async def _birthday_scheduler():
    """Job diario (§6.9): regalo de cumpleaños. Corre cada 24 h."""
    while True:
        try:
            async with SessionLocal() as db:
                granted = await grant_birthday_gifts(db)
                await db.commit()
                if granted:
                    print(f"[scheduler] Regalos de cumpleaños otorgados: {granted}")
        except Exception as exc:  # noqa: BLE001 — el scheduler nunca debe morir
            print(f"[scheduler] error en job de cumpleaños: {exc}")
        await asyncio.sleep(60 * 60 * 24)


@asynccontextmanager
async def lifespan(app: FastAPI):
    task = None
    if settings.ENABLE_SCHEDULER:
        task = asyncio.create_task(_birthday_scheduler())
    yield
    if task:
        task.cancel()


app = FastAPI(
    title="Suma API",
    description="Plataforma de lealtad para PyMEs — clientes, staff y panel de plataforma.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(ApiError)
async def api_error_handler(request: Request, exc: ApiError):
    return JSONResponse(
        status_code=exc.status_code,
        content={"code": exc.code, "message": exc.message, "details": exc.details},
    )


@app.exception_handler(RequestValidationError)
async def validation_error_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=422,
        content={
            "code": "validation_error",
            "message": "Los datos enviados no son válidos.",
            "details": exc.errors(),
        },
    )


@app.get("/health", tags=["system"])
async def health():
    return {"status": "ok", "env": settings.ENV}


app.include_router(auth.router, prefix="/api/v1")
app.include_router(auth.me_router, prefix="/api/v1")
app.include_router(customer.router, prefix="/api/v1")
app.include_router(staff.router, prefix="/api/v1")
app.include_router(admin.router, prefix="/api/v1")

# Imágenes locales en dev (en prod se sirven desde Supabase Storage)
if not (settings.SUPABASE_URL and settings.SUPABASE_SERVICE_KEY):
    Path(settings.UPLOADS_DIR).mkdir(parents=True, exist_ok=True)
    app.mount("/uploads", StaticFiles(directory=settings.UPLOADS_DIR), name="uploads")

# ASGI final: FastAPI + Socket.IO (websocket en /socket.io)
asgi = socketio.ASGIApp(sio, other_asgi_app=app)
