import hashlib
import urllib.parse
from pathlib import Path

import requests

from config import Config

GENERATED_DIR = Path(__file__).resolve().parent / 'static' / 'generated' / 'cakes'


def _build_pollinations_url(image_prompt: str) -> str:
    prompt = image_prompt.strip()[:800]
    encoded = urllib.parse.quote(prompt, safe='')
    params = urllib.parse.urlencode({
        'width': Config.IMAGE_GEN_WIDTH,
        'height': Config.IMAGE_GEN_HEIGHT,
        'nologo': 'true',
        'enhance': 'true',
    })
    api_key = (Config.POLLINATIONS_API_KEY or '').strip()
    if api_key:
        model = urllib.parse.quote(Config.IMAGE_GEN_MODEL, safe='')
        return (
            f'https://gen.pollinations.ai/image/{encoded}'
            f'?{params}&model={model}&key={urllib.parse.quote(api_key, safe="")}'
        )
    return f'https://image.pollinations.ai/prompt/{encoded}?{params}'


def build_fallback_image_prompt(cake: dict, user_prompt: str) -> str:
    title = cake.get('title') or 'custom cake'
    description = cake.get('description') or user_prompt
    colors = ', '.join(cake.get('color_scheme') or [])
    decor = ', '.join(cake.get('decoration_ideas') or [])
    parts = [
        'Professional studio food photography of an elegant custom cake',
        title,
        description,
    ]
    if colors:
        parts.append(f'color palette: {colors}')
    if decor:
        parts.append(f'decorations: {decor}')
    parts.append('soft natural lighting, shallow depth of field, premium patisserie, 8k, photorealistic')
    return '. '.join(parts)


def generate_cake_image(image_prompt: str) -> dict:
    """
    Сгенерировать изображение торта и сохранить локально.
    При ошибке вернуть прямую ссылку Pollinations для отображения в браузере.
    """
    if not image_prompt or not image_prompt.strip():
        return {'success': False, 'error': 'Пустой промпт для изображения'}

    prompt = image_prompt.strip()
    size_tag = f'{Config.IMAGE_GEN_WIDTH}x{Config.IMAGE_GEN_HEIGHT}'
    file_hash = hashlib.sha256(f'{prompt}|{size_tag}'.encode('utf-8')).hexdigest()[:16]
    GENERATED_DIR.mkdir(parents=True, exist_ok=True)
    file_path = GENERATED_DIR / f'{file_hash}.jpg'
    local_url = f'/static/generated/cakes/{file_hash}.jpg'

    if file_path.exists() and file_path.stat().st_size > 0:
        return {'success': True, 'image_url': local_url, 'source': 'cache'}

    remote_url = _build_pollinations_url(prompt)
    headers = {}
    api_key = (Config.POLLINATIONS_API_KEY or '').strip()
    if api_key and 'gen.pollinations.ai' in remote_url:
        headers['Authorization'] = f'Bearer {api_key}'

    try:
        response = requests.get(
            remote_url,
            headers=headers,
            timeout=Config.IMAGE_GEN_TIMEOUT,
            allow_redirects=True,
        )
        response.raise_for_status()
        if not response.content:
            raise ValueError('Пустой ответ от сервиса изображений')
        file_path.write_bytes(response.content)
        return {'success': True, 'image_url': local_url, 'source': 'generated'}
    except Exception as exc:
        return {
            'success': False,
            'error': str(exc),
            'image_url': remote_url,
            'source': 'remote_fallback',
        }


image_service = type('ImageService', (), {
    'generate_cake_image': staticmethod(generate_cake_image),
    'build_fallback_image_prompt': staticmethod(build_fallback_image_prompt),
})()
