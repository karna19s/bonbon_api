"""Одноразовая миграция: скачать внешние фото и положить в static/images/."""
import sys
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from config import IMAGES_CATEGORIES_DIR, IMAGES_DIR, IMAGES_PRODUCTS_DIR, IMAGES_SITE_DIR
import shutil

IMAGES = {
    IMAGES_CATEGORIES_DIR / 'category-all.jpg': 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=800&h=1000&fit=crop',
    IMAGES_CATEGORIES_DIR / 'category-bento.jpg': 'https://images.unsplash.com/photo-1627834377411-8da5f4f09de8?w=800&h=1000&fit=crop',
    IMAGES_CATEGORIES_DIR / 'category-classic.jpg': 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=800&h=1000&fit=crop',
    IMAGES_CATEGORIES_DIR / 'category-multi.jpg': 'https://images.unsplash.com/photo-1535254973040-605b87e5439b?w=800&h=1000&fit=crop',
    IMAGES_CATEGORIES_DIR / 'category-pastry.jpg': 'https://images.unsplash.com/photo-1571115177098-24ec42ed204d?w=800&h=1000&fit=crop',
    IMAGES_CATEGORIES_DIR / 'category-other.jpg': 'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=800&h=1000&fit=crop',
    IMAGES_SITE_DIR / 'home-cakes.jpg': 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=800&q=80',
    IMAGES_SITE_DIR / 'home-pastry.jpg': 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=800&q=80',
    IMAGES_PRODUCTS_DIR / '1627834377411-8da5f4f09de8.jpg': 'https://images.unsplash.com/photo-1627834377411-8da5f4f09de8?w=800',
    IMAGES_PRODUCTS_DIR / '1621303837174-89787a7d4729.jpg': 'https://images.unsplash.com/photo-1621303837174-89787a7d4729?w=800',
    IMAGES_PRODUCTS_DIR / '1588195538326-c5f1f23fa17a.jpg': 'https://images.unsplash.com/photo-1588195538326-c5f1f23fa17a?w=800',
    IMAGES_PRODUCTS_DIR / '1612240498936-65f5101365d2.jpg': 'https://images.unsplash.com/photo-1612240498936-65f5101365d2?w=800',
    IMAGES_PRODUCTS_DIR / '1614707267537-b85aaf00c4b7.jpg': 'https://images.unsplash.com/photo-1614707267537-b85aaf00c4b7?w=800',
    IMAGES_PRODUCTS_DIR / '1616541823729-00fe0aacd32c.jpg': 'https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?w=800',
    IMAGES_PRODUCTS_DIR / '1562440499-64c9a111f713.jpg': 'https://images.unsplash.com/photo-1562440499-64c9a111f713?w=800',
    IMAGES_PRODUCTS_DIR / '1535254973040-605b87e5439b.jpg': 'https://images.unsplash.com/photo-1535254973040-605b87e5439b?w=800',
    IMAGES_PRODUCTS_DIR / '1571115177098-24ec42ed204d.jpg': 'https://images.unsplash.com/photo-1571115177098-24ec42ed204d?w=800',
    IMAGES_PRODUCTS_DIR / '1558301211-0d8c8ddee6ec.jpg': 'https://images.unsplash.com/photo-1558301211-0d8c8ddee6ec?w=800',
    IMAGES_PRODUCTS_DIR / '1587668178277-295251f900ce.jpg': 'https://images.unsplash.com/photo-1587668178277-295251f900ce?w=800',
    IMAGES_PRODUCTS_DIR / '1569864358642-6b729548350f.jpg': 'https://images.unsplash.com/photo-1569864358642-6b729548350f?w=800',
    IMAGES_PRODUCTS_DIR / '1565958011703-44f9829ba187.jpg': 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=800',
    IMAGES_PRODUCTS_DIR / '1524351199678-941a58a3df20.jpg': 'https://images.unsplash.com/photo-1524351199678-941a58a3df20?w=800',
    IMAGES_PRODUCTS_DIR / '1571875257727-256c39da42af.jpg': 'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=800',
    IMAGES_PRODUCTS_DIR / '1563729768-6af7c46d6eb1.jpg': 'https://images.unsplash.com/photo-1563729768-6af7c46d6eb1?w=800',
    IMAGES_PRODUCTS_DIR / '1562772379-08ae7e4a9139.jpg': 'https://images.unsplash.com/photo-1562772379-08ae7e4a9139?w=800',
    IMAGES_PRODUCTS_DIR / '1542826438-bd32f43d626f.jpg': 'https://images.unsplash.com/photo-1542826438-bd32f43d626f?w=800',
    IMAGES_PRODUCTS_DIR / '1563729784474-d77dbb933a9e.jpg': 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=800',
}

LEGACY_MOVES = {
    IMAGES_DIR / 'category-bento.png': IMAGES_CATEGORIES_DIR / 'category-bento.png',
    IMAGES_DIR / 'category-classic.png': IMAGES_CATEGORIES_DIR / 'category-classic.png',
}


def main():
    for folder in (IMAGES_CATEGORIES_DIR, IMAGES_PRODUCTS_DIR, IMAGES_SITE_DIR):
        folder.mkdir(parents=True, exist_ok=True)

    for src, dst in LEGACY_MOVES.items():
        if src.exists() and not dst.exists():
            shutil.move(str(src), str(dst))
            print(f'moved {src.name} -> categories/')

    session = requests.Session()
    session.headers.update({'User-Agent': 'bonbon-api-image-migration/1.0'})

    for path, url in IMAGES.items():
        if path.exists() and path.stat().st_size > 0:
            print(f'skip {path.relative_to(IMAGES_DIR)}')
            continue
        print(f'download {path.relative_to(IMAGES_DIR)}')
        try:
            response = session.get(url, timeout=60)
            if response.status_code == 404 and 'unsplash.com/photo-' in url:
                fallback = url.split('?')[0]
                response = session.get(fallback, timeout=60)
            response.raise_for_status()
            path.write_bytes(response.content)
        except Exception as exc:
            print(f'warn {path.relative_to(IMAGES_DIR)}: {exc}')

    print('done')


if __name__ == '__main__':
    main()
