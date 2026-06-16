// =========================================
// 17. ABOUT PAGE INTERACTIVE CARDS & PANEL
// =========================================
const aboutData = [
{ title: "Премиум ингредиенты", desc: "Мы работаем исключительно с поставщиками премиум-класса. Бельгийский шоколад Callebaut, французское масло Isigny Sainte-Mère, фермерские яйца категории С0. Это гарантирует стабильный вкус и абсолютную безопасность.", icon: "sparkles", stat1: {val: "100%", lab: "Натурально"}, stat2: {val: "5 стран", lab: "Поставки"} },
{ title: "Ручной декор", desc: "Наши кондитеры - художники. Каждый элемент декора создаётся вручную: от темперирования шоколада до лепки сахарных цветов и съедобной каллиграфии. Это требует часов кропотливой работы, но результат того стоит.", icon: "palette", stat1: {val: "4-6ч", lab: "На декор"}, stat2: {val: "20+", lab: "Техник"} },
{ title: "Контроль качества", desc: "Безопасность - наш приоритет. Каждый продукт проходит 3 этапа проверки: входящее сырьё, процесс приготовления, финальная упаковка. Мы соблюдаем стандарты HACCP и ежедневно проводим микробиологические тесты.", icon: "shield-check", stat1: {val: "3 этапа", lab: "Проверки"}, stat2: {val: "0 отказов", lab: "За 2 года"} },
{ title: "Индивидуальный подход", desc: "Ваш праздник уникален, как и ваш торт. Мы учитываем аллергии, предпочтения по уровню сахара, дизайн-концепцию мероприятия. Создаём десерты, которые идеально вписываются в вашу личную историю.", icon: "heart-handshake", stat1: {val: "98%", lab: "Совпадений"}, stat2: {val: "30 мин", lab: "Консультация"} }
];

// Данные для переключения описаний (короткое → полное)
const aboutDescriptions = {
0: {
    short: "Бельгийский Callebaut, фермерские яйца и сливки 33%, сезонные ягоды.",
    full: "Мы работаем исключительно с поставщиками премиум-класса. Бельгийский шоколад Callebaut, французское масло Isigny Sainte-Mère, фермерские яйца категории С0. Это гарантирует стабильный вкус и абсолютную безопасность."
},
1: {
    short: "Каждый элемент создаётся вручную. От зеркальной глазури до живых цветов.",
    full: "Наши кондитеры - художники. Каждый элемент декора создаётся вручную: от темперирования шоколада до лепки сахарных цветов и съедобной каллиграфии. Это требует часов кропотливой работы, но результат того стоит."
},
2: {
    short: "Многоступенчатая проверка на каждом этапе. Сертификаты HACCP.",
    full: "Безопасность - наш приоритет. Каждый продукт проходит 3 этапа проверки: входящее сырьё, процесс приготовления, финальная упаковка. Мы соблюдаем стандарты HACCP и ежедневно проводим микробиологические тесты."
},
3: {
    short: "Учитываем аллергии, предпочтения по сахару и создаём уникальные дизайны.",
    full: "Ваш праздник уникален, как и ваш торт. Мы учитываем аллергии, предпочтения по уровню сахара, дизайн-концепцию мероприятия. Создаём десерты, которые идеально вписываются в вашу личную историю."
}
};

function toggleAboutCard(card) {
const index = Array.from(card.parentNode.children).indexOf(card);
const descEl = card.querySelector('p.text-sm.text-text-muted\\/80');
const toggleBtn = card.querySelector('.toggle-btn');
const toggleText = toggleBtn?.querySelector('.toggle-text');
const toggleIcon = toggleBtn?.querySelector('i');
    
if (!descEl) return;
    
const isActive = card.classList.contains('active');
const data = aboutDescriptions[index];
    
if (!data) return;
    
// Плавное переключение текста
descEl.style.transition = 'opacity 0.15s ease';
descEl.style.opacity = '0';
    
setTimeout(() => {
    descEl.textContent = isActive ? data.short : data.full;
    descEl.style.opacity = '1';
}, 150);
    
// Обновляем кнопку "Подробнее/Скрыть"
if (toggleText) toggleText.textContent = isActive ? 'Подробнее' : 'Скрыть';
if (toggleIcon) {
    toggleIcon.setAttribute('data-lucide', isActive ? 'chevron-down' : 'chevron-up');
    refreshIcons(card);
}
    
// Переключаем визуальный статус карточки
card.classList.toggle('active');
}

function openAboutCard(card, details, toggleText, toggleIcon) {
card.classList.add('active');
    
// Анимация раскрытия
details.style.maxHeight = details.scrollHeight + 'px';
details.style.opacity = '1';
details.style.paddingTop = '1rem';
details.style.marginTop = '1rem';
    
// Меняем текст и иконку
toggleText.textContent = 'Свернуть';
toggleIcon.setAttribute('data-lucide', 'minus');
refreshIcons(card);
}

function closeAboutCard(card) {
const details = card.querySelector('.about-details');
const toggleText = card.querySelector('.toggle-text');
const toggleIcon = card.querySelector('.toggle-icon i');
    
card.classList.remove('active');
    
// Анимация сворачивания
details.style.maxHeight = '0';
details.style.opacity = '0';
details.style.paddingTop = '0';
details.style.marginTop = '0';
    
// Возвращаем текст и иконку
toggleText.textContent = 'Подробнее';
toggleIcon.setAttribute('data-lucide', 'plus');
refreshIcons(card);
}

// Переключение оверлея внутри карточки
function toggleCardOverlay(card) {
    if (!card) return;
    const overlay = card.querySelector('.card-overlay');
    if (!overlay) return;

    const isExpanded = card.classList.contains('card-expanded');

    if (isExpanded) {
        // Закрываем
        card.classList.remove('card-expanded');
        overlay.classList.remove('opacity-100', 'pointer-events-auto', 'scale-100');
        overlay.classList.add('opacity-0', 'pointer-events-none', 'scale-95');
    } else {
        // Закрываем другие открытые карточки
        document.querySelectorAll('.about-card.card-expanded').forEach(other => {
            const otherOverlay = other.querySelector('.card-overlay');
            other.classList.remove('card-expanded');
            if (otherOverlay) {
                otherOverlay.classList.remove('opacity-100', 'pointer-events-auto', 'scale-100');
                otherOverlay.classList.add('opacity-0', 'pointer-events-none', 'scale-95');
            }
        });
        // Открываем текущую
        card.classList.add('card-expanded');
        overlay.classList.remove('opacity-0', 'pointer-events-none', 'scale-95');
        overlay.classList.add('opacity-100', 'pointer-events-auto', 'scale-100');
    }
    refreshIcons(overlay);
}

// Вызов при загрузке (убираем старый initAboutCards, он больше не нужен)
document.addEventListener('DOMContentLoaded', () => {
    // Остальной ваш код инициализации...
});



