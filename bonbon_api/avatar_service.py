"""Сохранение аватара пользователя (URL, dicebear или загруженное фото)."""
import base64
import re
from pathlib import Path
from typing import Optional

DATA_URL_RE = re.compile(r'^data:image/(?P<fmt>[\w+.-]+);base64,(?P<data>.+)$', re.DOTALL)


def get_avatar_upload_dir(app) -> Path:
    path = Path(app.root_path) / 'static' / 'uploads' / 'avatars'
    path.mkdir(parents=True, exist_ok=True)
    return path


def _is_oauth_provider_avatar(url: str) -> bool:
    lower = url.lower()
    return 'googleusercontent.com' in lower or 'ggpht.com' in lower


def is_custom_avatar(url: Optional[str]) -> bool:
    if not url:
        return False
    if _is_oauth_provider_avatar(url):
        return False
    if url.startswith('data:'):
        return True
    if 'dicebear.com' in url:
        return True
    if url.startswith('/static/uploads/avatars/'):
        return True
    return False


def save_user_avatar(user, avatar_url: Optional[str], app) -> Optional[str]:
    """Сохранить аватар пользователя. Возвращает итоговый URL."""
    if not avatar_url:
        user.avatar_url = None
        return None

    avatar_url = str(avatar_url).strip()
    if not avatar_url or not is_custom_avatar(avatar_url):
        user.avatar_url = None
        return None

    match = DATA_URL_RE.match(avatar_url)
    if match:
        fmt = match.group('fmt').lower()
        ext = 'jpg' if fmt in ('jpeg', 'jpg') else 'png' if fmt == 'png' else 'webp' if fmt == 'webp' else 'jpg'
        raw = base64.b64decode(match.group('data'))
        upload_dir = get_avatar_upload_dir(app)
        for old in upload_dir.glob(f'user_{user.id}.*'):
            try:
                old.unlink()
            except OSError:
                pass
        file_path = upload_dir / f'user_{user.id}.{ext}'
        file_path.write_bytes(raw)
        url = f'/static/uploads/avatars/user_{user.id}.{ext}'
        user.avatar_url = url
        return url

    user.avatar_url = avatar_url[:2000]
    return user.avatar_url
