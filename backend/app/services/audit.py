import uuid

from sqlalchemy.ext.asyncio import AsyncSession

from app.models import AuditLog


def log_action(
    db: AsyncSession,
    *,
    actor_id: uuid.UUID | None,
    action: str,
    entity: str,
    entity_id: uuid.UUID | str | None = None,
    meta: dict | None = None,
):
    db.add(
        AuditLog(
            actor_id=actor_id,
            action=action,
            entity=entity,
            entity_id=str(entity_id) if entity_id else None,
            meta=meta,
        )
    )
