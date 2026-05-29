from flask import Flask, request, jsonify, render_template, send_from_directory, session
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity, get_jwt
from config import Config
from models import db, User, Product, Category, CartItem, Favorite, Order, OrderItem, Review, ReviewReply, Notification, NotificationSettings, SupportTicket, Address
from google_oauth import google_oauth
from groq_service import groq_service
from map_service import map_service
from datetime import datetime, timedelta
import random
import os

app = Flask(__name__, static_folder='static', static_url_path='/static')
CORS(app, origins=Config.CORS_ORIGINS, supports_credentials=True)
app.config.from_object(Config)
app.secret_key = Config.SECRET_KEY  # Для сессий OAuth

db.init_app(app)
jwt = JWTManager(app)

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

# ==================== ГЛАВНАЯ СТРАНИЦА ====================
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
    auth_url, state = google_oauth.get_authorization_url()
    session['oauth_state'] = state
    return jsonify({'authorization_url': auth_url}), 200

@app.route('/api/auth/google/callback', methods=['GET'])
def google_callback():
    """Callback после авторизации Google"""
    code = request.args.get('code')
    state = request.args.get('state')
    
    if state != session.get('oauth_state'):
        return jsonify({'error': 'Invalid state parameter'}), 400
    
    try:
        credentials = google_oauth.exchange_code_for_token(code)
        google_info = google_oauth.get_user_info(credentials)
        
        user = google_oauth.create_or_update_user(google_info)
        
        # Создаём JWT токен
        additional_claims = {'is_admin': user.is_admin}
        access_token = create_access_token(identity=user.id, additional_claims=additional_claims)
        
        # Перенаправляем на фронтенд с токеном
        return f"""
        <script>
            localStorage.setItem('token', '{access_token}');
            localStorage.setItem('user', JSON.stringify({{
                id: {user.id},
                email: '{user.email}',
                name: '{user.full_name}',
                avatar: '{user.avatar_url or ''}'
            }}));
            window.location.href = '/';
        </script>
        <p>Авторизация успешна! Перенаправление...</p>
        """
    except Exception as e:
        return jsonify({'error': str(e)}), 400

# ==================== ОБЫЧНАЯ АВТОРИЗАЦИЯ ====================
@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.get_json()
    
    if not data.get('email') or not data.get('password') or not data.get('full_name'):
        return jsonify({'error': 'Email, пароль и имя обязательны'}), 400
    
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Пользователь с таким email уже существует'}), 409
    
    user = User(
        email=data['email'],
        full_name=data['full_name'],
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
    db.session.commit()
    
    access_token = create_access_token(identity=user.id, additional_claims={'is_admin': user.is_admin})
    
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
    
    user = User.query.filter_by(email=data['email']).first()
    
    if not user or not user.check_password(data['password']):
        return jsonify({'error': 'Неверный email или пароль'}), 401
    
    user.last_login = datetime.utcnow()
    db.session.commit()
    
    access_token = create_access_token(identity=user.id, additional_claims={'is_admin': user.is_admin})
    
    return jsonify({
        'message': 'Вход выполнен',
        'access_token': access_token,
        'user': user.to_dict()
    }), 200

@app.route('/api/auth/me', methods=['GET'])
@jwt_required()
def get_current_user():
    user_id = get_jwt_identity()
    user = User.query.get_or_404(user_id)
    return jsonify(user.to_dict()), 200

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
    categories = Category.query.order_by(Category.sort_order).all()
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
        query = query.order_by(Category.sort_order, Product.name)
    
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
    
    notification = Notification(
        user_id=user_id,
        type='email',
        title='Заказ оформлен',
        message=f'Ваш заказ {order.order_number} принят в обработку',
        related_order_id=order.id
    )
    db.session.add(notification)
    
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
    user_id = get_jwt_identity()
    unread_only = request.args.get('unread', 'false').lower() == 'true'
    
    query = Notification.query.filter_by(user_id=user_id)
    if unread_only:
        query = query.filter_by(is_read=False)
    
    notifications = query.order_by(Notification.created_at.desc()).limit(50).all()
    return jsonify([n.to_dict() for n in notifications]), 200

@app.route('/api/notifications/read-all', methods=['POST'])
@jwt_required()
def mark_all_read():
    user_id = get_jwt_identity()
    Notification.query.filter_by(user_id=user_id, is_read=False).update({'is_read': True})
    db.session.commit()
    return jsonify({'message': 'Все уведомления прочитаны'}), 200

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
    db.session.commit()
    
    return jsonify({
        'message': 'Заявка создана',
        'ticket_number': ticket.ticket_number
    }), 201

# ==================== ЗАПУСК ====================
if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, host='0.0.0.0', port=5000)