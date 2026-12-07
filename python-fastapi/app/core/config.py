from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    PROJECT_NAME: str = "Nastro Blu Retail CRM & POS"
    API_V1_STR: str = "/api/v1/crm"
    SECRET_KEY: str = "nastroblu-super-secure-production-jwt-secret-key-2026"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 480  # 8 hours
    
    # PostgreSQL Configuration
    POSTGRES_SERVER: str = "localhost"
    POSTGRES_USER: str = "postgres"
    POSTGRES_PASSWORD: str = "postgres"
    POSTGRES_DB: str = "nastroblu_crm"
    DATABASE_URL: Optional[str] = None

    # WhatsApp Cloud API
    WHATSAPP_API_TOKEN: Optional[str] = None
    WHATSAPP_PHONE_NUMBER_ID: Optional[str] = None

    class Config:
        case_sensitive = True
        env_file = ".env"

settings = Settings()
