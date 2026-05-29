// static/js/cart.js
const Cart = {
    state: { items: [], total: 0 },

    async load() {
        if (!Auth.isLoggedIn()) {
            this.renderEmpty();
            return;
        }
        this.state.items = await api.get('/cart');
        this.calculateTotal();
        this.render();
    },

    async add(productId, quantity = 1) {
        await api.post('/cart', { product_id: productId, quantity });
        this.load();
        // Можно добавить уведомление
        alert('Товар добавлен в корзину'); 
    },

    async update(itemId, quantity) {
        if (quantity <= 0) {
            await api.del(`/cart/${itemId}`);
        } else {
            await api.put(`/cart/${itemId}`, { quantity });
        }
        this.load();
    },

    async remove(itemId) {
        await api.del(`/cart/${itemId}`);
        this.load();
    },

    calculateTotal() {
        this.state.total = this.state.items.reduce((sum, item) => {
            return sum + (item.product.price * item.quantity);
        }, 0);
    },

    render() {
        const container = document.querySelector('.cart-items') || document.getElementById('cart-list');
        const totalEl = document.getElementById('cart-total-price');
        
        if (!container) return;

        if (this.state.items.length === 0) {
            this.renderEmpty();
            return;
        }

        container.innerHTML = this.state.items.map(item => `
            <div class="cart-item">
                <img src="${item.product.image_url}" width="50">
                <div class="info">
                    <h4>${item.product.name}</h4>
                    <div>${item.product.price} Br x ${item.quantity}</div>
                </div>
                <div class="controls">
                    <button onclick="Cart.update(${item.id}, ${item.quantity - 1})">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="Cart.update(${item.id}, ${item.quantity + 1})">+</button>
                    <button class="remove-btn" onclick="Cart.remove(${item.id})">×</button>
                </div>
            </div>
        `).join('');

        if (totalEl) totalEl.textContent = `${this.state.total.toFixed(2)} Br`;
    },

    renderEmpty() {
        const container = document.querySelector('.cart-items') || document.getElementById('cart-list');
        if (container) container.innerHTML = '<p class="text-center">Корзина пуста</p>';
    }
};