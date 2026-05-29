from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()

# ==================== USERS ====================
class User(db.Model):
    tablename = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    full_name = db.Column(db.String(255), nullable=False)
    phone = db.Column(db.String(50))
    avatar_url = db.Column(db.Text)
    bonus_points = db.Column(db.Integer, default=0)
    is_admin = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    last_login = db.Column(db.DateTime)
    
    # Связи
    addresses = db.relationship('Address', backref='user', lazy=True, cascade='all, delete-orphan')
    orders = db.relationship('Order', backref='user', lazy=True)
    favorites = db.relationship('Favorite', backref='user', lazy=True, cascade='all, delete-orphan')
    reviews = db.relationship('Review', backref='user', lazy=True, cascade='all, delete-orphan')
    cart_items = db.relationship('CartItem', backref='user', lazy=True, cascade='all, delete-orphan')
    notifications = db.relationship('Notification', backref='user', lazy=True, cascade='all, delete-orphan')
    notification_settings = db.relationship('NotificationSettings', backref='user', lazy=True, uselist=False, cascade='all, delete-orphan')
    support_tickets = db.relationship('SupportTicket', backref='user', lazy=True)
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    
    def to_dict(self):
        return {
            'id': self.id,
            'email': self.email,
            'full_name': self.full_name,
            'phone': self.phone,
            'avatar_url': self.avatar_url,
            'bonus_points': self.bonus_points,
            'is_admin': self.is_admin,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

# ==================== ADDRESSES ====================
class Address(db.Model):
    tablename = 'addresses'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, nullable=False, index=True)
    label = db.Column(db.String(100), nullable=False)
    city = db.Column(db.String(100), nullable=False)
    street = db.Column(db.String(255), nullable=False)
    house = db.Column(db.String(50), nullable=False)
    apartment = db.Column(db.String(50))
    is_default = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'label': self.label,
            'city': self.city,
            'street': self.street,
            'house': self.house,
            'apartment': self.apartment,
            'is_default': self.is_default
        }

# ==================== CATEGORIES ====================
class Category(db.Model):
    tablename = 'categories'
    
    id = db.Column(db.Integer, primary_key=True)
    code = db.Column(db.String(50), unique=True, nullable=False)
    name_ru = db.Column(db.String(100), nullable=False)
    name_en = db.Column(db.String(100), nullable=False)
    sort_order = db.Column(db.Integer, default=0)
    
    products = db.relationship('Product', backref='category', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'code': self.code,
            'name_ru': self.name_ru,
            'name_en': self.name_en
        }
    

    # ==================== PRODUCTS ====================
class Product(db.Model):
    tablename = 'products'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False, index=True)
    description = db.Column(db.Text)
    composition = db.Column(db.Text)
    price = db.Column(db.Numeric(10,2), nullable=False)
    weight = db.Column(db.String(50))
    portions = db.Column(db.Integer, default=8)
    stock = db.Column(db.Integer, nullable=False, default=0)
    category_id = db.Column(db.Integer, nullable=False, index=True)
    image_url = db.Column(db.String(500), nullable=False)
    image_url_2 = db.Column(db.String(500))
    badge = db.Column(db.String(50))
    is_active = db.Column(db.Boolean, default=True, index=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    favorites = db.relationship('Favorite', backref='product', lazy=True, cascade='all, delete-orphan')
    order_items = db.relationship('OrderItem', backref='product', lazy=True)
    reviews = db.relationship('Review', backref='product', lazy=True)
    cart_items = db.relationship('CartItem', backref='product', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'composition': self.composition,
            'price': float(self.price),
            'weight': self.weight,
            'portions': self.portions,
            'stock': self.stock,
            'category_id': self.category_id,
            'category_name': self.category.name_ru if self.category else None,
            'image_url': self.image_url,
            'image_url_2': self.image_url_2,
            'badge': self.badge,
            'is_active': self.is_active
        }

# ==================== CART ====================
class CartItem(db.Model):
    tablename = 'carts'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, nullable=False)
    product_id = db.Column(db.Integer, nullable=False)
    quantity = db.Column(db.Integer, nullable=False, default=1)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    table_args = (db.UniqueConstraint('user_id', 'product_id', name='uk_user_product'),)
    
    def to_dict(self):
        return {
            'id': self.id,
            'product_id': self.product_id,
            'product': self.product.to_dict() if self.product else None,
            'quantity': self.quantity,
            'subtotal': float(self.product.price * self.quantity) if self.product else 0
        }

# ==================== FAVORITES ====================
class Favorite(db.Model):
    tablename = 'favorites'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, nullable=False)
    product_id = db.Column(db.Integer, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    table_args = (db.UniqueConstraint('user_id', 'product_id', name='uk_user_product'),)
    
    def to_dict(self):
        return {
            'id': self.id,
            'product': self.product.to_dict() if self.product else None,
            'created_at': self.created_at.isoformat()
        }
    
# ==================== ORDERS ====================
class Order(db.Model):
    tablename = 'orders'
    
    id = db.Column(db.Integer, primary_key=True)
    order_number = db.Column(db.String(50), unique=True, nullable=False, index=True)
    user_id = db.Column(db.Integer)
    total_amount = db.Column(db.Numeric(10,2), nullable=False)
    delivery_type = db.Column(db.Enum('delivery', 'pickup'), nullable=False, default='delivery')
    address_id = db.Column(db.Integer)
    delivery_time = db.Column(db.String(100))
    delivery_cost = db.Column(db.Numeric(10,2), default=0)
    payment_method = db.Column(db.Enum('card', 'cash'), nullable=False, default='card')
    bonus_deducted = db.Column(db.Integer, default=0)
    bonus_accrued = db.Column(db.Integer, default=0)
    status = db.Column(db.Enum('processing', 'preparing', 'delivered', 'completed', 'cancelled'), default='processing', index=True)
    customer_name = db.Column(db.String(255))
    customer_phone = db.Column(db.String(50))
    customer_email = db.Column(db.String(255))
    pickup_schedule = db.Column(db.String(255))
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    items = db.relationship('OrderItem', backref='order', lazy=True, cascade='all, delete-orphan')
    notifications = db.relationship('Notification', backref='order', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'order_number': self.order_number,
            'total_amount': float(self.total_amount),
            'delivery_type': self.delivery_type,
            'status': self.status,
            'payment_method': self.payment_method,
            'bonus_deducted': self.bonus_deducted,
            'bonus_accrued': self.bonus_accrued,
            'delivery_time': self.delivery_time,
            'notes': self.notes,
            'created_at': self.created_at.isoformat(),
            'items': [item.to_dict() for item in self.items],
            'address': self.address.to_dict() if self.address else None
        }

class OrderItem(db.Model):
    tablename = 'order_items'
    
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, nullable=False, index=True)
    product_id = db.Column(db.Integer, nullable=False)
    product_name = db.Column(db.String(255), nullable=False)
    product_price = db.Column(db.Numeric(10,2), nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    # subtotal вычисляется автоматически в БД
    
    def to_dict(self):
        return {
            'id': self.id,
            'product_id': self.product_id,
            'product_name': self.product_name,
            'product_price': float(self.product_price),
            'quantity': self.quantity,
            'subtotal': float(self.product_price * self.quantity)
        }
    

# ==================== REVIEWS ====================
class Review(db.Model):
    tablename = 'reviews'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, nullable=False)
    product_id = db.Column(db.Integer, index=True)
    rating = db.Column(db.Numeric(2,1), nullable=False)
    text = db.Column(db.Text, nullable=False)
    is_moderated = db.Column(db.Boolean, default=False, index=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    replies = db.relationship('ReviewReply', backref='review', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_name': self.user.full_name if self.user else 'Аноним',
            'product_id': self.product_id,
            'rating': float(self.rating),
            'text': self.text,
            'created_at': self.created_at.isoformat(),
            'replies': [r.to_dict() for r in self.replies]
        }

class ReviewReply(db.Model):
    tablename = 'review_replies'
    
    id = db.Column(db.Integer, primary_key=True)
    review_id = db.Column(db.Integer, nullable=False, index=True)
    user_id = db.Column(db.Integer)
    admin_name = db.Column(db.String(255), nullable=False)
    text = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'admin_name': self.admin_name,
            'text': self.text,
            'created_at': self.created_at.isoformat()
        }

# ==================== NOTIFICATIONS ====================
class Notification(db.Model):
    tablename = 'notifications'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, nullable=False, index=True)
    type = db.Column(db.Enum('email', 'sms', 'push'), nullable=False)
    title = db.Column(db.String(255), nullable=False)
    message = db.Column(db.Text, nullable=False)
    is_read = db.Column(db.Boolean, default=False, index=True)
    related_order_id = db.Column(db.Integer)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'type': self.type,
            'title': self.title,
            'message': self.message,
            'is_read': self.is_read,
            'created_at': self.created_at.isoformat(),
            'order_number': self.order.order_number if self.order else None
        }

class NotificationSettings(db.Model):
    tablename = 'notification_settings'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, unique=True, nullable=False)
    email_enabled = db.Column(db.Boolean, default=True)
    sms_enabled = db.Column(db.Boolean, default=True)
    order_updates = db.Column(db.Boolean, default=True)
    promotions = db.Column(db.Boolean, default=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'email_enabled': self.email_enabled,
            'sms_enabled': self.sms_enabled,
            'order_updates': self.order_updates,
            'promotions': self.promotions
        }
    

# ==================== SUPPORT ====================
class SupportTicket(db.Model):
    tablename = 'support_tickets'
    
    id = db.Column(db.Integer, primary_key=True)
    ticket_number = db.Column(db.String(50), unique=True, nullable=False, index=True)
    user_id = db.Column(db.Integer, index=True)
    topic = db.Column(db.String(255), nullable=False)
    message = db.Column(db.Text, nullable=False)
    status = db.Column(db.Enum('new', 'in_progress', 'resolved', 'closed'), default='new', index=True)
    admin_response = db.Column(db.Text)
    responded_at = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'ticket_number': self.ticket_number,
            'topic': self.topic,
            'message': self.message,
            'status': self.status,
            'admin_response': self.admin_response,
            'created_at': self.created_at.isoformat()
        }