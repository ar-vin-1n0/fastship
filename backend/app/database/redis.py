from uuid import UUID
from redis.asyncio import Redis

from app.config import db_settings


_auth_cache = Redis(
    host=db_settings.REDIS_HOST,
    port=db_settings.REDIS_PORT,
    db=0,
)
_shipment_verification_codes = Redis(
    host=db_settings.REDIS_HOST,
    port=db_settings.REDIS_PORT,
    db=1,
    decode_responses=True,
)

async def add_jti_to_blacklist(jti: str):
    await _auth_cache.set(jti, "blacklisted")


async def is_jti_blacklisted(jti: str) -> bool:
    return await _auth_cache.exists(jti)

async def add_shipment_verification_code(id: UUID, code: int):
    await _shipment_verification_codes.set(str(id), code)

async def get_shipment_verification_code(id: UUID) -> str:
    return str(await _shipment_verification_codes.get(str(id)))

async def reserve_verification_resend(user_id: UUID) -> bool:
    return bool(await _auth_cache.set(f"verify-resend:{user_id}", "1", nx=True, ex=60))
