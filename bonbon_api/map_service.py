# Сервис для работы с картой и геолокацией

class MapService:
    """
    Сервис для работы с картой:
    - Точки самовывоза
    - Зоны доставки
    - Расчёт расстояния
    """
    
    # Координаты магазина Bonbon Rêve (Минск)
    SHOP_LOCATION = {
        'lat': 53.9045,
        'lng': 27.5615,
        'address': 'г. Минск, ул. Примерная, 123',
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
            'price': 0,  # Бесплатно
            'max_distance': 3,  # км
            'time': '30-60 мин'
        },
        {
            'name': 'В пределах МКАД',
            'price': 10,  # 10 BYN
            'max_distance': 15,
            'time': '1-2 часа'
        },
        {
            'name': 'За МКАД',
            'price': 20,  # 20 BYN
            'max_distance': 30,
            'time': '2-3 часа'
        }
    ]
    
    @staticmethod
    def get_shop_info():
        """Информация о магазине"""
        return MapService.SHOP_LOCATION
    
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
        
        R = 6371  # Радиус Земли в км
        
        lat1, lng1, lat2, lng2 = map(radians, [lat1, lng1, lat2, lng2])
        
        dlat = lat2 - lat1
        dlng = lng2 - lng1
        
        a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlng/2)**2
        c = 2 * atan2(sqrt(a), sqrt(1-a))
        
        distance = R * c
        return round(distance, 2)
    
    @staticmethod
    def get_delivery_price(user_lat, user_lng):
        """
        Рассчитать стоимость доставки на основе расстояния
        """
        distance = MapService.calculate_distance(
            user_lat, user_lng,
            MapService.SHOP_LOCATION['lat'],
            MapService.SHOP_LOCATION['lng']
        )
        
        for zone in MapService.DELIVERY_ZONES:
            if distance <= zone['max_distance']:
                return {
                    'zone': zone['name'],
                    'price': zone['price'],
                    'distance': distance,
                    'estimated_time': zone['time']
                }
        
        # За пределами зон доставки
        return {
            'zone': 'Не доставляем',
            'price': None,
            'distance': distance,
            'message': 'К сожалению, мы не доставляем по этому адресу'
        }
    
    @staticmethod
    def get_nearby_pickup_points(lat, lng, radius_km=5):
        """
        Найти ближайшие точки самовывоза
        (в будущем можно добавить партнёрские точки)
        """
        # Пока только основной магазин
        distance = MapService.calculate_distance(
            lat, lng,
            MapService.SHOP_LOCATION['lat'],
            MapService.SHOP_LOCATION['lng']
        )
        
        if distance <= radius_km:
            return [{
                'name': 'Bonbon Rêve (основной)',
                'address': MapService.SHOP_LOCATION['address'],
                'phone': MapService.SHOP_LOCATION['phone'],
                'hours': MapService.SHOP_LOCATION['hours'],
                'distance': distance
            }]
        
        return []

map_service = MapService()