// =========================================
// 3. ROUTER & NAVIGATION
// =========================================
function router(page) {
    // 🔒 Блокировка доступа к админке без авторизации
    if (page === 'admin-panel' && !state.isAdmin) {
        showToast(typeof tr === 'function' ? tr('toast_admin_denied') : '🔒 Доступ запрещён');
        page = 'home';
    }

    if (page === 'builder' && typeof requireAuth === 'function' && !requireAuth('toast_auth_builder')) {
        return;
    }

    state.page = page;

    document.querySelectorAll('.page').forEach(p => {
        const isTarget = p.id === `page-${page}`;
        if (isTarget) {
            if (page === 'builder') {
                p.style.display = 'flex';
                p.style.flexDirection = 'column';
            } else if (page === 'admin-panel') {
                p.style.display = 'flex';
                p.style.flexDirection = 'column';
            } else {
                p.style.display = 'block';
                p.style.flexDirection = '';
            }
            p.classList.add('active');
            p.style.opacity = '1';
            p.style.transform = 'translateY(0)';
        } else {
            p.classList.remove('active');
            p.style.display = 'none';
            p.style.opacity = '0';
            p.style.transform = 'translateY(8px)';
        }
    });

    const mainEl = document.querySelector('main');
    if (mainEl) {
        mainEl.classList.toggle('builder-page', page === 'builder');
        mainEl.classList.toggle('admin-page', page === 'admin-panel');
    }

        // 🎛️ Логика отображения Сайдбара и Шапки
    const sidebar = document.getElementById('sidebar');
    const mainHeader = document.querySelector('main > header');

    if (page === 'admin-panel') {
        // В админке скрываем элементы навигации
        if(sidebar) sidebar.style.display = 'none';
        if(mainHeader) mainHeader.style.display = 'none';
    } else {
        // В обычном режиме показываем элементы
        if(sidebar) sidebar.style.display = 'flex';
        if(mainHeader) mainHeader.style.display = 'flex';
            
        // ✅ ИСПРАВЛЕНИЕ: Меню всегда раскрыто (130px) на всех обычных страницах
        // Убрана логика сужения для каталога/контактов, чтобы избежать "мигания" при переходе из конструктора
        if (typeof syncSidebarLayout === 'function') syncSidebarLayout();
        else if (sidebar) sidebar.style.width = '130px';
    }

    // Обновление подзаголовка и активных кнопок
    updatePageSubtitle(page);
        
    document.querySelectorAll('.nav-btn').forEach(btn => { 
        btn.classList.remove('active'); 
        if (btn.dataset.page === page) btn.classList.add('active'); 
    });

    // Инициализация контента страниц
    if (page === 'admin-panel') populateAdminDashboard({ resetTab: true });
    if (page === 'home') renderHome();
    if(page === 'catalog') renderCatalog();
    if(page === 'favorites') renderFavorites();
    if(page === 'cart') renderCart();
    if(page === 'profile') { 
    updateProfileStats(); 
    renderProfileAddresses(); 
    renderProfileOrders();
}
    if (page === 'contacts' && typeof initContactsMap === 'function') initContactsMap();
    if (page === 'contacts' || page === 'about') {
        const pg = document.getElementById(`page-${page}`);
        if (pg) refreshIcons(pg);
        if (page === 'about' && typeof initInfiniteReviews === 'function') initInfiniteReviews();
    }
    if (page === 'contacts' && typeof updateContactsScheduleUI === 'function') {
        updateContactsScheduleUI();
        requestAnimationFrame(updateContactsScheduleUI);
    }
    if (page === 'builder') {
        const shell = document.getElementById('ai-chat-shell');
        if (typeof applyBuilderI18n === 'function') applyBuilderI18n();
        if (shell) refreshIcons(shell);
        if (typeof bindAiQuizStart === 'function') bindAiQuizStart();
    }
}
function updatePageSubtitle(page) {
    const pageSubtitle = document.getElementById('page-subtitle');
    if (!pageSubtitle) return;
    const p = page || state.page;
    const lang = state.lang || 'ru';
    const keys = {
        'home': 'title_home', 'catalog': 'title_catalog', 'favorites': 'title_fav',
        'cart': 'title_cart', 'profile': 'title_profile', 'contacts': 'title_contacts',
        'about': 'title_about', 'builder': 'title_builder', 'admin-panel': 'title_admin'
    };
    const key = keys[p];
    pageSubtitle.textContent = (key && i18n[lang]?.[key]) || p;
}

function syncSidebarLayout() {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar || sidebar.style.display === 'none') return;
    if (window.innerWidth >= 1024) {
        sidebar.style.width = '130px';
    } else {
        sidebar.style.width = '';
    }
}

function renderCurrentPage() {
    const p = state.page || 'home';
    if (p === 'home') renderHome();
    else if (p === 'catalog') renderCatalog();
    else if (p === 'favorites') renderFavorites();
    else if (p === 'cart') renderCart();
}

function renderAll() { renderCurrentPage(); }
