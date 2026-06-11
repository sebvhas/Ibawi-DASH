from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    ENV: str = "dev"  # dev | staging | prod
    DATABASE_URL: str = "sqlite+aiosqlite:///./suma.db"

    # Supabase (storage de imágenes). Si no se configura, se usa disco local ./uploads
    SUPABASE_URL: str = ""
    SUPABASE_SERVICE_KEY: str = ""
    SUPABASE_STORAGE_BUCKET: str = "suma-media"

    JWT_SECRET: str = "change-me-access"
    JWT_REFRESH_SECRET: str = "change-me-refresh"
    QR_TOKEN_SECRET: str = "change-me-qr"
    ACCESS_TOKEN_TTL: int = 900  # segundos (15 min)
    REFRESH_TOKEN_TTL: int = 60 * 60 * 24 * 30  # 30 días

    EXPO_PUSH_KEY: str = ""

    # Reglas de negocio (defaults de plataforma; cada negocio puede sobreescribir)
    EARN_RATE_DEFAULT: int = 10  # $10 = 1 punto
    POINT_VALUE_DEFAULT: int = 1  # 1 punto = $1
    WELCOME_POINTS: int = 200
    BIRTHDAY_POINTS: int = 100
    REFERRAL_POINTS: int = 100

    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:8081,http://localhost:19006"

    ENABLE_SCHEDULER: bool = True
    UPLOADS_DIR: str = "./uploads"
    MAX_UPLOAD_BYTES: int = 5 * 1024 * 1024  # 5 MB

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]

    @property
    def is_prod(self) -> bool:
        return self.ENV == "prod"


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
