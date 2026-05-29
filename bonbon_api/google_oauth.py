from google_auth_oauthlib.flow import Flow
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from models import db, User
from flask_jwt_extended import create_access_token
from datetime import datetime
import os

class GoogleOAuthService:
    def __init__(self, client_id, client_secret, redirect_uri):
        self.client_id = client_id
        self.client_secret = client_secret
        self.redirect_uri = redirect_uri
        self.scopes = [
            'openid',
            'https://www.googleapis.com/auth/userinfo.email',
            'https://www.googleapis.com/auth/userinfo.profile'
        ]
    
    def get_authorization_url(self):
        """Получить URL для авторизации Google"""
        flow = Flow.from_client_config(
            {
                'web': {
                    'client_id': self.client_id,
                    'client_secret': self.client_secret,
                    'auth_uri': 'https://accounts.google.com/o/oauth2/auth',
                    'token_uri': 'https://oauth2.googleapis.com/token',
                    'redirect_uris': [self.redirect_uri]
                }
            },
            scopes=self.scopes
        )
        
        flow.redirect_uri = self.redirect_uri
        authorization_url, state = flow.authorization_url(
            access_type='offline',
            include_granted_scopes='true',
            prompt='consent'
        )
        
        return authorization_url, state
    
    def exchange_code_for_token(self, code):
        """Обменять код на токен доступа"""
        flow = Flow.from_client_config(
            {
                'web': {
                    'client_id': self.client_id,
                    'client_secret': self.client_secret,
                    'auth_uri': 'https://accounts.google.com/o/oauth2/auth',
                    'token_uri': 'https://oauth2.googleapis.com/token',
                    'redirect_uris': [self.redirect_uri]
                }
            },
            scopes=self.scopes
        )
        
        flow.redirect_uri = self.redirect_uri
        flow.fetch_token(code=code)
        
        return flow.credentials
    
    def get_user_info(self, credentials):
        """Получить информацию о пользователе из Google"""
        id_info = id_token.verify_oauth2_token(
            credentials.id_token,
            google_requests.Request(),
            self.client_id
        )
        
        return {
            'email': id_info.get('email'),
            'name': id_info.get('name'),
            'picture': id_info.get('picture'),
            'google_id': id_info.get('sub')
        }
    
    def create_or_update_user(self, google_info):
        """Создать или обновить пользователя в БД"""
        user = User.query.filter_by(email=google_info['email']).first()
        
        if user:
            # Обновляем данные
            user.full_name = google_info['name']
            user.avatar_url = google_info['picture']
            user.last_login = datetime.utcnow()
        else:
            # Создаём нового
            user = User(
                email=google_info['email'],
                full_name=google_info['name'],
                avatar_url=google_info['picture'],
                password_hash='',  # Вход через Google, пароль не нужен
                bonus_points=50,  # Бонус за регистрацию через Google
                is_admin=False
            )
            db.session.add(user)
        
        db.session.commit()
        return user

# Глобальный экземляр
google_oauth = GoogleOAuthService(
    client_id=os.getenv('GOOGLE_CLIENT_ID'),
    client_secret=os.getenv('GOOGLE_CLIENT_SECRET'),
    redirect_uri=os.getenv('GOOGLE_REDIRECT_URI', 'http://localhost:5000/api/auth/google/callback')
)