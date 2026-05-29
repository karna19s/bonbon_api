// static/js/orders.js
const Orders = {
    async list() {
        if (!Auth.isLoggedIn()) return;
        const orders = await api.get('/orders');
        this.renderHistory(orders);
    },

    async create(data) {
        // data должен содержать: delivery_type, address_id, payment_method и т.д.
        const order = await api.post('/orders', data);
        Cart.load(); // Очистить корзину (бэкенд очищает, но обновим UI)
        alert(`Заказ ${order.order.order_number} оформлен!`);
        window.location.hash = '#profile'; // Переход в профиль/историю
    },

    renderHistory(orders) {
        const container = document.getElementById('orders-history');
        if (!container) return;

        if (orders.length === 0) {
            container.innerHTML = '<p>У вас пока нет заказов</p>';
            return;
        }

        container.innerHTML = orders.map(o => `
            <div class="order-card">
                <div class="order-header">
                    <strong>#${o.order_number}</strong>
                    <span class="badge ${o.status}">${o.status}</span>
                </div>
                <div class="order-details">
                    Сумма: ${o.total_amount} Br<br>
                    Дата: ${new Date(o.created_at).toLocaleDateString()}
                </div>
            </div>
        `).join('');
    }
};