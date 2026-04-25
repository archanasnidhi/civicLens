from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql://postgres:9669@localhost/civiclens"
    JWT_SECRET: str = "civiclens_secret_key_change_in_production"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_HOURS: int = 24
    CLOUDINARY_CLOUD_NAME: str = ""
    CLOUDINARY_API_KEY: str = ""
    CLOUDINARY_API_SECRET: str = ""
    OPENWEATHER_API_KEY: str = ""
    WHATSAPP_API_TOKEN: str = ""
    WHATSAPP_PHONE_ID: str = ""
    SENDGRID_API_KEY: str = ""
    FIREBASE_PROJECT_ID: str = ""

    class Config:
        env_file = ".env"

settings = Settings()