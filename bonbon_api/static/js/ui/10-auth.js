// =========================================
// 10. AUTH & MODALS
// =========================================
function showQuickOrder() { document.getElementById('quick-order-overlay').classList.add('open'); document.getElementById('quick-order-modal').classList.add('open'); }
function closeQuickOrder() { document.getElementById('quick-order-overlay').classList.remove('open'); document.getElementById('quick-order-modal').classList.remove('open'); }
function handleQuickOrder() { showToast(i18n[state.lang].toast_order_req); closeQuickOrder(); }

function closeAllBlockingOverlays() {
    document.querySelectorAll('.modal-overlay.open, .modal-box.open').forEach((el) => {
        el.classList.remove('open');
    });
    document.body.style.overflow = '';
}

function closeAuthModalForce() {
    const overlay = document.getElementById('auth-overlay');
    const modal = document.getElementById('auth-modal');
    if (overlay) {
        overlay.classList.remove('open');
        delete overlay.dataset.authLock;
    }
    if (modal) modal.classList.remove('open');
    document.body.style.overflow = '';
}

function recoverAfterAuthReturn() {
    closeAllBlockingOverlays();
    if (typeof closeNotifications === 'function') closeNotifications();
    if (typeof closeAccountDropdown === 'function') closeAccountDropdown();

    const user = typeof Auth !== 'undefined' ? Auth.getUser() : null;
    const isLoggedIn = !!(user && user.email);
    if (isLoggedIn && typeof mergeStoredAvatar === 'function') {
        let merged = mergeStoredAvatar(user);
        if (typeof mergeStoredBonuses === 'function') merged = mergeStoredBonuses(merged);
        localStorage.setItem('bonbon_user', JSON.stringify(merged));
        if (typeof syncUserUI === 'function') syncUserUI(merged);
    } else if (typeof syncUserUI === 'function') {
        syncUserUI(user);
    }

    const page = typeof state !== 'undefined' ? state.page : 'home';
    if (typeof router === 'function') router(page);

    if (typeof initHeaderControls === 'function') initHeaderControls();

    const header = document.querySelector('main > header');
    if (header && typeof refreshIcons === 'function') refreshIcons(header);

    if (isLoggedIn && typeof Notifications !== 'undefined') {
        Notifications.load().then(() => Notifications.render()).catch(() => {});
    }

    if (isLoggedIn && typeof syncReviewUserIds === 'function') syncReviewUserIds();

    if (typeof initInfiniteReviews === 'function') initInfiniteReviews();
}

window.addEventListener('pageshow', () => {
    closeAllBlockingOverlays();
});

function requireAuth(messageKey) {
    if (typeof Auth !== 'undefined' && Auth.isLoggedIn()) return true;
    if (typeof showAuthRequiredToast === 'function') showAuthRequiredToast(messageKey || 'toast_auth_checkout');
    if (typeof openAuthModal === 'function') openAuthModal();
    return false;
}

function openAuthModal() {
    const overlay = document.getElementById('auth-overlay');
    const modal = document.getElementById('auth-modal');
    if (!overlay || !modal) return;

    overlay.classList.add('open');
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    refreshIcons(modal.querySelector('#auth-modal-title'));

    overlay.dataset.authLock = '1';
    window.setTimeout(() => {
        delete overlay.dataset.authLock;
    }, 320);
}

function closeAuthModal() {
    const overlay = document.getElementById('auth-overlay');
    const modal = document.getElementById('auth-modal');
    if (!overlay || !modal) return;
    if (overlay.dataset.authLock === '1') return;

    closeAuthModalForce();
}

function initAuthModal() {
    const overlay = document.getElementById('auth-overlay');
    const closeBtn = document.getElementById('auth-close-btn');
    const loginBtn = document.getElementById('header-login-btn');
    if (overlay && !overlay.dataset.bound) {
        overlay.dataset.bound = '1';
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) closeAuthModal();
        });
    }
    if (closeBtn && !closeBtn.dataset.bound) {
        closeBtn.dataset.bound = '1';
        closeBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            closeAuthModal();
        });
    }
    if (loginBtn && !loginBtn.dataset.authBound) {
        loginBtn.dataset.authBound = '1';
        loginBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openAuthModal();
        });
    }
}

function viewAllNotifications() {
    if (typeof Notifications === 'undefined') return;
    Notifications.render();
    const list = document.getElementById('all-notif-list');
    if (!list) return;
    if (!Notifications.list.length) {
        list.innerHTML = renderProfileEmptyState({
            icon: 'bell-off',
            title: tr('notif_empty_title'),
            text: tr('notif_empty_desc')
        });
    } else {
        list.innerHTML = Notifications.list.map(n => Notifications.renderItem(n)).join('');
        Notifications.startTimeTicker();
    }
    document.getElementById('all-notif-overlay').classList.add('open');
    document.getElementById('all-notif-modal').classList.add('open');
    refreshIcons(document.getElementById('all-notif-modal'));
}
function closeAllNotifications() { document.getElementById('all-notif-overlay').classList.remove('open'); document.getElementById('all-notif-modal').classList.remove('open'); }
function renderAllNotifications() { viewAllNotifications(); }
