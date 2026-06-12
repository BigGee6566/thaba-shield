from pydantic import Field
from pydantic_settings import BaseSettings
from functools import lru_cache
from urllib.parse import quote_plus


class Settings(BaseSettings):
    # Database — individual vars (local Docker) or full DSN override (Railway / PaaS)
    POSTGRES_USER: str = "thaba_user"
    POSTGRES_PASSWORD: str = "thaba_password"
    POSTGRES_DB: str = "thaba_db"
    POSTGRES_HOST: str = "db"
    POSTGRES_PORT: int = 5432
    # Set DATABASE_URL_OVERRIDE to skip individual vars; postgres:// is rewritten automatically.
    DATABASE_URL_OVERRIDE: str = ""

    @property
    def DATABASE_URL(self) -> str:
        """psycopg3 works with both create_engine() and create_async_engine()."""
        if self.DATABASE_URL_OVERRIDE:
            url = self.DATABASE_URL_OVERRIDE
            if url.startswith("postgres://"):
                url = "postgresql+psycopg://" + url[len("postgres://"):]
            elif url.startswith("postgresql://") and "+psycopg" not in url:
                url = "postgresql+psycopg://" + url[len("postgresql://"):]
            return url
        return (
            f"postgresql+psycopg://{quote_plus(self.POSTGRES_USER)}:{quote_plus(self.POSTGRES_PASSWORD)}"
            f"@{self.POSTGRES_HOST}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"
        )

    # JWT
    JWT_SECRET: str = "replace-me-with-a-secure-random-string"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # CORS (comma-separated list stored as string, parsed into list)
    CORS_ORIGINS: str = "http://localhost:19006,http://localhost:3000"

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]

    # Upload
    UPLOAD_MAX_BYTES: int = 10 * 1024 * 1024  # 10 MB

    # Rate limits (requests per minute)
    RATE_AUTH: int = 5
    RATE_UPLOAD: int = 10
    RATE_INGEST: int = 100

    # Admin seed account
    ADMIN_EMAIL: str = "admin@thabashield.local"
    ADMIN_PASSWORD: str = "change-me-immediately"

    # Service account (traffic generator + emulator).
    # No default password: startup fails fast unless it is provided via .env —
    # see .env.example for the required variables.
    SERVICE_ACCOUNT_EMAIL: str = "service@thabashield.local"
    SERVICE_ACCOUNT_PASSWORD: str = Field(min_length=1)

    # External services
    SAFECHARGE_HOST: str = "safecharge-emulator"
    SAFECHARGE_PORT: int = 9000
    HUB_HOST: str = "0.0.0.0"
    HUB_PORT: int = 8000
    TRAFFIC_RATE: int = 10

    # Environment
    ENVIRONMENT: str = "development"

    class Config:
        env_file = ".env"
        extra = "ignore"


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
