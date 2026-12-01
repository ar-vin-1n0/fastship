from datetime import timedelta
from uuid import UUID
from fastapi import HTTPException, status
from passlib.context import CryptContext
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.models import User
from app.database.redis import reserve_verification_resend
from app.services.notification import NotificationService
from app.utils import decode_url_safe_token, generate_access_token, generate_url_safe_token
from app.config import app_settings

from .base import BaseService

password_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto",
)


class UserService(BaseService):
    def __init__(self, model: User, session: AsyncSession):
        self.model = model
        self.session = session
        self.notification_service = NotificationService()

    async def _add_user(self, data: dict, router_prefix: str) -> User:
        # Registration can be retried while the first request is still in flight.
        await self.session.execute(select(func.pg_advisory_xact_lock(
            func.hashtext(router_prefix), func.hashtext(data["email"])
        )))
        if await self._get_by_email(data["email"]):
            raise HTTPException(status_code=409, detail="Account already exists. Please sign in.")
        user = self.model(
            **data,
            password_hash=password_context.hash(data["password"]),
        )
        # Add the user to database and get refreshed data
        user = await self._add(user)
        self._send_verification(user, router_prefix)
        return user

    def _send_verification(self, user, router_prefix):
        # Generate the token with user id
        token = generate_url_safe_token({
            # Email can be skipped as not used in our case
            # "email": user.email,
            "id": str(user.id)
        })
        # Send registration email with verification link
        self.notification_service.send_email_with_template(
            recipients=[user.email],
            subject="Verify Your Account With FastShip",
            context={
                "username": user.name,
                "verification_url": f"http://{app_settings.APP_DOMAIN}/{router_prefix}/verify?token={token}"
            },
            template_name="mail_email_verify.html",
        )

    async def verify_email(self, token: str):
        token_data = decode_url_safe_token(token)
        # Validate the token
        if not token_data:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid token"
            )
        # Update the verified field on the user
        # to mark user as verified
        user = await self._get(UUID(token_data["id"]))
        if user is None:
            raise HTTPException(status_code=400, detail="Invalid token")
        user.email_verified = True
        
        await self._update(user)

    async def _get_by_email(self, email) -> User | None:
        return await self.session.scalar(
            select(self.model).where(self.model.email == email)
        )

    async def _generate_token(self, email, password, router_prefix) -> str:
        # Validate the credentials
        user = await self._get_by_email(email)

        if user is None or not password_context.verify(
            password,
            user.password_hash,
        ):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Email or password is incorrect",
            )
        
        if not user.email_verified:
            if await reserve_verification_resend(user.id):
                self._send_verification(user, router_prefix)
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Check your verification email before signing in. You can request a new link by signing in again after one minute.",
            )

        return generate_access_token(
            data={
                "user": {
                    "name": user.name,
                    "id": str(user.id),
                },
            }
        )

    async def send_password_reset_link(self, email, router_prefix):
        user = await self._get_by_email(email)

        if user is None:
            return
        token = generate_url_safe_token({"id": str(user.id)}, salt=self._password_reset_salt)

        self.notification_service.send_email_with_template(
            recipients=[user.email],
            subject="FastShip Account Password Reset",
            context={
                "username": user.name,
                "reset_url": f"http://{app_settings.APP_DOMAIN}{router_prefix}/reset_password_form?token={token}",
            },
            template_name="mail_password_reset.html",
        )

    @property
    def _password_reset_salt(self):
        return "password-reset" if self.model.__tablename__ == "seller" else "partner-password-reset"

    async def reset_password(self, token: str, password: str) -> bool:
        token_data = decode_url_safe_token(
            token,
            salt=self._password_reset_salt,
            expiry=timedelta(days=1),
        )

        if not token_data:
            return False

        user = await self._get(UUID(token_data["id"]))
        if user is None:
            return False
        user.password_hash = password_context.hash(password)

        await self._update(user)

        return True