// =========================================
// 16. INITIALIZATION
// =========================================
window.addEventListener('DOMContentLoaded', () => {
if(state.dark) { document.documentElement.classList.add('dark'); updateDarkSwitch(); }
applyTheme(state.theme);
applyLang(state.lang);
if (typeof syncAdminSettingsTabUI === 'function') syncAdminSettingsTabUI();

refreshIcons(document.getElementById('sidebar'));

updateBadges();
router('home');
document.addEventListener('visibilitychange', () => {
    document.body.classList.toggle('paused-bg', document.hidden);
});
initInfiniteReviews();
initHeaderControls();
if (typeof initAuthModal === 'function') initAuthModal();
if (typeof syncSidebarLayout === 'function') {
    syncSidebarLayout();
    window.addEventListener('resize', syncSidebarLayout);
}
setRating(5);
checkAddressState();
if (typeof Auth !== 'undefined' && Auth.isLoggedIn() && typeof mergeStoredAvatar === 'function') {
    let u = mergeStoredAvatar(Auth.getUser());
    if (typeof mergeStoredBonuses === 'function') u = mergeStoredBonuses(u);
    if (u) {
        localStorage.setItem('bonbon_user', JSON.stringify(u));
        syncUserUI(u);
    }
} else if (typeof Auth !== 'undefined' && Auth.isLoggedIn()) {
    syncUserUI(Auth.getUser());
}
updateProfileStats();
});
