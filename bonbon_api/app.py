from flask import Flask, request, jsonify, render_template, send_from_directory, session
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity, get_jwt, verify_jwt_in_request
from config import Config
from models import db, User, Product, Category, CartItem, Favorite, Order, OrderItem, Review, ReviewReply, Notification, NotificationSettings, SupportTicket, Address, PasswordResetToken, CatalogStock
from notification_service import (
    create_notification,
    notify_user_by_email,
    notify_product_back_in_stock,
    notify_bonus_change,
    notify_order_status_change,
    handle_catalog_event,
)
from google_oauth import google_oauth
from avatar_service import save_user_avatar, is_custom_avatar
from stock_service import (
    catalog_stock_map,
    seed_catalog_stock,
    set_catalog_stock,
    adjust_catalog_stock,
    InsufficientStockError,
)
from groq_service import groq_service
from map_service import map_service
from datetime import datetime, timedelta
from itsdangerous import URLSafeTimedSerializer, BadSignature, SignatureExpired
import random
import os
import json
import secrets
import hashlib

app = Flask(__name__, static_folder='static', static_url_path='/static')
CORS(app, origins=Config.CORS_ORIGINS, supports_credentials=True)
app.config.from_object(Config)
app.secret_key = Config.SECRET_KEY  # Для сессий OAuth

db.init_app(app)
jwt = JWTManager(app)

oauth_state_serializer = URLSafeTimedSerializer(app.secret_key, salt='google-oauth-state')

def _make_oauth_state():
    return oauth_state_serializer.dumps({'nonce': secrets.token_urlsafe(16)})

def _verify_oauth_state(state):
    if not state:
        return False
    try:
        oauth_state_serializer.loads(state, max_age=600)
        return True
    except (BadSignature, SignatureExpired):
        return False

# ==================== ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ====================
def generate_order_number():
    while True:
        number = f"ORD-{random.randint(10000, 99999)}"
        if not Order.query.filter_by(order_number=number).first():
            return number

def generate_ticket_number():
    while True:
        number = f"SUP-{random.randint(1000, 9999)}"
        if not SupportTicket.query.filter_by(ticket_number=number).first():
            return number

def _hash_reset_token(token: str) -> str:
    return hashlib.sha256(token.encode('utf-8')).hexdigest()


FORGOT_PASSWORD_MESSAGE = (
    'Если аккаунт с таким email существует, мы отправили ссылку для сброса пароля.'
)


def _notify_login(user):
    create_notification(
        user.id,
        'login',
        'Добро пожаловать!',
        f'Вы вошли в аккаунт Bonbon Reve, {user.full_name or user.email}.',
    )


def _review_reply_message(reply_name: str, local_review_id=None) -> str:
    message = f'{reply_name} ответил(а) на ваш отзыв'
    if local_review_id is not None and str(local_review_id).strip() != '':
        message += f' [#rid:{local_review_id}]'
    return message


# ==================== ГЛАВНАЯ СТРАНИЦА ====================
@app.route('/reset-password')
def reset_password_page():
    return render_template('reset_password.html')


@app.route('/')
@app.route('/<path:path>')
def serve_frontend(path='index.html'):
    if path and path != 'index.html':
        return send_from_directory('templates', path)
    return render_template('index.html')

# ==================== GOOGLE OAUTH ====================
@app.route('/api/auth/google/url', methods=['GET'])
def get_google_auth_url():
    """Получить URL для авторизации через Google"""
    signed_state = _make_oauth_state()
    auth_url, _ = google_oauth.get_authorization_url(state=signed_state)
    return jsonify({'authorization_url': auth_url}), 200

@app.route('/api/auth/google/callback', methods=['GET'])
def google_callback():
    """Callback после авторизации Google"""
    code = request.args.get('code')
    state = request.args.get('state')

    if not code:
        return jsonify({'error': 'Код авторизации не получен'}), 400

    if not _verify_oauth_state(state):
        return jsonify({'error': 'Invalid state parameter'}), 400
    
    try:
        credentials = google_oauth.exchange_code_for_token(request.url)
        google_info = google_oauth.get_user_info(credentials)

        user = google_oauth.create_or_update_user(google_info)
        _notify_login(user)
        db.session.commit()
        
        additional_claims = {'is_admin': user.is_admin}
        access_token = create_access_token(identity=str(user.id), additional_claims=additional_claims)

        user_dict = user.to_dict()
        if not is_custom_avatar(user_dict.get('avatar_url')):
            user_dict['avatar_url'] = None
        user_data = json.dumps(user_dict, ensure_ascii=False)
        return f"""
        <script>
            localStorage.setItem('bonbon_token', {json.dumps(access_token)});
            localStorage.setItem('bonbon_user', {user_data});
            window.location.replace('/');
        </script>
        <p>Авторизация успешна! Перенаправление...</p>
        """
    except Exception as e:
        app.logger.exception('Google OAuth callback failed')
        err = str(e)
        if 'invalid_grant' in err.lower():
            err = 'Код авторизации уже использован или истёк. Нажмите «Google» ещё раз.'
        elif 'token used too early' in err.lower():
            err = 'Ошибка синхронизации времени. Попробуйте войти снова.'
        return jsonify({'error': err}), 400

# ==================== ОБЫЧНАЯ АВТОРИЗАЦИЯ ====================
@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.get_json()
    
    if not data.get('email') or not data.get('password') or not data.get('full_name'):
        return jsonify({'error': 'Email, пароль и имя обязательны'}), 400
    
    email = data['email'].strip().lower()
    
    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'Пользователь с таким email уже существует'}), 409
    
    user = User(
        email=email,
        full_name=data['full_name'].strip(),
        phone=data.get('phone'),
        avatar_url=data.get('avatar_url'),
        bonus_points=0,
        is_admin=False
    )
    user.set_password(data['password'])
    
    db.session.add(user)
    db.session.commit()
    
    settings = NotificationSettings(user_id=user.id)
    db.session.add(settings)
    _notify_login(user)
    db.session.commit()
    
    access_token = create_access_token(identity=str(user.id), additional_claims={'is_admin': user.is_admin})
    
    return jsonify({
        'message': 'Регистрация успешна',
        'access_token': access_token,
        'user': user.to_dict()
    }), 201

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    
    if not data.get('email') or not data.get('password'):
        return jsonify({'error': 'Email и пароль обязательны'}), 400
    
    email = data['email'].strip().lower()
    user = User.query.filter_by(email=email).first()
    
    if not user or not user.check_password(data['password']):
        return jsonify({'error': 'Неверный email или пароль'}), 401
    
    user.last_login = datetime.utcnow()
    _notify_login(user)
    db.session.commit()
    
    access_token = create_access_token(identity=str(user.id), additional_claims={'is_admin': user.is_admin})
    
    return jsonify({
        'message': 'Вход выполнен',
        'access_token': access_token,
        'user': user.to_dict()
    }), 200

@app.route('/api/auth/me', methods=['GET'])
@jwt_required()
def get_current_user():
    user_id = int(get_jwt_identity())
    user = User.query.get_or_404(user_id)
    return jsonify(user.to_dict()), 200


@app.route('/api/auth/me/avatar', methods=['PUT'])
@jwt_required()
def update_user_avatar():
    user_id = int(get_jwt_identity())
    user = User.query.get_or_404(user_id)
    data = request.get_json() or {}
    avatar_url = data.get('avatar_url')
    if avatar_url is None or avatar_url == '':
        user.avatar_url = None
    else:
        save_user_avatar(user, avatar_url, app)
    db.session.commit()
    return jsonify(user.to_dict()), 200


@app.route('/api/auth/me/bonuses', methods=['PUT'])
@jwt_required()
def update_user_bonuses():
    user_id = int(get_jwt_identity())
    user = User.query.get_or_404(user_id)
    data = request.get_json() or {}
    try:
        bonus_points = int(data.get('bonus_points', -1))
    except (TypeError, ValueError):
        return jsonify({'error': 'Некорректное значение бонусов'}), 400
    if bonus_points < 0:
        return jsonify({'error': 'Баланс бонусов не может быть отрицательным'}), 400
    user.bonus_points = bonus_points
    db.session.commit()
    return jsonify(user.to_dict()), 200


@app.route('/api/auth/forgot-password', methods=['POST'])
def forgot_password():
    data = request.get_json() or {}
    email = (data.get('email') or '').strip().lower()
    if not email:
        return jsonify({'error': 'Укажите email'}), 400

    user = User.query.filter_by(email=email).first()
    if user:
        PasswordResetToken.query.filter(
            PasswordResetToken.user_id == user.id,
            PasswordResetToken.used_at.is_(None),
        ).delete(synchronize_session=False)

        raw_token = secrets.token_urlsafe(32)
        reset_row = PasswordResetToken(
            user_id=user.id,
            token_hash=_hash_reset_token(raw_token),
            expires_at=datetime.utcnow() + timedelta(hours=Config.PASSWORD_RESET_EXPIRE_HOURS),
        )
        db.session.add(reset_row)
        db.session.commit()

        reset_url = f'{Config.APP_BASE_URL}/reset-password?token={raw_token}'
        send_password_reset_email(user.email, reset_url, user.full_name or '')

    return jsonify({'message': FORGOT_PASSWORD_MESSAGE}), 200


@app.route('/api/auth/reset-password/verify', methods=['GET'])
def verify_reset_password_token():
    token = (request.args.get('token') or '').strip()
    if not token:
        return jsonify({'valid': False}), 200

    row = PasswordResetToken.query.filter_by(token_hash=_hash_reset_token(token)).first()
    if not row or not row.is_valid():
        return jsonify({'valid': False}), 200

    return jsonify({'valid': True, 'email': row.user.email}), 200


@app.route('/api/auth/reset-password', methods=['POST'])
def reset_password():
    data = request.get_json() or {}
    token = (data.get('token') or '').strip()
    password = data.get('password') or ''

    if not token or not password:
        return jsonify({'error': 'Токен и новый пароль обязательны'}), 400
    if len(password) < 6:
        return jsonify({'error': 'Пароль должен быть не короче 6 символов'}), 400

    row = PasswordResetToken.query.filter_by(token_hash=_hash_reset_token(token)).first()
    if not row or not row.is_valid():
        return jsonify({'error': 'Ссылка недействительна или устарела. Запросите сброс снова.'}), 400

    user = User.query.get(row.user_id)
    if not user:
        return jsonify({'error': 'Пользователь не найден'}), 404

    user.set_password(password)
    row.used_at = datetime.utcnow()
    db.session.commit()

    return jsonify({'message': 'Пароль успешно изменён. Теперь можно войти с новым паролем.'}), 200


# ==================== КАРТА И ГЕОЛОКАЦИЯ ====================
@app.route('/api/map/shop', methods=['GET'])
def get_shop_location():
    """Информация о магазине"""
    return jsonify(map_service.get_shop_info()), 200

@app.route('/api/map/delivery-zones', methods=['GET'])
def get_delivery_zones():
    """Зоны доставки"""
    return jsonify(map_service.get_delivery_zones()), 200

@app.route('/api/map/calculate-delivery', methods=['POST'])
def calculate_delivery():
    """Рассчитать стоимость доставки"""
    data = request.get_json()
    
    if not data.get('lat') or not data.get('lng'):
        return jsonify({'error': 'Координаты обязательны'}), 400
    
    result = map_service.get_delivery_price(data['lat'], data['lng'])
    return jsonify(result), 200

@app.route('/api/map/pickup-points', methods=['GET'])
def get_pickup_points():
    """Точки самовывоза"""
    lat = request.args.get('lat', type=float)
    lng = request.args.get('lng', type=float)
    
    if not lat or not lng:
        # Вернуть основной магазин
        return jsonify([map_service.SHOP_LOCATION]), 200
    
    points = map_service.get_nearby_pickup_points(lat, lng)
    return jsonify(points), 200

# ==================== GROQ AI КОНСТРУКТОР ====================
@app.route('/api/ai/generate', methods=['POST'])
#@jwt_required()
def ai_generate_cake():
    """Генерация дизайна торта с помощью Groq AI"""
    data = request.get_json()
    
    prompt = data.get('prompt', '')
    occasion = data.get('occasion')
    allergies = data.get('allergies', [])
    style = data.get('style')
    
    if not prompt:
        return jsonify({'error': 'Описание торта обязательно'}), 400
    
    result = groq_service.generate_cake_design(
        prompt=prompt,
        occasion=occasion,
        allergies=allergies,
        style=style
    )
    
    if result['success']:
        return jsonify(result['data']), 200
    else:
        return jsonify({'error': result['error']}), 500

@app.route('/api/ai/image', methods=['POST'])
def ai_generate_image():
    """Генерация фото торта по промпту (отдельный запрос после текста рецепта)."""
    from image_service import image_service

    data = request.get_json() or {}
    prompt = (data.get('prompt') or '').strip()
    if not prompt:
        return jsonify({'error': 'Промпт для изображения обязателен'}), 400

    image_result = image_service.generate_cake_image(prompt)
    if image_result.get('image_url'):
        return jsonify({
            'image_url': image_result['image_url'],
            'source': image_result.get('source'),
        }), 200

    return jsonify({'error': image_result.get('error', 'Не удалось сгенерировать изображение')}), 502

@app.route('/api/ai/suggest-flavors', methods=['GET'])
@jwt_required()
def ai_suggest_flavors():
    """Предложить вкусы на основе повода"""
    occasion = request.args.get('occasion', 'День рождения')
    season = request.args.get('season')
    
    result = groq_service.suggest_flavors(occasion, season)
    
    if result['success']:
        return jsonify(result['data']), 200
    else:
        return jsonify({'error': result['error']}), 500

# ==================== КАТЕГОРИИ И ТОВАРЫ ====================
@app.route('/api/categories', methods=['GET'])
def get_categories():
    categories = Category.query.order_by(Category.id).all()
    return jsonify([c.to_dict() for c in categories]), 200

@app.route('/api/products', methods=['GET'])
def get_products():
    category_code = request.args.get('category')
    search = request.args.get('search', '').lower()
    badge = request.args.get('badge')
    min_price = request.args.get('min_price', type=float)
    max_price = request.args.get('max_price', type=float)
    sort = request.args.get('sort', 'default')
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 12, type=int)
    
    query = Product.query.filter_by(is_active=True)
    
    if category_code:
        category = Category.query.filter_by(code=category_code).first()
        if category:
            query = query.filter_by(category_id=category.id)
    
    if search:
        query = query.filter(
            (Product.name.ilike(f'%{search}%')) |
            (Product.description.ilike(f'%{search}%'))
        )
    
    if badge and badge != 'all':
        query = query.filter_by(badge=badge)
    
    if min_price is not None:
        query = query.filter(Product.price >= min_price)
    if max_price is not None:
        query = query.filter(Product.price <= max_price)
    
    if sort == 'price_asc':
        query = query.order_by(Product.price.asc())
    elif sort == 'price_desc':
        query = query.order_by(Product.price.desc())
    elif sort == 'newest':
        query = query.order_by(Product.created_at.desc())
    elif sort == 'popular':
        query = query.filter(Product.badge.in_(['Хит', 'Топ', 'Новинка'])).order_by(Product.badge)
    else:
        query = query.order_by(Product.id, Product.name)
    
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    
    return jsonify({
        'products': [p.to_dict() for p in pagination.items],
        'pagination': {
            'page': pagination.page,
            'per_page': pagination.per_page,
            'total': pagination.total,
            'pages': pagination.pages,
            'has_next': pagination.has_next,
            'has_prev': pagination.has_prev
        }
    }), 200

@app.route('/api/products/<int:product_id>', methods=['GET'])
def get_product(product_id):
    product = Product.query.get_or_404(product_id)
    if not product.is_active:
        return jsonify({'error': 'Товар не найден'}), 404
    return jsonify(product.to_dict()), 200


@app.route('/api/catalog/stock', methods=['GET'])
def get_catalog_stock():
    return jsonify({'stocks': catalog_stock_map()}), 200


@app.route('/api/catalog/stock/seed', methods=['POST'])
def seed_catalog_stock_route():
    data = request.get_json() or {}
    stocks = data.get('stocks') or {}
    result = seed_catalog_stock(stocks)
    db.session.commit()
    return jsonify({'stocks': result}), 200


@app.route('/api/catalog/stock/adjust', methods=['POST'])
def adjust_catalog_stock_route():
    data = request.get_json() or {}
    items = data.get('items') or []
    try:
        result = adjust_catalog_stock(items)
        db.session.commit()
        return jsonify({'stocks': result}), 200
    except InsufficientStockError as e:
        db.session.rollback()
        return jsonify({
            'error': 'Недостаточно товара на складе',
            'product_id': e.product_id,
            'available': e.available,
        }), 409


@app.route('/api/catalog/stock/<int:product_id>', methods=['PUT'])
def set_catalog_stock_route(product_id):
    data = request.get_json() or {}
    try:
        stock = int(data.get('stock', -1))
    except (TypeError, ValueError):
        return jsonify({'error': 'Некорректное значение остатка'}), 400
    if stock < 0:
        return jsonify({'error': 'Остаток не может быть отрицательным'}), 400
    set_catalog_stock(product_id, stock)
    db.session.commit()
    return jsonify({'product_id': product_id, 'stock': stock}), 200

# ==================== КОРЗИНА ====================
@app.route('/api/cart', methods=['GET'])
@jwt_required()
def get_cart():
    user_id = get_jwt_identity()
    items = CartItem.query.filter_by(user_id=user_id).all()
    return jsonify([item.to_dict() for item in items]), 200

@app.route('/api/cart', methods=['POST'])
@jwt_required()
def add_to_cart():
    user_id = get_jwt_identity()
    data = request.get_json()
    
    product_id = data.get('product_id')
    quantity = data.get('quantity', 1)
    
    product = Product.query.get_or_404(product_id)
    if not product.is_active or product.stock < quantity:
        return jsonify({'error': 'Товар недоступен или недостаточно на складе'}), 400
    
    existing = CartItem.query.filter_by(user_id=user_id, product_id=product_id).first()
    
    if existing:
        new_quantity = existing.quantity + quantity
        if product.stock < new_quantity:
            return jsonify({'error': 'Недостаточно товара на складе'}), 400
        existing.quantity = new_quantity
        existing.updated_at = datetime.utcnow()
    else:
        item = CartItem(user_id=user_id, product_id=product_id, quantity=quantity)
        db.session.add(item)
    
    db.session.commit()
    return jsonify({'message': 'Добавлено в корзину'}), 200

@app.route('/api/cart/<int:item_id>', methods=['PUT'])
@jwt_required()
def update_cart_item(item_id):
    user_id = get_jwt_identity()
    data = request.get_json()
    
    item = CartItem.query.filter_by(id=item_id, user_id=user_id).first_or_404()
    quantity = data.get('quantity', 1)
    
    if quantity <= 0:
        db.session.delete(item)
        db.session.commit()
        return jsonify({'message': 'Товар удалён из корзины'}), 200
    
    if item.product.stock < quantity:
        return jsonify({'error': 'Недостаточно товара на складе'}), 400
    
    item.quantity = quantity
    item.updated_at = datetime.utcnow()
    db.session.commit()
    
    return jsonify({'message': 'Количество обновлено'}), 200

@app.route('/api/cart/<int:item_id>', methods=['DELETE'])
@jwt_required()
def remove_from_cart(item_id):
    user_id = get_jwt_identity()
    item = CartItem.query.filter_by(id=item_id, user_id=user_id).first_or_404()
    
    db.session.delete(item)
    db.session.commit()
    
    return jsonify({'message': 'Товар удалён из корзины'}), 200

@app.route('/api/cart/clear', methods=['DELETE'])
@jwt_required()
def clear_cart():
    user_id = get_jwt_identity()
    CartItem.query.filter_by(user_id=user_id).delete()
    db.session.commit()
    return jsonify({'message': 'Корзина очищена'}), 200

# ==================== ИЗБРАННОЕ ====================
@app.route('/api/favorites', methods=['GET'])
@jwt_required()
def get_favorites():
    user_id = get_jwt_identity()
    favorites = Favorite.query.filter_by(user_id=user_id).all()
    return jsonify([f.to_dict() for f in favorites]), 200

@app.route('/api/favorites/<int:product_id>', methods=['POST'])
@jwt_required()
def add_favorite(product_id):
    user_id = get_jwt_identity()
    
    existing = Favorite.query.filter_by(user_id=user_id, product_id=product_id).first()
    if existing:
        return jsonify({'message': 'Уже в избранном'}), 200
    
    fav = Favorite(user_id=user_id, product_id=product_id)
    db.session.add(fav)
    db.session.commit()
    
    return jsonify({'message': 'Добавлено в избранное'}), 201

@app.route('/api/favorites/<int:product_id>', methods=['DELETE'])
@jwt_required()
def remove_favorite(product_id):
    user_id = get_jwt_identity()
    fav = Favorite.query.filter_by(user_id=user_id, product_id=product_id).first()
    
    if fav:
        db.session.delete(fav)
        db.session.commit()
    
    return jsonify({'message': 'Удалено из избранного'}), 200

# ==================== АДРЕСА ====================
@app.route('/api/addresses', methods=['GET'])
@jwt_required()
def get_addresses():
    user_id = get_jwt_identity()
    addresses = Address.query.filter_by(user_id=user_id).all()
    return jsonify([a.to_dict() for a in addresses]), 200

@app.route('/api/addresses', methods=['POST'])
@jwt_required()
def add_address():
    user_id = get_jwt_identity()
    data = request.get_json()
    
    if data.get('is_default'):
        Address.query.filter_by(user_id=user_id, is_default=True).update({'is_default': False})
    
    address = Address(
        user_id=user_id,
        label=data.get('label', 'Дом'),
        city=data['city'],
        street=data['street'],
        house=data['house'],
        apartment=data.get('apartment'),
        is_default=data.get('is_default', False)
    )
    db.session.add(address)
    db.session.commit()
    
    return jsonify({'message': 'Адрес добавлен', 'address': address.to_dict()}), 201

@app.route('/api/addresses/<int:address_id>', methods=['PUT'])
@jwt_required()
def update_address(address_id):
    user_id = get_jwt_identity()
    address = Address.query.filter_by(id=address_id, user_id=user_id).first_or_404()
    data = request.get_json()
    
    if data.get('is_default'):
        Address.query.filter_by(user_id=user_id, is_default=True).update({'is_default': False})
    
    address.label = data.get('label', address.label)
    address.city = data.get('city', address.city)
    address.street = data.get('street', address.street)
    address.house = data.get('house', address.house)
    address.apartment = data.get('apartment', address.apartment)
    address.is_default = data.get('is_default', address.is_default)
    
    db.session.commit()
    return jsonify({'message': 'Адрес обновлён', 'address': address.to_dict()}), 200

@app.route('/api/addresses/<int:address_id>', methods=['DELETE'])
@jwt_required()
def delete_address(address_id):
    user_id = get_jwt_identity()
    address = Address.query.filter_by(id=address_id, user_id=user_id).first_or_404()
    
    db.session.delete(address)
    db.session.commit()
    
    return jsonify({'message': 'Адрес удалён'}), 200

# ==================== ЗАКАЗЫ ====================
@app.route('/api/orders', methods=['GET'])
@jwt_required()
def get_orders():
    user_id = get_jwt_identity()
    orders = Order.query.filter_by(user_id=user_id).order_by(Order.created_at.desc()).all()
    return jsonify([o.to_dict() for o in orders]), 200

@app.route('/api/orders', methods=['POST'])
@jwt_required()
def create_order():
    user_id = get_jwt_identity()
    data = request.get_json()
    
    cart_items = CartItem.query.filter_by(user_id=user_id).all()
    if not cart_items:
        return jsonify({'error': 'Корзина пуста'}), 400
    
    total = sum(item.product.price * item.quantity for item in cart_items)
    delivery_cost = data.get('delivery_cost', 0)
    user = User.query.get(user_id)
    bonus_deducted = min(data.get('bonus_deducted', 0), user.bonus_points)
    
    total_with_delivery = total + delivery_cost - bonus_deducted

    for item in cart_items:
        if item.product.stock < item.quantity:
            return jsonify({
                'error': 'Недостаточно товара на складе',
                'product_id': item.product_id,
            }), 409

    adjust_items = [{'product_id': item.product_id, 'delta': -item.quantity} for item in cart_items]
    try:
        adjust_catalog_stock(adjust_items)
    except InsufficientStockError as e:
        db.session.rollback()
        return jsonify({
            'error': 'Недостаточно товара на складе',
            'product_id': e.product_id,
            'available': e.available,
        }), 409

    for item in cart_items:
        item.product.stock -= item.quantity
    
    order = Order(
        order_number=generate_order_number(),
        user_id=user_id,
        total_amount=total_with_delivery,
        delivery_type=data['delivery_type'],
        address_id=data.get('address_id'),
        delivery_time=data.get('delivery_time'),
        delivery_cost=delivery_cost,
        payment_method=data.get('payment_method', 'card'),
        bonus_deducted=bonus_deducted,
        bonus_accrued=int(total * 0.05),
        status='processing',
        notes=data.get('notes'),
        customer_name=user.full_name,
        customer_phone=user.phone,
        customer_email=user.email
    )
    db.session.add(order)
    db.session.flush()
    
    for item in cart_items:
        order_item = OrderItem(
            order_id=order.id,
            product_id=item.product_id,
            product_name=item.product.name,
            product_price=item.product.price,
            quantity=item.quantity
        )
        db.session.add(order_item)
    
    CartItem.query.filter_by(user_id=user_id).delete()
    
    user.bonus_points = user.bonus_points - bonus_deducted + order.bonus_accrued
    
    create_notification(
        int(user_id),
        'order_placed',
        'Заказ оформлен',
        f'Заказ {order.order_number} принят в обработку на сумму {float(total_with_delivery):,.0f} Br.',
        related_order_id=order.id,
    )
    if bonus_deducted > 0:
        notify_bonus_change(int(user_id), bonus_deducted, order.order_number, accrued=False)
    if order.bonus_accrued > 0:
        notify_bonus_change(int(user_id), order.bonus_accrued, order.order_number, accrued=True)
    
    db.session.commit()
    
    return jsonify({
        'message': 'Заказ создан',
        'order': order.to_dict()
    }), 201

# ==================== ОТЗЫВЫ ====================
@app.route('/api/reviews', methods=['GET'])
def get_reviews():
    product_id = request.args.get('product_id', type=int)
    moderated_only = request.args.get('moderated', 'true').lower() == 'true'
    
    query = Review.query
    if product_id:
        query = query.filter_by(product_id=product_id)
    if moderated_only:
        query = query.filter_by(is_moderated=True)
    
    reviews = query.order_by(Review.created_at.desc()).all()
    return jsonify([r.to_dict() for r in reviews]), 200

@app.route('/api/reviews', methods=['POST'])
@jwt_required()
def create_review():
    user_id = get_jwt_identity()
    data = request.get_json()
    
    review = Review(
        user_id=user_id,
        product_id=data.get('product_id'),
        rating=data['rating'],
        text=data['text'],
        is_moderated=False
    )
    db.session.add(review)
    db.session.commit()
    
    return jsonify({'message': 'Отзыв отправлен на модерацию'}), 201

# ==================== УВЕДОМЛЕНИЯ ====================
@app.route('/api/notifications', methods=['GET'])
@jwt_required()
def get_notifications():
    user_id = int(get_jwt_identity())
    unread_only = request.args.get('unread', 'false').lower() == 'true'
    
    query = Notification.query.filter_by(user_id=user_id)
    if unread_only:
        query = query.filter_by(is_read=False)
    
    notifications = query.order_by(Notification.created_at.desc()).limit(50).all()
    return jsonify([n.to_dict() for n in notifications]), 200


@app.route('/api/notifications/dispatch', methods=['POST'])
@jwt_required()
def dispatch_notification():
    """Создать уведомление для себя или другого пользователя (по email)."""
    data = request.get_json() or {}
    category = (data.get('category') or 'general').strip()
    title = (data.get('title') or '').strip()
    message = (data.get('message') or '').strip()
    target_email = (data.get('target_email') or '').strip().lower()

    if not title or not message:
        return jsonify({'error': 'Заголовок и текст обязательны'}), 400

    if target_email:
        row = notify_user_by_email(
            target_email,
            category,
            title,
            message,
            related_order_id=data.get('related_order_id'),
            related_product_id=data.get('related_product_id'),
            related_review_id=data.get('related_review_id'),
        )
        if not row:
            return jsonify({'message': 'Пользователь не найден'}), 200
    else:
        user_id = int(get_jwt_identity())
        row = create_notification(
            user_id,
            category,
            title,
            message,
            related_order_id=data.get('related_order_id'),
            related_product_id=data.get('related_product_id'),
            related_review_id=data.get('related_review_id'),
        )

    db.session.commit()
    return jsonify(row.to_dict()), 201


@app.route('/api/notifications/review-reply', methods=['POST'])
def notify_review_reply():
    """Уведомить автора отзыва об ответе (пользователь или админ)."""
    data = request.get_json() or {}
    from_admin = bool(data.get('from_admin'))
    target_email = (data.get('target_email') or '').strip().lower()
    target_user_id = data.get('target_user_id')
    reply_name = (data.get('reply_name') or 'Пользователь').strip()

    identity = None
    try:
        verify_jwt_in_request(optional=True)
        identity = get_jwt_identity()
    except Exception:
        identity = None

    if not from_admin and not identity:
        return jsonify({'error': 'Unauthorized'}), 401

    if from_admin and not identity and data.get('admin_key') != 'admin':
        return jsonify({'error': 'Доступ запрещён'}), 403

    user = None
    if target_user_id is not None and target_user_id != '':
        try:
            user = User.query.get(int(target_user_id))
        except (TypeError, ValueError):
            user = None
    if not user and target_email:
        user = User.query.filter_by(email=target_email).first()

    if not user:
        return jsonify({'error': 'Пользователь не найден', 'message': 'Пользователь не найден'}), 404

    actor = User.query.get(int(identity)) if identity else None
    if not from_admin and actor and actor.id == user.id:
        return jsonify({'message': 'Уведомление не требуется'}), 200

    row = create_notification(
        user.id,
        'review_reply',
        'Ответ на ваш отзыв',
        _review_reply_message(reply_name, data.get('local_review_id')),
    )
    db.session.commit()
    return jsonify(row.to_dict()), 201


@app.route('/api/notifications/catalog-event', methods=['POST'])
@jwt_required()
def catalog_event_notification():
    """Уведомить пользователей о событиях каталога (новый товар, склад, скидка)."""
    user_id = int(get_jwt_identity())
    if not User.query.get(user_id):
        return jsonify({'error': 'Пользователь не найден'}), 404

    data = request.get_json() or {}
    event = (data.get('event') or '').strip().lower()
    if event not in ('new', 'stock', 'discount'):
        return jsonify({'error': 'Неверный тип события'}), 400

    count = handle_catalog_event(
        event,
        data.get('product_name') or 'Товар',
        product_id=data.get('product_id'),
        discount=data.get('discount', 0),
        prev_stock=data.get('prev_stock'),
        stock=data.get('stock'),
        prev_discount=data.get('prev_discount', 0),
    )
    db.session.commit()
    return jsonify({'message': 'Уведомления отправлены', 'count': count}), 201


@app.route('/api/notifications/order-status', methods=['POST'])
@jwt_required()
def notify_order_status():
    """Уведомить клиента об изменении статуса заказа."""
    data = request.get_json() or {}
    order_label = (data.get('order_id') or data.get('order_number') or '').strip()
    status_label = (data.get('status') or '').strip()
    target_email = (data.get('target_email') or '').strip().lower()

    if not order_label or not status_label:
        return jsonify({'error': 'order_id и status обязательны'}), 400

    actor_id = int(get_jwt_identity())

    if target_email:
        row = notify_user_by_email(
            target_email,
            'order_status',
            'Статус заказа изменён',
            f'Заказ {order_label}: {status_label}',
        )
        if not row:
            return jsonify({'message': 'Пользователь не найден'}), 200
    else:
        row = notify_order_status_change(actor_id, order_label, status_label)

    db.session.commit()
    return jsonify(row.to_dict()), 201


@app.route('/api/notifications/<int:notification_id>/read', methods=['POST'])
@jwt_required()
def mark_notification_read(notification_id):
    user_id = int(get_jwt_identity())
    row = Notification.query.filter_by(id=notification_id, user_id=user_id).first_or_404()
    row.is_read = True
    db.session.commit()
    return jsonify(row.to_dict()), 200


@app.route('/api/notifications/read-all', methods=['POST'])
@jwt_required()
def mark_all_read():
    user_id = int(get_jwt_identity())
    Notification.query.filter_by(user_id=user_id, is_read=False).update({'is_read': True})
    db.session.commit()
    return jsonify({'message': 'Все уведомления прочитаны'}), 200


@app.route('/api/notifications/clear', methods=['DELETE'])
@jwt_required()
def clear_notifications():
    user_id = int(get_jwt_identity())
    Notification.query.filter_by(user_id=user_id).delete()
    db.session.commit()
    return jsonify({'message': 'Уведомления удалены'}), 200


@app.route('/api/products/<int:product_id>/stock-back', methods=['POST'])
@jwt_required()
def product_stock_back(product_id):
    """Уведомить избранное при появлении товара в наличии."""
    product = Product.query.get_or_404(product_id)
    count = notify_product_back_in_stock(product.id, product.name)
    db.session.commit()
    return jsonify({'message': 'Уведомления отправлены', 'count': count}), 200


@app.route('/api/products/stock-back-by-name', methods=['POST'])
@jwt_required()
def product_stock_back_by_name():
    """Для локального каталога: уведомить текущего пользователя, если товар в избранном."""
    data = request.get_json() or {}
    product_id = data.get('product_id')
    product_name = (data.get('product_name') or 'Товар').strip()
    user_id = int(get_jwt_identity())

    fav_ids = data.get('favorite_ids') or []
    if product_id not in fav_ids:
        return jsonify({'message': 'Не в избранном'}), 200

    row = create_notification(
        user_id,
        'stock',
        'Снова в наличии',
        f'«{product_name}» снова доступен для заказа',
        related_product_id=product_id if isinstance(product_id, int) else None,
    )
    db.session.commit()
    return jsonify(row.to_dict()), 201

# ==================== ПОДДЕРЖКА ====================
@app.route('/api/support', methods=['POST'])
def create_ticket():
    data = request.get_json()
    
    ticket = SupportTicket(
        ticket_number=generate_ticket_number(),
        user_id=data.get('user_id'),
        topic=data['topic'],
        message=data['message'],
        status='new'
    )
    db.session.add(ticket)
    db.session.flush()

    if ticket.user_id:
        create_notification(
            int(ticket.user_id),
            'support',
            'Заявка принята',
            f'Заявка {ticket.ticket_number} («{ticket.topic}») принята. Мы рассмотрим в ближайшее время.',
        )

    db.session.commit()
    
    return jsonify({
        'message': 'Заявка создана',
        'ticket_number': ticket.ticket_number
    }), 201

# ==================== ЗАПУСК ====================
def _migrate_notification_columns():
    """Добавить новые колонки в notifications для существующих БД."""
    from sqlalchemy import inspect, text
    try:
        insp = inspect(db.engine)
        if 'notifications' not in insp.get_table_names():
            return
        cols = {c['name'] for c in insp.get_columns('notifications')}
        alters = []
        if 'category' not in cols:
            alters.append("ALTER TABLE notifications ADD COLUMN category VARCHAR(50) DEFAULT 'general'")
        if 'related_product_id' not in cols:
            alters.append('ALTER TABLE notifications ADD COLUMN related_product_id INTEGER')
        if 'related_review_id' not in cols:
            alters.append('ALTER TABLE notifications ADD COLUMN related_review_id INTEGER')
        if not alters:
            return
        with db.engine.begin() as conn:
            for sql in alters:
                conn.execute(text(sql))
    except Exception as e:
        print(f'[migrate] notifications columns: {e}')


if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        _migrate_notification_columns()
    app.run(debug=True, host='0.0.0.0', port=5000)