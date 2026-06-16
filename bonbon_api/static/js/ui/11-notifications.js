// =========================================
// 11. NOTIFICATIONS & ACCOUNT UI
// =========================================
function canShowNotifications() {
    return typeof Auth !== 'undefined' && Auth.isLoggedIn() && !!Auth.getUser()?.email;
}

async function syncNotificationsForAuth() {
    if (typeof closeNotifications === 'function') closeNotifications();

    if (!canShowNotifications() || typeof Notifications === 'undefined') {
        const itemsContainer = document.getElementById('notif-items');
        const footer = document.getElementById('notif-dropdown-footer');
        if (itemsContainer) itemsContainer.innerHTML = '';
        if (footer) footer.classList.add('hidden');
        if (typeof updateNotificationsState === 'function') updateNotificationsState();
        if (typeof updateNotificationBadge === 'function') updateNotificationBadge();
        return;
    }

    await Notifications.load();
    Notifications.render();
}

async function toggleNotificationsDropdown() {
    const notifDropdown = document.getElementById('notif-dropdown');
    if (!notifDropdown) return;

    if (canShowNotifications() && typeof Notifications !== 'undefined') {
        await Notifications.load();
        Notifications.render();
    }
    const isOpen = !notifDropdown.classList.contains('opacity-0');
    if (isOpen) {
        closeNotifications();
    } else {
        notifDropdown.classList.remove('opacity-0', 'pointer-events-none', 'scale-95');
        notifDropdown.classList.add('opacity-100', 'pointer-events-auto', 'scale-100');
    }
    closeAccountDropdown();
    refreshIcons(notifDropdown);
}

function toggleAccountDropdown() {
    const accountDropdown = document.getElementById('account-dropdown');
    const accountArrow = document.getElementById('account-arrow');
    accountDropdown?.classList.toggle('open');
    if (accountArrow) {
        accountArrow.style.transform = accountDropdown?.classList.contains('open') ? 'rotate(180deg)' : 'rotate(0)';
    }
    closeNotifications();
}

function initHeaderControls() {
    const header = document.querySelector('main > header');
    if (!header) return;

    if (!header.dataset.controlsBound) {
        header.dataset.controlsBound = '1';
        header.addEventListener('click', async (e) => {
            if (e.target.closest('#settings-header-btn')) {
                e.stopPropagation();
                openSettings();
                return;
            }
            if (e.target.closest('#notif-btn')) {
                e.stopPropagation();
                await toggleNotificationsDropdown();
                return;
            }
            if (e.target.closest('#account-btn')) {
                e.stopPropagation();
                toggleAccountDropdown();
            }
        });
    }

    if (!document.documentElement.dataset.notifDismissBound) {
        document.documentElement.dataset.notifDismissBound = '1';
        document.addEventListener('click', (e) => {
            if (!e.target.closest('#notif-dropdown') && !e.target.closest('#notif-btn')) {
                closeNotifications();
            }
        });
    }

    if (!document.documentElement.dataset.accountDismissBound) {
        document.documentElement.dataset.accountDismissBound = '1';
        document.addEventListener('click', (e) => {
            if (!e.target.closest('#account-dropdown') && !e.target.closest('#account-btn')) {
                closeAccountDropdown();
            }
        });
    }
}

function initNotifications() {
    initHeaderControls();
}

function initAccount() {
    initHeaderControls();
}

function closeAccountDropdown() {
    document.getElementById('account-dropdown')?.classList.remove('open');
    const arrow = document.getElementById('account-arrow');
    if (arrow) arrow.style.transform = 'rotate(0)';
}

function handleLogout() {
    closeAccountDropdown();
    if (typeof Auth === 'undefined' || !Auth.isLoggedIn()) return;
    showUndoToast(
        typeof tr === 'function' ? tr('toast_logout_pending') : 'Выход из аккаунта…',
        () => {},
        typeof tr === 'function' ? tr('toast_logout_cancelled') : 'Выход отменён',
        () => Auth.logout()
    );
}

async function markAllRead() {
if (typeof canShowNotifications === 'function' && !canShowNotifications()) return;
if (typeof Notifications !== 'undefined') {
    await Notifications.markAllRead();
    showToast('✅ Все уведомления прочитаны');
    return;
}
document.querySelectorAll('.notif-item.unread').forEach(item => {
    if (item.style.display !== 'none' && typeof resetNotifStyle === 'function') resetNotifStyle(item);
});
checkUnreadStatus();
showToast('✅ Все уведомления прочитаны');
}