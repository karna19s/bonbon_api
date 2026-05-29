// static/js/products.js
const Products = {
    state: {
        list: [],
        categories: [],
        filters: { category: '', search: '', sort: 'default' }
    },

    async init() {
        await this.loadCategories();
        await this.load();
    },

    async loadCategories() {
        this.state.categories = await api.get('/categories');
        this.renderCategories();
    },

    async load() {
        const params = new URLSearchParams();
        if (this.state.filters.category) params.append('category', this.state.filters.category);
        if (this.state.filters.search) params.append('search', this.state.filters.search);
        if (this.state.filters.sort !== 'default') params.append('sort', this.state.filters.sort);

        const data = await api.get(`/products?${params.toString()}`);
        this.state.list = data.products;
        this.renderProducts(data.products);
    },

    renderCategories() {
        const container = document.getElementById('categories-list');
        if (!container) return;
        
        let html = `<button class="cat-btn active" data-cat="">Все десерты</button>`;
        this.state.categories.forEach(cat => {
            html += `<button class="cat-btn" data-cat="${cat.code}">${cat.name_ru}</button>`;
        });
        container.innerHTML = html;

        // Навешиваем обработчики
        container.querySelectorAll('.cat-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                container.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.state.filters.category = e.target.dataset.cat;
                this.load();
            });
        });
    },

    renderProducts(products) {
        const container = document.querySelector('.products-grid') || document.getElementById('products-container');
        if (!container) return;

        if (products.length === 0) {
            container.innerHTML = '<p class="text-center">Ничего не найдено</p>';
            return;
        }

        container.innerHTML = products.map(p => `
            <div class="product-card" data-id="${p.id}">
                <img src="${p.image_url}" alt="${p.name}" loading="lazy">
                <div class="card-body">
                    <h3>${p.name}</h3>
                    <span class="price">${p.price} Br</span>
                    <div class="actions">
                        <button class="btn-primary" onclick="Cart.add(${p.id})">В корзину</button>
                        <button class="btn-icon" onclick="Favorites.toggle(${p.id})">♡</button>
                    </div>
                </div>
            </div>
        `).join('');
    },

    setFilter(key, value) {
        this.state.filters[key] = value;
        this.load();
    }
};