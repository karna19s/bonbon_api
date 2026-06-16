// Серверные остатки каталога (общие для всех пользователей)
function applyCatalogStockMap(stocks) {
    if (!stocks || typeof stocks !== 'object' || typeof cakes === 'undefined') return;
    Object.entries(stocks).forEach(([id, stock]) => {
        const productId = parseInt(id, 10);
        const cake = cakes.find(c => c.id === productId);
        if (!cake) return;
        const n = parseInt(stock, 10);
        cake.stock = Number.isFinite(n) && n >= 0 ? n : 0;
    });
    if (typeof updateStockDisplays === 'function') updateStockDisplays();
    if (typeof updateCardActions === 'function') {
        cakes.forEach(c => updateCardActions(c.id));
    }
}

function buildCatalogStockSeedMap() {
    const stocks = {};
    if (typeof cakes === 'undefined') return stocks;
    cakes.forEach(c => { stocks[c.id] = c.stock; });
    return stocks;
}

const CatalogStock = {
    async load() {
        try {
            await api.post('/catalog/stock/seed', { stocks: buildCatalogStockSeedMap() });
            const data = await api.get('/catalog/stock');
            applyCatalogStockMap(data.stocks || {});
            return data.stocks || {};
        } catch (e) {
            console.warn('Catalog stock load failed:', e);
            return null;
        }
    },

    async adjust(items) {
        const data = await api.post('/catalog/stock/adjust', { items });
        applyCatalogStockMap(data.stocks || {});
        return data.stocks || {};
    },

    async set(productId, stock) {
        const data = await api.put(`/catalog/stock/${productId}`, { stock });
        applyCatalogStockMap({ [productId]: data.stock });
        return data.stock;
    },
};
