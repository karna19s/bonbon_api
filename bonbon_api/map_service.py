# Сервис для работы с картой и геолокацией

import os
from urllib.parse import quote


class MapService:
    """
    Сервис для работы с картой:
    - Точки самовывоза
    - Зоны доставки
    - Расчёт расстояния
    """

    # Координаты магазина Bonbon Rêve (Минск, БЦ D-16)
    SHOP_LOCATION = {
        'lat': 53.8973,
        'lng': 27.6054,
        'address': 'г. Минск, ул. Долгобродская, 16а',
        'name': 'Bonbon Rêve',
        'phone': '+375 (29) 123-45-67',
        'hours': {
            'weekdays': '09:00 - 20:00',
            'weekend': '10:00 - 18:00'
        }
    }

    # Зоны доставки (примерные координаты)
    DELIVERY_ZONES = [
        {
            'name': 'Центр',
            'price': 0,
            'max_distance': 3,
            'time': '30-60 мин'
        },
        {
            'name': 'В пределах МКАД',
            'price': 10,
            'max_distance': 15,
            'time': '1-2 часа'
        },
        {
            'name': 'За МКАД',
            'price': 20,
            'max_distance': 30,
            'time': '2-3 часа'
        }
    ]

    @staticmethod
    def _resolve_shop_location():
        loc = dict(MapService.SHOP_LOCATION)
        if os.getenv('SHOP_LAT'):
            loc['lat'] = float(os.getenv('SHOP_LAT'))
        if os.getenv('SHOP_LNG'):
            loc['lng'] = float(os.getenv('SHOP_LNG'))
        if os.getenv('SHOP_ADDRESS'):
            loc['address'] = os.getenv('SHOP_ADDRESS')
        return loc

    @staticmethod
    def _build_map_urls(location):
        lat = location['lat']
        lng = location['lng']
        address = location['address']
        name = location.get('name', 'Bonbon Rêve')
        query = quote(f'{name}, {address}')
        coords = f'{lat},{lng}'

        api_key = os.getenv('GOOGLE_MAPS_API_KEY', '').strip()
        if api_key:
            embed_url = (
                f'https://www.google.com/maps/embed/v1/place'
                f'?key={api_key}&q={query}&language=ru&zoom=16'
            )
        else:
            embed_url = (
                f'https://maps.google.com/maps?q={quote(address)}'
                f'&hl=ru&z=16&output=embed'
            )

        return {
            'embed_url': embed_url,
            'directions_url': (
                f'https://www.google.com/maps/dir/?api=1'
                f'&destination={quote(address)}&travelmode=driving'
            ),
            'map_url': f'https://www.google.com/maps/search/?api=1&query={coords}',
        }

    @staticmethod
    def get_shop_info():
        """Информация о магазине с URL для карты и маршрута"""
        loc = MapService._resolve_shop_location()
        loc.update(MapService._build_map_urls(loc))
        return loc

    @staticmethod
    def get_delivery_zones():
        """Зоны доставки"""
        return MapService.DELIVERY_ZONES

    @staticmethod
    def calculate_distance(lat1, lng1, lat2, lng2):
        """
        Рассчитать расстояние между двумя точками (формула Haversine)
        Возвращает расстояние в километрах
        """
        from math import radians, sin, cos, sqrt, atan2

        R = 6371

        lat1, lng1, lat2, lng2 = map(radians, [lat1, lng1, lat2, lng2])

        dlat = lat2 - lat1
        dlng = lng2 - lng1

        a = sin(dlat / 2) ** 2 + cos(lat1) * cos(lat2) * sin(dlng / 2) ** 2
        c = 2 * atan2(sqrt(a), sqrt(1 - a))

        return round(R * c, 2)

    @staticmethod
    def get_delivery_price(user_lat, user_lng):
        """Рассчитать стоимость доставки на основе расстояния"""
        shop = MapService._resolve_shop_location()
        distance = MapService.calculate_distance(
            user_lat, user_lng,
            shop['lat'],
            shop['lng']
        )

        for zone in MapService.DELIVERY_ZONES:
            if distance <= zone['max_distance']:
                return {
                    'zone': zone['name'],
                    'price': zone['price'],
                    'distance': distance,
                    'estimated_time': zone['time']
                }

        return {
            'zone': 'Не доставляем',
            'price': None,
            'distance': distance,
            'message': 'К сожалению, мы не доставляем по этому адресу'
        }

    @staticmethod
    def get_nearby_pickup_points(lat, lng, radius_km=5):
        """Найти ближайшие точки самовывоза"""
        shop = MapService._resolve_shop_location()
        distance = MapService.calculate_distance(
            lat, lng,
            shop['lat'],
            shop['lng']
        )

        if distance <= radius_km:
            return [{
                'name': 'Bonbon Rêve (основной)',
                'address': shop['address'],
                'phone': shop['phone'],
                'hours': shop['hours'],
                'distance': distance
            }]

        return []


map_service = MapService()
