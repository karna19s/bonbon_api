// static/js/notifications.js
const NOTIF_STYLES = {
    login: { bg: '#E0E7FF', color: '#4338CA' },
    order_placed: { bg: '#DCFCE7', color: '#16A34A' },
    order_status: { bg: '#FEF3C7', color: '#D97706' },
    review_reply: { bg: '#EDE9FE', color: '#7C3AED' },
    support: { bg: '#DBEAFE', color: '#2563EB' },
    stock: { bg: '#FCE7F3', color: '#DB2777' },
    product_new: { bg: '#D1FAE5', color: '#059669' },
    discount: { bg: '#FEE2E2', color: '#DC2626' },
    bonus: { bg: '#FEF9C3', color: '#CA8A04' },
    general: { bg: '#F3F4F6', color: '#6B7280' },
};

const Notifications = {
    list: [],

    async load() {
        if (typeof Auth === 'undefined' || !Auth.isLoggedIn()) {
            this.list = [];
            return [];
        }
        try {
            this.list = await api.get('/notifications');
        } catch (e) {
            console.warn('Notifications load failed:', e);
            this.list = [];
        }
        return this.list;
    },

    async dispatch({ category, title, message, target_email, related_order_id, related_product_id, related_review_id }) {
        if (typeof Auth === 'undefined' || !Auth.isLoggedIn()) return null;
        try {
            const row = await api.post('/notifications/dispatch', {
                category: category || 'general',
                title,
                message,
                target_email: target_email || undefined,
                related_order_id,
                related_product_id,
                related_review_id,
            });
            await this.load();
            this.render();
            return row;
        } catch (e) {
            console.warn('Notification dispatch failed:', e);
            return null;
        }
    },

    async pushEvent(category, title, message, meta = {}) {
        return this.dispatch({ category, title, message, ...meta });
    },

    parseTime(iso) {
        if (!iso) return null;
        const s = String(iso);
        const isIsoDateTime = /^\d{4}-\d{2}-\d{2}T/.test(s);
        const hasTimezone = /[Zz]$|[+-]\d{2}:\d{2}$/.test(s);
        if (isIsoDateTime && !hasTimezone) {
            return new Date(s + 'Z');
        }
        return new Date(s);
    },

    formatTime(iso) {
        if (!iso) return '';
        const date = this.parseTime(iso);
        if (!date || Number.isNaN(date.getTime())) return '';
        const now = new Date();
        const diffMs = now - date;
        if (diffMs < 0) return 'только что';
        const diffSec = Math.floor(diffMs / 1000);
        if (diffSec < 10) return 'только что';
        if (diffSec < 60) return `${diffSec} сек назад`;
        const diffMin = Math.floor(diffSec / 60);
        if (diffMin < 60) return `${diffMin} мин назад`;
        const diffH = Math.floor(diffMin / 60);
        if (diffH < 24) return `${diffH} ч назад`;
        const diffD = Math.floor(diffH / 24);
        if (diffD === 1) return 'Вчера';
        if (diffD < 7) return `${diffD} дн назад`;
        return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
    },

    _timeTicker: null,

    updateTimes() {
        document.querySelectorAll('.notif-time[data-created-at]').forEach(el => {
            const iso = el.dataset.createdAt;
            const textEl = el.querySelector('.notif-time-text');
            if (!iso || !textEl) return;
            textEl.textContent = this.formatTime(iso);
        });
    },

    startTimeTicker() {
        this.stopTimeTicker();
        this.updateTimes();
        if (!document.querySelector('.notif-time[data-created-at]')) return;
        this._timeTicker = setInterval(() => this.updateTimes(), 15000);
    },

    stopTimeTicker() {
        if (this._timeTicker) {
            clearInterval(this._timeTicker);
            this._timeTicker = null;
        }
    },

    resolveProductId(n) {
        if (n?.related_product_id) return Number(n.related_product_id);
        if (typeof cakes === 'undefined') return null;
        const m = (n.message || '').match(/«([^»]+)»/);
        if (!m) return null;
        const cake = cakes.find(c => c.name === m[1]);
        return cake ? cake.id : null;
    },

    isCatalogNotif(n) {
        return ['stock', 'product_new', 'discount'].includes(n?.category);
    },

    formatMessage(message) {
        return String(message || '').replace(/\s*\[#rid:\d+\]\s*$/, '');
    },

    resolveReviewId(n) {
        const m = (n?.message || '').match(/\[#rid:(\d+)\]/);
        if (m) return Number(m[1]);

        if (typeof reviewsData !== 'undefined' && n?.related_review_id != null) {
            const byId = reviewsData.find(r => String(r.id) === String(n.related_review_id));
            if (byId) return byId.id;
        }

        if (typeof Auth !== 'undefined' && Auth.isLoggedIn() && typeof reviewsData !== 'undefined') {
            const u = Auth.getUser();
            const email = (u?.email || '').toLowerCase();
            const matches = reviewsData.filter(r =>
                (r.replies?.length > 0) && (
                    (u?.id != null && String(r.userId) === String(u.id)) ||
                    (email && (r.email || '').toLowerCase() === email)
                )
            );
            if (matches.length === 1) return matches[0].id;
            if (matches.length > 1) return matches[matches.length - 1].id;
        }

        return null;
    },

    navigateToReview(n) {
        const reviewId = this.resolveReviewId(n);
        if (reviewId == null) return false;

        if (typeof closeNotifications === 'function') closeNotifications();
        if (typeof closeAllNotifications === 'function') closeAllNotifications();

        if (typeof openReviewById === 'function') {
            return openReviewById(reviewId);
        }
        return false;
    },

    navigateToCatalogProduct(productId) {
        const id = Number(productId);
        const cake = typeof cakes !== 'undefined' ? cakes.find(c => c.id === id) : null;
        if (!cake) return false;

        if (typeof closeNotifications === 'function') closeNotifications();
        if (typeof closeAllNotifications === 'function') closeAllNotifications();

        if (typeof state !== 'undefined') state.filter = 'all';
        if (typeof catalogFilter !== 'undefined') {
            catalogFilter.search = '';
            catalogFilter.priceMin = 0;
            catalogFilter.priceMax = typeof CATALOG_PRICE_MAX !== 'undefined' ? CATALOG_PRICE_MAX : 300;
        }

        const searchInput = document.getElementById('catalog-search');
        if (searchInput) searchInput.value = '';
        document.getElementById('catalog-search-clear')?.classList.add('hidden');

        const priceRange = document.getElementById('price-range');
        if (priceRange && typeof CATALOG_PRICE_MAX !== 'undefined') {
            priceRange.value = CATALOG_PRICE_MAX;
            if (typeof updateCatalogPrice === 'function') updateCatalogPrice(CATALOG_PRICE_MAX);
        }

        document.getElementById('category-grid')?.classList.add('hidden');
        document.getElementById('catalog-header')?.classList.add('hidden');
        document.getElementById('products-section')?.classList.remove('hidden');
        if (typeof showCatalogFilterBar === 'function') showCatalogFilterBar();

        if (typeof router === 'function') router('catalog');
        else if (typeof filterCatalog === 'function') filterCatalog();

        const scrollToCard = () => {
            const card = document.querySelector(`.product-card[data-cake-id="${id}"]`);
            if (!card) return false;
            card.scrollIntoView({ behavior: 'smooth', block: 'center' });
            card.classList.add('notif-highlight');
            setTimeout(() => card.classList.remove('notif-highlight'), 2500);
            return true;
        };

        setTimeout(() => {
            if (!scrollToCard()) {
                if (typeof filterCatalog === 'function') filterCatalog();
                setTimeout(scrollToCard, 120);
            }
        }, 120);

        return true;
    },

    handleNavigation(n) {
        if (!n) return false;
        if (n.category === 'review_reply') {
            return this.navigateToReview(n);
        }
        if (this.isCatalogNotif(n)) {
            const productId = this.resolveProductId(n);
            if (productId) return this.navigateToCatalogProduct(productId);
        }
        return false;
    },

    renderItem(n) {
        const style = NOTIF_STYLES[n.category] || NOTIF_STYLES.general;
        const icon = n.icon || 'bell';
        const unread = !n.is_read;
        const unreadCls = unread ? ' unread' : ' hover:bg-gray-50 dark:hover:bg-white/5';
        const titleCls = unread
            ? 'notif-title text-sm font-semibold text-text dark:text-white leading-tight mb-1'
            : 'notif-title text-sm font-medium text-text dark:text-white leading-tight mb-1';
        const dotHtml = unread
            ? '<span class="notif-unread-dot w-2 h-2 rounded-full bg-[var(--accent-contrast)] flex-shrink-0"></span>'
            : '';

        return `
            <div class="notif-item group flex items-start gap-3 p-3 rounded-xl transition cursor-pointer${unreadCls}"
                data-notif-id="${n.id}"
                data-notif-category="${n.category || 'general'}"
                data-product-id="${this.resolveProductId(n) || ''}"
                data-review-id="${this.resolveReviewId(n) ?? ''}"
                onclick="Notifications.onItemClick(this)">
                <div class="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm" style="background:${style.bg};color:${style.color};">
                    <i data-lucide="${icon}" class="w-4 h-4"></i>
                </div>
                <div class="flex-1 min-w-0">
                    <div class="${titleCls}">${n.title}</div>
                    <div class="text-xs text-text-muted leading-snug mb-1">${this.formatMessage(n.message)}</div>
                    <div class="notif-time text-xs text-text-muted flex items-center gap-1" data-created-at="${n.created_at || ''}">
                        ${dotHtml}<span class="notif-time-text">${this.formatTime(n.created_at)}</span>
                    </div>
                </div>
            </div>`;
    },

    render() {
        const container = document.getElementById('notif-items');
        const footer = document.getElementById('notif-dropdown-footer');
        const dropdown = document.getElementById('notif-dropdown');
        if (!container) return;

        if (typeof canShowNotifications === 'function' && !canShowNotifications()) {
            container.innerHTML = '';
            this.stopTimeTicker();
            if (footer) footer.classList.add('hidden');
            if (typeof updateNotificationsState === 'function') updateNotificationsState();
            if (typeof updateNotificationBadge === 'function') updateNotificationBadge();
            return;
        }

        if (footer) footer.classList.toggle('hidden', this.list.length === 0);

        if (this.list.length === 0) {
            container.innerHTML = '';
            this.stopTimeTicker();
        } else {
            container.innerHTML = this.list.map(n => this.renderItem(n)).join('');
            if (dropdown && typeof refreshIcons === 'function') refreshIcons(dropdown);
            this.startTimeTicker();
        }

        if (typeof applyNotifFilters === 'function') applyNotifFilters();
        else if (typeof updateNotificationsState === 'function') updateNotificationsState();
        if (typeof updateNotificationBadge === 'function') updateNotificationBadge();
    },

    async onItemClick(el) {
        const id = el?.dataset?.notifId;
        if (!id) return;
        const item = this.list.find(n => String(n.id) === String(id));

        if (el.classList.contains('unread')) {
            try {
                await api.post(`/notifications/${id}/read`, {});
                el.classList.remove('unread');
                if (typeof resetNotifStyle === 'function') resetNotifStyle(el);
                if (item) item.is_read = true;
                if (typeof checkUnreadStatus === 'function') checkUnreadStatus();
            } catch (e) {
                console.warn('Mark read failed:', e);
            }
        }

        if (item) this.handleNavigation(item);
    },

    async markAllRead() {
        if (typeof Auth === 'undefined' || !Auth.isLoggedIn()) return;
        try {
            await api.post('/notifications/read-all', {});
            this.list.forEach(n => { n.is_read = true; });
            this.render();
        } catch (e) {
            console.warn('Mark all read failed:', e);
        }
    },

    async clearAll() {
        if (typeof Auth === 'undefined' || !Auth.isLoggedIn()) return;
        try {
            await api.del('/notifications/clear');
            this.list = [];
            this.render();
        } catch (e) {
            console.warn('Clear notifications failed:', e);
        }
    },
};

async function refreshNotificationsUI() {
    if (typeof Notifications === 'undefined' || typeof Auth === 'undefined' || !Auth.isLoggedIn()) return;
    await Notifications.load();
    Notifications.render();
}

async function notifyBonusEvents({ deduct = 0, accrual = 0, orderId = '' }) {
    if (typeof Notifications === 'undefined' || typeof Auth === 'undefined' || !Auth.isLoggedIn()) return;
    const tasks = [];
    if (deduct > 0) {
        tasks.push(Notifications.dispatch({
            category: 'bonus',
            title: 'Бонусы списаны',
            message: `−${deduct} Br списано при оплате заказа ${orderId}.`,
        }));
    }
    if (accrual > 0) {
        tasks.push(Notifications.dispatch({
            category: 'bonus',
            title: 'Бонусы начислены',
            message: `+${accrual} Br начислено за заказ ${orderId}.`,
        }));
    }
    if (!tasks.length) return;
    await Promise.all(tasks);
    await refreshNotificationsUI();
}

async function notifyOrderStatusChange(order, newStatus) {
    if (typeof Notifications === 'undefined' || typeof Auth === 'undefined' || !Auth.isLoggedIn()) return;
    if (!order) return;

    const payload = {
        order_id: String(order.id || order.order_number || ''),
        status: newStatus,
    };
    if (order.customerEmail) payload.target_email = order.customerEmail;

    try {
        await api.post('/notifications/order-status', payload);
        await refreshNotificationsUI();
    } catch (e) {
        console.warn('Order status notification failed:', e);
        await Notifications.dispatch({
            category: 'order_status',
            title: 'Статус заказа изменён',
            message: `Заказ ${payload.order_id}: ${newStatus}`,
            target_email: order.customerEmail || undefined,
        });
        await refreshNotificationsUI();
    }
}

async function notifyCatalogEvent(payload) {
    if (typeof Auth === 'undefined' || !Auth.isLoggedIn()) return;
    try {
        await api.post('/notifications/catalog-event', payload);
        await refreshNotificationsUI();
    } catch (e) {
        console.warn('Catalog notification failed:', e);
    }
}

async function notifyReviewAuthor(review, replyName, options = {}) {
    const fromAdmin = !!options.fromAdmin;
    if (!review?.email && review?.userId == null) return;

    if (!fromAdmin) {
        const myEmail = typeof Auth !== 'undefined' && Auth.isLoggedIn() ? (Auth.getUser()?.email || '') : '';
        if (myEmail && review.email && review.email.toLowerCase() === myEmail.toLowerCase()) return;
        if (typeof Auth === 'undefined' || !Auth.isLoggedIn()) return;
    }

    const payload = {
        reply_name: replyName || 'Пользователь',
        from_admin: fromAdmin,
    };
    if (review.email) payload.target_email = review.email;
    if (review.userId != null && review.userId !== '') payload.target_user_id = review.userId;
    if (review.id != null && review.id !== '') payload.local_review_id = review.id;
    if (fromAdmin) payload.admin_key = 'admin';

    const requestOptions = fromAdmin ? { skipAuth: true } : {};

    try {
        const res = await api.post('/notifications/review-reply', payload, requestOptions);
        if (res?.id && typeof Auth !== 'undefined' && Auth.isLoggedIn()) {
            const myEmail = (Auth.getUser()?.email || '').toLowerCase();
            const targetEmail = (review.email || '').toLowerCase();
            if (myEmail && targetEmail && myEmail === targetEmail) {
                await refreshNotificationsUI();
            }
        }
        return res;
    } catch (e) {
        if (fromAdmin && typeof showToast === 'function') {
            if (e.status === 404) {
                showToast('⚠️ Автор отзыва не зарегистрирован на сайте');
            } else {
                showToast('⚠️ Не удалось отправить уведомление автору');
            }
        }
        console.warn('Review reply notification failed:', e);
        return null;
    }
}

async function notifyStockBack(productId, productName) {
    if (typeof Auth === 'undefined' || !Auth.isLoggedIn() || typeof Notifications === 'undefined') return;
    const favIds = (typeof state !== 'undefined' && state.favorites) ? state.favorites : [];

    let synced = false;
    try {
        await api.post(`/products/${productId}/stock-back`, {});
        synced = true;
    } catch (_) {
        if (favIds.includes(productId)) {
            try {
                await api.post('/products/stock-back-by-name', {
                    product_id: productId,
                    product_name: productName,
                    favorite_ids: favIds,
                });
                synced = true;
            } catch (e2) {
                await Notifications.dispatch({
                    category: 'stock',
                    title: 'Снова в наличии',
                    message: `«${productName}» снова доступен для заказа`,
                    related_product_id: productId,
                });
                synced = true;
            }
        }
    }

    if (synced) {
        await Notifications.load();
        Notifications.render();
    }
}
