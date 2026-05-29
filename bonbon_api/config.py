import os
from datetime import timedelta

class Config:
    # MySQL подключение
    SQLALCHEMY_DATABASE_URI = os.getenv('DATABASE_URL', 'mysql+pymysql://root:Karina1105@localhost/bonbon_reve')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {
        'pool_pre_ping': True,
        'pool_recycle': 300,
    }
    
    # JWT настройки
    SECRET_KEY = os.getenv('SECRET_KEY', 'bonbon_reve_secret_key_change_in_prod')
    JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'bonbon_reve_jwt_secret_change_in_prod')
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=24)
    
    # Google OAuth
    GOOGLE_CLIENT_ID = os.getenv('GOOGLE_CLIENT_ID', 'your-google-client-id')
    GOOGLE_CLIENT_SECRET = os.getenv('GOOGLE_CLIENT_SECRET', 'your-google-client-secret')
    GOOGLE_REDIRECT_URI = os.getenv('GOOGLE_REDIRECT_URI', 'http://localhost:5000/api/auth/google/callback')
    
    # Groq AI
    GROQ_API_KEY = os.getenv('GROQ_API_KEY', 'your-groq-api-key')
    GROQ_MODEL = os.getenv('GROQ_MODEL', 'llama-3.1-70b-versatile')
    
    # CORS
    CORS_ORIGINS = os.getenv('CORS_ORIGINS', 'http://localhost:5000,http://127.0.0.1:5500').split(',')
    
    # Координаты магазина (для карты)
    SHOP_LAT = os.getenv('SHOP_LAT', '53.9045')  # Минск
    SHOP_LNG = os.getenv('SHOP_LNG', '27.5615')