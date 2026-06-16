"""Серверные остатки каталога (общие для всех пользователей)."""
from models import db, CatalogStock


class InsufficientStockError(Exception):
    def __init__(self, product_id, available, requested):
        self.product_id = product_id
        self.available = available
        self.requested = requested
        super().__init__(f'Insufficient stock for product {product_id}')


def catalog_stock_map():
    return {str(row.product_id): row.stock for row in CatalogStock.query.all()}


def _get_or_create_row(product_id, default_stock=0):
    row = CatalogStock.query.get(product_id)
    if row:
        return row
    row = CatalogStock(product_id=product_id, stock=max(0, int(default_stock)))
    db.session.add(row)
    return row


def seed_catalog_stock(stocks):
    """Создать записи только для товаров, которых ещё нет на сервере."""
    if not stocks:
        return catalog_stock_map()
    for pid_raw, stock_val in stocks.items():
        try:
            product_id = int(pid_raw)
        except (TypeError, ValueError):
            continue
        if CatalogStock.query.get(product_id) is not None:
            continue
        db.session.add(CatalogStock(product_id=product_id, stock=max(0, int(stock_val))))
    db.session.flush()
    return catalog_stock_map()


def set_catalog_stock(product_id, stock):
    row = _get_or_create_row(product_id, default_stock=stock)
    row.stock = max(0, int(stock))
    db.session.flush()
    return row.stock


def adjust_catalog_stock(items):
    """Изменить остатки. items: [{product_id, delta}, ...]"""
    if not items:
        return catalog_stock_map()

    touched_ids = []
    for item in items:
        try:
            product_id = int(item.get('product_id'))
            delta = int(item.get('delta', 0))
        except (TypeError, ValueError):
            continue
        if delta == 0:
            continue

        row = CatalogStock.query.get(product_id)
        if not row:
            row = CatalogStock(product_id=product_id, stock=0)
            db.session.add(row)
            db.session.flush()

        new_stock = row.stock + delta
        if new_stock < 0:
            raise InsufficientStockError(product_id, row.stock, abs(delta))
        row.stock = new_stock
        touched_ids.append(product_id)

    db.session.flush()
    if not touched_ids:
        return catalog_stock_map()
    rows = CatalogStock.query.filter(CatalogStock.product_id.in_(touched_ids)).all()
    result = catalog_stock_map()
    for row in rows:
        result[str(row.product_id)] = row.stock
    return result
