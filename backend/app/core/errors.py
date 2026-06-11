from typing import Any


class ApiError(Exception):
    """Error de API con formato consistente {code, message, details}."""

    def __init__(self, code: str, message: str, status_code: int = 400, details: Any = None):
        self.code = code
        self.message = message
        self.status_code = status_code
        self.details = details
        super().__init__(message)


def not_found(entity: str = "recurso") -> ApiError:
    return ApiError("not_found", f"No se encontró el {entity}.", 404)


def forbidden(message: str = "No tienes permiso para esta acción.") -> ApiError:
    return ApiError("forbidden", message, 403)


def unauthorized(message: str = "Credenciales inválidas o sesión expirada.") -> ApiError:
    return ApiError("unauthorized", message, 401)
