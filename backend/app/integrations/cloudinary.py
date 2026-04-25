# ============ cloudinary.py ============
import cloudinary
import cloudinary.uploader
from app.core.config import settings

cloudinary.config(
    cloud_name=settings.CLOUDINARY_CLOUD_NAME,
    api_key=settings.CLOUDINARY_API_KEY,
    api_secret=settings.CLOUDINARY_API_SECRET
)

async def upload_photo(photo_bytes: bytes, filename: str) -> str:
    try:
        result = cloudinary.uploader.upload(
            photo_bytes,
            folder="civiclens/reports",
            public_id=filename.split(".")[0],
            overwrite=True,
            resource_type="image"
        )
        return result.get("secure_url", "")
    except Exception as e:
        print(f"Cloudinary upload failed: {e}")
        return None