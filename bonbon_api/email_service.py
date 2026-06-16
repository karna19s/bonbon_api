"""Отправка писем (сброс пароля и др.)."""
import logging
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

from config import Config

logger = logging.getLogger(__name__)


def _smtp_configured():
    return bool(Config.MAIL_SERVER and Config.MAIL_USERNAME and Config.MAIL_PASSWORD)


def send_password_reset_email(to_email: str, reset_url: str, user_name: str) -> bool:
    """Отправить письмо со ссылкой на сброс пароля. Возвращает True при успехе."""
    subject = 'Bonbon Reve - сброс пароля'
    greeting = user_name or 'друг'
    text_body = f"""Здравствуйте, {greeting}!

Вы запросили сброс пароля для аккаунта Bonbon Reve.
Перейдите по ссылке (действует {Config.PASSWORD_RESET_EXPIRE_HOURS} ч.):

{reset_url}

Если вы не запрашивали сброс, просто проигнорируйте это письмо.

С уважением,
Bonbon Reve
info@bonbonreve.by
"""
    html_body = f"""<!DOCTYPE html>
<html lang="ru">
<head><meta charset="utf-8"></head>
<body style="font-family: Georgia, serif; color: #4A4646; line-height: 1.6; max-width: 520px; margin: 0 auto; padding: 24px;">
  <h1 style="color: #D4AFAF; font-size: 22px;">Bonbon Reve</h1>
  <p>Здравствуйте, <strong>{greeting}</strong>!</p>
  <p>Вы запросили сброс пароля. Нажмите кнопку ниже - ссылка действует <strong>{Config.PASSWORD_RESET_EXPIRE_HOURS} ч.</strong></p>
  <p style="text-align: center; margin: 28px 0;">
    <a href="{reset_url}" style="display: inline-block; padding: 14px 28px; background: #D4AFAF; color: #fff; text-decoration: none; border-radius: 12px; font-weight: bold;">Задать новый пароль</a>
  </p>
  <p style="font-size: 13px; color: #8E8B8B;">Или скопируйте ссылку:<br><a href="{reset_url}">{reset_url}</a></p>
  <p style="font-size: 13px; color: #8E8B8B;">Если вы не запрашивали сброс, проигнорируйте это письмо.</p>
</body>
</html>"""

    if not _smtp_configured():
        logger.warning(
            'SMTP не настроен (MAIL_SERVER / MAIL_USERNAME / MAIL_PASSWORD). '
            'Ссылка для %s: %s',
            to_email,
            reset_url,
        )
        print(f'\n[DEV] Password reset link for {to_email}:\n{reset_url}\n')
        return True

    msg = MIMEMultipart('alternative')
    msg['Subject'] = subject
    msg['From'] = Config.MAIL_DEFAULT_SENDER
    msg['To'] = to_email
    msg.attach(MIMEText(text_body, 'plain', 'utf-8'))
    msg.attach(MIMEText(html_body, 'html', 'utf-8'))

    try:
        if Config.MAIL_USE_SSL:
            with smtplib.SMTP_SSL(Config.MAIL_SERVER, Config.MAIL_PORT, timeout=30) as server:
                server.login(Config.MAIL_USERNAME, Config.MAIL_PASSWORD)
                server.sendmail(Config.MAIL_DEFAULT_SENDER, [to_email], msg.as_string())
        else:
            with smtplib.SMTP(Config.MAIL_SERVER, Config.MAIL_PORT, timeout=30) as server:
                if Config.MAIL_USE_TLS:
                    server.starttls()
                server.login(Config.MAIL_USERNAME, Config.MAIL_PASSWORD)
                server.sendmail(Config.MAIL_DEFAULT_SENDER, [to_email], msg.as_string())
        return True
    except Exception as e:
        logger.exception('Failed to send password reset email to %s: %s', to_email, e)
        return False
