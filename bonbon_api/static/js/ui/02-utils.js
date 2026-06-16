// =========================================
// 2. CORE UTILS & STOCK LOGIC
// =========================================
function tr(key, vars) {
    const lang = (typeof state !== 'undefined' && state.lang) || 'ru';
    let s = (typeof i18n !== 'undefined' && (i18n[lang]?.[key] ?? i18n.ru?.[key])) || key;
    if (vars && typeof s === 'string') {
        Object.keys(vars).forEach(k => { s = s.replace(`{${k}}`, vars[k]); });
    }
    return s;
}

const CAKE_CATEGORY_DESCRIPTIONS = {
    bento: 'Мини-торт с уникальным дизайном и начинкой.',
    classic: 'Традиционный рецепт с натуральными ингредиентами.',
    multi: 'Эффектный многоярусный торт для особого случая.',
    pastry: 'Воздушное пирожное ручной работы.',
    other: 'Авторский десерт из натуральных ингредиентов.',
    choco: 'Насыщенный вкус бельгийского шоколада в каждом кусочке.',
    berry: 'Свежие сезонные ягоды и нежный сливочный крем.',
    diet: 'ПП десерт без сахара и глютена.'
};

function truncateCardDescription(text, maxLen = 78) {
    const t = String(text || '').trim();
    if (!t) return '';
    if (t.endsWith('...')) return t;
    const firstSentence = t.match(/^[^.!?]+[.!?]/)?.[0]?.trim();
    if (firstSentence && firstSentence.length <= maxLen + 25) {
        return firstSentence.replace(/[.!?]$/, '') + '...';
    }
    if (t.length <= maxLen) return t;
    const cut = t.slice(0, maxLen);
    const sp = cut.lastIndexOf(' ');
    const base = (sp > 24 ? cut.slice(0, sp) : cut).replace(/[.,;:!?\s]+$/, '');
    return `${base}...`;
}

function buildFullComposition(desc, comp) {
    desc = (desc || '').trim();
    comp = (comp || '').trim();
    if (!desc) return comp;
    if (!comp) return desc;
    if (desc.endsWith('...') && comp.length >= desc.replace(/\.\.\.$/, '').length) return comp;
    if (desc.includes(comp)) return desc;
    if (comp.includes(desc)) return comp;
    return `${desc} ${comp}`;
}

function getCakeComposition(cake) {
    if (!cake) return '';
    const comp = typeof cake.composition === 'string' ? cake.composition.trim() : '';
    if (comp) return comp;
    const desc = typeof cake.description === 'string' ? cake.description.trim() : '';
    return desc || 'Информация о составе уточняется у кондитера.';
}

function getCakeDescription(cake) {
    if (!cake) return '';
    const stored = typeof cake.description === 'string' ? cake.description.trim() : '';
    if (stored) return truncateCardDescription(stored);
    return CAKE_CATEGORY_DESCRIPTIONS[cake.category] || 'Авторский десерт из натуральных ингредиентов.';
}

function getCakeDiscount(cake) {
    if (!cake) return 0;
    const raw = parseInt(cake.discount, 10);
    if (!Number.isFinite(raw) || raw <= 0) return 0;
    return Math.min(90, raw);
}

function getCakeFinalPrice(cake) {
    if (!cake) return 0;
    const price = Number(cake.price) || 0;
    const discount = getCakeDiscount(cake);
    if (discount <= 0) return price;
    return Math.max(0, Math.round(price * (1 - discount / 100)));
}

function formatCakePriceHtml(cake, size = 'md') {
    const finalPrice = getCakeFinalPrice(cake);
    const discount = getCakeDiscount(cake);
    const priceClass = size === 'lg'
        ? 'product-price product-price--lg'
        : size === 'sm'
            ? 'product-price product-price--sm'
            : 'product-price';
    if (discount <= 0 || finalPrice >= (Number(cake.price) || 0)) {
        return `<span class="${priceClass}"><span class="product-price__current">${finalPrice.toLocaleString()} Br</span></span>`;
    }
    return `<span class="${priceClass}">
        <span class="product-price__current">${finalPrice.toLocaleString()} Br</span>
        <span class="product-price__old">${(Number(cake.price) || 0).toLocaleString()} Br</span>
        <span class="product-price__badge">−${discount}%</span>
    </span>`;
}

function debounce(fn, ms) {
let t;
return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}
let _iconRaf = null;
function refreshIcons(root) {
    if (typeof lucide === 'undefined') return;
    const el = root && root.nodeType === 1 ? root : document;
    if (_iconRaf) cancelAnimationFrame(_iconRaf);
    _iconRaf = requestAnimationFrame(() => {
        lucide.createIcons({ root: el });
        _iconRaf = null;
    });
}

function renderProfileEmptyState({ icon, title, text = '', buttonHtml = '' }) {
    return `
    <div class="profile-empty-state">
        <div class="empty-state-icon empty-state-icon--sm mb-3">
            <i data-lucide="${icon}" class="empty-state-icon__glyph"></i>
        </div>
        <h3 class="profile-empty-state__title">${title}</h3>
        ${text ? `<p class="profile-empty-state__text">${text}</p>` : ''}
        ${buttonHtml}
    </div>`;
}

function renderAdminTabEmptyState({ icon, title, text = '' }) {
    return `<div class="admin-tab-empty-state">${renderProfileEmptyState({ icon, title, text })}</div>`;
}
function getRemainingStock(id) {
const cake = cakes.find(c => c.id === id);
if (!cake) return 0;
const cartItem = state.cart.find(i => i.id === id);
return Math.max(0, cake.stock - (cartItem ? cartItem.qty : 0));
}
function updateStockDisplays(root) {
const scope = (root && root.nodeType === 1) ? root : (document.getElementById(`page-${state.page}`) || document.querySelector('.page.active') || document);
cakes.forEach(cake => {
const rem = getRemainingStock(cake.id);
const text = rem === 0 ? tr('stock_out') : tr('stock_left', { n: rem });
const cls = `stock-display text-[11px] font-medium mb-2 transition-colors ${rem === 0 ? 'text-red-500' : rem <= 3 ? 'text-amber-500' : 'text-text-muted'}`;
scope.querySelectorAll(`.stock-display[data-cake-id="${cake.id}"]`).forEach(el => {
el.textContent = text;
el.className = cls;
});
});
}
function updateCardActions(id) {
const container = document.querySelector(`.page.active .card-actions-container[data-cake-id="${id}"]`) ||
document.querySelector(`.card-actions-container[data-cake-id="${id}"]`);
if (!container) return;
const cake = cakes.find(c => c.id === id);
const cartItem = state.cart.find(i => i.id === id);
const inCart = cartItem ? cartItem.qty : 0;
const rem = getRemainingStock(id);
const t = i18n[state.lang];
const isOutOfStock = cake.stock <= 0 || rem === 0;
if (inCart > 0) {
container.innerHTML = `<div class="flex gap-3"><div class="flex-1 flex items-center justify-between bg-[var(--accent-soft)] dark:bg-white/5 rounded-full border border-[var(--accent)]/30 px-4 py-3"><button onclick="event.stopPropagation(); changeQty(${id}, -1)" class="w-6 h-6 rounded-full bg-white dark:bg-gray-800 shadow-sm flex items-center justify-center text-text dark:text-white hover:scale-110 transition">−</button><span class="cart-qty-display text-sm font-bold text-text dark:text-white">${inCart}</span><button onclick="event.stopPropagation(); changeQty(${id}, 1)" ${rem <= 0 ? 'disabled style="opacity:0.4;cursor:not-allowed;pointer-events:none;"' : ''} class="w-6 h-6 rounded-full bg-white dark:bg-gray-800 shadow-sm flex items-center justify-center text-text dark:text-white hover:scale-110 transition">+</button></div><button onclick="event.stopPropagation(); showComposition(this, ${id})" class="px-4 py-3.5 rounded-full text-sm font-bold text-text dark:text-white bg-white/60 dark:bg-white/10 border border-gray-200/50 dark:border-gray-700/50 hover:bg-[var(--accent-soft)] hover:border-[var(--accent)] transition-all duration-300">Состав</button></div>`;
} else {
container.innerHTML = `<div class="flex gap-3"><button onclick="event.stopPropagation(); addToCart(${id})" ${isOutOfStock ? 'disabled style="opacity:0.5;cursor:not-allowed;pointer-events:none;"' : ''} class="flex-1 py-3.5 rounded-full text-sm font-bold product-card__add-btn bg-[var(--accent-contrast)] text-white border border-transparent hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 group/btn"><i data-lucide="shopping-bag" class="w-4 h-4 transition-transform group-hover/btn:rotate-12"></i>${isOutOfStock ? tr('stock_out') : t.btn_add_to_cart}</button><button onclick="event.stopPropagation(); showComposition(this, ${id})" class="px-4 py-3.5 rounded-full text-sm font-bold text-text dark:text-white bg-white/60 dark:bg-white/10 border border-gray-200/50 dark:border-gray-700/50 hover:bg-[var(--accent-soft)] hover:border-[var(--accent)] transition-all duration-300">${tr('btn_composition')}</button></div>`;
}
refreshIcons(container);
}
function switchCardImage(btn, cakeId, index) {
const card = btn.closest('.product-card'); if (!card) return;
const img1 = card.querySelector('.card-img-1');
const img2 = card.querySelector('.card-img-2');
const dots = card.querySelectorAll('.card-dot');
if (index === 0) { img1.style.opacity = '1'; img1.style.transform = 'scale(1)'; img2.style.opacity = '0'; img2.style.transform = 'scale(1.05)'; }
else { img1.style.opacity = '0'; img1.style.transform = 'scale(1.05)'; img2.style.opacity = '1'; img2.style.transform = 'scale(1)'; }
dots.forEach((dot, i) => { if (i === index) { dot.classList.remove('bg-white/40'); dot.classList.add('bg-white'); } else { dot.classList.remove('bg-white'); dot.classList.add('bg-white/40'); } });
}
function cycleCardImage(btn, cakeId, direction) {
const card = btn.closest('.product-card'); if (!card) return;
const img2 = card.querySelector('.card-img-2');
const currentIndex = (img2.style.opacity === '1') ? 1 : 0;
let nextIndex = (currentIndex + direction + 2) % 2;
switchCardImage(btn, cakeId, nextIndex);
}
function createCard(cake, showActions = true) {
const isInCart = state.cart.some(i => i.id === cake.id);
const isFav = state.favorites.includes(cake.id) && !isInCart;
const t = i18n[state.lang];

const desc = getCakeDescription(cake);
const catLabels = { bento: tr('cat_bento'), classic: tr('cat_classic'), multi: tr('cat_multi'), pastry: tr('cat_pastry'), other: tr('cat_other') };
const catLabel = catLabels[cake.category] || cake.category;
const cartItem = state.cart.find(i => i.id === cake.id);
const inCart = cartItem ? cartItem.qty : 0;
const remaining = getRemainingStock(cake.id);
const isPlusDisabled = remaining <= 0;
const isOutOfStock = cake.stock <= 0 || remaining === 0;
let actionsHtml = '';
if (showActions) {
if (inCart > 0) {
actionsHtml = `<div class="flex gap-3"><div class="flex-1 flex items-center justify-between bg-[var(--accent-soft)] dark:bg-white/5 rounded-full border border-[var(--accent)]/30 px-4 py-3"><button onclick="event.stopPropagation(); changeQty(${cake.id}, -1)" class="w-6 h-6 rounded-full bg-white dark:bg-gray-800 shadow-sm flex items-center justify-center text-text dark:text-white hover:scale-110 transition">−</button><span class="cart-qty-display text-sm font-bold text-text dark:text-white">${inCart}</span><button onclick="event.stopPropagation(); changeQty(${cake.id}, 1)" ${isPlusDisabled ? 'disabled style="opacity:0.4;cursor:not-allowed;pointer-events:none;"' : ''} class="w-6 h-6 rounded-full bg-white dark:bg-gray-800 shadow-sm flex items-center justify-center text-text dark:text-white hover:scale-110 transition">+</button></div><button onclick="event.stopPropagation(); showComposition(this, ${cake.id})" class="px-4 py-3.5 rounded-full text-sm font-bold text-text dark:text-white bg-white/60 dark:bg-white/10 border border-gray-200/50 dark:border-gray-700/50 hover:bg-[var(--accent-soft)] hover:border-[var(--accent)] transition-all duration-300">${tr('btn_composition')}</button></div>`;
} else {
actionsHtml = `<div class="flex gap-3"><button onclick="event.stopPropagation(); addToCart(${cake.id})" ${isOutOfStock ? 'disabled style="opacity:0.5;cursor:not-allowed;pointer-events:none;"' : ''} class="flex-1 py-3.5 rounded-full text-sm font-bold product-card__add-btn bg-[var(--accent-contrast)] text-white border border-transparent hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 group/btn"><i data-lucide="shopping-bag" class="w-4 h-4 transition-transform group-hover/btn:rotate-12"></i>${isOutOfStock ? tr('stock_out') : t.btn_add_to_cart}</button><button onclick="event.stopPropagation(); showComposition(this, ${cake.id})" class="px-4 py-3.5 rounded-full text-sm font-bold text-text dark:text-white bg-white/60 dark:bg-white/10 border border-gray-200/50 dark:border-gray-700/50 hover:bg-[var(--accent-soft)] hover:border-[var(--accent)] transition-all duration-300">${tr('btn_composition')}</button></div>`;
}
}
// 🔥 ИЗМЕНЕНА ВЕРСТКА: h-72 -> h-56, p-6 -> p-4, шрифты уменьшены
    return `<div class="product-card bg-white/90 dark:bg-white/[0.07] rounded-[1.5rem] border border-white/50 dark:border-white/10 group hover:border-[var(--accent)]/50 transition-all duration-500" data-cake-id="${cake.id}">
        <div class="relative h-56 img-wrap overflow-hidden">
            <img src="${cake.image}" loading="lazy" class="card-img-1 absolute inset-0 w-full h-full object-cover transition-all duration-500 opacity-100 scale-100" alt="${cake.name}">
            <img src="${cake.image2}" loading="lazy" class="card-img-2 absolute inset-0 w-full h-full object-cover transition-all duration-500 opacity-0 scale-105" alt="${cake.name}">
            ${cake.tag ? `<span class="absolute top-3 left-3 bg-white/90 dark:bg-black/50 backdrop-blur text-[9px] font-bold uppercase tracking-wide px-2 py-1 rounded-full shadow-sm text-text dark:text-white z-10">${cake.tag}</span>` : ''}
            ${getCakeDiscount(cake) > 0 ? `<span class="product-discount-badge absolute top-3 ${cake.tag ? 'left-[4.5rem]' : 'left-3'} z-10">−${getCakeDiscount(cake)}%</span>` : ''}
            <div class="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2 z-20">
                <div class="card-dot w-1.5 h-1.5 rounded-full bg-white shadow cursor-pointer hover:scale-125 transition" onclick="event.stopPropagation(); switchCardImage(this, ${cake.id}, 0)"></div>
                <div class="card-dot w-1.5 h-1.5 rounded-full bg-white/40 shadow cursor-pointer hover:bg-white hover:scale-125 transition" onclick="event.stopPropagation(); switchCardImage(this, ${cake.id}, 1)"></div>
            </div>
            <button onclick="event.stopPropagation(); toggleFavorite(${cake.id}, this)" class="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 dark:bg-black/50 backdrop-blur flex items-center justify-center z-10 transition hover:scale-110 hover:bg-white ${isFav ? 'text-red-500' : 'text-gray-400 dark:text-gray-500'}"><i data-lucide="heart" class="w-4 h-4 ${isFav ? 'fill-current' : ''}"></i></button>
            <button onclick="event.stopPropagation(); cycleCardImage(this, ${cake.id}, -1)" class="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 dark:bg-gray-800/90 backdrop-blur border border-gray-200/50 dark:border-gray-700 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-105 text-text dark:text-white z-10"><i data-lucide="chevron-left" class="w-4 h-4"></i></button>
            <button onclick="event.stopPropagation(); cycleCardImage(this, ${cake.id}, 1)" class="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 dark:bg-gray-800/90 backdrop-blur border border-gray-200/50 dark:border-gray-700 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-105 text-text dark:text-white z-10"><i data-lucide="chevron-right" class="w-4 h-4"></i></button>
        </div>
        <div class="p-4 flex flex-col">
            <h3 class="font-serif text-xl font-medium dark:text-white mb-1 leading-tight">${cake.name}</h3>
            <div class="text-xs text-text-muted dark:text-text-dark-muted mb-2 flex items-center gap-2"><span class="font-medium">${cake.weight}</span><span class="w-1 h-1 rounded-full bg-text-muted/50"></span><span class="capitalize">${catLabel}</span><span class="w-1 h-1 rounded-full bg-text-muted/50"></span><span>${cake.portions} ${tr('portions_short')}</span></div>
            <p class="product-card__desc text-xs text-text-muted/80 dark:text-text-dark-muted/80 mb-3 leading-relaxed">${desc}</p>
            <div class="stock-display text-[11px] font-medium mb-2" data-cake-id="${cake.id}"></div>
            <div class="mb-4">${formatCakePriceHtml(cake, 'lg')}</div>
            <div class="card-actions-container" data-cake-id="${cake.id}">${showActions ? actionsHtml : ''}</div>
        </div>
    </div>`;
}
