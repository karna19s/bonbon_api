from google_auth_oauthlib.flow import Flow
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from models import db, User, NotificationSettings
from datetime import datetime
import os
import requests

# localhost: HTTP redirect + расхождение scope в ответе Google
os.environ.setdefault('OAUTHLIB_INSECURE_TRANSPORT', '1')
os.environ.setdefault('OAUTHLIB_RELAX_TOKEN_SCOPE', '1')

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
    
    def _create_flow(self):
        return Flow.from_client_config(
            {
                'web': {
                    'client_id': self.client_id,
                    'client_secret': self.client_secret,
                    'auth_uri': 'https://accounts.google.com/o/oauth2/auth',
                    'token_uri': 'https://oauth2.googleapis.com/token',
                    'redirect_uris': [self.redirect_uri],
                }
            },
            scopes=self.scopes,
        )

    def get_authorization_url(self, state=None):
        """Получить URL для авторизации Google"""
        flow = self._create_flow()
        flow.redirect_uri = self.redirect_uri
        kwargs = {
            'access_type': 'offline',
            'prompt': 'consent',
        }
        if state:
            kwargs['state'] = state
        authorization_url, oauth_state = flow.authorization_url(**kwargs)
        return authorization_url, oauth_state

    def exchange_code_for_token(self, authorization_response):
        """Обменять код на токен доступа (полный callback URL от Google)."""
        flow = self._create_flow()
        flow.redirect_uri = self.redirect_uri
        flow.fetch_token(authorization_response=authorization_response)
        return flow.credentials

    def get_user_info(self, credentials):
        """Получить информацию о пользователе из Google"""
        # UserInfo API — без проверки JWT и проблем с расхождением часов (Token used too early)
        if credentials.token:
            resp = requests.get(
                'https://www.googleapis.com/oauth2/v2/userinfo',
                headers={'Authorization': f'Bearer {credentials.token}'},
                timeout=10,
            )
            resp.raise_for_status()
            data = resp.json()
            return {
                'email': data.get('email'),
                'name': data.get('name'),
                'picture': data.get('picture'),
                'google_id': data.get('id'),
            }

        if credentials.id_token:
            id_info = id_token.verify_oauth2_token(
                credentials.id_token,
                google_requests.Request(),
                self.client_id,
                clock_skew_in_seconds=60,
            )
            return {
                'email': id_info.get('email'),
                'name': id_info.get('name'),
                'picture': id_info.get('picture'),
                'google_id': id_info.get('sub'),
            }

        raise ValueError('Google не вернул токен доступа')
    
    def create_or_update_user(self, google_info):
        """Создать или обновить пользователя в БД"""
        email = (google_info.get('email') or '').strip().lower()
        if not email:
            raise ValueError('Google не вернул email аккаунта')

        display_name = (
            google_info.get('name')
            or email.split('@')[0]
            or 'Пользователь'
        )

        user = User.query.filter_by(email=email).first()

        if user:
            user.full_name = display_name
            user.last_login = datetime.utcnow()
        else:
            user = User(
                email=email,
                full_name=display_name,
                avatar_url=None,
                bonus_points=50,
                is_admin=False,
            )
            user.set_password(os.urandom(32).hex())
            db.session.add(user)
            db.session.flush()
            db.session.add(NotificationSettings(user_id=user.id))

        return user

# Глобальный экземпляр (Config уже загрузил .env в app.py)
def _init_google_oauth():
    try:
        from config import Config
        return GoogleOAuthService(
            client_id=Config.GOOGLE_CLIENT_ID,
            client_secret=Config.GOOGLE_CLIENT_SECRET,
            redirect_uri=Config.GOOGLE_REDIRECT_URI,
        )
    except Exception:
        return GoogleOAuthService(
            client_id=os.getenv('GOOGLE_CLIENT_ID'),
            client_secret=os.getenv('GOOGLE_CLIENT_SECRET'),
            redirect_uri=os.getenv('GOOGLE_REDIRECT_URI', 'http://localhost:5000/api/auth/google/callback'),
        )

google_oauth = _init_google_oauth()