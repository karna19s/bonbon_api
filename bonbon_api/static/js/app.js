// static/js/app.js
const App = {
    async init() {
        console.log('Bonbon Reve App Initializing...');

        this.bindEvents();

        try {
            if (typeof CatalogStock !== 'undefined') {
                await CatalogStock.load();
            }
        } catch (e) {
            console.warn('Catalog stock init failed:', e);
        }

        try {
            await Auth.check();
        } catch (e) {
            console.warn('Auth check failed:', e);
        }
        if (typeof recoverAfterAuthReturn === 'function') recoverAfterAuthReturn();
        else syncUserUI(Auth.getUser());

        if (typeof Notifications !== 'undefined' && Auth.isLoggedIn()) {
            await Notifications.load();
            Notifications.render();
        }

        try {
            await Products.init();
        } catch (e) {
            console.warn('Products init failed:', e);
        }

        try {
            await Cart.load();
        } catch (e) {
            console.warn('Cart load failed:', e);
        }

        if (Auth.isLoggedIn()) {
            try {
                await Orders.list();
            } catch (e) {
                console.warn('Orders load failed:', e);
            }
        }
    },

    bindEvents() {
        const googleButtons = document.querySelectorAll('.google-login-btn');
        googleButtons.forEach(btn => {
            if (btn.dataset.bound) return;
            btn.dataset.bound = '1';
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                Auth.loginGoogle();
            });
        });

        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn && !logoutBtn.dataset.bound) {
            logoutBtn.dataset.bound = '1';
            logoutBtn.addEventListener('click', () => Auth.logout());
        }

        const checkoutBtn = document.getElementById('checkout-btn');
        if (checkoutBtn && !checkoutBtn.dataset.bound) {
            checkoutBtn.dataset.bound = '1';
            checkoutBtn.addEventListener('click', async () => {
                if (!Auth.isLoggedIn()) {
                    if (typeof showAuthRequiredToast === 'function') showAuthRequiredToast('toast_auth_checkout');
                    if (typeof openAuthModal === 'function') openAuthModal();
                    return;
                }
                const form = document.getElementById('checkout-form');
                if (form) {
                    try {
                        await Orders.create({
                            delivery_type: form.elements['delivery_type']?.value || 'delivery',
                            address_id: form.elements['address_id']?.value || null,
                            payment_method: form.elements['payment_method']?.value || 'card',
                            notes: form.elements['notes']?.value
                        });
                    } catch (err) {
                        alert('Ошибка оформления: ' + err.message);
                    }
                }
            });
        }

        const searchInput = document.getElementById('search-input');
        if (searchInput && !searchInput.dataset.bound) {
            searchInput.dataset.bound = '1';
            searchInput.addEventListener('input', (e) => {
                Products.setFilter('search', e.target.value);
            });
        }
    }
};

document.addEventListener('DOMContentLoaded', () => App.init());
