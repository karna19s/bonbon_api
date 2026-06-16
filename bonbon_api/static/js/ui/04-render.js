// =========================================
// 4. RENDERING & LOGIC
// =========================================
function renderHome() {
const g = document.getElementById('home-grid');
if(g) {
g.innerHTML = cakes.slice(0,4).map(c => createCard(c)).join('');
refreshIcons(g);
updateStockDisplays(g);
}
}
function renderCatalog() {
filterCatalog();
}
function renderFavorites() {
const favCakes = cakes.filter(c => state.favorites.includes(c.id));
const grid = document.getElementById('fav-grid');
const empty = document.getElementById('fav-empty');
if(favCakes.length === 0) {
grid.innerHTML = '';
empty.classList.remove('hidden');
} else {
empty.classList.add('hidden');
grid.innerHTML = favCakes.map(c => createCard(c)).join('');
}
refreshIcons(grid);
updateStockDisplays(grid);
}
function renderCart() {
const container = document.getElementById('cart-items');
const empty = document.getElementById('cart-empty');
const wrapper = document.getElementById('cart-wrapper');
const t = i18n[state.lang];
const catLabels = { bento: tr('cat_bento'), classic: tr('cat_classic'), multi: tr('cat_multi'), pastry: tr('cat_pastry'), other: tr('cat_other') };
initCartAddressDropdown();
if (state.cart.length === 0) {
container.innerHTML = '';
empty.classList.remove('hidden');
if (wrapper) wrapper.classList.add('hidden');
return;
}
empty.classList.add('hidden');
if (wrapper) wrapper.classList.remove('hidden');
container.innerHTML = state.cart.map(item => {
const cake = cakes.find(c => c.id === item.id);
const isFav = state.favorites.includes(cake.id);
const catLabel = catLabels[cake.category] || cake.category;
return `
<div class="cart-item-card flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-white/90 dark:bg-white/[0.07] backdrop-blur-xl p-4 rounded-2xl border border-white/50 dark:border-white/10 hover:border-[var(--accent)]/50 transition-all duration-500 group/item">
<!-- Картинка -->
<div class="relative flex-shrink-0 group/img img-wrap rounded-xl overflow-hidden">
<img src="${cake.image}" onclick="openCartProductModal(${cake.id})"
class="w-28 h-28 rounded-xl object-cover cursor-pointer hover:scale-105 transition-transform duration-500"
alt="${cake.name}">
<!-- Индикатор просмотра (появляется при наведении) -->
<div class="absolute inset-0 flex items-center justify-center bg-black/10 dark:bg-black/30 rounded-xl opacity-0 group-hover/img:opacity-100 transition-all duration-300 pointer-events-none">
<div class="w-10 h-10 rounded-full bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm flex items-center justify-center shadow-lg transform scale-75 group-hover/img:scale-100 transition-transform duration-300">
<i data-lucide="eye" class="w-5 h-5 text-text dark:text-white"></i>
</div>
</div>
${cake.tag ? `<span class="absolute top-2 left-2 bg-white/90 dark:bg-black/60 backdrop-blur text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shadow-sm text-text dark:text-white">${cake.tag}</span>` : ''}
</div>
<!-- Информация -->
<div class="flex-1 min-w-0 w-full sm:w-auto">
<h4 class="font-serif font-medium dark:text-white text-lg leading-tight truncate">${cake.name}</h4>
<div class="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-text-muted dark:text-text-dark-muted">
<span class="inline-flex items-center gap-1"><i data-lucide="scale" class="w-3 h-3"></i>${cake.weight}</span>
<span class="w-1 h-1 rounded-full bg-text-muted/30"></span>
<span class="inline-flex items-center gap-1"><i data-lucide="layers" class="w-3 h-3"></i>${cake.portions} ${tr('portions_short')}</span>
<span class="w-1 h-1 rounded-full bg-text-muted/30"></span>
<span class="inline-flex items-center gap-1"><i data-lucide="tag" class="w-3 h-3"></i>${catLabel}</span>
</div>
<div class="mt-2">${formatCakePriceHtml(cake, 'md')}</div>
</div>
<!-- Кнопки +/- -->
<div class="cart-qty-control flex items-center gap-1.5 bg-gray-100/80 dark:bg-white/5 rounded-xl p-1.5 flex-shrink-0">
<button onclick="changeQty(${item.id}, -1)"
class="w-8 h-8 flex items-center justify-center rounded-lg bg-white dark:bg-gray-700 border border-gray-200/60 dark:border-gray-600/50 text-text dark:text-text-dark hover:bg-gray-50 dark:hover:bg-gray-600 hover:border-gray-300 dark:hover:border-gray-500 active:scale-95 transition-all duration-150 font-medium text-sm select-none">−</button>
<span class="w-9 text-center font-semibold text-sm dark:text-white select-none">${item.qty}</span>
<button onclick="changeQty(${item.id}, 1)"
class="w-8 h-8 flex items-center justify-center rounded-lg bg-white dark:bg-gray-700 border border-gray-200/60 dark:border-gray-600/50 text-text dark:text-text-dark hover:bg-gray-50 dark:hover:bg-gray-600 hover:border-gray-300 dark:hover:border-gray-500 active:scale-95 transition-all duration-150 font-medium text-sm select-none">+</button>
</div>
<!-- Группа кнопок действий -->
<div class="flex flex-col gap-2 pl-2 border-l border-gray-200/50 dark:border-gray-700/50 flex-shrink-0">
<button onclick="toggleFavoriteInCart(${cake.id})"
class="w-9 h-9 flex items-center justify-center rounded-lg border border-transparent ${isFav ? 'text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20' : 'text-text-muted/40 hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10'} active:scale-90 transition-all duration-200">
<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="transition-all duration-200 ${isFav ? 'scale-110' : ''}"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
</button>
<button onclick="removeFromCart(${item.id})"
class="w-9 h-9 flex items-center justify-center rounded-lg border border-transparent text-text-muted/60 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:border-red-200/60 dark:hover:border-red-700/40 active:scale-90 transition-all duration-200">
<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
</button>
</div>
</div>`;
}).join('');
updateCartTotals();
refreshIcons(container);
updateCartAddressSelector();
switchDeliveryType(state.deliveryType || 'delivery');
}

function closeCartAddressMenu() {
    const menu = document.getElementById('cart-address-menu');
    const trigger = document.getElementById('cart-address-trigger');
    const dropdown = document.getElementById('cart-address-dropdown');
    if (menu) {
        menu.classList.add('hidden');
        menu.style.position = '';
        menu.style.left = '';
        menu.style.top = '';
        menu.style.width = '';
        menu.style.right = '';
        menu.style.zIndex = '';
        if (dropdown && menu.parentElement === document.body) {
            dropdown.appendChild(menu);
        }
    }
    if (trigger) {
        trigger.setAttribute('aria-expanded', 'false');
    }
}

function toggleCartAddressMenu() {
    const menu = document.getElementById('cart-address-menu');
    const trigger = document.getElementById('cart-address-trigger');
    const dropdown = document.getElementById('cart-address-dropdown');
    if (!menu || !trigger) return;
    if (!menu.classList.contains('hidden')) {
        closeCartAddressMenu();
        return;
    }
    if (dropdown && menu.parentElement !== document.body) {
        document.body.appendChild(menu);
    }
    const rect = trigger.getBoundingClientRect();
    menu.style.position = 'fixed';
    menu.style.left = `${rect.left}px`;
    menu.style.top = `${rect.bottom + 6}px`;
    menu.style.width = `${Math.max(rect.width, 220)}px`;
    menu.style.right = 'auto';
    menu.style.zIndex = '9999';
    menu.classList.remove('hidden');
    trigger.setAttribute('aria-expanded', 'true');
}

function syncCartAddressUI(value) {
    const select = document.getElementById('cart-address-select');
    const triggerText = document.getElementById('cart-address-trigger-text');
    if (select) select.value = value;
    if (triggerText) {
        if (value === '' || value === null || value === undefined) {
            triggerText.textContent = tr('cart_address_ph');
            triggerText.className = 'flex-1 min-w-0 truncate text-text-muted';
        } else {
            const addr = state.addresses[parseInt(value, 10)];
            if (addr) {
                triggerText.textContent = `${addr.label} - ${addr.fullAddress}`;
                triggerText.className = 'flex-1 min-w-0 truncate text-text dark:text-white';
            }
        }
    }
    document.querySelectorAll('.cart-address-option').forEach(btn => {
        btn.classList.toggle('is-selected', btn.dataset.value === String(value));
    });
}

let cartAddressDropdownReady = false;
function initCartAddressDropdown() {
    if (cartAddressDropdownReady) return;
    cartAddressDropdownReady = true;
    document.addEventListener('click', (e) => {
        const dropdown = document.getElementById('cart-address-dropdown');
        const menu = document.getElementById('cart-address-menu');
        if (!dropdown || !menu || menu.classList.contains('hidden')) return;
        if (dropdown.contains(e.target) || menu.contains(e.target)) return;
        closeCartAddressMenu();
    });
    window.addEventListener('resize', closeCartAddressMenu);
    document.getElementById('cart-items')?.addEventListener('scroll', closeCartAddressMenu, { passive: true });
}

function updateCartAddressSelector() {
    initCartAddressDropdown();
    closeCartAddressMenu();
    const select = document.getElementById('cart-address-select');
    if (!select) return;

    const savedValue = select.value;
    select.innerHTML = `<option value="">${tr('cart_address_ph')}</option>`;

    state.addresses.forEach((addr, i) => {
        const opt = document.createElement('option');
        opt.value = i;
        opt.textContent = `${addr.label} - ${addr.fullAddress}`;
        select.appendChild(opt);
    });

    const menu = document.getElementById('cart-address-menu');
    if (menu) {
        menu.innerHTML = '';
        if (state.addresses.length === 0) {
            menu.innerHTML = `<div class="px-3 py-2.5 text-[11px] text-text-muted text-center leading-snug">${tr('cart_address_empty')}</div>`;
        } else {
            state.addresses.forEach((addr, i) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'cart-address-option w-full text-left rounded-lg px-3 py-2.5 transition-all duration-200 border border-transparent hover:bg-[var(--accent)]/10 hover:border-[var(--accent)]/20';
                btn.dataset.value = String(i);
                btn.setAttribute('role', 'option');
                btn.innerHTML = `<span class="block text-[11px] font-bold text-[var(--accent-contrast)]">${addr.label}</span><span class="block text-[10px] text-text-muted dark:text-white/70 mt-0.5 leading-snug">${addr.fullAddress}</span>`;
                btn.onclick = (e) => {
                    e.stopPropagation();
                    syncCartAddressUI(String(i));
                    closeCartAddressMenu();
                    updateCartTimeStatuses();
                };
                menu.appendChild(btn);
            });
        }
    }

    if (savedValue !== '' && state.addresses[parseInt(savedValue, 10)]) {
        syncCartAddressUI(savedValue);
    } else {
        syncCartAddressUI('');
    }
    updateCartTimeStatuses();

    const dropdown = document.getElementById('cart-address-dropdown');
    if (dropdown) refreshIcons(dropdown);
}

function switchDeliveryType(type) {
    state.deliveryType = type; // ✅ Сохраняем активную вкладку в состоянии

    const btnDelivery = document.getElementById('tab-delivery');
    const btnPickup = document.getElementById('tab-pickup');
    const blockDelivery = document.getElementById('cart-delivery-block');
    const blockPickup = document.getElementById('cart-pickup-block');
    const paymentBlock = document.getElementById('payment-block'); // ✅ Получаем блок оплаты
        
    const activeClass = "flex-1 py-2 rounded-lg text-xs font-bold transition-all duration-200 shadow-sm text-[var(--accent-contrast)] bg-white dark:bg-white/10 flex items-center justify-center gap-1.5";
    const inactiveClass = "flex-1 py-2 rounded-lg text-xs font-bold transition-all duration-200 text-text-muted hover:text-text flex items-center justify-center gap-1.5";

    if (type === 'delivery') {
        btnDelivery.className = activeClass;
        btnPickup.className = inactiveClass;
            
        blockDelivery.classList.remove('opacity-0', 'pointer-events-none');
        blockDelivery.classList.add('opacity-100', 'pointer-events-auto');
            
        blockPickup.classList.remove('opacity-100', 'pointer-events-auto');
        blockPickup.classList.add('opacity-0', 'pointer-events-none');

        // ✅ Показываем способы оплаты
        if (paymentBlock) paymentBlock.classList.remove('hidden');
        document.querySelectorAll('#payment-block input[name="payment_method"]').forEach(r => { r.checked = false; });
    } else {
        btnDelivery.className = inactiveClass;
        btnPickup.className = activeClass;
            
        blockDelivery.classList.remove('opacity-100', 'pointer-events-auto');
        blockDelivery.classList.add('opacity-0', 'pointer-events-none');
            
        blockPickup.classList.remove('opacity-0', 'pointer-events-none');
        blockPickup.classList.add('opacity-100', 'pointer-events-auto');

        // ✅ Скрываем способы оплаты
        if (paymentBlock) paymentBlock.classList.add('hidden');
    }
        
    updateCartTotals();
    updateCartTimeStatuses();
}

function updateCartTimeStatuses() {
    const now = typeof getMoscowTime === 'function' ? new Date(getMoscowTime()) : new Date();
    const currentMins = now.getHours() * 60 + now.getMinutes();

    // 🔒 САМОВЫВОЗ - ежедневно 10:00-22:00 (как на странице «Контакты»)
    const pickupText = document.getElementById('pickup-schedule-text');
    const pickupCard = document.getElementById('pickup-schedule-card');
    const pickupSummary = document.getElementById('pickup-summary');
    if (pickupText && pickupCard && pickupSummary) {
        const openMins = 600;
        const closeMins = 1320;
        const isOpen = currentMins >= openMins && currentMins < closeMins;
        const closeTime = '22:00';

        pickupText.innerHTML = `<div>${tr('pickup_hours')}</div><div class="text-[10px] text-text-muted font-normal mt-1">${tr('pickup_no_days_off')}</div>`;
        pickupSummary.textContent = isOpen ? tr('pickup_open_today', { time: closeTime }) : tr('pickup_closed_today');

        if (isOpen) pickupCard.classList.add('border-[var(--accent-contrast)]', 'bg-[var(--accent)]/10');
        else pickupCard.classList.remove('border-[var(--accent-contrast)]', 'bg-[var(--accent)]/10');
    }

    // 📦 ДОСТАВКА (Компактные ячейки)
    const slotsContainer = document.getElementById('delivery-time-slots');
    if (!slotsContainer) return;

    slotsContainer.innerHTML = '';
    if (!state.deliveryTime) state.deliveryTime = '';

    const slots = [
    { start: 600, end: 780, label: '10:00 - 13:00' },
    { start: 780, end: 960, label: '13:00 - 16:00' },
    { start: 960, end: 1140, label: '16:00 - 19:00' },
    { start: 1140, end: 1320, label: '19:00 - 22:00' }
];

    const baseClass = 'cart-time-slot py-1 px-1 text-center text-xs leading-snug font-medium transition-colors duration-200 bg-transparent border-0 shadow-none';
    const inactiveClass = `${baseClass} text-text-muted dark:text-white/80 hover:text-[var(--accent-contrast)]`;
    const activeClass = `${baseClass} text-[var(--accent-contrast)] font-semibold`;
    const pastClass = `${baseClass} text-gray-400 dark:text-gray-500 cursor-not-allowed opacity-50 line-through pointer-events-none`;

    slots.forEach(slot => {
        const isPast = currentMins >= slot.end;
        const isSelected = state.deliveryTime === slot.label;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = isPast ? pastClass : (isSelected ? activeClass : inactiveClass);
        btn.textContent = slot.label;
        btn.disabled = isPast;

        if (!isPast) {
            btn.onclick = () => {
                Array.from(slotsContainer.children).forEach(child => {
                    if (!child.disabled) child.className = inactiveClass;
                });
                btn.className = activeClass;
                state.deliveryTime = slot.label;

                const infoEl = document.getElementById('delivery-selected-info');
                if (infoEl) infoEl.textContent = slot.label;
            };
        }
        slotsContainer.appendChild(btn);
    });
}

function renderProfileAddresses() {
    const list = document.getElementById('address-list');
    const emptyState = document.getElementById('address-empty-state');
    if (!list || !emptyState) return;

    // Удаляем только карточки адресов, не трогая emptyState
    list.querySelectorAll('.p-3.rounded-xl').forEach(el => el.remove());

    if (state.addresses.length === 0) {
        emptyState.classList.remove('hidden');
        refreshIcons(emptyState);
        return;
    }
    emptyState.classList.add('hidden');

    state.addresses.forEach(addr => {
        let iconName = 'map-pin';
        const l = addr.label.toLowerCase();
        if (l.includes('дом') || l.includes('home') || l.includes('дача')) iconName = 'home';
        else if (l.includes('офис') || l.includes('office') || l.includes('работа')) iconName = 'building';

        const card = document.createElement('div');
        card.className = 'profile-address-card p-3 rounded-xl bg-white/60 dark:bg-white/5 border border-gray-200/50 dark:border-gray-700/50 hover:border-[var(--accent)]/50 transition group animate-fade-in-up';
        card.innerHTML = `
            <div class="flex justify-between items-center gap-2">
                <div class="min-w-0 flex-1">
                    <div class="flex items-center gap-2 mb-1 min-w-0">
                        <i data-lucide="${iconName}" class="w-4 h-4 flex-shrink-0 text-text-muted group-hover:text-[var(--accent-contrast)] transition"></i>
                        <div class="font-semibold dark:text-white truncate">${addr.label}</div>
                    </div>
                    <div class="profile-address-card__address text-sm text-text-muted" title="${addr.fullAddress.replace(/"/g, '&quot;')}">${addr.fullAddress}</div>
                </div>
                <div class="flex items-center gap-2 flex-shrink-0">
                    <button onclick="editAddress(this)" class="text-text-muted hover:text-[var(--accent-contrast)] transition p-1" title="Редактировать"><i data-lucide="pencil" class="w-4 h-4"></i></button>
                    <button onclick="deleteAddress(this)" class="text-text-muted hover:text-red-500 transition p-1" title="Удалить"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                </div>
            </div>`;
        list.appendChild(card);
    });
    refreshIcons(list);
    updateCartAddressSelector();
}
