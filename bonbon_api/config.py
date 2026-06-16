import os
from datetime import timedelta
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / '.env', override=True)

# Локальные изображения сайта (кладите файлы в эти папки)
IMAGES_DIR = BASE_DIR / 'static' / 'images'
IMAGES_CATEGORIES_DIR = IMAGES_DIR / 'categories'
IMAGES_PRODUCTS_DIR = IMAGES_DIR / 'products'
IMAGES_SITE_DIR = IMAGES_DIR / 'site'

class Config:
    # MySQL подключение
    SQLALCHEMY_DATABASE_URI = os.getenv('DATABASE_URL', 'mysql+pymysql://root:Karina1105@localhost/bonbon_reve')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {
        'pool_pre_ping': True,
        'pool_recycle': 300,
    }
    
    # Сессии (OAuth и пр.)
    SECRET_KEY = os.getenv('SECRET_KEY', 'bonbon_reve_secret_key_change_in_prod')
    SESSION_COOKIE_SAMESITE = 'Lax'
    SESSION_COOKIE_HTTPONLY = True

    # JWT настройки
    JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'bonbon_reve_jwt_secret_change_in_prod')
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=24)
    
    # Google OAuth
    GOOGLE_CLIENT_ID = os.getenv('GOOGLE_CLIENT_ID', 'your-google-client-id')
    GOOGLE_CLIENT_SECRET = os.getenv('GOOGLE_CLIENT_SECRET', 'your-google-client-secret')
    GOOGLE_REDIRECT_URI = os.getenv('GOOGLE_REDIRECT_URI', 'http://localhost:5000/api/auth/google/callback')
    
    # Groq AI
    GROQ_API_KEY = os.getenv('GROQ_API_KEY', 'your-groq-api-key')
    GROQ_MODEL = os.getenv('GROQ_MODEL', 'llama-3.3-70b-versatile')
    
    # CORS
    CORS_ORIGINS = os.getenv('CORS_ORIGINS', 'http://localhost:5000,http://127.0.0.1:5500').split(',')
    
    # Координаты магазина (для карты)
    SHOP_LAT = os.getenv('SHOP_LAT', '53.8973')
    SHOP_LNG = os.getenv('SHOP_LNG', '27.6054')
    SHOP_ADDRESS = os.getenv('SHOP_ADDRESS', 'г. Минск, ул. Долгобродская, 16а')
    GOOGLE_MAPS_API_KEY = os.getenv('GOOGLE_MAPS_API_KEY', '')

    # Генерация изображений для AI-конструктора
    IMAGE_GEN_MODEL = os.getenv('IMAGE_GEN_MODEL', 'flux')
    IMAGE_GEN_WIDTH = int(os.getenv('IMAGE_GEN_WIDTH', '512'))
    IMAGE_GEN_HEIGHT = int(os.getenv('IMAGE_GEN_HEIGHT', '512'))
    IMAGE_GEN_TIMEOUT = int(os.getenv('IMAGE_GEN_TIMEOUT', '90'))
    POLLINATIONS_API_KEY = os.getenv('POLLINATIONS_API_KEY', '')

    # Публичный URL сайта (для ссылок в письмах)
    APP_BASE_URL = os.getenv('APP_BASE_URL', 'http://localhost:5000').rstrip('/')

    # SMTP — сброс пароля (Gmail: smtp.gmail.com, порт 587, пароль приложения)
    MAIL_SERVER = os.getenv('MAIL_SERVER', '')
    MAIL_PORT = int(os.getenv('MAIL_PORT', '587'))
    MAIL_USE_TLS = os.getenv('MAIL_USE_TLS', 'true').lower() in ('1', 'true', 'yes')
    MAIL_USE_SSL = os.getenv('MAIL_USE_SSL', 'false').lower() in ('1', 'true', 'yes')
    MAIL_USERNAME = os.getenv('MAIL_USERNAME', '')
    MAIL_PASSWORD = os.getenv('MAIL_PASSWORD', '')
    MAIL_DEFAULT_SENDER = os.getenv('MAIL_DEFAULT_SENDER', 'noreply@bonbonreve.by')
    PASSWORD_RESET_EXPIRE_HOURS = int(os.getenv('PASSWORD_RESET_EXPIRE_HOURS', '1'))