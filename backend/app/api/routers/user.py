from typing import Annotated

from fastapi import APIRouter, Depends, Form, Request
from fastapi.templating import Jinja2Templates
from pydantic import EmailStr

from app.config import app_settings
from app.utils import TEMPLATE_DIR


def add_password_routes(router: APIRouter, get_service):
    templates = Jinja2Templates(TEMPLATE_DIR)

    @router.get("/forgot_password")
    async def forgot_password(email: EmailStr, service=Depends(get_service)):
        await service.send_password_reset_link(email, router.prefix)
        return {"detail": "If the account exists, check your email for the reset link"}

    @router.get("/reset_password_form")
    async def get_reset_password_form(request: Request, token: str):
        return templates.TemplateResponse(
            request=request,
            name="password/reset.html",
            context={
                "reset_url": f"http://{app_settings.APP_DOMAIN}{router.prefix}/reset_password?token={token}"
            }
        )

    @router.post("/reset_password")
    async def reset_password(
        request: Request,
        token: str,
        password: Annotated[str, Form()],
        service=Depends(get_service),
    ):
        is_success = await service.reset_password(token, password)
        return templates.TemplateResponse(
            request=request,
            name="password/reset_success.html" if is_success else "password/reset_failed.html",
        )
