from pydantic import EmailStr

from app.workers.task import send_email_with_template, send_mail, send_sms


class NotificationService:
    def send_email(
        self,
        recipients: list[EmailStr],
        subject: str,
        body: str,
    ):
        return send_mail.delay(
            recipients=[str(recipient) for recipient in recipients],
            subject=subject,
            body=body,
        )

    def send_email_with_template(
        self,
        recipients: list[EmailStr],
        subject: str,
        context: dict,
        template_name: str,
    ):
        return send_email_with_template.delay(
            recipients=[str(recipient) for recipient in recipients],
            subject=subject,
            context=context,
            template_name=template_name,
        )

    def send_sms(self, to: str, body: str):
        return send_sms.delay(to=to, body=body)
