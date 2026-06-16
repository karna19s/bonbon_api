// =========================================
// 7. CART ACTIONS
// =========================================
function addToCart(id) {
if (typeof requireAuth === 'function' && !requireAuth('toast_auth_cart')) return;
if (getRemainingStock(id) <= 0) return;
const existing = state.cart.find(i => i.id === id);
const wasInCart = !!existing;
const removedFromFav = state.page === 'favorites' && state.favorites.includes(id) && !wasInCart;
if (!existing) {
state.cart.push({id, qty:1});
if (removedFromFav) {
state.favorites = state.favorites.filter(fid => fid !== id);
localStorage.setItem('sweet_favs', JSON.stringify(state.favorites));
}
} else {
existing.qty++;
}
localStorage.setItem('sweet_cart', JSON.stringify(state.cart));
updateBadges();
updateStockDisplays();
updateCardActions(id);
if (state.page === 'favorites' && !wasInCart) renderFavorites();
const t = i18n[state.lang];
showUndoToast(t.toast_added_cart, () => {
const item = state.cart.find(i => i.id === id);
if (!item) return;
if (wasInCart) {
item.qty -= 1;
if (item.qty <= 0) state.cart = state.cart.filter(i => i.id !== id);
} else {
state.cart = state.cart.filter(i => i.id !== id);
if (removedFromFav) {
state.favorites.push(id);
localStorage.setItem('sweet_favs', JSON.stringify(state.favorites));
}
}
localStorage.setItem('sweet_cart', JSON.stringify(state.cart));
updateBadges();
updateStockDisplays();
updateCardActions(id);
if (state.page === 'favorites') renderFavorites();
else if (state.page === 'cart') renderCart();
else if (state.page === 'catalog') filterCatalog();
else renderHome();
}, typeof tr === 'function' ? tr('toast_action_cancelled') : t.toast_action_cancelled);
}
function removeFromCart(id) {
const removed = state.cart.find(i => i.id === id);
if (!removed) return;
const snapshot = { id: removed.id, qty: removed.qty };
state.cart = state.cart.filter(i => i.id !== id);
localStorage.setItem('sweet_cart', JSON.stringify(state.cart));
renderCart(); updateBadges(); updateStockDisplays(); updateCardActions(id);
const t = i18n[state.lang];
showUndoToast(t.toast_removed_cart, () => {
const existing = state.cart.find(i => i.id === snapshot.id);
if (existing) existing.qty += snapshot.qty;
else state.cart.push({ id: snapshot.id, qty: snapshot.qty });
localStorage.setItem('sweet_cart', JSON.stringify(state.cart));
renderCart(); updateBadges(); updateStockDisplays(); updateCardActions(snapshot.id);
}, typeof tr === 'function' ? tr('toast_action_cancelled') : t.toast_action_cancelled);
}
function changeQty(id, delta) {
const item = state.cart.find(i => i.id === id); if(!item) return;
if (delta > 0 && typeof requireAuth === 'function' && !requireAuth('toast_auth_cart')) return;
if (delta > 0 && getRemainingStock(id) <= 0) return;
item.qty += delta;
if(item.qty <= 0) return removeFromCart(id);
localStorage.setItem('sweet_cart', JSON.stringify(state.cart));
renderCart(); updateBadges(); updateStockDisplays(); updateCardActions(id);
const qtySpan = document.querySelector('#cart-product-modal .cart-qty-display');
if (qtySpan) qtySpan.textContent = item.qty;
}
function updateBadges() {
const cartTotal = state.cart.reduce((s,i) => s+i.qty, 0);
const cartBadge = document.getElementById('cart-count');
cartBadge.textContent = cartTotal; cartBadge.classList.toggle('hidden', cartTotal === 0);
}

const DELIVERY_TIME_SLOTS = [
    { start: 600, end: 780, label: '10:00 - 13:00' },
    { start: 780, end: 960, label: '13:00 - 16:00' },
    { start: 960, end: 1140, label: '16:00 - 19:00' },
    { start: 1140, end: 1320, label: '19:00 - 22:00' },
];

function highlightCheckoutField(el) {
    if (!el) return;
    el.classList.add('border-red-400', 'ring-1', 'ring-red-400');
    setTimeout(() => el.classList.remove('border-red-400', 'ring-1', 'ring-red-400'), 2000);
}

function isDeliveryTimeSlotValid(timeLabel) {
    const time = (timeLabel || '').trim();
    if (!time) return false;
    const slot = DELIVERY_TIME_SLOTS.find(s => s.label === time);
    if (!slot) return false;
    const now = typeof getMoscowTime === 'function' ? new Date(getMoscowTime()) : new Date();
    const currentMins = now.getHours() * 60 + now.getMinutes();
    return currentMins < slot.end;
}

function validateDeliveryCheckout() {
    const addrSelect = document.getElementById('cart-address-select');
    const addrTrigger = document.getElementById('cart-address-trigger');
    if (addrSelect && addrSelect.value === '') {
        (addrTrigger || addrSelect).focus();
        highlightCheckoutField(addrTrigger);
        return false;
    }

    const time = (state.deliveryTime || '').trim();
    if (!isDeliveryTimeSlotValid(time)) {
        highlightCheckoutField(document.getElementById('delivery-time-slots'));
        return false;
    }

    const paymentEl = document.querySelector('#payment-block input[name="payment_method"]:checked');
    if (!paymentEl) {
        highlightCheckoutField(document.getElementById('payment-block'));
        return false;
    }

    return true;
}

function checkout() {
    if (state.cart.length === 0) return;
    if (typeof requireAuth === 'function' && !requireAuth('toast_auth_checkout')) return;
    finalizeCheckout().catch((e) => {
        console.error('Checkout failed:', e);
    });
}

async function finalizeCheckout() {
    if (state.deliveryType === 'delivery' && !validateDeliveryCheckout()) {
        return;
    }

    const data = calculateCartData();
    const totalPaid = data.total;
    const cartSnapshot = JSON.parse(JSON.stringify(state.cart));
    const stockAdjustments = cartSnapshot.map(item => ({ product_id: item.id, delta: -item.qty }));

    try {
        if (typeof CatalogStock !== 'undefined') {
            await CatalogStock.adjust(stockAdjustments);
        } else {
            cartSnapshot.forEach(item => {
                const cake = cakes.find(c => c.id === item.id);
                if (cake) cake.stock = Math.max(0, cake.stock - item.qty);
            });
            updateStockDisplays();
        }
    } catch (e) {
        if (e?.status === 409) {
            if (typeof CatalogStock !== 'undefined') await CatalogStock.load();
        }
        return;
    }

    // 📦 Логика начисления/списания бонусов
    if (data.useBonuses && data.bonusDeduct > 0) {
        state.bonusPoints -= data.bonusDeduct;
    } else {
        state.bonusPoints += Math.floor(data.subtotal * CART_CONFIG.bonusAccrualRate);
    }

    // 🆕 СБОР ДАННЫХ ДЛЯ ПРОФИЛЯ (ДО ОЧИСТКИ КОРЗИНЫ)
    // Определяем адрес
    let addressText = "Не указан";
    if (state.deliveryType === 'delivery') {
        const sel = document.getElementById('cart-address-select');
        if (sel && sel.value !== "") {
            addressText = state.addresses[sel.value]?.fullAddress || "Адрес не найден";
        }
    } else {
        addressText = "г. Минск, ул. Долгобродская 16а";
    }

                   // 🕒 Расписание самовывоза (синхронно с режимом работы магазина)
const pickupSchedule = tr('pickup_hours');
    
// 💳 Считываем выбранный способ оплаты
const paymentEl = document.querySelector('input[name="payment_method"]:checked');
const paymentMethod = paymentEl ? paymentEl.value : 'card';

// Создаем объект заказа с деталями
const newOrder = {
    id: 'ORD-' + Math.floor(10000 + Math.random() * 90000),
    total: totalPaid,
    date: new Date().toLocaleDateString('ru-RU'),
    items: cartSnapshot,
    deliveryType: state.deliveryType,
    address: addressText,
    deliveryTime: state.deliveryTime,
    deliveryCost: data.deliveryCost,
    bonusDeduct: data.bonusDeduct,
    bonusAccrual: data.useBonuses ? 0 : Math.floor(data.subtotal * CART_CONFIG.bonusAccrualRate),
    useBonuses: data.useBonuses,
    pickupSchedule: pickupSchedule,
    paymentMethod: paymentMethod,
    status: 'В обработке',
    customerEmail: (typeof Auth !== 'undefined' && Auth.isLoggedIn()) ? (Auth.getUser()?.email || '') : ''
};

    // 💾 Сохраняем заказ и баланс
    state.orders.push(newOrder);
    localStorage.setItem('sweet_orders', JSON.stringify(state.orders));
    if (typeof applyBonusPoints === 'function') {
        applyBonusPoints(state.bonusPoints);
    } else {
        localStorage.setItem('sweet_bonuses', state.bonusPoints);
        updateProfileStats();
    }
        
    // 🆕 Обновляем интерфейс активного заказа в профиле
    updateProfileActiveOrder(newOrder);

    if (typeof Notifications !== 'undefined' && typeof Auth !== 'undefined' && Auth.isLoggedIn()) {
        (async () => {
            await Notifications.pushEvent(
                'order_placed',
                'Заказ оформлен',
                `Заказ ${newOrder.id} принят в обработку на сумму ${totalPaid.toLocaleString('ru-RU')} Br.`
            );
            if (typeof notifyBonusEvents === 'function') {
                await notifyBonusEvents({
                    deduct: data.bonusDeduct,
                    accrual: newOrder.bonusAccrual,
                    orderId: newOrder.id,
                });
            } else {
                await refreshNotificationsUI();
            }
        })();
    }
        
    // Очищаем корзину и обновляем интерфейс
    state.cart = []; 
    localStorage.setItem('sweet_cart', JSON.stringify(state.cart));
    updateBadges(); 

    // ✅ НОВОЕ: Очищаем поля формы оформления заказа для следующего раза
// 1. Сброс адреса доставки
const addrSelect = document.getElementById('cart-address-select');
if (addrSelect) addrSelect.value = "";
if (typeof syncCartAddressUI === 'function') syncCartAddressUI('');
    
// 2. Сброс времени доставки
state.deliveryTime = "";
    
// 3. Сброс переключателя бонусов
const bonusToggle = document.getElementById('bonus-toggle');
if (bonusToggle) bonusToggle.checked = false;
    
// 4. Сброс способа оплаты
document.querySelectorAll('#payment-block input[name="payment_method"]').forEach(r => { r.checked = false; });
        
    router('profile');
}
