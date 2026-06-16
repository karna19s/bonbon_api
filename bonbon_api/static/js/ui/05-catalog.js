// =========================================
// 5. CATALOG & FILTERS
// =========================================
const CATALOG_PRICE_MAX = 300;
let catalogFilter = { search: '', priceMin: 0, priceMax: CATALOG_PRICE_MAX };
function setFilter(filter) {
state.filter = filter;
document.getElementById('category-grid').classList.add('hidden');
document.getElementById('catalog-header').classList.add('hidden');
document.getElementById('products-section').classList.remove('hidden');
showCatalogFilterBar();
    
const titles = {
    'all': tr('cat_all_title'), 'bento': tr('cat_bento_title'), 'classic': tr('cat_classic_title'), 'multi': tr('cat_multi_title'),
    'pastry': tr('cat_pastry_title'), 'other': tr('cat_other_title')
};
document.getElementById('category-title').textContent = titles[filter] || tr('catalog_title');
filterCatalog();
}
function showAllProducts() { setFilter('all'); }
function hideProducts() {
document.getElementById('products-section').classList.add('hidden');
document.getElementById('category-grid').classList.remove('hidden');
document.getElementById('catalog-header').classList.remove('hidden');
hideCatalogFilterBar();
state.filter = 'all';
}
function filterCatalog() {
const q = document.getElementById('catalog-search')?.value.toLowerCase().trim() || '';
const clearBtn = document.getElementById('catalog-search-clear');
if (clearBtn) clearBtn.classList.toggle('hidden', !q);
catalogFilter.search = q;
let filtered = cakes.filter(c => {
const matchS = !q || c.name.toLowerCase().includes(q);
const matchP = getCakeFinalPrice(c) >= catalogFilter.priceMin && getCakeFinalPrice(c) <= catalogFilter.priceMax;
const matchC = state.filter === 'all' || c.category === state.filter;
return matchS && matchP && matchC;
});
const grid = document.getElementById('catalog-grid');
const empty = document.getElementById('catalog-empty');
if (filtered.length === 0) { grid.innerHTML = ''; empty.classList.remove('hidden'); }
else { empty.classList.add('hidden'); grid.innerHTML = filtered.map(c => createCard(c)).join(''); refreshIcons(grid); updateStockDisplays(grid); }
if (typeof syncCatalogCardWidthCache === 'function') syncCatalogCardWidthCache();
}
const filterCatalogDebounced = debounce(filterCatalog, 200);
function updateCatalogPrice(val) {
const display = document.getElementById('price-display');
if (display) display.textContent = `до ${parseInt(val).toLocaleString('ru-RU')} Br`;
catalogFilter.priceMax = parseInt(val);
}
function updateCatalogPriceDebounced(val) {
updateCatalogPrice(val);
filterCatalogDebounced();
}
function showCatalogFilterBar() { const bar = document.getElementById('catalog-filter-bar'); if (bar) bar.classList.remove('hidden'); }
function hideCatalogFilterBar() {
const bar = document.getElementById('catalog-filter-bar');
if (bar) bar.classList.add('hidden');
catalogFilter = { search: '', priceMin: 0, priceMax: CATALOG_PRICE_MAX };
const sInput = document.getElementById('catalog-search');
if (sInput) { sInput.value = ''; document.getElementById('catalog-search-clear')?.classList.add('hidden'); }
const range = document.getElementById('price-range');
if (range) { range.value = CATALOG_PRICE_MAX; }
updateCatalogPrice(CATALOG_PRICE_MAX);
filterCatalog();
}
function clearCatalogSearch() {
const i = document.getElementById('catalog-search'); if(!i) return;
i.value = ''; document.getElementById('catalog-search-clear')?.classList.add('hidden');
catalogFilter.search = ''; filterCatalog(); i.focus();
}
function toggleCatalogPriceFilter() { document.getElementById('catalog-price-menu').classList.toggle('hidden'); }
document.addEventListener('click', (e) => { if (!e.target.closest('#catalog-price-menu') && !e.target.closest('[onclick*="toggleCatalogPriceFilter"]')) { document.getElementById('catalog-price-menu')?.classList.add('hidden'); } });
