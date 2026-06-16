// ================= ЛОГИКА ПОДДЕРЖКИ =================
function openSupport() {
    const win = document.getElementById('support-window');
    win.classList.remove('opacity-0', 'pointer-events-none', 'scale-95');
    win.classList.add('opacity-100', 'scale-100');
    refreshIcons(win);

    setTimeout(() => {
        document.addEventListener('click', closeSupportOutside, { once: true });
    }, 10);
}

function closeSupport() {
    const win = document.getElementById('support-window');
    win.classList.add('opacity-0', 'pointer-events-none', 'scale-95');
    win.classList.remove('opacity-100', 'scale-100');
    document.removeEventListener('click', closeSupportOutside);
}

function closeSupportOutside(e) {
    const win = document.getElementById('support-window');
    const openBtn = document.querySelector('[onclick*="openSupport"]');

    if (win.contains(e.target) || (openBtn && openBtn.contains(e.target))) {
        document.addEventListener('click', closeSupportOutside, { once: true });
        return;
    }

    closeSupport();
}

function submitSupportForm(e) {
e.preventDefault();
    
const topic = document.getElementById('support-topic').value;
const desc = document.getElementById('support-desc').value;
    
const ticket = {
    id: 'SUP-' + Math.floor(1000 + Math.random() * 9000),
    topic: topic,
    desc: desc,
    date: new Date().toLocaleDateString('ru-RU'),
    time: new Date().toLocaleTimeString('ru-RU', {hour: '2-digit', minute:'2-digit'}),
    createdAt: new Date().toISOString(),
    status: 'Новая'
};

(async () => {
    if (typeof Auth !== 'undefined' && Auth.isLoggedIn()) {
        try {
            await api.post('/support', {
                user_id: Auth.getUser().id,
                topic,
                message: desc,
            });
            if (typeof refreshNotificationsUI === 'function') {
                await refreshNotificationsUI();
            } else if (typeof Notifications !== 'undefined') {
                await Notifications.load();
                Notifications.render();
            }
        } catch (err) {
            console.warn('Support API failed:', err);
            if (typeof Notifications !== 'undefined') {
                await Notifications.pushEvent(
                    'support',
                    'Заявка принята',
                    `Заявка «${topic}» принята. Мы рассмотрим в ближайшее время.`
                );
            }
        }
    }

    let tickets = JSON.parse(localStorage.getItem('sweet_support_tickets') || '[]');
    tickets.unshift(ticket);
    localStorage.setItem('sweet_support_tickets', JSON.stringify(tickets));

    closeSupport();
    showToast('✅ Заявка отправлена! Мы скоро ответим.');
    e.target.reset();
})();
}

function deleteSupportTicket(id) {
let tickets = JSON.parse(localStorage.getItem('sweet_support_tickets') || '[]');
tickets = tickets.filter(t => t.id !== id);
localStorage.setItem('sweet_support_tickets', JSON.stringify(tickets));
    
// Обновляем только список, чтобы пользователь остался на вкладке
refreshAdminSupport(); 
showToast('🗑️ Заявка удалена');
}

function getSupportTicketCreatedAt(ticket) {
    if (ticket.createdAt) {
        const ts = new Date(ticket.createdAt).getTime();
        if (!Number.isNaN(ts)) return ts;
    }
    if (ticket.date && ticket.time) {
        const dateMatch = String(ticket.date).match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/);
        const timeMatch = String(ticket.time).match(/(\d{1,2}):(\d{2})/);
        if (dateMatch && timeMatch) {
            return new Date(
                +dateMatch[3],
                +dateMatch[2] - 1,
                +dateMatch[1],
                +timeMatch[1],
                +timeMatch[2]
            ).getTime();
        }
    }
    return Date.now();
}

function getSupportTicketStatus(ticket) {
    const elapsed = Date.now() - getSupportTicketCreatedAt(ticket);
    const hour = 60 * 60 * 1000;
    const day = 24 * hour;
    if (elapsed < 2 * hour) return { label: 'Новая', variant: 'new' };
    if (elapsed < day) return { label: 'В обработке', variant: 'processing' };
    if (elapsed < 3 * day) return { label: 'В работе', variant: 'active' };
    if (elapsed < 7 * day) return { label: 'Ожидание', variant: 'waiting' };
    return { label: 'Закрыта', variant: 'closed' };
}

function buildSupportStatusBadgeHtml(ticket) {
    const status = getSupportTicketStatus(ticket);
    return `<span class="admin-support-status admin-support-status--${status.variant}">${status.label}</span>`;
}

function refreshAdminSupport() {
const supportList = document.getElementById('admin-support-list');
if (!supportList) return;
    
const tickets = JSON.parse(localStorage.getItem('sweet_support_tickets') || '[]');
    
if (tickets.length === 0) {
     supportList.innerHTML = renderAdminTabEmptyState({
         icon: 'inbox',
         title: typeof tr === 'function' ? tr('admin_empty_support') : 'Заявок пока нет',
         text: typeof tr === 'function' ? tr('admin_empty_support_hint') : 'Обращения из формы поддержки появятся здесь'
     });
} else {
    supportList.innerHTML = tickets.map(t => `
    <div class="admin-panel-card p-4 animate-fade-in">
        <div class="flex justify-between items-start mb-2 gap-2">
            <div class="flex items-center gap-3 min-w-0">
                <div class="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 flex-shrink-0">
                    <i data-lucide="mail" class="w-4 h-4"></i>
                </div>
                <div class="min-w-0">
                    <div class="text-sm font-bold text-text dark:text-white truncate max-w-[200px]">${t.topic}</div>
                    <div class="text-[10px] text-text-muted">${t.date} в ${t.time}</div>
                </div>
            </div>
            ${buildSupportStatusBadgeHtml(t)}
        </div>
        <p class="text-xs text-text-muted/80 line-clamp-2 mt-1 pl-11">${t.desc}</p>
        <div class="flex gap-2 mt-3 pl-11">
            <button type="button" onclick="deleteSupportTicket('${t.id}')" class="admin-review-delete-btn ml-auto flex items-center gap-1">
                <i data-lucide="trash-2" class="w-3 h-3"></i> Удалить
            </button>
        </div>
    </div>`).join('');
}
refreshIcons(supportList);
}
// =========================================
// КАРТА И АДРЕС МАГАЗИНА
// =========================================
let shopMapInfo = {
    address: 'г. Минск, ул. Долгобродская, 16а',
    embed_url: 'https://maps.google.com/maps?q=53.8973,27.6054&hl=ru&z=16&output=embed',
    directions_url: 'https://www.google.com/maps/dir/?api=1&destination=%D0%B3.%20%D0%9C%D0%B8%D0%BD%D1%81%D0%BA%2C%20%D1%83%D0%BB.%20%D0%94%D0%BE%D0%BB%D0%B3%D0%BE%D0%B1%D1%80%D0%BE%D0%B4%D1%81%D0%BA%D0%B0%D1%8F%2C%2016%D0%B0&travelmode=driving'
};

function hideMapLoading() {
    const loading = document.getElementById('map-loading');
    if (loading) loading.classList.add('hidden');
}

function applyShopMapInfo(shop) {
    shopMapInfo = shop;

    const addressEl = document.getElementById('map-shop-address');
    if (addressEl) {
        const shortAddress = shop.address.replace(/^г\.\s*Минск,\s*/i, '');
        addressEl.textContent = shortAddress;
    }

    const directionsLink = document.getElementById('map-directions-link');
    if (directionsLink && shop.directions_url) {
        directionsLink.href = shop.directions_url;
    }
}

async function initContactsMap() {
    const iframe = document.getElementById('shop-map-iframe');
    if (!iframe) return;

    const loadMap = (url) => {
        if (!url || iframe.dataset.loaded === url) return;
        iframe.dataset.loaded = url;
        iframe.addEventListener('load', hideMapLoading, { once: true });
        iframe.src = url;
    };

    try {
        const shop = await api.get('/map/shop');
        applyShopMapInfo(shop);
        loadMap(shop.embed_url);
    } catch (err) {
        console.warn('Map shop info unavailable, using fallback', err);
        applyShopMapInfo(shopMapInfo);
        loadMap(shopMapInfo.embed_url);
    }

    refreshIcons(document.getElementById('map-container'));
}

function copyAddress() {
    const address = shopMapInfo.address || 'г. Минск, ул. Долгобродская, 16а';
        
    if (navigator.clipboard && window.isSecureContext) {
        // Современный API
        navigator.clipboard.writeText(address).then(() => {
            showToast(tr('toast_address_copied'));
        }).catch(() => {
            fallbackCopy(address);
        });
    } else {
        // Фолбэк для старых браузеров
        fallbackCopy(address);
    }
}

function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
        
    try {
        document.execCommand('copy');
        showToast(tr('toast_address_copied'));
    } catch (err) {
        showToast(tr('toast_copy_fail'));
    }
        
    document.body.removeChild(textarea);
}

