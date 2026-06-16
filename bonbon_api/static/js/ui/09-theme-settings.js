// =========================================
// 9. THEME, LANG, SETTINGS & TOAST
// =========================================
let _toastHideTimer = null;
let _toastConfirmTimer = null;
let _toastCountdownInterval = null;

function clearToastTimers() {
    if (_toastHideTimer) {
        clearTimeout(_toastHideTimer);
        _toastHideTimer = null;
    }
    if (_toastConfirmTimer) {
        clearTimeout(_toastConfirmTimer);
        _toastConfirmTimer = null;
    }
    if (_toastCountdownInterval) {
        clearInterval(_toastCountdownInterval);
        _toastCountdownInterval = null;
    }
}

function setUndoButtonLabel(undoBtn, baseLabel, secondsLeft) {
    undoBtn.textContent = `${baseLabel} (${secondsLeft})`;
}

function startUndoCountdown(undoBtn, baseLabel, durationMs) {
    let remaining = Math.max(1, Math.ceil(durationMs / 1000));
    setUndoButtonLabel(undoBtn, baseLabel, remaining);
    _toastCountdownInterval = setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
            clearInterval(_toastCountdownInterval);
            _toastCountdownInterval = null;
            return;
        }
        setUndoButtonLabel(undoBtn, baseLabel, remaining);
    }, 1000);
}

function _renderToast(msg, options) {
    const toast = document.getElementById('toast');
    const messageEl = document.getElementById('toast-message');
    const undoBtn = document.getElementById('toast-undo-btn');
    if (!toast || !messageEl) return;

    clearToastTimers();

    const opts = options || {};
    messageEl.textContent = msg;
    toast.classList.add('show');

    if (opts.undoLabel && typeof opts.onConfirm === 'function' && undoBtn) {
        const durationMs = opts.duration || 5000;
        const baseLabel = opts.undoLabel;
        undoBtn.classList.remove('hidden');
        toast.classList.add('toast--with-undo');
        startUndoCountdown(undoBtn, baseLabel, durationMs);
        undoBtn.onclick = (e) => {
            e.stopPropagation();
            clearToastTimers();
            toast.classList.remove('show', 'toast--with-undo');
            undoBtn.classList.add('hidden');
            undoBtn.onclick = null;
            if (typeof opts.onUndo === 'function') opts.onUndo();
        };
        _toastConfirmTimer = setTimeout(() => {
            clearToastTimers();
            toast.classList.remove('show', 'toast--with-undo');
            undoBtn.classList.add('hidden');
            undoBtn.onclick = null;
            opts.onConfirm();
        }, durationMs);
        return;
    }

    if (undoBtn) {
        undoBtn.classList.add('hidden');
        undoBtn.onclick = null;
    }
    toast.classList.remove('toast--with-undo');
    _toastHideTimer = setTimeout(() => {
        toast.classList.remove('show');
        _toastHideTimer = null;
    }, opts.duration || 2500);
}

function _renderSimpleToast(msg, duration) {
    _renderToast(msg, { duration: duration || 2500 });
}

/** Заглушка: обычные вызовы showToast по сайту отключены */
function showToast() {}

function showAuthRequiredToast(messageKey) {
    const key = messageKey || 'toast_auth_checkout';
    const msg = typeof tr === 'function' ? tr(key) : key;
    _renderSimpleToast(msg);
}

function showUndoToast(msg, onUndo, cancelledMsg, onConfirm) {
    _renderToast(msg, {
        duration: 5000,
        undoLabel: typeof tr === 'function' ? tr('toast_undo') : 'Отмена',
        onConfirm: onConfirm || (() => {}),
        onUndo: () => {
            if (typeof onUndo === 'function') onUndo();
            if (cancelledMsg) _renderSimpleToast(cancelledMsg);
        }
    });
}
function syncThemeButtonsUI(theme) {
    const current = theme ?? state.theme ?? 'default';
    document.querySelectorAll('.theme-btn-wrapper[data-theme]').forEach(wrapper => {
        const isActive = wrapper.dataset.theme === current;
        wrapper.classList.toggle('is-active', isActive);
        wrapper.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        wrapper.querySelector('.theme-btn')?.classList.toggle('active', isActive);
    });
    const activeWrapper = document.querySelector(`.theme-btn-wrapper[data-theme="${current}"]`);
    if (activeWrapper) refreshIcons(activeWrapper);
}
function applyTheme(theme) {
document.body.className = document.body.className.replace(/theme-\w+/g, '').trim() + ' bg-animated text-text font-sans antialiased h-screen flex overflow-hidden selection:bg-[var(--accent)] selection:text-white';
document.documentElement.classList.toggle('dark', !!state.dark);
if(theme !== 'default') document.body.classList.add(`theme-${theme}`);
state.theme = theme; localStorage.setItem('sweet_theme', theme);
syncThemeButtonsUI(theme);
}
function setTheme(theme) { applyTheme(theme); renderCurrentPage(); }
function applyLang(lang) {
state.lang = lang;
localStorage.setItem('sweet_lang', lang);
document.documentElement.lang = lang;
const toggle = document.getElementById('lang-toggle');
if (toggle) {
    toggle.classList.toggle('en', lang === 'en');
    toggle.querySelectorAll('.lang-btn').forEach((btn, i) => {
        btn.classList.toggle('active', (lang === 'ru' && i === 0) || (lang === 'en' && i === 1));
    });
}
document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (!key) return;
    const val = typeof tr === 'function' ? tr(key) : i18n[lang]?.[key];
    if (!val || val === key) return;
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        el.placeholder = val;
    } else if (el.tagName === 'OPTION') {
        el.textContent = val;
    } else if (val.includes('<')) {
        el.innerHTML = val;
    } else {
        el.textContent = val;
    }
});
document.querySelectorAll('[data-i18n-title]').forEach(el => {
    const key = el.getAttribute('data-i18n-title');
    if (i18n[lang]?.[key]) el.title = i18n[lang][key];
});
if (typeof syncUserUI === 'function') syncUserUI();
if (typeof updatePageSubtitle === 'function') updatePageSubtitle(state.page);
if (typeof syncAdminSettingsTabUI === 'function') syncAdminSettingsTabUI();
const catTitle = document.getElementById('category-title');
if (catTitle && typeof state !== 'undefined' && state.filter) {
    const titles = {
        all: tr('cat_all_title'), bento: tr('cat_bento_title'), classic: tr('cat_classic_title'),
        multi: tr('cat_multi_title'), pastry: tr('cat_pastry_title'), other: tr('cat_other_title')
    };
    catTitle.textContent = titles[state.filter] || tr('catalog_title');
}
if (typeof updateStockDisplays === 'function') updateStockDisplays();
renderCurrentPage();
if (state.page === 'admin-panel' && typeof populateAdminDashboard === 'function') populateAdminDashboard();
if (state.page === 'cart' && typeof renderCart === 'function') renderCart();
if (state.page === 'profile') {
    if (typeof renderProfileAddresses === 'function') renderProfileAddresses();
    if (typeof renderProfileOrders === 'function') renderProfileOrders();
}
if (state.page === 'contacts' && typeof updateContactsScheduleUI === 'function') updateContactsScheduleUI();
if (state.page === 'builder' && typeof applyBuilderI18n === 'function') applyBuilderI18n();
}
function setLang(lang) { applyLang(lang); }
function toggleDarkMode() {
    state.dark = !state.dark;
    document.documentElement.classList.toggle('dark', state.dark);
    localStorage.setItem('sweet_dark', state.dark);
    updateDarkSwitch();
    if (state.page === 'contacts' && typeof updateContactsScheduleUI === 'function') updateContactsScheduleUI();
}
function updateDarkSwitch() { const sw = document.getElementById('dark-switch'); if(sw) sw.classList.toggle('active', state.dark); }
function openSettings() {
    updateDarkSwitch();
    syncThemeButtonsUI();
    syncAdminSettingsTabUI();
    switchSettingsTab('general');
    document.getElementById('settings-overlay')?.classList.add('open');
    document.getElementById('settings-modal')?.classList.add('open');
    refreshIcons(document.getElementById('settings-modal'));
}
function closeSettings() {
    const overlay = document.getElementById('settings-overlay');
    const modal = document.getElementById('settings-modal');
    if (overlay) overlay.classList.remove('open');
    if (modal) modal.classList.remove('open');
    if (typeof syncAdminSettingsTabUI === 'function') syncAdminSettingsTabUI();
}
function getAdminSessionStorage() {
    try { return sessionStorage; } catch (e) { return null; }
}

function isAdminSessionActive() {
    const store = getAdminSessionStorage();
    if (store && store.getItem('sweet_isAdmin') === 'true') return true;
    try {
        if (localStorage.getItem('sweet_isAdmin') === 'true') {
            if (store) store.setItem('sweet_isAdmin', 'true');
            localStorage.removeItem('sweet_isAdmin');
            return true;
        }
    } catch (e) { /* ignore */ }
    return false;
}

function setAdminSessionActive(active) {
    const store = getAdminSessionStorage();
    try {
        if (active) {
            if (store) store.setItem('sweet_isAdmin', 'true');
            localStorage.removeItem('sweet_isAdmin');
        } else {
            if (store) store.removeItem('sweet_isAdmin');
            localStorage.removeItem('sweet_isAdmin');
        }
    } catch (e) { /* ignore */ }
}

function clearAdminSession() {
    if (typeof state !== 'undefined') state.isAdmin = false;
    setAdminSessionActive(false);
    syncAdminSettingsTabUI();
}

function deactivateAdminSession() {
    clearAdminSession();
    if (typeof state !== 'undefined' && state.page === 'admin-panel' && typeof router === 'function') {
        router('home');
    }
    showToast(typeof tr === 'function' ? tr('toast_admin_exit') : 'Вы вышли из режима администратора');
}

function setAdminPanelVisible(isAdmin) {
    const form = document.getElementById('admin-login-form');
    const msg = document.getElementById('admin-success-msg');
    const input = document.getElementById('admin-pass-input');
    if (!form || !msg) return;

    if (isAdmin) {
        form.setAttribute('hidden', '');
        msg.removeAttribute('hidden');
        refreshIcons(msg);
    } else {
        form.removeAttribute('hidden');
        msg.setAttribute('hidden', '');
        if (input) input.value = '';
    }
}

function syncAdminSettingsTabUI() {
    const isAdmin = isAdminSessionActive();
    if (typeof state !== 'undefined') state.isAdmin = isAdmin;
    setAdminPanelVisible(isAdmin);
}
function switchSettingsTab(tabName) {
    document.querySelectorAll('.tab-pill').forEach(btn => {
        const isActive = btn.dataset.tab === tabName;
        btn.className = `tab-pill flex-1 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 flex items-center justify-center gap-1.5 ${isActive ? 'text-[var(--accent-contrast)] bg-white dark:bg-white/10 shadow-sm' : 'text-text-muted hover:text-text'}`;
    });
    document.querySelectorAll('.settings-content').forEach(el => {
        const isTarget = el.id === `content-${tabName}`;
        el.classList.toggle('hidden', !isTarget);
        el.classList.toggle('active', isTarget);
        el.style.opacity = '';
        el.style.pointerEvents = '';
    });
    if (tabName === 'admin') syncAdminSettingsTabUI();
    const target = document.getElementById(`content-${tabName}`);
    if (target) refreshIcons(target);
}
function handleAdminLogin() {
    const input = document.getElementById('admin-pass-input');
    if (!input) return;
    if (input.value === 'admin') {
        if (typeof state !== 'undefined') state.isAdmin = true;
        setAdminSessionActive(true);
        syncAdminSettingsTabUI();
        input.value = '';
        showToast(tr('toast_admin_on'));
        closeSettings();
        setTimeout(() => router('admin-panel'), 300);
    } else {
        showToast(tr('toast_admin_denied'));
        input.classList.add('border-red-500');
        setTimeout(() => input.classList.remove('border-red-500'), 1000);
    }
}

function initSettingsButton() {
    initHeaderControls();
}
