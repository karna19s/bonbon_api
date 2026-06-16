"""Создание in-app уведомлений."""
from models import db, Notification, User, Favorite, Product, Review, Order

CATEGORY_ICONS = {
    'login': 'log-in',
    'order_placed': 'shopping-bag',
    'order_status': 'package',
    'review_reply': 'message-circle',
    'support': 'headphones',
    'stock': 'cake',
    'product_new': 'sparkles',
    'discount': 'percent',
    'bonus': 'gift',
    'general': 'bell',
}


def _valid_fk(model, pk):
    if pk is None:
        return None
    try:
        pk = int(pk)
    except (TypeError, ValueError):
        return None
    return pk if model.query.get(pk) else None


def create_notification(
    user_id: int,
    category: str,
    title: str,
    message: str,
    *,
    related_order_id=None,
    related_product_id=None,
    related_review_id=None,
) -> Notification:
    notification = Notification(
        user_id=user_id,
        type='push',
        category=category or 'general',
        title=title,
        message=message,
        related_order_id=_valid_fk(Order, related_order_id),
        related_product_id=_valid_fk(Product, related_product_id),
        related_review_id=_valid_fk(Review, related_review_id),
    )
    db.session.add(notification)
    return notification


def notify_user_by_email(email: str, category: str, title: str, message: str, **kwargs) -> Notification | None:
    if not email:
        return None
    user = User.query.filter_by(email=email.strip().lower()).first()
    if not user:
        return None
    return create_notification(user.id, category, title, message, **kwargs)


def notify_all_users(category: str, title: str, message: str, **kwargs) -> int:
    count = 0
    for user in User.query.all():
        create_notification(user.id, category, title, message, **kwargs)
        count += 1
    return count


def notify_bonus_change(user_id: int, amount: int, order_number: str, *, accrued: bool) -> Notification | None:
    if not amount:
        return None
    if accrued:
        title = 'Бонусы начислены'
        message = f'+{amount} Br начислено за заказ {order_number}.'
    else:
        title = 'Бонусы списаны'
        message = f'−{amount} Br списано при оплате заказа {order_number}.'
    return create_notification(user_id, 'bonus', title, message)


def notify_order_status_change(user_id: int, order_label: str, status_label: str, order_id=None) -> Notification:
    return create_notification(
        user_id,
        'order_status',
        'Статус заказа изменён',
        f'Заказ {order_label}: {status_label}',
        related_order_id=order_id if isinstance(order_id, int) else None,
    )


def notify_product_back_in_stock(product_id: int, product_name: str) -> int:
    """Уведомить пользователей, у которых товар в избранном."""
    count = 0
    user_ids = {
        f.user_id
        for f in Favorite.query.filter_by(product_id=product_id).all()
    }
    for uid in user_ids:
        create_notification(
            uid,
            'stock',
            'Снова в наличии',
            f'«{product_name}» снова доступен для заказа',
            related_product_id=product_id,
        )
        count += 1
    return count


def handle_catalog_event(
    event: str,
    product_name: str,
    *,
    product_id=None,
    discount=0,
    prev_stock=None,
    stock=None,
    prev_discount=0,
) -> int:
    """Уведомления каталога: новый товар, пополнение, скидка."""
    name = (product_name or 'Товар').strip()
    pid = product_id if isinstance(product_id, int) else None

    if event == 'new':
        return notify_all_users(
            'product_new',
            'Новый товар',
            f'В каталоге появился «{name}»',
            related_product_id=pid,
        )

    if event == 'stock':
        prev = int(prev_stock) if prev_stock is not None else None
        cur = int(stock) if stock is not None else None
        if prev is None or cur is None or cur <= prev:
            return 0
        if prev == 0:
            title, msg = 'Снова в наличии', f'«{name}» снова доступен для заказа ({cur} шт.)'
        else:
            title, msg = 'Пополнение склада', f'Количество «{name}» увеличено: {prev} → {cur} шт.'
        return notify_all_users('stock', title, msg, related_product_id=pid)

    if event == 'discount':
        disc = int(discount or 0)
        prev_disc = int(prev_discount or 0)
        if disc <= 0 or disc <= prev_disc:
            return 0
        return notify_all_users(
            'discount',
            'Скидка на товар',
            f'На «{name}» действует скидка −{disc}%',
            related_product_id=pid,
        )

    return 0
