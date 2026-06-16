// =========================================
// 6. FAVORITES & SEARCH
// =========================================
let favFilterState = { sort: 'all', cat: 'all' };
function toggleFavFilter(type) {
const menu = document.getElementById(`menu-${type}`);
const arrow = document.getElementById(`arrow-${type}`);
const isHidden = menu.classList.contains('hidden');
['sort', 'cat'].forEach(t => {
document.getElementById(`menu-${t}`).classList.add('hidden');
document.getElementById(`arrow-${t}`).style.transform = 'rotate(0)';
});
if (isHidden) { menu.classList.remove('hidden'); arrow.style.transform = 'rotate(180deg)'; }
}
function setFavFilter(type, value, label) {
favFilterState[type] = value;
document.getElementById(`label-${type}`).textContent = label;
toggleFavFilter(type);
filterFavorites();
}
function filterFavorites() {
const query = document.getElementById('fav-search')?.value.toLowerCase().trim() || '';
const clearBtn = document.getElementById('fav-search-clear');
if (clearBtn) clearBtn.classList.toggle('hidden', !query);
let items = cakes.filter(c => state.favorites.includes(c.id));
if (query) items = items.filter(c => c.name.toLowerCase().includes(query));
const { sort, cat } = favFilterState;
if (sort === 'price-asc') items.sort((a, b) => getCakeFinalPrice(a) - getCakeFinalPrice(b));
else if (sort === 'price-desc') items.sort((a, b) => getCakeFinalPrice(b) - getCakeFinalPrice(a));
if (cat !== 'all') {
const tag = cat.replace('tag-', '');
items = items.filter(c => c.tag === tag || c.category === tag);
}
const grid = document.getElementById('fav-grid');
const empty = document.getElementById('fav-empty');
const noRes = document.getElementById('fav-no-results');
if (state.favorites.length === 0) {
grid.innerHTML = ''; grid.classList.add('hidden'); empty.classList.remove('hidden'); noRes.classList.add('hidden');
} else if (items.length === 0) {
grid.innerHTML = ''; grid.classList.add('hidden'); empty.classList.add('hidden'); noRes.classList.remove('hidden');
} else {
grid.classList.remove('hidden'); empty.classList.add('hidden'); noRes.classList.add('hidden');
grid.innerHTML = items.map(c => createCard(c)).join('');
refreshIcons(grid);
updateStockDisplays(grid);
}
}
const filterFavoritesDebounced = debounce(filterFavorites, 200);
function clearFavSearch() {
    resetFavFilters();
    document.getElementById('fav-search')?.focus();
}
function resetFavFilters() {
const searchInput = document.getElementById('fav-search'); if (searchInput) searchInput.value = '';
const sortLabel = document.getElementById('label-sort'); if (sortLabel) sortLabel.textContent = 'Сортировка';
const catLabel = document.getElementById('label-cat'); if (catLabel) catLabel.textContent = 'Категория';
favFilterState = { sort: 'all', cat: 'all' };
['sort', 'cat'].forEach(type => {
const menu = document.getElementById('menu-' + type); if (menu) menu.classList.add('hidden');
const arrow = document.getElementById('arrow-' + type); if (arrow) arrow.style.transform = 'rotate(0deg)';
});
filterFavorites();
}
document.addEventListener('click', (e) => {
if (!e.target.closest('[onclick*="toggleFavFilter"]') && !e.target.closest('[id^="menu-"]')) {
['sort', 'cat'].forEach(t => {
document.getElementById(`menu-${t}`).classList.add('hidden');
document.getElementById(`arrow-${t}`).style.transform = 'rotate(0)';
});
}
});

// ⚙️ НАСТРОЙКИ КОРЗИНЫ И БОНУСОВ
const CART_CONFIG = {
    deliveryThreshold: 100,   // Бесплатная доставка от 100 Br
    deliveryFee: 25,          // Платная доставка (если меньше порога)
    bonusAccrualRate: 0.05,   // Начисление: 5% от суммы товаров
    maxBonusSpendPct: 0.30    // Макс. списание: 30% от суммы товаров
};

// 🧮 Универсальная функция расчёта
function calculateCartData() {
    const subtotal = state.cart.reduce((sum, item) => {
        const cake = cakes.find(c => c.id === item.id);
        return sum + (cake ? getCakeFinalPrice(cake) : 0) * item.qty;
    }, 0);
    const isDelivery = state.deliveryType === 'delivery'; // Доставка работает ТОЛЬКО на этой вкладке
        
    // Расчет стоимости доставки
    const deliveryCost = isDelivery ? (subtotal >= CART_CONFIG.deliveryThreshold ? 0 : CART_CONFIG.deliveryFee) : 0;
        
    // Расчет бонусов
    const useBonuses = document.getElementById('bonus-toggle')?.checked || false;
    const maxSpend = Math.floor(subtotal * CART_CONFIG.maxBonusSpendPct);
    const bonusDeduct = (useBonuses && subtotal > 0) ? Math.min(state.bonusPoints, maxSpend) : 0;
        
    const total = Math.max(0, subtotal + deliveryCost - bonusDeduct);
    return { subtotal, deliveryCost, bonusDeduct, total, useBonuses };
}

// 🖥️ Обновление цифр в интерфейсе
function updateCartTotals() {
    const data = calculateCartData();
        
        const totalEl = document.getElementById('cart-total');
    if (totalEl) totalEl.textContent = data.total.toLocaleString() + ' Br';

        const deliveryRow = document.getElementById('delivery-cost-row');
    const deliveryEl = document.getElementById('delivery-cost-display');
        
    if (deliveryRow && deliveryEl) {
        if (state.deliveryType === 'delivery') {
            deliveryRow.style.display = 'flex'; // Показываем на вкладке доставки
            if (data.deliveryCost === 0) {
                deliveryEl.textContent = 'Бесплатно';
                deliveryEl.classList.add('text-green-600', 'dark:text-green-400');
                deliveryEl.classList.remove('text-text-muted');
            } else {
                deliveryEl.textContent = data.deliveryCost.toLocaleString() + ' Br';
                deliveryEl.classList.remove('text-green-600', 'dark:text-green-400');
                deliveryEl.classList.add('text-text-muted');
            }
        } else {
            deliveryRow.style.display = 'none'; // Скрываем на вкладке самовывоза
        }
    }

    const balanceEl = document.getElementById('bonus-balance-display');
    if (balanceEl) balanceEl.textContent = state.bonusPoints.toLocaleString() + ' Br';

        // 🆕 Отображение расчета бонусов (с приоритетом списания)
    const bonusToAdd = Math.floor(data.subtotal * CART_CONFIG.bonusAccrualRate);
    const infoEl = document.getElementById('bonus-calc-info');
    if (infoEl) {
        if (data.useBonuses && data.bonusDeduct > 0) {
            // Если списываются - показываем ТОЛЬКО списание
            infoEl.innerHTML = `<span class="text-red-500 dark:text-red-400 font-medium">-${data.bonusDeduct} Br</span> будет списано`;
        } else if (bonusToAdd > 0) {
            // Иначе - показываем начисление
            infoEl.innerHTML = `<span class="text-green-600 dark:text-green-400 font-medium">+${bonusToAdd} Br</span> будет начислено`;
        } else {
            infoEl.textContent = '';
        }
    }
}
