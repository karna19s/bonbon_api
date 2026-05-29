from groq import Groq
from config import Config
import json

class GroqAIService:
    def __init__(self):
        self.client = Groq(api_key=Config.GROQ_API_KEY)
    
    def generate_cake_design(self, prompt: str, occasion: str = None, allergies: list = None, style: str = None):
        """
        Генерация дизайна торта с помощью Groq AI
        """
        system_prompt = """
        Ты — профессиональный кондитер и дизайнер тортов Bonbon Rêve.
        Твоя задача — создать идеальное описание торта на основе пожеланий клиента.
        
        Отвечай ТОЛЬКО в формате JSON со следующей структурой:
        {
            "title": "Название торта",
            "description": "Подробное описание (2-3 предложения)",
            "layers": [
                {
                    "name": "Название слоя",
                    "type": "Бисквит/Крем/Начинка/Глазурь/Декор",
                    "flavor": "Вкус",
                    "thickness": "Тонкая/Средняя/Толстая"
                }
            ],
            "estimated_weight": "1.5 кг",
            "estimated_price": 120.0,
            "estimated_portions": 12,
            "allergens": ["яйца", "молоко", "орехи"],
            "preparation_time": "2-3 дня",
            "color_scheme": ["розовый", "белый", "золотой"],
            "decoration_ideas": ["живые цветы", "ягоды", "шоколадные подтёки"]
        }
        
        Учитывай:
        - Сезонность ингредиентов
        - Баланс вкусов
        - Визуальную привлекательность
        - Реалистичность цены (от 40 до 300 BYN)
        """
        
        user_prompt = f"""
        Создай торт с такими параметрами:
        - Пожелания: {prompt}
        - Повод: {occasion or 'не указан'}
        - Стиль: {style or 'не указан'}
        - Аллергии: {', '.join(allergies) if allergies else 'нет'}
        
        Предложи 3-4 слоя с разными текстурами и вкусами.
        """
        
        try:
            response = self.client.chat.completions.create(
                model=Config.GROQ_MODEL,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                temperature=0.7,
                max_tokens=1000,
                response_format={"type": "json_object"}
            )
            
            result = json.loads(response.choices[0].message.content)
            return {
                'success': True,
                'data': result
            }
            
        except Exception as e:
            return {
                'success': False,
                'error': str(e)
            }
    
    def suggest_flavors(self, occasion: str, season: str = None):
        """
        Предложить вкусы на основе повода и сезона
        """
        prompt = f"""
        Предложи 5 идеальных вкусовых комбинаций для торта на случай: {occasion}.
        Сезон: {season or 'любой'}.
        
        Верни JSON массив:
        [
            {{
                "name": "Название",
                "description": "Описание вкуса",
                "base_flavor": "Шоколад/Ваниль/Ягодный/Фруктовый/Ореховый",
                "difficulty": "easy/medium/hard"
            }}
        ]
        """
        
        try:
            response = self.client.chat.completions.create(
                model=Config.GROQ_MODEL,
                messages=[
                    {"role": "system", "content": "Отвечай только в формате JSON массива"},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.8,
                max_tokens=800,
                response_format={"type": "json_object"}
            )
            
            result = json.loads(response.choices[0].message.content)
            return {
                'success': True,
                'data': result.get('flavors', [])
            }
        except Exception as e:
            return {
                'success': False,
                'error': str(e)
            }

# Глобальный экземляр сервиса
groq_service = GroqAIService()