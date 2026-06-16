// =========================================
// 🔹 ЛОГИКА ДОБАВЛЕНИЯ ТОВАРА (АДМИН)
// =========================================

const PRODUCT_IMAGE_SLOTS = {
    1: {
        hidden: 'new-cake-image',
        file: 'new-cake-image-file',
        preview: 'new-cake-image-preview-img',
        placeholder: 'new-cake-image-placeholder',
        drop: 'new-cake-image-drop'
    },
    2: {
        hidden: 'new-cake-image2',
        file: 'new-cake-image2-file',
        preview: 'new-cake-image2-preview-img',
        placeholder: 'new-cake-image2-placeholder',
        drop: 'new-cake-image2-drop'
    }
};

function getProductImageSlot(slot) {
    const cfg = PRODUCT_IMAGE_SLOTS[slot];
    if (!cfg) return null;
    return {
        hiddenEl: document.getElementById(cfg.hidden),
        fileEl: document.getElementById(cfg.file),
        previewEl: document.getElementById(cfg.preview),
        placeholderEl: document.getElementById(cfg.placeholder),
        dropEl: document.getElementById(cfg.drop)
    };
}

function setProductImagePreview(slot, src) {
    const els = getProductImageSlot(slot);
    if (!els || !els.hiddenEl) return;
    els.hiddenEl.value = src || '';
    if (src) {
        els.previewEl.src = src;
        els.previewEl.classList.remove('hidden');
        els.placeholderEl.classList.add('hidden');
        els.dropEl.classList.add('has-image');
    } else {
        els.previewEl.src = '';
        els.previewEl.classList.add('hidden');
        els.placeholderEl.classList.remove('hidden');
        els.dropEl.classList.remove('has-image');
    }
}

function clearProductImagePreview(slot) {
    const els = getProductImageSlot(slot);
    if (!els) return;
    setProductImagePreview(slot, '');
    if (els.fileEl) els.fileEl.value = '';
}

function clearAllProductImagePreviews() {
    clearProductImagePreview(1);
    clearProductImagePreview(2);
}

function readProductImageFile(file) {
    return new Promise((resolve, reject) => {
        if (!file || !file.type.startsWith('image/')) {
            reject(new Error('not_image'));
            return;
        }
        if (file.size > 8 * 1024 * 1024) {
            reject(new Error('too_large'));
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const maxW = 900;
                let w = img.width;
                let h = img.height;
                if (w > maxW) {
                    h = Math.round(h * maxW / w);
                    w = maxW;
                }
                const canvas = document.createElement('canvas');
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    resolve(e.target.result);
                    return;
                }
                ctx.drawImage(img, 0, 0, w, h);
                resolve(canvas.toDataURL('image/jpeg', 0.82));
            };
            img.onerror = () => reject(new Error('load_failed'));
            img.src = e.target.result;
        };
        reader.onerror = () => reject(new Error('read_failed'));
        reader.readAsDataURL(file);
    });
}

async function applyProductImageFile(file, slot) {
    if (!file) return;
    try {
        const dataUrl = await readProductImageFile(file);
        setProductImagePreview(slot, dataUrl);
    } catch (err) {
        if (err.message === 'too_large') showToast('❌ Файл слишком большой (макс. 8 МБ)');
        else if (err.message === 'not_image') showToast('❌ Выберите изображение');
        else showToast('❌ Не удалось загрузить фото');
    }
}

function handleProductImageSelect(event, slot) {
    const file = event.target.files && event.target.files[0];
    applyProductImageFile(file, slot);
    event.target.value = '';
}

function handleProductImagePaste(event, slot) {
    const items = event.clipboardData && event.clipboardData.items;
    if (!items) return;
    for (const item of items) {
        if (item.type.startsWith('image/')) {
            event.preventDefault();
            applyProductImageFile(item.getAsFile(), slot);
            return;
        }
    }
}

function handleProductImageDrop(event, slot) {
    event.preventDefault();
    const els = getProductImageSlot(slot);
    if (els && els.dropEl) els.dropEl.classList.remove('is-dragover');
    const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
    applyProductImageFile(file, slot);
}

function initProductImagePickers() {
    Object.keys(PRODUCT_IMAGE_SLOTS).forEach((key) => {
        const slot = Number(key);
        const els = getProductImageSlot(slot);
        if (!els || !els.dropEl || els.dropEl.dataset.bound === '1') return;
        els.dropEl.dataset.bound = '1';
        els.dropEl.addEventListener('paste', (e) => handleProductImagePaste(e, slot));
        els.dropEl.addEventListener('dragover', (e) => {
            e.preventDefault();
            els.dropEl.classList.add('is-dragover');
        });
        els.dropEl.addEventListener('dragleave', () => els.dropEl.classList.remove('is-dragover'));
        els.dropEl.addEventListener('drop', (e) => handleProductImageDrop(e, slot));
    });
}

const ADMIN_PRODUCT_SELECT_META = {
    'new-cake-category': {
        bento: { label: 'Бенто', icon: 'box', tone: 'bento' },
        classic: { label: 'Классический', icon: 'cake-slice', tone: 'classic' },
        multi: { label: 'Многоярусный', icon: 'layers', tone: 'multi' },
        pastry: { label: 'Пирожные', icon: 'cookie', tone: 'pastry' },
        other: { label: 'Другие', icon: 'grid-2x2', tone: 'other' }
    },
    'new-cake-tag': {
        '': { label: 'Без бейджа', icon: 'tag', tone: 'none' },
        New: { label: 'New', icon: 'sparkles', tone: 'new' },
        Hit: { label: 'Хит', icon: 'flame', tone: 'hit' },
        Top: { label: 'Топ', icon: 'star', tone: 'top' },
        Premium: { label: 'Premium', icon: 'crown', tone: 'premium' }
    }
};

let adminProductSelectReady = false;

function getAdminProductSelectWrap(selectId) {
    return document.querySelector(`.admin-product-select[data-select="${selectId}"]`);
}

function syncAdminProductSelectUI(selectId) {
    const select = document.getElementById(selectId);
    const wrap = getAdminProductSelectWrap(selectId);
    if (!select || !wrap) return;
    const metaMap = ADMIN_PRODUCT_SELECT_META[selectId];
    const meta = metaMap && (metaMap[select.value] || metaMap[Object.keys(metaMap)[0]]);
    if (!meta) return;

    const labelEl = wrap.querySelector('.admin-product-select__label');
    const iconEl = wrap.querySelector('.admin-product-select__trigger-icon');
    if (labelEl) labelEl.textContent = meta.label;
    if (iconEl) iconEl.setAttribute('data-lucide', meta.icon);

    wrap.querySelectorAll('.admin-product-select__option').forEach((btn) => {
        const isSelected = btn.dataset.value === select.value;
        btn.classList.toggle('is-selected', isSelected);
        btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
        const check = btn.querySelector('.admin-product-select__check');
        if (check) check.classList.toggle('hidden', !isSelected);
    });

    wrap.className = wrap.className
        .replace(/\sadmin-product-select--(?:bento|classic|multi|pastry|other|none|new|hit|top|premium)/g, '')
        .trim();
    wrap.classList.add(`admin-product-select--${meta.tone}`);
    refreshIcons(wrap);
}

function syncAllAdminProductSelects() {
    syncAdminProductSelectUI('new-cake-category');
    syncAdminProductSelectUI('new-cake-tag');
}

function closeAllAdminProductSelectMenus() {
    document.querySelectorAll('.admin-product-select__menu').forEach((menu) => {
        menu.classList.add('hidden');
        menu.style.position = '';
        menu.style.left = '';
        menu.style.top = '';
        menu.style.width = '';
        menu.style.zIndex = '';
        menu.style.maxHeight = '';
        if (menu.parentElement === document.body) {
            const returnSelect = menu.dataset.returnSelect;
            const wrap = returnSelect ? getAdminProductSelectWrap(returnSelect) : null;
            if (wrap) wrap.appendChild(menu);
            else menu.remove();
        }
    });
    document.querySelectorAll('.admin-product-select__trigger').forEach((trigger) => {
        trigger.setAttribute('aria-expanded', 'false');
    });
}

function initAdminProductSelects() {
    if (adminProductSelectReady) return;
    adminProductSelectReady = true;
    document.addEventListener('click', (e) => {
        if (e.target.closest('.admin-product-select__menu') || e.target.closest('.admin-product-select__trigger')) return;
        closeAllAdminProductSelectMenus();
    });
    window.addEventListener('resize', closeAllAdminProductSelectMenus);
    document.querySelector('#add-product-modal .admin-product-panel__scroll')?.addEventListener('scroll', closeAllAdminProductSelectMenus, { passive: true });
}

function toggleAdminProductSelectMenu(event) {
    event.stopPropagation();
    initAdminProductSelects();
    const trigger = event.currentTarget;
    const wrap = trigger.closest('.admin-product-select');
    const menu = wrap?.querySelector('.admin-product-select__menu');
    const selectId = wrap?.dataset.select;
    if (!menu || !wrap || !selectId) return;

    const isOpen = !menu.classList.contains('hidden') && menu.parentElement === document.body;
    closeAllAdminProductSelectMenus();
    if (isOpen) return;

    menu.dataset.returnSelect = selectId;
    document.body.appendChild(menu);
    const rect = trigger.getBoundingClientRect();
    const modal = document.getElementById('add-product-modal');
    const modalRect = modal?.getBoundingClientRect();
    const maxMenuH = wrap.classList.contains('admin-product-select--compact') ? 220 : 260;
    const spaceBelow = modalRect ? modalRect.bottom - rect.bottom - 12 : window.innerHeight - rect.bottom - 12;
    const openUp = spaceBelow < 140 && rect.top > spaceBelow;
    const maxH = Math.max(120, Math.min(maxMenuH, openUp ? rect.top - 16 : spaceBelow));
    menu.style.position = 'fixed';
    menu.style.left = `${rect.left}px`;
    menu.style.width = `${rect.width}px`;
    menu.style.zIndex = '10050';
    menu.style.maxHeight = `${maxH}px`;
    menu.style.top = openUp ? `${Math.max(8, rect.top - maxH - 6)}px` : `${rect.bottom + 6}px`;
    menu.classList.remove('hidden');
    trigger.setAttribute('aria-expanded', 'true');
    refreshIcons(menu);
}

function selectAdminProductOption(event) {
    event.stopPropagation();
    const btn = event.currentTarget;
    const menu = btn.closest('.admin-product-select__menu');
    const selectId = menu?.dataset.returnSelect;
    const select = selectId ? document.getElementById(selectId) : null;
    if (!select) return;
    select.value = btn.dataset.value;
    syncAdminProductSelectUI(selectId);
    closeAllAdminProductSelectMenus();
}

function openAddProductModal() {
currentEditId = null;
resetAddProductForm();
const titleEl = document.getElementById('add-product-modal-title');
const saveLabel = document.getElementById('btn-save-product-label');
if (titleEl) titleEl.textContent = 'Добавить новый товар';
if (saveLabel) saveLabel.textContent = 'Добавить в каталог';
document.getElementById('add-product-overlay').classList.add('open');
document.getElementById('add-product-modal').classList.add('open');
initProductImagePickers();
initAdminProductSelects();
refreshIcons(document.getElementById('add-product-modal'));
}

function resetAddProductForm() {
    ['new-cake-name', 'new-cake-price', 'new-cake-weight', 'new-cake-desc', 'new-cake-composition'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
    const discountEl = document.getElementById('new-cake-discount');
    if (discountEl) discountEl.value = '0';
    const portionsEl = document.getElementById('new-cake-portions');
    if (portionsEl) portionsEl.value = '';
    const stockEl = document.getElementById('new-cake-stock');
    if (stockEl) stockEl.value = '';
    const categoryEl = document.getElementById('new-cake-category');
    if (categoryEl) categoryEl.value = 'bento';
    const tagEl = document.getElementById('new-cake-tag');
    if (tagEl) tagEl.value = '';
    clearAllProductImagePreviews();
    syncAllAdminProductSelects();
}

function highlightAdminProductField(el) {
    if (!el) return;
    el.classList.add('border-red-400', 'ring-1', 'ring-red-400');
    setTimeout(() => el.classList.remove('border-red-400', 'ring-1', 'ring-red-400'), 2000);
}

function validateAddProductForm() {
    const isFilled = (value) => String(value ?? '').trim() !== '';
    const checks = [
        { id: 'new-cake-name', valid: (el) => isFilled(el.value) },
        { id: 'new-cake-price', valid: (el) => isFilled(el.value) && !Number.isNaN(parseInt(el.value, 10)) && parseInt(el.value, 10) >= 0 },
        { id: 'new-cake-weight', valid: (el) => isFilled(el.value) },
        { id: 'new-cake-portions', valid: (el) => isFilled(el.value) && parseInt(el.value, 10) > 0 },
        { id: 'new-cake-stock', valid: (el) => isFilled(el.value) && !Number.isNaN(parseInt(el.value, 10)) && parseInt(el.value, 10) >= 0 },
        { id: 'new-cake-desc', valid: (el) => isFilled(el.value) },
        { id: 'new-cake-composition', valid: (el) => isFilled(el.value) },
        { id: 'new-cake-image', valid: (el) => isFilled(el.value), imageSlot: 1 },
        { id: 'new-cake-image2', valid: (el) => isFilled(el.value), imageSlot: 2 },
    ];

    let firstInvalid = null;
    checks.forEach(({ id, valid, imageSlot }) => {
        const el = document.getElementById(id);
        if (!el || valid(el)) return;
        if (!firstInvalid) firstInvalid = el;
        if (imageSlot) {
            const drop = getProductImageSlot(imageSlot)?.dropEl;
            highlightAdminProductField(drop || el);
        } else {
            highlightAdminProductField(el);
        }
    });

    const categoryEl = document.getElementById('new-cake-category');
    if (categoryEl && !isFilled(categoryEl.value)) {
        if (!firstInvalid) firstInvalid = categoryEl;
        const categoryWrap = document.querySelector('[data-select="new-cake-category"] .admin-product-select__trigger');
        highlightAdminProductField(categoryWrap);
    }

    if (firstInvalid) {
        showToast(typeof tr === 'function' ? tr('admin_product_err_required') : '⚠️ Заполните все поля товара (скидка необязательна)');
        if (firstInvalid.id?.startsWith('new-cake-image')) {
            getProductImageSlot(firstInvalid.id === 'new-cake-image' ? 1 : 2)?.dropEl?.focus?.();
        } else {
            firstInvalid.focus?.();
        }
        return false;
    }
    return true;
}

// Глобальная переменная для отслеживания режима (добавление / редактирование)
let currentEditId = null;

// ✅ Закрытие модалки (обновленная версия, очищает все поля)
function closeAddProductModal() {
document.getElementById('add-product-overlay').classList.remove('open');
document.getElementById('add-product-modal').classList.remove('open');
closeAllAdminProductSelectMenus();
resetAddProductForm();
currentEditId = null;
const titleEl = document.getElementById('add-product-modal-title');
const saveLabel = document.getElementById('btn-save-product-label');
if (titleEl) titleEl.textContent = 'Добавить новый товар';
if (saveLabel) saveLabel.textContent = 'Добавить в каталог';
}


// ✅ Универсальная функция сохранения (Добавление + Изменение)
function saveProduct(e) {
e.preventDefault();
const isAdd = currentEditId === null;
if (isAdd && !validateAddProductForm()) return;

const name = document.getElementById('new-cake-name').value.trim();
const price = parseInt(document.getElementById('new-cake-price').value, 10);
const discount = Math.min(90, Math.max(0, parseInt(document.getElementById('new-cake-discount').value, 10) || 0));
const weight = document.getElementById('new-cake-weight').value.trim();
const category = document.getElementById('new-cake-category').value;
const portionsRaw = parseInt(document.getElementById('new-cake-portions').value, 10);
const stockRaw = parseInt(document.getElementById('new-cake-stock').value, 10);
const portions = isAdd ? portionsRaw : (portionsRaw > 0 ? portionsRaw : 8);
const stock = isAdd ? stockRaw : (Number.isFinite(stockRaw) && stockRaw >= 0 ? stockRaw : 10);
const tag = document.getElementById('new-cake-tag').value;
const description = document.getElementById('new-cake-desc').value.trim();
const composition = document.getElementById('new-cake-composition').value.trim();
let image = document.getElementById('new-cake-image').value.trim();
let image2 = document.getElementById('new-cake-image2').value.trim();

if (!isAdd) {
    if (!image) {
        const placeholders = { bento: productImg('1621303837174-89787a7d4729'), classic: productImg('1563729784474-d77dbb933a9e'), multi: productImg('1562440499-64c9a111f713'), pastry: productImg('1558301211-0d8c8ddee6ec'), other: productImg('1565958011703-44f9829ba187') };
        image = placeholders[category] || placeholders.other;
    }
    if (!image2) image2 = image;
}

let savedProductId = currentEditId;

if (currentEditId !== null) {
    const idx = cakes.findIndex(c => c.id === currentEditId);
    if (idx !== -1) {
        const prev = cakes[idx];
        const prevStock = prev.stock;
        const prevDiscount = getCakeDiscount(prev);
        cakes[idx] = { ...prev, name, price, discount, weight, category, portions, stock, tag, description, composition, image, image2 };
        if (stock > prevStock && typeof notifyCatalogEvent === 'function') {
            notifyCatalogEvent({
                event: 'stock',
                product_id: currentEditId,
                product_name: name,
                prev_stock: prevStock,
                stock,
            });
        }
        if (discount > prevDiscount && discount > 0 && typeof notifyCatalogEvent === 'function') {
            notifyCatalogEvent({
                event: 'discount',
                product_id: currentEditId,
                product_name: name,
                discount,
                prev_discount: prevDiscount,
            });
        }
    }
    showToast('✅ Товар обновлен');
} else {
    const newId = cakes.length > 0 ? Math.max(...cakes.map(c => c.id)) + 1 : 16;
    savedProductId = newId;
    cakes.push({ id: newId, name, price, discount, weight, portions, category, image, image2, tag, stock, composition, description });
    if (typeof notifyCatalogEvent === 'function') {
        notifyCatalogEvent({ event: 'new', product_id: newId, product_name: name });
    }
    if (discount > 0 && typeof notifyCatalogEvent === 'function') {
        notifyCatalogEvent({
            event: 'discount',
            product_id: newId,
            product_name: name,
            discount,
            prev_discount: 0,
        });
    }
    showToast('✅ Товар успешно добавлен');
}

// Сохранение и обновление интерфейса
localStorage.setItem('sweet_catalog', JSON.stringify(cakes));
if (typeof CatalogStock !== 'undefined' && savedProductId != null) {
    CatalogStock.set(savedProductId, stock).catch((e) => console.warn('Stock sync failed:', e));
}
populateAdminDashboard();
if(state.page === 'catalog') renderCatalog();
closeAddProductModal();
}

// ✏️ Открытие формы редактирования
function openEditProductModal(id) {
const cake = cakes.find(c => c.id === id);
if (!cake) return;

currentEditId = id;
// Заполняем поля данными товара
document.getElementById('new-cake-name').value = cake.name;
document.getElementById('new-cake-price').value = cake.price;
document.getElementById('new-cake-discount').value = getCakeDiscount(cake);
document.getElementById('new-cake-weight').value = cake.weight;
document.getElementById('new-cake-category').value = cake.category;
document.getElementById('new-cake-portions').value = cake.portions;
document.getElementById('new-cake-stock').value = cake.stock;
document.getElementById('new-cake-tag').value = cake.tag || '';
document.getElementById('new-cake-desc').value = getCakeDescription(cake);
document.getElementById('new-cake-composition').value = cake.composition || '';
setProductImagePreview(1, cake.image || '');
setProductImagePreview(2, cake.image2 || '');
initProductImagePickers();
initAdminProductSelects();
syncAllAdminProductSelects();

// Меняем заголовок и текст кнопки
const titleEl = document.getElementById('add-product-modal-title');
const saveLabel = document.getElementById('btn-save-product-label');
if (titleEl) titleEl.textContent = 'Редактировать товар';
if (saveLabel) saveLabel.textContent = 'Сохранить изменения';

document.getElementById('add-product-overlay').classList.add('open');
document.getElementById('add-product-modal').classList.add('open');
refreshIcons(document.getElementById('add-product-modal'));
}

// 🗑️ Удаление товара
function deleteProduct(id) {
if (!confirm('Вы действительно хотите удалить этот товар?')) return;
cakes = cakes.filter(c => c.id !== id);
localStorage.setItem('sweet_catalog', JSON.stringify(cakes));
populateAdminDashboard();
if(state.page === 'catalog') renderCatalog();
showToast('🗑️ Товар удален');
}

function exitAdminPanel() {
    clearAdminSession();
    showToast(typeof tr === 'function' ? tr('toast_admin_exit') : 'Вы вышли из режима администратора');
    router('home');
}
function openAdminOrderModal(orderId) {
const orders = JSON.parse(localStorage.getItem('sweet_orders') || '[]');
const order = orders.find(o => o.id === orderId);
if (!order) return showToast('⚠️ Заказ не найден');

// 🆕 ПРИВЯЗЫВАЕМ КНОПКУ ЗАВЕРШЕНИЯ К ТЕКУЩЕМУ ЗАКАЗУ
const btn = document.getElementById('btn-complete-order');
if (btn) btn.onclick = () => completeOrder(orderId);

const content = document.getElementById('admin-order-content');
let itemsHtml = '';
let subtotal = 0;
    
// Генерация списка товаров
order.items.forEach(item => {
    const cake = cakes.find(c => c.id === item.id);
    if (cake) {
        const sum = getCakeFinalPrice(cake) * item.qty;
        subtotal += sum;
        itemsHtml += `
        <div class="flex items-center justify-between py-2.5 border-b border-gray-200/50 dark:border-gray-700/50 last:border-0 last:pb-0 first:pt-0">
            <div class="flex items-center gap-3 min-w-0">
                <img src="${cake.image}" class="w-10 h-10 rounded-lg object-cover shadow-sm flex-shrink-0" alt="${cake.name}">
                <div class="min-w-0">
                    <div class="text-xs font-semibold dark:text-white truncate">${cake.name}</div>
                    <div class="text-[10px] text-text-muted">${item.qty} шт.</div>
                </div>
            </div>
            <div class="text-xs font-bold text-[var(--accent-contrast)] flex-shrink-0 ml-2">${sum} Br</div>
        </div>`;
    }
});

// Формирование блока доставки/адреса
const isDelivery = order.deliveryType === 'delivery';
const locationInfo = isDelivery 
    ? `<div class="flex items-start gap-2 text-xs mt-1"><i data-lucide="map-pin" class="w-3 h-3 mt-0.5 text-text-muted"></i> <span>${order.address || 'Адрес не указан'}</span></div>` 
    : `<div class="flex items-start gap-2 text-xs mt-1"><i data-lucide="store" class="w-3 h-3 mt-0.5 text-text-muted"></i> <span>Самовывоз (ул. Долгобродская 16а)</span></div>`;

// Вставка контента
content.innerHTML = `
    <div class="space-y-5">
        <div>
            <label class="text-xs uppercase tracking-widest text-text-muted font-bold block mb-2">Номер и дата</label>
            <div class="admin-order-field flex justify-between items-center gap-3">
                <div>
                    <div class="text-[10px] text-text-muted uppercase tracking-wide mb-0.5">Заказ</div>
                    <div class="font-bold text-text dark:text-white">#${order.id}</div>
                </div>
                <div class="text-right">
                    <div class="text-[10px] text-text-muted uppercase tracking-wide mb-0.5">Дата</div>
                    <div class="font-medium text-text dark:text-white text-sm">${order.date}</div>
                </div>
            </div>
        </div>

        <div>
            <label class="text-xs uppercase tracking-widest text-text-muted font-bold block mb-2">Информация</label>
            <div class="admin-order-field text-sm space-y-2 dark:text-white">
                ${order.deliveryType === 'delivery' ? `
                <div class="flex justify-between gap-3">
                    <span class="text-text-muted">Оплата</span>
                    <span class="font-medium">${order.paymentMethod === 'cash' ? 'Наличные' : 'Карта'}</span>
                </div>` : ''}
                ${locationInfo}
                ${order.deliveryTime ? `<div class="flex items-center gap-2 text-xs pt-1 border-t border-gray-200/50 dark:border-gray-700/50"><i data-lucide="clock" class="w-3.5 h-3.5 text-text-muted"></i><span>${order.deliveryTime}</span></div>` : ''}
            </div>
        </div>

        <div>
            <label class="text-xs uppercase tracking-widest text-text-muted font-bold block mb-2">Товары</label>
            <div class="admin-order-field space-y-0">
                ${itemsHtml}
            </div>
        </div>

        <div>
            <label class="text-xs uppercase tracking-widest text-text-muted font-bold block mb-2">Итого</label>
            <div class="admin-order-total space-y-1.5">
                <div class="flex justify-between text-xs text-text dark:text-white">
                    <span class="text-text-muted">Сумма товаров</span>
                    <span class="font-medium">${subtotal} Br</span>
                </div>
                ${order.deliveryCost > 0 ? `<div class="flex justify-between text-xs"><span class="text-text-muted">Доставка</span><span class="font-medium dark:text-white">${order.deliveryCost} Br</span></div>` : ''}
                ${order.bonusDeduct > 0 ? `<div class="flex justify-between text-xs"><span class="text-text-muted">Списание бонусов</span><span class="font-medium text-red-500">-${order.bonusDeduct} Br</span></div>` : ''}
                <div class="flex justify-between text-sm font-bold text-[var(--accent-contrast)] pt-2 border-t border-[var(--accent)]/20 mt-1">
                    <span>К оплате</span>
                    <span>${order.total} Br</span>
                </div>
            </div>
        </div>
    </div>
`;

// Открытие окна
document.getElementById('admin-order-overlay').classList.add('open');
document.getElementById('admin-order-modal').classList.add('open');
refreshIcons(document.getElementById('admin-order-modal'));
}

// Закрытие окна
function closeAdminOrderModal() {
document.getElementById('admin-order-overlay').classList.remove('open');
document.getElementById('admin-order-modal').classList.remove('open');
}

function moveOrderToHistory(orderId, status, options = {}) {
    const { restoreStock = false, adjustBonuses = false } = options;
    let activeOrders = JSON.parse(localStorage.getItem('sweet_orders')) || [];
    let historyOrders = JSON.parse(localStorage.getItem('sweet_completed_orders')) || [];

    const idx = activeOrders.findIndex(o => o.id === orderId);
    if (idx === -1) return null;

    const order = activeOrders[idx];
    order.status = status;
    order.completedDate = new Date().toLocaleDateString('ru-RU');

    if (restoreStock && order.items && typeof CatalogStock === 'undefined') {
        order.items.forEach(item => {
            const cake = cakes.find(c => c.id === item.id);
            if (cake) cake.stock += item.qty;
        });
        if (typeof updateStockDisplays === 'function') updateStockDisplays();
    }

    if (adjustBonuses) {
        let delta = 0;
        if (order.useBonuses && order.bonusDeduct > 0) delta += order.bonusDeduct;
        if (!order.useBonuses && order.bonusAccrual > 0) delta -= order.bonusAccrual;
        if (delta !== 0) {
            const newBonus = Math.max(0, (state.bonusPoints || 0) + delta);
            if (typeof applyBonusPoints === 'function') applyBonusPoints(newBonus);
            else {
                state.bonusPoints = newBonus;
                localStorage.setItem('sweet_bonuses', String(newBonus));
                if (typeof updateProfileStats === 'function') updateProfileStats();
            }
        }
    }

    activeOrders.splice(idx, 1);
    historyOrders.unshift(order);

    state.orders = activeOrders;
    state.completedOrders = historyOrders;
    localStorage.setItem('sweet_orders', JSON.stringify(activeOrders));
    localStorage.setItem('sweet_completed_orders', JSON.stringify(historyOrders));

    return order;
}

function refreshAfterOrderMovedToHistory(orderId) {
    const activeOrders = state.orders || [];
    if (activeOrders.length === 0) {
        if (typeof populateAdminDashboard === 'function') populateAdminDashboard();
    } else {
        const row = document.querySelector(`button[onclick*="openAdminOrderModal('${orderId}')"]`)?.closest('tr');
        if (row) {
            row.style.opacity = '0';
            row.style.transform = 'translateX(-20px)';
            row.style.transition = 'all 0.3s ease';
            setTimeout(() => row.remove(), 300);
        } else if (typeof populateAdminDashboard === 'function') {
            populateAdminDashboard();
        }
    }

    if (state.page === 'profile') {
        renderProfileOrders();
        if (typeof renderProfileActiveOrders === 'function') renderProfileActiveOrders();
        updateProfileStats();
    }
}

function completeOrder(orderId) {
    const order = moveOrderToHistory(orderId, 'Завершен');
    if (!order) return showToast('⚠️ Заказ не найден');

    closeAdminOrderModal();
    refreshAfterOrderMovedToHistory(orderId);
    showToast('✅ Заказ завершен и перемещен в историю');
}

function cancelOrder(orderId) {
    cancelOrderAsync(orderId).catch((e) => {
        console.error('Cancel order failed:', e);
        showToast('⚠️ Не удалось отменить заказ');
    });
}

async function cancelOrderAsync(orderId) {
    const activeOrder = (state.orders || []).find(o => o.id === orderId);
    if (!activeOrder) return showToast('⚠️ Заказ не найден');
    if (!confirm('Отменить заказ?')) return;

    if (activeOrder.items?.length && typeof CatalogStock !== 'undefined') {
        try {
            await CatalogStock.adjust(activeOrder.items.map(item => ({ product_id: item.id, delta: item.qty })));
        } catch (e) {
            console.warn('Stock restore failed:', e);
            showToast('⚠️ Не удалось вернуть товары на склад');
            return;
        }
    }

    const order = moveOrderToHistory(orderId, 'Отменён', {
        restoreStock: typeof CatalogStock === 'undefined',
        adjustBonuses: true,
    });
    if (!order) return showToast('⚠️ Заказ не найден');

    if (typeof notifyOrderStatusChange === 'function') {
        notifyOrderStatusChange(order, 'Отменён');
    }

    refreshAfterOrderMovedToHistory(orderId);
    showToast('Заказ отменён и перемещён в историю');
}

function getStatusBadgeClass(status) {
const s = status || 'В обработке';
if (s === 'В обработке') return 'text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800';
if (s === 'Готовится') return 'text-amber-600 bg-amber-100 dark:text-amber-400 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800';
if (s === 'Доставлен' || s === 'Завершен') return 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/30 border border-green-200 dark:border-green-800';
if (s === 'Отменён' || s === 'Отменен') return 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/30 border border-red-200 dark:border-red-800';
return 'text-[var(--accent-contrast)] bg-[var(--accent)]/15 border border-[var(--accent)]/20';
}

// 🆕 Карточка одного активного заказа
function buildProfileActiveOrderCardHtml(order, isMulti) {
    const itemsHtml = order.items.map(item => {
        const cake = cakes.find(c => c.id === item.id);
        const name = cake ? cake.name : 'Десерт';
        const price = cake ? getCakeFinalPrice(cake) : 0;
        return `
        <div class="flex items-center gap-2 p-2 rounded-lg bg-white/50 dark:bg-white/5">
            <div class="w-8 h-8 rounded-md bg-gradient-to-br from-[var(--accent)]/20 to-[var(--accent-contrast)]/20 flex items-center justify-center flex-shrink-0">
                <i data-lucide="package" class="w-4 h-4 text-[var(--accent-contrast)]"></i>
            </div>
            <div class="flex-1 min-w-0">
                <div class="text-xs font-medium text-text dark:text-white truncate">${name}</div>
                <div class="text-[10px] text-text-muted">${item.qty} шт. × ${price} Br</div>
            </div>
            <div class="text-xs font-semibold text-[var(--accent-contrast)]">${item.qty * price} Br</div>
        </div>`;
    }).join('');

    const isDelivery = order.deliveryType === 'delivery';
    const typeIcon = isDelivery ? 'truck' : 'shopping-bag';
    const typeText = isDelivery ? 'Доставка курьером' : 'Самовывоз';
    const addrIcon = isDelivery ? 'map-pin' : 'store';
    const addrLabel = isDelivery ? 'Адрес доставки' : 'Пункт выдачи';
    const titleHtml = isMulti
        ? `<h3 class="text-sm font-semibold flex items-center gap-2 text-text dark:text-white"><i data-lucide="${typeIcon}" class="w-4 h-4 text-[var(--accent-contrast)]"></i>${order.id}</h3>`
        : `<h2 class="text-base font-semibold flex items-center gap-2 text-text dark:text-white"><i data-lucide="${typeIcon}" class="w-4 h-4 text-[var(--accent-contrast)]"></i> Активный заказ</h2>`;

    return `
    <div class="profile-active-order-card">
        <div class="flex items-center justify-between mb-3">
            ${titleHtml}
            <span class="text-[10px] font-medium ${getStatusBadgeClass(order.status)} px-2 py-0.5 rounded-md flex-shrink-0">${order.status || 'В обработке'}</span>
        </div>
        <div class="mb-3 p-3 rounded-xl bg-white/70 dark:bg-white/10 border border-[var(--accent)]/20">
            <div class="flex items-center justify-between mb-2">
                <span class="text-xs font-medium dark:text-white">${typeText}</span>
                ${isMulti ? '' : `<span class="text-[10px] font-medium text-[var(--accent-contrast)] bg-[var(--accent)]/15 px-2 py-0.5 rounded-md">${order.id}</span>`}
            </div>
            ${isDelivery ? `
            <div class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-2 text-xs text-text-muted"><i data-lucide="clock" class="w-3.5 h-3.5"></i><span>${order.deliveryTime || 'Скоро'}</span></div>
                <button type="button" onclick="this.querySelector('.phone-num').classList.toggle('hidden')" class="profile-active-order-contact-btn">
                    <span class="flex items-center gap-1.5"><i data-lucide="phone" class="w-3 h-3"></i> Связаться</span>
                    <span class="phone-num hidden text-[9px] mt-0.5">+375 (29) 123-45-67</span>
                </button>
            </div>
            <div class="flex items-center gap-2 text-xs text-text-muted mt-2 pt-2 border-t border-gray-200/30 dark:border-gray-700/30">
                <i data-lucide="${order.paymentMethod === 'cash' ? 'banknote' : 'credit-card'}" class="w-3.5 h-3.5"></i>
                <span>${order.paymentMethod === 'cash' ? 'Оплата наличными' : 'Оплата картой'}</span>
            </div>
            ` : `
            <div class="flex items-center justify-between gap-3">
                <div class="flex flex-col gap-1.5">
                    <div class="flex items-center gap-2 text-xs text-text-muted"><i data-lucide="store" class="w-3.5 h-3.5"></i><span>Забрать сегодня</span></div>
                    <div class="flex items-center gap-1.5 text-[10px] text-text-muted"><i data-lucide="clock" class="w-3 h-3"></i><span>${order.pickupSchedule || 'Пн-Пт: 9:00 - 20:00'}</span></div>
                </div>
                <button type="button" onclick="this.querySelector('.phone-num').classList.toggle('hidden')" class="profile-active-order-contact-btn">
                    <span class="flex items-center gap-1.5"><i data-lucide="phone" class="w-3 h-3"></i> Связаться</span>
                    <span class="phone-num hidden text-[9px] mt-0.5">+375 (29) 252-01-30</span>
                </button>
            </div>
            `}
        </div>
        <div class="mb-3 p-2.5 rounded-xl bg-white/70 dark:bg-white/10 border border-[var(--accent)]/20">
            <div class="flex items-start gap-2">
                <i data-lucide="${addrIcon}" class="w-3.5 h-3.5 text-[var(--accent-contrast)] mt-0.5 flex-shrink-0"></i>
                <div>
                    <div class="text-[10px] font-semibold text-text-muted uppercase tracking-wider mb-0.5">${addrLabel}</div>
                    <div class="text-xs text-text dark:text-white">${order.address}</div>
                </div>
            </div>
        </div>
        <div>
            <div class="text-[10px] font-semibold text-text-muted uppercase tracking-wider mb-2">Товары в заказе</div>
            <div class="profile-active-order-items${order.items.length > 2 ? ' is-scrollable custom-cart-scroll' : ''}">${itemsHtml}</div>
            <div class="mt-2 pt-2 border-t border-gray-200/50 dark:border-gray-700/40 flex flex-col gap-1">
                ${order.deliveryType === 'delivery' && order.deliveryCost != null ? `<div class="flex justify-between items-center text-xs"><span class="text-text-muted">Доставка:</span><span class="font-medium ${order.deliveryCost === 0 ? 'text-green-600 dark:text-green-400' : 'text-text dark:text-white'}">${order.deliveryCost === 0 ? 'Бесплатно' : order.deliveryCost + ' Br'}</span></div>` : ''}
                ${order.useBonuses && order.bonusDeduct > 0 ? `<div class="flex justify-between items-center text-xs"><span class="text-text-muted">Списание бонусов:</span><span class="font-medium text-red-500 dark:text-red-400">-${order.bonusDeduct} Br</span></div>` : ''}
                ${!order.useBonuses && order.bonusAccrual > 0 ? `<div class="flex justify-between items-center text-xs"><span class="text-text-muted">Начисление бонусов:</span><span class="font-medium text-green-600 dark:text-green-400">+${order.bonusAccrual} Br</span></div>` : ''}
                <div class="flex justify-between items-center pt-1 border-t border-gray-200/30 dark:border-gray-700/30 mt-1"><span class="text-xs font-semibold text-text dark:text-white">Итого:</span><span class="text-sm font-bold text-[var(--accent-contrast)]">${order.total.toLocaleString()} Br</span></div>
            </div>
        </div>
        <div class="mt-3 pt-3 border-t border-gray-200/50 dark:border-gray-700/40 flex justify-end">
            <button type="button" onclick="cancelOrder('${String(order.id).replace(/'/g, "\\'")}')" class="profile-active-order-cancel-btn">
                <i data-lucide="x-circle" class="w-3.5 h-3.5"></i>
                <span>Отменить</span>
            </button>
        </div>
    </div>`;
}

function renderProfileActiveOrders() {
    const container = document.getElementById('active-order-wrapper');
    if (!container) return;

    const orders = state.orders || [];
    if (orders.length === 0) return;

    const isMulti = orders.length > 1;
    const cardsHtml = orders.map(order => buildProfileActiveOrderCardHtml(order, isMulti)).join('');
    const scrollClass = isMulti
        ? 'profile-active-orders-scroll is-multi custom-cart-scroll'
        : 'profile-active-orders-scroll custom-cart-scroll';

    const sectionHeader = isMulti ? `
        <div class="flex items-center justify-between mb-2 flex-shrink-0">
            <h2 class="text-sm font-semibold flex items-center gap-2 text-text dark:text-white">
                <i data-lucide="package" class="w-4 h-4 text-[var(--accent-contrast)]"></i>
                <span data-i18n="profile_orders_active">Активные заказы</span>
            </h2>
            <span class="text-[10px] font-medium text-[var(--accent-contrast)] bg-[var(--accent)]/15 px-2 py-0.5 rounded-md">${orders.length}</span>
        </div>` : '';

    container.innerHTML = `${sectionHeader}<div class="${scrollClass}">${cardsHtml}</div>`;
    refreshIcons(container);

    if (isMulti) {
        const scroll = container.querySelector('.profile-active-orders-scroll');
        if (scroll) scroll.scrollLeft = scroll.scrollWidth;
    }
}

function updateProfileActiveOrder() {
    renderProfileActiveOrders();
}

function getAccountInfo() {
  if (typeof Auth !== 'undefined') {
    const u = Auth.getUser();
    if (u && u.email) {
      const name = u.full_name || 'Гость';
      const initials = getUserInitials(name);
      const avatarUrl = getUserAvatarUrl();
      return { name, email: u.email, initials, avatarUrl };
    }
  }
  const accountBtn = document.getElementById('account-btn');
  if (!accountBtn) return { name: 'Гость', email: '', initials: 'Г' };
  
  const name = document.getElementById('account-display-name')?.textContent.trim() || 'Гость';
  const email = document.getElementById('account-display-email')?.textContent.trim() || '';
  const initials = getUserInitials(name);
  
  return { name, email, initials };
}
