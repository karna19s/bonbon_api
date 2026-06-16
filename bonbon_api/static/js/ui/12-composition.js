// =========================================
// 12. COMPOSITION POPUP
// =========================================
function findCompositionPopup(cakeId) {
    if (cakeId != null) {
        const inCard = document.querySelector(`.product-card[data-cake-id="${cakeId}"] .composition-popup`);
        if (inCard) return inCard;
    }
    return document.querySelector('.composition-popup.open') || document.querySelector('.composition-popup');
}

function showComposition(btn, cakeId) {
    closeAllCompositionPopups();
    const cake = cakes.find(c => c.id === cakeId);
    if (!cake) return;
    const card = btn.closest('.product-card');
    if (!card) return;
    let popup = card.querySelector('.composition-popup');
    if (!popup) {
        popup = document.createElement('div');
        popup.className = 'composition-popup';
        card.appendChild(popup);
    }
    popup.innerHTML = `
<div class="composition-popup-header">
<div class="composition-popup-title">${cake.name}</div>
<button type="button" class="composition-popup-close" onclick="event.stopPropagation(); closeComposition(${cakeId});" aria-label="Закрыть">
<i data-lucide="x" class="w-4 h-4"></i>
</button>
</div>
<div class="composition-popup-content">
<div class="composition-popup-label">Полный состав продукта</div>
<div class="composition-popup-text">${getCakeComposition(cake)}</div>
</div>`;
    setTimeout(() => {
        popup.classList.add('open');
        refreshIcons(popup);
    }, 10);
}

function closeComposition(cakeId) {
    const popup = findCompositionPopup(cakeId);
    if (!popup) return;
    popup.classList.remove('open');
    setTimeout(() => { popup.remove(); }, 300);
}

function closeAllCompositionPopups() {
    document.querySelectorAll('.composition-popup.open').forEach(popup => {
        popup.classList.remove('open');
        setTimeout(() => { popup.remove(); }, 300);
    });
}

document.addEventListener('click', (e) => {
    if (e.target.closest('.product-card') || e.target.closest('.composition-popup')) return;
    closeAllCompositionPopups();
});
