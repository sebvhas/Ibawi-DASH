"""Subida de imágenes: Supabase Storage si está configurado; disco local si no.

Las imágenes se sirven vía URL pública de Supabase o vía /uploads en dev.
"""

import secrets
from pathlib import Path

import httpx

from app.core.config import settings
from app.core.errors import ApiError

ALLOWED_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
    "image/svg+xml": ".svg",
}


def validate_upload(content_type: str | None, size_bytes: int):
    if content_type not in ALLOWED_TYPES:
        raise ApiError(
            "invalid_file_type",
            "Tipo de archivo no permitido. Usa JPG, PNG, WEBP, GIF o SVG.",
            415,
        )
    if size_bytes > settings.MAX_UPLOAD_BYTES:
        raise ApiError(
            "file_too_large",
            f"La imagen excede el máximo de {settings.MAX_UPLOAD_BYTES // (1024 * 1024)} MB.",
            413,
        )


async def store_image(content: bytes, content_type: str, kind: str) -> str:
    """Guarda la imagen y devuelve su URL pública."""
    ext = ALLOWED_TYPES[content_type]
    filename = f"{kind}/{secrets.token_hex(12)}{ext}"

    if settings.SUPABASE_URL and settings.SUPABASE_SERVICE_KEY:
        url = (
            f"{settings.SUPABASE_URL}/storage/v1/object/"
            f"{settings.SUPABASE_STORAGE_BUCKET}/{filename}"
        )
        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(
                url,
                content=content,
                headers={
                    "Authorization": f"Bearer {settings.SUPABASE_SERVICE_KEY}",
                    "Content-Type": content_type,
                    "x-upsert": "false",
                },
            )
        if resp.status_code not in (200, 201):
            raise ApiError("upload_failed", "No se pudo subir la imagen al storage.", 502)
        return (
            f"{settings.SUPABASE_URL}/storage/v1/object/public/"
            f"{settings.SUPABASE_STORAGE_BUCKET}/{filename}"
        )

    # Fallback local (dev): ./uploads servido por FastAPI en /uploads
    path = Path(settings.UPLOADS_DIR) / filename
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(content)
    return f"/uploads/{filename}"
