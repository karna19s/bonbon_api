// =========================================
// 8. FAVORITES ACTIONS
// =========================================
function syncFavoriteButtons(id) {
document.querySelectorAll(`.product-card[data-cake-id="${id}"] button[onclick*="toggleFavorite"]`).forEach(b => {
const icon = b.querySelector('svg, i');
const isNowFav = state.favorites.includes(id);
if (isNowFav) { b.classList.remove('text-gray-400', 'dark:text-gray-500'); b.classList.add('text-red-500'); if (icon) icon.classList.add('fill-current'); }
else { b.classList.remove('text-red-500'); b.classList.add('text-gray-400', 'dark:text-gray-500'); if (icon) icon.classList.remove('fill-current'); }
});
}

function refreshFavoritePage() {
if (state.page === 'favorites') renderFavorites();
else if (state.page === 'catalog') filterCatalog();
else renderHome();
}

function toggleFavorite(id, btn) {
const isFav = state.favorites.includes(id);
if (!isFav && typeof requireAuth === 'function' && !requireAuth('toast_auth_fav')) return;
const t = i18n[state.lang];
if (btn) {
const icon = btn.querySelector('svg, i');
if (!isFav) { btn.classList.remove('text-gray-400', 'dark:text-gray-500'); btn.classList.add('text-red-500'); if (icon) icon.classList.add('fill-current'); }
else { btn.classList.remove('text-red-500'); btn.classList.add('text-gray-400', 'dark:text-gray-500'); if (icon) icon.classList.remove('fill-current'); }
}
if (isFav) {
state.favorites = state.favorites.filter(fid => fid !== id);
localStorage.setItem('sweet_favs', JSON.stringify(state.favorites));
updateBadges();
syncFavoriteButtons(id);
refreshFavoritePage();
showUndoToast(t.toast_removed_fav, () => {
if (!state.favorites.includes(id)) state.favorites.push(id);
localStorage.setItem('sweet_favs', JSON.stringify(state.favorites));
updateBadges();
syncFavoriteButtons(id);
refreshFavoritePage();
}, typeof tr === 'function' ? tr('toast_action_cancelled') : t.toast_action_cancelled);
return;
}
state.favorites.push(id);
localStorage.setItem('sweet_favs', JSON.stringify(state.favorites));
updateBadges();
syncFavoriteButtons(id);
refreshFavoritePage();
showUndoToast(t.toast_added_fav, () => {
state.favorites = state.favorites.filter(fid => fid !== id);
localStorage.setItem('sweet_favs', JSON.stringify(state.favorites));
updateBadges();
syncFavoriteButtons(id);
refreshFavoritePage();
}, typeof tr === 'function' ? tr('toast_action_cancelled') : t.toast_action_cancelled);
}

function toggleFavoriteInCart(id) {
if (typeof requireAuth === 'function' && !requireAuth('toast_auth_fav')) return;
const t = i18n[state.lang];
const cartItem = state.cart.find(i => i.id === id);
const qty = cartItem ? cartItem.qty : 1;
const wasAlreadyFav = state.favorites.includes(id);
if (!wasAlreadyFav) state.favorites.push(id);
state.cart = state.cart.filter(i => i.id !== id);
localStorage.setItem('sweet_favs', JSON.stringify(state.favorites));
localStorage.setItem('sweet_cart', JSON.stringify(state.cart));
updateBadges();
updateStockDisplays();
renderCart();
showUndoToast(t.toast_added_fav, () => {
if (!wasAlreadyFav) state.favorites = state.favorites.filter(fid => fid !== id);
const existing = state.cart.find(i => i.id === id);
if (existing) existing.qty += qty;
else state.cart.push({ id, qty });
localStorage.setItem('sweet_favs', JSON.stringify(state.favorites));
localStorage.setItem('sweet_cart', JSON.stringify(state.cart));
updateBadges();
updateStockDisplays();
renderCart();
}, typeof tr === 'function' ? tr('toast_action_cancelled') : t.toast_action_cancelled);
}
