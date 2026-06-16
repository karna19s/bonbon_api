// =========================================
// REAL-TIME MOSCOW TIME STATUS UPDATES
// =========================================

const CONTACTS_SCHEDULE = {
    shop: { open: '10:00', close: '22:00' },
    delivery: {
        day: { start: '10:00', end: '17:30' },
        break: { start: '17:30', end: '18:30' },
        evening: { start: '18:30', end: '22:00' }
    }
};

function getMoscowTime() {
    return new Date().toLocaleString('en-US', { timeZone: 'Europe/Moscow' });
}

function getMoscowMinutes() {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Moscow',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    }).formatToParts(new Date());
    const hour = Number(parts.find(p => p.type === 'hour')?.value || 0);
    const minute = Number(parts.find(p => p.type === 'minute')?.value || 0);
    return hour * 60 + minute;
}

function parseTime(timeStr) {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
}

function isMinutesInRange(mins, startStr, endStr) {
    return mins >= parseTime(startStr) && mins < parseTime(endStr);
}

const SCHEDULE_ACTIVE_WORK = 'work';
const SCHEDULE_ACTIVE_DELIVERY = 'delivery';

function scheduleBadgeHtml(label, pulse) {
    const dot = pulse
        ? '<span class="w-1 h-1 rounded-full bg-current animate-pulse"></span> '
        : '<span class="w-1 h-1 rounded-full bg-current"></span> ';
    return dot + label;
}

function applyScheduleHighlight(slot, state) {
    if (!slot) return;
    if (state) slot.setAttribute('data-active', state);
    else slot.removeAttribute('data-active');
}

function setStatusBadge(el, type, label, pulse) {
    if (!el) return;
    const styles = {
        open: 'px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border border-green-200 dark:border-green-800 flex items-center gap-1',
        closed: 'px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800 flex items-center gap-1',
        working: 'px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border border-blue-200 dark:border-blue-800 flex items-center gap-1',
        break: 'px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border border-amber-200 dark:border-amber-800 flex items-center gap-1',
        pause: 'px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800 flex items-center gap-1'
    };
    el.className = styles[type] || styles.closed;
    el.innerHTML = scheduleBadgeHtml(label, pulse);
}

function updateScheduleSlotHighlights(mins, isShopOpen, deliveryStatus, delivery) {
    const workingRoot = document.getElementById('contacts-working-slots');
    if (workingRoot) {
        workingRoot.querySelectorAll('[data-schedule-slot]').forEach(slot => {
            const active = slot.getAttribute('data-schedule-slot') === 'shop-hours' && isShopOpen;
            applyScheduleHighlight(slot, active ? SCHEDULE_ACTIVE_WORK : null);
        });
    }

    const deliveryRoot = document.getElementById('contacts-delivery-slots');
    if (deliveryRoot) {
        deliveryRoot.querySelectorAll('[data-schedule-slot]').forEach(slot => {
            const slotName = slot.getAttribute('data-schedule-slot');
            const isActive =
                (slotName === 'delivery-day' && deliveryStatus === 'open' && isMinutesInRange(mins, delivery.day.start, delivery.day.end)) ||
                (slotName === 'delivery-evening' && deliveryStatus === 'open' && isMinutesInRange(mins, delivery.evening.start, delivery.evening.end));
            applyScheduleHighlight(slot, isActive ? SCHEDULE_ACTIVE_DELIVERY : null);
        });
    }
}

function scheduleLabel(key, fallback) {
    if (typeof tr !== 'function') return fallback;
    const val = tr(key);
    return !val || val === key ? fallback : val;
}

function updateContactsScheduleBadges(mins, isShopOpen, deliveryStatus) {
    setStatusBadge(
        document.getElementById('working-status-badge'),
        isShopOpen ? 'open' : 'closed',
        scheduleLabel(isShopOpen ? 'status_open' : 'status_closed', isShopOpen ? 'Открыто' : 'Закрыто'),
        isShopOpen
    );

    const deliveryBadge = document.getElementById('delivery-status-badge');
    if (deliveryStatus === 'open') {
        setStatusBadge(deliveryBadge, 'working', scheduleLabel('status_working', 'Работаем'), true);
    } else if (deliveryStatus === 'break') {
        setStatusBadge(deliveryBadge, 'break', scheduleLabel('status_break', 'Перерыв'), false);
    } else {
        setStatusBadge(deliveryBadge, 'pause', scheduleLabel('status_not_working', 'Не работаем'), false);
    }

    const responseTimeEl = document.getElementById('contacts-response-time');
    if (responseTimeEl) {
        responseTimeEl.textContent = isShopOpen
            ? scheduleLabel('contacts_response_fast', '~15 мин')
            : scheduleLabel('contacts_response_late', 'с 10:00');
        responseTimeEl.className = `font-semibold ${isShopOpen ? 'text-text dark:text-white' : 'text-text-muted'}`;
    }
}

function updateContactsScheduleUI() {
    if (!document.getElementById('page-contacts')) return;

    const mins = getMoscowMinutes();
    const { shop, delivery } = CONTACTS_SCHEDULE;

    const isShopOpen = isMinutesInRange(mins, shop.open, shop.close);
    let deliveryStatus = 'closed';
    if (isMinutesInRange(mins, delivery.day.start, delivery.day.end)) deliveryStatus = 'open';
    else if (isMinutesInRange(mins, delivery.break.start, delivery.break.end)) deliveryStatus = 'break';
    else if (isMinutesInRange(mins, delivery.evening.start, delivery.evening.end)) deliveryStatus = 'open';

    updateScheduleSlotHighlights(mins, isShopOpen, deliveryStatus, delivery);

    try {
        updateContactsScheduleBadges(mins, isShopOpen, deliveryStatus);
    } catch (err) {
        console.warn('Contacts schedule badges update failed', err);
    }
}

function updateWorkingStatus() {
    updateContactsScheduleUI();
    return isMinutesInRange(getMoscowMinutes(), CONTACTS_SCHEDULE.shop.open, CONTACTS_SCHEDULE.shop.close);
}

function updateDeliveryStatus() {
    updateContactsScheduleUI();
    const mins = getMoscowMinutes();
    const { delivery } = CONTACTS_SCHEDULE;
    return isMinutesInRange(mins, delivery.day.start, delivery.day.end) ||
        isMinutesInRange(mins, delivery.evening.start, delivery.evening.end);
}

function updateTimeDisplays() {
    const timeDisplay = document.getElementById('moscow-time-display');
    if (timeDisplay) {
        const now = new Date(getMoscowTime());
        timeDisplay.textContent = now.toLocaleTimeString('ru-RU', {
            hour: '2-digit',
            minute: '2-digit',
            timeZone: 'Europe/Moscow'
        });
    }

    updateContactsScheduleUI();
}

function updateStatuses() {
    updateContactsScheduleUI();
}

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
    updateTimeDisplays();
    setInterval(updateTimeDisplays, 60000);

    const contactsPage = document.getElementById('page-contacts');
    if (contactsPage) {
        new MutationObserver(() => {
            if (contactsPage.classList.contains('active')) updateContactsScheduleUI();
        }).observe(contactsPage, { attributes: true, attributeFilter: ['class'] });
    }
});

window.updateContactsScheduleUI = updateContactsScheduleUI;

// 🔹 Фильтрация видимости уведомлений
function toggleNotifType(type) {
const key = `sweet_notif_${type}`;
const isEnabled = localStorage.getItem(key) !== 'false';
localStorage.setItem(key, !isEnabled);
const toggle = document.getElementById(`toggle-${type}-notif`);
if (toggle) toggle.classList.toggle('active');
applyNotifFilters();
}

function applyNotifFilters() {
document.querySelectorAll('#notif-items .notif-item').forEach(item => {
    item.style.display = 'flex';
});
updateNotificationsState();
checkUnreadStatus();
}

// Закрытие окна уведомлений с правильной анимацией
function closeNotifications() {
const dropdown = document.getElementById('notif-dropdown');
if (!dropdown) return;
dropdown.classList.add('opacity-0', 'pointer-events-none', 'scale-95');
dropdown.classList.remove('opacity-100', 'pointer-events-auto', 'scale-100');
}

// 🔹 Обновление пустого состояния (учитывает скрытые)
function updateNotificationsState() {
const itemsContainer = document.getElementById('notif-items');
const emptyState = document.getElementById('notif-empty-state');
if (!itemsContainer || !emptyState) return;
const hasVisible = Array.from(itemsContainer.children).some(el => el.style.display !== 'none');
if (hasVisible) {
    itemsContainer.classList.remove('hidden');
    emptyState.classList.add('hidden');
} else {
    itemsContainer.classList.add('hidden');
    emptyState.classList.remove('hidden');
    refreshIcons(emptyState);
}
}

// Функция обновления состояния индикатора (точки)
function updateNotificationBadge() {
    const badge = document.getElementById('notif-badge');
    if (!badge) return;
    if (typeof canShowNotifications === 'function' && !canShowNotifications()) {
        badge.classList.add('hidden');
        return;
    }

    const unreadVisible = Array.from(document.querySelectorAll('#notif-items .notif-item.unread'))
        .filter(el => el.style.display !== 'none');

    if (unreadVisible.length > 0) {
        badge.classList.remove('hidden', 'scale-0');
        badge.classList.add('scale-100');
        return;
    }

    badge.classList.remove('scale-100');
    badge.classList.add('scale-0');
    setTimeout(() => {
        const stillUnread = Array.from(document.querySelectorAll('#notif-items .notif-item.unread'))
            .filter(el => el.style.display !== 'none');
        if (stillUnread.length === 0) badge.classList.add('hidden');
    }, 300);
}

   // 🔹 Обновлённая проверка индикатора (считает только видимые)
function checkUnreadStatus() {
if (typeof canShowNotifications === 'function' && !canShowNotifications()) return;
const hasUnread = Array.from(document.querySelectorAll('.notif-item.unread')).some(el => el.style.display !== 'none');
const badge = document.getElementById('notif-badge');
if (!badge) return;
if (hasUnread) {
    badge.classList.remove('hidden', 'scale-0');
    badge.classList.add('scale-100');
} else {
    badge.classList.remove('scale-100');
    badge.classList.add('scale-0');
    setTimeout(() => {
        if (Array.from(document.querySelectorAll('.notif-item.unread')).filter(el => el.style.display !== 'none').length === 0) badge.classList.add('hidden');
    }, 300);
}
}

// 🔹 Очистить (только видимые)
async function clearNotifications() {
if (typeof canShowNotifications === 'function' && !canShowNotifications()) return;
if (typeof Notifications !== 'undefined') {
    await Notifications.clearAll();
    showToast('🗑️ Уведомления очищены');
    return;
}
const itemsContainer = document.getElementById('notif-items');
itemsContainer.querySelectorAll('.notif-item').forEach(item => {
    if (item.style.display !== 'none') item.remove();
});
updateNotificationsState();
const badge = document.getElementById('notif-badge');
if(badge) { badge.classList.remove('scale-100'); badge.classList.add('scale-0'); setTimeout(() => badge.classList.add('hidden'), 300); }
showToast('🗑️ Отображаемые уведомления очищены');
}
// Универсальная функция сброса стиля одного уведомления
function resetNotifStyle(element) {
    element.classList.remove('unread');
    element.classList.add('hover:bg-gray-50', 'dark:hover:bg-white/5');

    const title = element.querySelector('.notif-title');
    if (title) {
        title.classList.remove('font-semibold');
        title.classList.add('font-medium');
    }

    const timeDiv = element.querySelector('.notif-time');
    if (timeDiv) {
        const dot = timeDiv.querySelector('.notif-unread-dot');
        if (dot) dot.remove();
    }
}

function markAsRead(element) {
    if (typeof Notifications !== 'undefined' && element?.dataset?.notifId) {
        Notifications.onItemClick(element);
        return;
    }
    resetNotifStyle(element);
    checkUnreadStatus();
}

// Состояние для формы смены аватара
let showAvatarForm = false;

// Показать/скрыть форму смены аватара
function toggleAvatarForm() {
showAvatarForm = !showAvatarForm;
const form = document.getElementById('avatar-change-form');
if (form) {
    form.classList.toggle('hidden', !showAvatarForm);
    if (showAvatarForm) {
    form.classList.add('animate-fade-in');
    document.getElementById('ai-chat-input')?.blur(); // Скрыть клавиатуру на мобильных
    }
}
refreshIcons(document.getElementById('avatar-change-form') || document.getElementById('page-profile'));
}

// Обработка выбора файла аватара
function handleAvatarChange(event) {
const file = event.target.files[0];
if (!file) return;
    
// Простая валидация
if (!file.type.startsWith('image/')) {
    showToast('❌ Пожалуйста, выберите изображение');
    return;
}
if (file.size > 5 * 1024 * 1024) {
    showToast('❌ Файл слишком большой (макс. 5MB)');
    return;
}
    
// Предпросмотр (опционально)
const reader = new FileReader();
reader.onload = (e) => {
    applyUserAvatar(e.target.result);
    showToast('✅ Аватар обновлён!');
    toggleAvatarForm();
};
reader.readAsDataURL(file);
}

// Отмена смены аватара
function cancelAvatarChange() {
toggleAvatarForm();
document.getElementById('avatar-file-input').value = '';
}

// Логика модального окна адреса
function openAddressModal() {
const modal = document.getElementById('address-modal');
if (modal) {
    modal.classList.remove('hidden');
    refreshIcons(modal);
    // Фокус на первое поле ввода для удобства
    setTimeout(() => {
    const input = modal.querySelector('input');
    if (input) input.focus();
    }, 100);
}
}

function closeAddressModal() {
    const modal = document.getElementById('address-modal');
    if (modal) {
        modal.classList.add('hidden');
        editingCard = null; // Сброс режима редактирования при закрытии
        // Возвращаем исходный заголовок
        const titleEl = document.getElementById('address-modal-title');
        if (titleEl) titleEl.textContent = 'Новый адрес';
    }
}

function highlightAddressField(input) {
    if (!input) return;
    input.classList.add('border-red-400', 'ring-1', 'ring-red-400');
    setTimeout(() => input.classList.remove('border-red-400', 'ring-1', 'ring-red-400'), 2000);
}

function validateAddressForm() {
    const fieldIds = ['addr-label', 'addr-city', 'addr-street', 'addr-house', 'addr-apartment'];
    let firstEmpty = null;

    fieldIds.forEach(id => {
        const el = document.getElementById(id);
        const value = el?.value.trim() || '';
        if (!value) {
            if (!firstEmpty) firstEmpty = el;
            highlightAddressField(el);
        }
    });

    if (firstEmpty) {
        showToast(tr('profile_addr_err_required'));
        firstEmpty.focus();
        return null;
    }

    return {
        label: document.getElementById('addr-label').value.trim(),
        city: document.getElementById('addr-city').value.trim(),
        street: document.getElementById('addr-street').value.trim(),
        house: document.getElementById('addr-house').value.trim(),
        apartment: document.getElementById('addr-apartment').value.trim(),
    };
}

function saveAddress() {
    const data = validateAddressForm();
    if (!data) return;

    const fullAddress = `${data.city}, ${data.street}, ${data.house}, ${data.apartment}`;
    const newAddr = { label: data.label, fullAddress };
    const isEditing = !!editingCard;

    if (isEditing) {
        const cards = Array.from(document.getElementById('address-list').querySelectorAll('.p-3.rounded-xl'));
        const idx = cards.indexOf(editingCard);
        if (idx !== -1) state.addresses[idx] = newAddr;
    } else {
        state.addresses.push(newAddr);
    }

    localStorage.setItem('sweet_addresses', JSON.stringify(state.addresses));
    editingCard = null;
    renderProfileAddresses(); // ✅ Перерисовка профиля + корзины
    showToast(isEditing ? '✅ Адрес обновлён!' : '✅ Адрес успешно добавлен!');
    closeAddressModal();
    ['addr-label','addr-city','addr-street','addr-house','addr-apartment'].forEach(id => document.getElementById(id).value = '');
}

function deleteAddress(btn) {
    const card = btn.closest('.p-3');
    const cards = Array.from(document.getElementById('address-list').querySelectorAll('.p-3.rounded-xl'));
    const idx = cards.indexOf(card);
    if (idx !== -1) {
        state.addresses.splice(idx, 1);
        localStorage.setItem('sweet_addresses', JSON.stringify(state.addresses));
    }
    renderProfileAddresses(); // ✅ Перерисовка
    showToast('🗑️ Адрес удалён');
}

// 🖊️ Редактирование адреса
function editAddress(btn) {
    const card = btn.closest('.p-3');
    editingCard = card; // Запоминаем карточку

    const label = card.querySelector('.font-semibold').textContent.trim();
    const addressText = card.querySelector('.profile-address-card__address')?.textContent.trim()
        || card.querySelector('.text-sm.text-text-muted')?.textContent.trim()
        || '';
    const parts = addressText.split(',').map(p => p.trim());

    // Заполняем поля модального окна
    document.getElementById('addr-label').value = label;
    document.getElementById('addr-city').value = parts[0] || '';
    document.getElementById('addr-street').value = parts[1] || '';
    document.getElementById('addr-house').value = parts[2] || '';
    document.getElementById('addr-apartment').value = parts[3] || '';

    // Меняем заголовок модального окна
    document.getElementById('address-modal-title').textContent = 'Редактировать адрес';
        
    openAddressModal();
}



function checkAddressState() {
    const list = document.getElementById('address-list');
    const emptyState = document.getElementById('address-empty-state');
    if (!list || !emptyState) return;
        
    // Считаем только реальные карточки адресов (класс p-3.rounded-xl)
    const cards = list.querySelectorAll('.p-3.rounded-xl');
    if (cards.length > 0) {
        emptyState.classList.add('hidden');
    } else {
        emptyState.classList.remove('hidden');
    }
}

function updateProfileStats() {
    const favEl = document.getElementById('stat-fav-count');
    const bonusEl = document.getElementById('stat-bonus-count');
    const orderEl = document.getElementById('stat-order-count');

    if (favEl) favEl.textContent = state.favorites.length;
    if (orderEl) orderEl.textContent = (state.completedOrders || []).length;
    if (bonusEl) bonusEl.textContent = state.bonusPoints.toLocaleString('ru-RU') + ' Br';
}

function getProfileHistoryOrderIcon(status) {
    const s = status || 'Завершен';
    if (s === 'Отменён' || s === 'Отменен') return 'package-x';
    return 'package-check';
}

function getProfileHistoryOrderStatusLabel(status) {
    const s = status || 'Завершен';
    if (s === 'Отменён' || s === 'Отменен') return 'Отменён';
    if (s === 'Завершен') return 'Завершен';
    return s;
}

// Открытие/закрытие окна настроек аватара
function toggleAvatarPopup(e) {
    e.stopPropagation(); // Предотвращаем всплытие, чтобы окно не закрылось сразу
    const popup = document.getElementById('avatar-popup');
    popup.classList.toggle('hidden');
    refreshIcons(popup);
}

// Закрытие попапа при клике в любом другом месте
document.addEventListener('click', (e) => {
    const popup = document.getElementById('avatar-popup');
    // Если попап существует, открыт и клик был НЕ по нему и НЕ по кнопке камеры
    if (popup && !popup.classList.contains('hidden') && !e.target.closest('#avatar-popup') && !e.target.closest('[onclick*="toggleAvatarPopup"]')) {
        popup.classList.add('hidden');
    }
});

// Обработка загрузки файла
function handleAvatarUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
        showToast('❌ Пожалуйста, выберите изображение');
        return;
    }
    if (file.size > 5 * 1024 * 1024) {
        showToast('❌ Файл слишком большой (макс. 5MB)');
        return;
    }
    const reader = new FileReader();
    reader.onload = function(e) {
        applyUserAvatar(e.target.result);
        showToast('✅ Аватар успешно обновлён');
        toggleAvatarPopup({ stopPropagation: () => {} });
    };
    reader.readAsDataURL(file);
    event.target.value = '';
}

// ✨ Выбор готового мультяшного аватара
// Глобальная переменная для хранения состояния аватара до наведения
let avatarPreviewState = null;

function renderProfileOrders() {
// 1. Активный заказ
const activeWrapper = document.getElementById('active-order-wrapper');
if (activeWrapper) {
    activeWrapper.innerHTML = '';
    if (state.orders.length > 0) {
        renderProfileActiveOrders();
    } else {
        activeWrapper.innerHTML = renderProfileEmptyState({
            icon: 'package-x',
            title: tr('profile_active_order_empty'),
            text: tr('profile_active_order_empty_hint'),
            buttonHtml: `<button type="button" onclick="router('catalog')" class="profile-gradient-btn mt-3"><span class="profile-gradient-btn__content">${tr('btn_to_catalog')}</span><span class="profile-gradient-btn__overlay" aria-hidden="true"></span></button>`
        });
        refreshIcons(activeWrapper);
    }
}

// 2. История заказов
const historyScroll = document.getElementById('order-history-scroll');
const clearHistoryBtn = document.getElementById('clear-order-history-btn');
const history = state.completedOrders || [];
if (clearHistoryBtn) {
    clearHistoryBtn.classList.toggle('hidden', history.length === 0);
}
if (historyScroll) {
    historyScroll.innerHTML = '';

    if (history.length === 0) {
        historyScroll.innerHTML = renderProfileEmptyState({
            icon: 'history',
            title: tr('profile_orders_empty'),
            text: tr('profile_orders_empty_hint')
        });
    } else {
        // Рендерим все завершенные заказы (массив отсортирован: новые в начале)
        history.forEach(order => {
            const statusLabel = getProfileHistoryOrderStatusLabel(order.status);
            const statusClass = typeof getStatusBadgeClass === 'function'
                ? getStatusBadgeClass(order.status || 'Завершен')
                : 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/30 border border-green-200 dark:border-green-800';
            const historyIcon = getProfileHistoryOrderIcon(order.status);
            const historyDate = order.completedDate || order.date;
            historyScroll.innerHTML += `
            <div class="w-full flex items-center gap-3 p-3 rounded-xl bg-white/60 dark:bg-white/5 border border-gray-200/50 dark:border-gray-700/50 hover:border-[var(--accent)]/40 transition group/item cursor-pointer">
                <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--accent)]/20 to-[var(--accent-contrast)]/20 flex items-center justify-center flex-shrink-0"><i data-lucide="${historyIcon}" class="w-4 h-4 text-[var(--accent-contrast)]"></i></div>
                <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2">
                        <span class="text-xs font-semibold text-text dark:text-white truncate">#${order.id}</span>
                        <span class="px-1.5 py-0.5 rounded text-[9px] font-bold flex-shrink-0 ${statusClass}">${statusLabel}</span>
                    </div>
                    <div class="text-[10px] text-text-muted">${historyDate} • ${order.items.length} поз.</div>
                </div>
                <div class="text-xs font-bold text-[var(--accent-contrast)] flex-shrink-0">${order.total.toLocaleString('ru-RU')} Br</div>
            </div>`;
        });
    }
    refreshIcons(historyScroll);
}
}

function clearOrderHistory() {
    if (!(state.completedOrders || []).length) return;
    state.completedOrders = [];
    localStorage.setItem('sweet_completed_orders', JSON.stringify([]));
    renderProfileOrders();
    updateProfileStats();
    showToast(tr('profile_history_cleared'));
}

// ✨ Функция предпросмотра (вызывается при наведении)
function previewAvatar(url) {
    const img = document.getElementById('avatar-img');
    const letter = document.getElementById('avatar-letter');
        
    // Если это первое наведение, запоминаем текущее состояние аватара
    if (!avatarPreviewState) {
        avatarPreviewState = {
            src: img.src,
            imgHidden: img.classList.contains('hidden'),
            letterHidden: letter.classList.contains('hidden')
        };
    }

    // Временно показываем новый аватар
    img.src = url;
    img.classList.remove('hidden');
    letter.classList.add('hidden');
}

// 🔄 Функция восстановления (вызывается при уходе мыши)
function restoreAvatar() {
    if (!avatarPreviewState) return; // Если аватар уже выбран кликом, не восстанавливаем

    const img = document.getElementById('avatar-img');
    const letter = document.getElementById('avatar-letter');

    // Возвращаем всё как было до наведения
    if (avatarPreviewState.imgHidden) {
        img.classList.add('hidden');
        letter.classList.remove('hidden');
    } else {
        img.src = avatarPreviewState.src;
        img.classList.remove('hidden');
        letter.classList.add('hidden');
    }
    avatarPreviewState = null; // Очищаем состояние
}

// ✅ Обновленная функция выбора аватара (вызывается по клику)
function selectPresetAvatar(url) {
    applyUserAvatar(url);
    avatarPreviewState = null;
    showToast('✅ Аватар выбран!');
    toggleAvatarPopup({ stopPropagation: () => {} });
}

// Удаление аватара (возврат к букве)
function removeAvatar() {
    applyUserAvatar('');
    avatarPreviewState = null;
    showToast('🗑️ Фото профиля удалено');
    toggleAvatarPopup({ stopPropagation: () => {} });
}

function updateUserSinceStatus(user) {
    const badge = document.getElementById('user-since-badge');
    const yearSpan = document.getElementById('user-since-year');
    if (!badge || !yearSpan) return;

    const u = user !== undefined ? user : (typeof Auth !== 'undefined' ? Auth.getUser() : null);
    if (!u || !u.created_at) {
        badge.classList.add('hidden');
        return;
    }

    yearSpan.textContent = new Date(u.created_at).getFullYear();
    badge.classList.remove('hidden');
}

function switchAdminTab(tabName) {
    if (typeof closeAllAdminOrderStatusMenus === 'function') closeAllAdminOrderStatusMenus();
    document.querySelectorAll('.admin-tab-btn').forEach(btn => {
        btn.classList.remove('is-active');
        btn.setAttribute('aria-selected', 'false');
    });
    const activeBtn = document.getElementById(`tab-btn-${tabName}`);
    if (activeBtn) {
        activeBtn.classList.add('is-active');
        activeBtn.setAttribute('aria-selected', 'true');
    }

    // Переключение контента
    document.querySelectorAll('.admin-tab-content').forEach(el => {
        el.classList.add('hidden');
    });
    const activeContent = document.getElementById(`admin-tab-${tabName}`);
    if (activeContent) {
        activeContent.classList.remove('hidden');
        refreshIcons(activeContent);
    }
    if (tabName === 'support' && typeof refreshAdminSupport === 'function') {
        refreshAdminSupport();
    }
}

const ADMIN_ORDER_STATUS_LIST = ['В обработке', 'Готовится', 'Доставлен'];

function getAdminOrderStatusVariant(status) {
    const s = status || 'В обработке';
    if (s === 'Готовится') return 'preparing';
    if (s === 'Доставлен') return 'delivered';
    return 'processing';
}

function getAdminOrderStatusIcon(status) {
    const variant = getAdminOrderStatusVariant(status);
    if (variant === 'preparing') return 'sparkles';
    if (variant === 'delivered') return 'check-circle';
    return 'clock';
}

function buildAdminOrderFulfillmentHtml(deliveryType) {
    const isDelivery = deliveryType !== 'pickup';
    const variant = isDelivery ? 'delivery' : 'pickup';
    const icon = isDelivery ? 'truck' : 'shopping-bag';
    const label = isDelivery ? 'Доставка' : 'Самовывоз';
    return `<span class="admin-order-fulfillment admin-order-fulfillment--${variant}">
        <i data-lucide="${icon}" class="admin-order-fulfillment__icon"></i>
        <span class="admin-order-fulfillment__label">${label}</span>
    </span>`;
}

function buildAdminOrderStatusHtml(orderId, currentStatus) {
    const status = currentStatus || 'В обработке';
    const variant = getAdminOrderStatusVariant(status);
    const icon = getAdminOrderStatusIcon(status);
    const safeId = String(orderId).replace(/"/g, '&quot;');
    const options = ADMIN_ORDER_STATUS_LIST.map(s => {
        const isSelected = s === status;
        const optVariant = getAdminOrderStatusVariant(s);
        return `<button type="button" role="option" aria-selected="${isSelected}" data-status="${s}" class="admin-order-status__option admin-order-status__option--${optVariant}${isSelected ? ' is-selected' : ''}" onclick="selectAdminOrderStatus(event)">
            <span class="admin-order-status__option-dot"></span>
            <span class="admin-order-status__option-label">${s}</span>
            ${isSelected ? '<i data-lucide="check" class="admin-order-status__option-check"></i>' : ''}
        </button>`;
    }).join('');

    return `<div class="admin-order-status admin-order-status--${variant}" data-order-id="${safeId}">
        <button type="button" class="admin-order-status__trigger" onclick="toggleAdminOrderStatusMenu(event)" aria-expanded="false" aria-haspopup="listbox">
            <i data-lucide="${icon}" class="admin-order-status__icon"></i>
            <span class="admin-order-status__label">${status}</span>
            <i data-lucide="chevron-down" class="admin-order-status__chevron"></i>
        </button>
        <div class="admin-order-status__menu hidden" role="listbox" aria-label="Статус заказа">${options}</div>
    </div>`;
}

let adminOrderStatusDropdownReady = false;

function closeAllAdminOrderStatusMenus() {
    document.querySelectorAll('.admin-order-status__menu').forEach(menu => {
        menu.classList.add('hidden');
        menu.style.position = '';
        menu.style.left = '';
        menu.style.top = '';
        menu.style.width = '';
        menu.style.zIndex = '';
        if (menu.parentElement === document.body) {
            const returnId = menu.dataset.returnId;
            const wrap = returnId
                ? document.querySelector(`.admin-order-status[data-order-id="${typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(returnId) : returnId}"]`)
                : null;
            if (wrap) wrap.appendChild(menu);
            else menu.remove();
        }
    });
    document.querySelectorAll('.admin-order-status__trigger').forEach(trigger => {
        trigger.setAttribute('aria-expanded', 'false');
    });
}

function initAdminOrderStatusDropdowns() {
    if (adminOrderStatusDropdownReady) return;
    adminOrderStatusDropdownReady = true;
    document.addEventListener('click', (e) => {
        if (e.target.closest('.admin-order-status__menu') || e.target.closest('.admin-order-status__trigger')) return;
        closeAllAdminOrderStatusMenus();
    });
    window.addEventListener('resize', closeAllAdminOrderStatusMenus);
    document.querySelector('#admin-tab-orders .admin-tab-scroll')?.addEventListener('scroll', closeAllAdminOrderStatusMenus, { passive: true });
}

function toggleAdminOrderStatusMenu(event) {
    event.stopPropagation();
    initAdminOrderStatusDropdowns();
    const trigger = event.currentTarget;
    const wrap = trigger.closest('.admin-order-status');
    const menu = wrap?.querySelector('.admin-order-status__menu');
    if (!menu || !wrap) return;

    const isOpen = !menu.classList.contains('hidden') && menu.parentElement === document.body;
    closeAllAdminOrderStatusMenus();
    if (isOpen) return;

    menu.dataset.returnId = wrap.dataset.orderId || '';
    document.body.appendChild(menu);
    const rect = trigger.getBoundingClientRect();
    menu.style.position = 'fixed';
    menu.style.left = `${rect.left}px`;
    menu.style.top = `${rect.bottom + 6}px`;
    menu.style.width = `${Math.max(rect.width, 172)}px`;
    menu.style.zIndex = '9999';
    menu.classList.remove('hidden');
    trigger.setAttribute('aria-expanded', 'true');
    refreshIcons(menu);
}

function selectAdminOrderStatus(event) {
    event.stopPropagation();
    const btn = event.currentTarget;
    const menu = btn.closest('.admin-order-status__menu');
    const status = btn.dataset.status;
    const orderId = menu?.dataset.returnId;
    if (!orderId || !status) return;
    closeAllAdminOrderStatusMenus();
    changeOrderStatus(orderId, status);
}

function getActiveAdminTab() {
    const visible = document.querySelector('.admin-tab-content:not(.hidden)');
    if (!visible || !visible.id.startsWith('admin-tab-')) return 'orders';
    return visible.id.slice('admin-tab-'.length);
}

function populateAdminDashboard(options = {}) {
    const preserveTab = getActiveAdminTab();

    // 1. ЗАКАЗЫ
    closeAllAdminOrderStatusMenus();
    const orders = JSON.parse(localStorage.getItem('sweet_orders')) || [];
    const ordersList = document.getElementById('admin-orders-list');
    const ordersTab = document.getElementById('admin-tab-orders');
    const ordersThead = ordersTab?.querySelector('thead');
    if (ordersList) {
        if (orders.length === 0) {
            ordersTab?.classList.add('is-empty');
            ordersThead?.classList.add('hidden');
            ordersList.innerHTML = `<tr class="admin-orders-empty-row"><td colspan="6">${renderAdminTabEmptyState({
                icon: 'shopping-bag',
                title: tr('admin_empty_orders'),
                text: tr('admin_empty_orders_hint')
            })}</td></tr>`;
            refreshIcons(ordersTab);
        } else {
            ordersTab?.classList.remove('is-empty');
            ordersThead?.classList.remove('hidden');
            ordersList.innerHTML = orders.slice().reverse().map(o => {
const currentStatus = o.status || 'В обработке';

return `<tr class="hover:bg-white/50 dark:hover:bg-white/5 transition">
<td class="px-4 py-3 font-medium text-text dark:text-white">#${o.id}</td>
<td class="px-4 py-3 text-text-muted">${o.date}</td>
<td class="px-4 py-3 font-semibold text-text dark:text-white">${o.total.toLocaleString('ru-RU')} Br</td>
<td class="px-4 py-3">
    ${buildAdminOrderStatusHtml(o.id, currentStatus)}
</td>
<td class="px-4 py-3">
    ${buildAdminOrderFulfillmentHtml(o.deliveryType)}
</td>
<td class="px-4 py-3 text-right"><button type="button" onclick="openAdminOrderModal('${o.id}')" class="admin-review-reply-btn inline-flex items-center gap-1"><i data-lucide="external-link" class="w-3 h-3"></i> Открыть</button></td>
</tr>`;
}).join('');
            refreshIcons(document.getElementById('admin-tab-orders'));
        }
    }

    // 2. КАТАЛОГ
    const catalogGrid = document.getElementById('admin-catalog-grid');
    if (catalogGrid) {
        if (!cakes.length) {
            catalogGrid.innerHTML = renderAdminTabEmptyState({
                icon: 'layout-grid',
                title: tr('admin_empty_catalog'),
                text: tr('admin_empty_catalog_hint')
            });
            refreshIcons(document.getElementById('admin-tab-catalog'));
        } else {
        catalogGrid.innerHTML = cakes.map(cake => `
            <div class="admin-panel-card p-3 flex flex-col gap-3">
                <div class="h-24 rounded-lg overflow-hidden relative">
                    <img src="${cake.image}" class="w-full h-full object-cover" alt="${cake.name}">
                    <div class="absolute top-1 right-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-black/50 text-white backdrop-blur">ID: ${cake.id}</div>
                </div>
                <div>
                    <div class="font-medium text-text dark:text-white text-sm truncate">${cake.name}</div>
                    <div class="text-xs">${formatCakePriceHtml(cake, 'sm')}</div>
                </div>
                <div class="flex gap-2 mt-auto">
<button type="button" onclick="openEditProductModal(${cake.id})" class="admin-catalog-action-btn admin-catalog-action-btn--edit flex-1"><span class="relative z-10">Изм.</span><span class="admin-catalog-action-btn__overlay" aria-hidden="true"></span></button>
<button type="button" onclick="deleteProduct(${cake.id})" class="admin-catalog-action-btn admin-catalog-action-btn--delete flex-1"><span class="relative z-10">Удал.</span><span class="admin-catalog-action-btn__overlay" aria-hidden="true"></span></button>
</div>
            </div>
        `).join('');
        }
    }

    // 3. ОТЗЫВЫ
const reviewsList = document.getElementById('admin-reviews-list');
if (reviewsList) {
if (!reviewsData.length) {
    reviewsList.innerHTML = renderAdminTabEmptyState({
        icon: 'message-square',
        title: tr('admin_empty_reviews'),
        text: tr('admin_empty_reviews_hint')
    });
    refreshIcons(document.getElementById('admin-tab-reviews'));
} else {
reviewsList.innerHTML = reviewsData.map(r => {
    // 🔹 Генерация блока ответов (теперь с кнопкой удаления)
    const repliesHTML = (r.replies && r.replies.length > 0) ? `
        <div class="mt-3 pl-3 border-l-2 border-[var(--accent)]/30 space-y-2">
            ${r.replies.map((reply, idx) => `
                <div class="bg-[var(--accent-soft)]/20 dark:bg-white/5 rounded-lg p-2.5 relative group">
                    <div class="flex items-start justify-between gap-2">
                        <div class="flex-1 min-w-0">
                            <div class="flex items-center gap-2 mb-1">
                                <span class="text-[11px] font-semibold text-[var(--accent-contrast)] dark:text-white/90">${reply.name}</span>
                                <span class="text-[9px] text-text-muted">${reply.date}</span>
                            </div>
                            <p class="text-[11px] text-text-muted leading-snug break-words">${reply.text}</p>
                        </div>
                        <!-- Кнопка удаления ответа -->
                        <button type="button" onclick="deleteReply(${r.id}, ${idx})" class="admin-review-reply-delete-btn flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full" title="Удалить ответ">
                            <i data-lucide="x" class="w-3 h-3"></i>
                        </button>
                    </div>
                </div>
            `).join('')}
        </div>
    ` : '';

    return `
    <div class="admin-panel-card p-3.5 mb-3 hover:border-[var(--accent)]/30">
        <div class="flex items-start justify-between mb-2">
            <div class="min-w-0">
                <span class="text-xs font-bold text-text dark:text-white truncate block">${r.name}</span>
                <span class="text-[10px] text-text-muted truncate block mt-0.5">${r.email || '-'}</span>
            </div>
            <span class="text-[10px] text-text-muted flex-shrink-0 ml-2">${r.date}</span>
        </div>
            
        <div class="flex gap-0.5 mb-2">
            ${Array(5).fill(0).map((_, i) => `<i data-lucide="star" class="w-3.5 h-3.5 ${(i < Math.floor(r.rating)) ? 'text-yellow-400 fill-current' : 'text-gray-300 dark:text-gray-600'}"></i>`).join('')}
        </div>

        <p class="text-xs text-text dark:text-white line-clamp-3 leading-relaxed mb-1">${r.text}</p>
        ${repliesHTML}

        <div class="flex gap-2 mt-3 pt-2 border-t border-gray-200/30 dark:border-white/5">
            <button type="button" onclick="openAdminReplyModal(${r.id})" class="admin-review-reply-btn flex items-center gap-1">
                <i data-lucide="reply" class="w-3 h-3"></i> Ответить
            </button>
            <button type="button" onclick="adminDeleteReview(${r.id})" class="admin-review-delete-btn ml-auto flex items-center gap-1">
                <i data-lucide="trash-2" class="w-3 h-3"></i> Удалить отзыв
            </button>
        </div>
    </div>
    `;
}).join('');
    
refreshIcons(document.getElementById('admin-tab-reviews'));
}
}

    // 4. ПОДДЕРЖКА
    refreshAdminSupport();

    switchAdminTab(options.resetTab ? 'orders' : preserveTab);
}

function changeOrderStatus(orderId, newStatus) {
const idx = state.orders.findIndex(o => o.id === orderId);
let order = null;
if (idx !== -1) {
    order = state.orders[idx];
    order.status = newStatus;
} else {
    const cIdx = state.completedOrders.findIndex(o => o.id === orderId);
    if (cIdx !== -1) {
        order = state.completedOrders[cIdx];
        state.completedOrders[cIdx].status = newStatus;
    }
}
localStorage.setItem('sweet_orders', JSON.stringify(state.orders));
localStorage.setItem('sweet_completed_orders', JSON.stringify(state.completedOrders));

if (order && typeof notifyOrderStatusChange === 'function') {
    notifyOrderStatusChange(order, newStatus);
}

// Если изменился активный заказ, обновляем блок в профиле
if (state.orders.some(o => o.id === orderId)) {
    renderProfileActiveOrders();
}
showToast(`✅ Статус изменен на "${newStatus}"`);
// Перерисовываем таблицу для обновления цветовой схемы бейджей
populateAdminDashboard();
}

// 🔑 Глобальная переменная для хранения ID отзыва
let currentAdminReplyReviewId = null;

// ✅ Открытие модалки
function openAdminReplyModal(reviewId) {
currentAdminReplyReviewId = reviewId;
document.getElementById('admin-reply-review-id').value = reviewId;
document.getElementById('admin-reply-text').value = '';
document.getElementById('admin-reply-overlay').classList.add('open');
document.getElementById('admin-reply-modal').classList.add('open');
refreshIcons(document.getElementById('admin-reply-modal'));
setTimeout(() => document.getElementById('admin-reply-text').focus(), 100);
}

// ✅ Закрытие модалки
function closeAdminReplyModal() {
document.getElementById('admin-reply-overlay').classList.remove('open');
document.getElementById('admin-reply-modal').classList.remove('open');
currentAdminReplyReviewId = null;
}

// ✅ Обработка отправки формы
function submitAdminReply(e) {
e.preventDefault();
if (!currentAdminReplyReviewId) return;

(async () => {
const text = document.getElementById('admin-reply-text').value.trim();
if (!text) return showToast('⚠️ Пожалуйста, напишите текст ответа');

const review = reviewsData.find(r => String(r.id) === String(currentAdminReplyReviewId));
if (!review) return showToast('⚠️ Отзыв не найден');

if (!review.userId && !review.email) return showToast('⚠️ У отзыва нет привязки к аккаунту');

if (!review.replies) review.replies = [];
review.replies.push({
    name: 'Администрация Bonbon',
    initials: 'АД',
    email: 'admin@bonbon.by',
    avatarType: 'initials',
    avatarSrc: '',
    color: 'from-[var(--accent-contrast)] to-purple-600',
    date: new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }),
    text: text
});

// Сохранение и обновление интерфейсов
localStorage.setItem('sweet_reviews', JSON.stringify(reviewsData));
populateAdminDashboard();
if (document.getElementById('reviews-container')) initInfiniteReviews();

await notifyReviewAuthor(review, 'Администрация Bonbon', { fromAdmin: true });
    
showToast('✅ Ответ опубликован и синхронизирован');
closeAdminReplyModal();
})();
}

// 🔄 Обновляем триггер кнопки (теперь просто открывает модалку)
function adminReplyToReview(reviewId) {
openAdminReplyModal(reviewId);
}

// ✅ Удаление отзыва администратором
function adminDeleteReview(reviewId) {
if (!confirm('Вы уверены, что хотите удалить этот отзыв и все ответы к нему?')) return;

const idx = reviewsData.findIndex(r => r.id === reviewId);
if (idx === -1) return showToast('⚠️ Отзыв не найден');

reviewsData.splice(idx, 1);
localStorage.setItem('sweet_reviews', JSON.stringify(reviewsData));
populateAdminDashboard();
if (document.getElementById('reviews-container')) initInfiniteReviews();
showToast('🗑️ Отзыв удален');
}

// ✅ Удаление отдельного ответа на отзыв
function deleteReply(reviewId, replyIdx) {
if (!confirm('Удалить этот ответ?')) return;
    
const review = reviewsData.find(r => r.id === reviewId);
if (review && review.replies && review.replies[replyIdx] !== undefined) {
    review.replies.splice(replyIdx, 1); // Удаляем только этот ответ
    localStorage.setItem('sweet_reviews', JSON.stringify(reviewsData)); // Сохраняем
        
    // Обновляем интерфейс
    populateAdminDashboard();
    if (document.getElementById('reviews-container')) initInfiniteReviews();
        
    showToast('🗑️ Ответ удален');
}
}
