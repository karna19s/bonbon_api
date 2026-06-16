// Открытие карточки товара из корзины (1:1 копия каталога)
let cachedCatalogCardWidth = 0;

function measureVisibleCatalogCardWidth() {
    const catalogPage = document.getElementById('page-catalog');
    if (!catalogPage?.classList.contains('active')) return 0;
    const card = document.querySelector('#page-catalog #catalog-grid .product-card');
    if (!card) return 0;
    const width = Math.round(card.getBoundingClientRect().width);
    return width >= 200 ? width : 0;
}

function estimateCatalogCardWidth() {
    const grid = document.getElementById('catalog-grid');
    if (grid && grid.clientWidth >= 200) {
        const cols = window.innerWidth >= 1024 ? 3 : window.innerWidth >= 768 ? 2 : 1;
        return Math.round((grid.clientWidth / cols) * 0.86);
    }
    const main = document.querySelector('main');
    const contentWidth = Math.max(320, (main?.clientWidth || window.innerWidth) - 96);
    const cols = window.innerWidth >= 1024 ? 3 : window.innerWidth >= 768 ? 2 : 1;
    return Math.round((contentWidth / cols) * 0.86);
}

function getCatalogCardWidth() {
    const measured = measureVisibleCatalogCardWidth();
    if (measured >= 200) {
        cachedCatalogCardWidth = measured;
        return measured;
    }
    if (cachedCatalogCardWidth >= 200) {
        return cachedCatalogCardWidth;
    }
    const estimated = estimateCatalogCardWidth();
    cachedCatalogCardWidth = estimated;
    return Math.max(260, estimated);
}

function openCartProductModal(cakeId) {
    closeCartProductModal();
    const cake = cakes.find(c => c.id === cakeId);
    if (!cake) return;
    const cardWidth = getCatalogCardWidth();
    const modalWidth = Math.max(320, Math.round(cardWidth * 1.3));
    const overlay = document.createElement('div');
    overlay.id = 'cart-product-overlay';
    overlay.className = 'modal-overlay open';
    overlay.onclick = closeCartProductModal;
    const modal = document.createElement('div');
    modal.id = 'cart-product-modal';
    modal.className = 'modal-box open cart-product-modal overflow-y-auto max-h-[90vh]';
    modal.style.width = `${modalWidth}px`;
    modal.style.maxWidth = '86vw';
    modal.style.minWidth = '320px';
    modal.onclick = e => e.stopPropagation();
    modal.innerHTML = `
<div class="flex justify-between items-center mb-4">
<h3 class="font-serif text-xl font-bold dark:text-white flex items-center gap-2 min-w-0">
<i data-lucide="cake-slice" class="w-5 h-5 text-[var(--accent-contrast)] flex-shrink-0"></i>
<span class="truncate">Подробнее о товаре</span>
</h3>
<button type="button" onclick="closeCartProductModal()" class="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-700 transition flex-shrink-0" aria-label="Закрыть"><i data-lucide="x" class="w-4 h-4"></i></button>
</div>
<div class="overflow-visible">${createCard(cake)}</div>`;
    document.body.appendChild(overlay);
    document.body.appendChild(modal);
    refreshIcons(modal);
    updateStockDisplays(modal);
    updateCardActions(cakeId);
}

function closeCartProductModal() {
    document.getElementById('cart-product-overlay')?.remove();
    document.getElementById('cart-product-modal')?.remove();
}

function syncCatalogCardWidthCache() {
    const measured = measureVisibleCatalogCardWidth();
    if (measured >= 200) cachedCatalogCardWidth = measured;
}

window.addEventListener('resize', syncCatalogCardWidthCache);
