const Auth = {
    async check() {
        const token = localStorage.getItem('bonbon_token');
        if (!token) return null;
        try {
            const user = await api.get('/auth/me');
            migrateLegacyAvatarStorage(user);
            let merged = mergeStoredAvatar(user);
            merged = mergeStoredBonuses(merged);
            localStorage.setItem('bonbon_user', JSON.stringify(merged));
            return merged;
        } catch (e) {
            const cached = this.getUser();
            if (cached?.email) {
                migrateLegacyAvatarStorage(cached);
                let merged = mergeStoredAvatar(cached);
                merged = mergeStoredBonuses(merged);
                localStorage.setItem('bonbon_user', JSON.stringify(merged));
                return merged;
            }
            this.logout(false);
            return null;
        }
    },

    async login(email, password) {
        const data = await api.post('/auth/login', { 
            email: email.trim().toLowerCase(), 
            password: password 
        });
        localStorage.setItem('bonbon_token', data.access_token);
        migrateLegacyAvatarStorage(data.user);
        let merged = mergeStoredAvatar(data.user);
        merged = mergeStoredBonuses(merged);
        localStorage.setItem('bonbon_user', JSON.stringify(merged));
        return merged;
    },

    async register(email, password, fullName, phone) {
        const data = await api.post('/auth/register', { 
            email: email, 
            password: password, 
            full_name: fullName, 
            phone: phone 
        });
        localStorage.setItem('bonbon_token', data.access_token);
        migrateLegacyAvatarStorage(data.user);
        let merged = mergeStoredAvatar(data.user);
        merged = mergeStoredBonuses(merged);
        localStorage.setItem('bonbon_user', JSON.stringify(merged));
        return merged;
    },

    async loginGoogle() {
        if (this._googleAuthPending) return;
        this._googleAuthPending = true;
        try {
            if (typeof closeAuthModalForce === 'function') closeAuthModalForce();
            const data = await api.get('/auth/google/url');
            if (data.authorization_url) {
                window.location.href = data.authorization_url;
                return;
            }
            alert('Ошибка: сервер не вернул ссылку для входа');
        } catch (err) {
            console.error('Google Auth Error:', err);
            alert('Не удалось открыть окно входа Google: ' + err.message);
        } finally {
            this._googleAuthPending = false;
        }
    },

    logout(reload = true) {
        localStorage.removeItem('bonbon_token');
        localStorage.removeItem('bonbon_user');
        localStorage.removeItem('sweet_isAdmin');
        try { sessionStorage.removeItem('sweet_isAdmin'); } catch (e) { /* ignore */ }
        if (typeof state !== 'undefined') {
            state.isAdmin = false;
        }
        if (typeof clearAdminSession === 'function') clearAdminSession();
        else if (typeof syncAdminSettingsTabUI === 'function') syncAdminSettingsTabUI();
        if (reload) {
            window.location.href = '/';
        } else {
            syncUserUI(null);
        }
    },

    getUser() {
        const userStr = localStorage.getItem('bonbon_user');
        return userStr ? JSON.parse(userStr) : null;
    },

    isLoggedIn() {
        return !!localStorage.getItem('bonbon_token');
    }
};

function avatarStorageKey(userId) {
    return userId != null ? `sweet_avatar_url_${userId}` : null;
}

function isOAuthProviderAvatar(url) {
    return /googleusercontent\.com|ggpht\.com/i.test(String(url || ''));
}

function isCustomAvatar(url) {
    if (!url) return false;
    if (isOAuthProviderAvatar(url)) return false;
    if (url.startsWith('data:')) return true;
    if (url.includes('dicebear.com')) return true;
    if (url.startsWith('/static/uploads/avatars/')) return true;
    return false;
}

function pickAvatarUrl(serverUrl, storedUrl) {
    if (isCustomAvatar(storedUrl)) return storedUrl;
    if (isCustomAvatar(serverUrl)) return serverUrl;
    return '';
}

function migrateLegacyAvatarStorage(user) {
    if (!user?.id) return;
    const legacy = localStorage.getItem('sweet_avatar_url');
    if (!legacy) return;
    const key = avatarStorageKey(user.id);
    if (key && !localStorage.getItem(key) && isCustomAvatar(legacy)) {
        localStorage.setItem(key, legacy);
    }
    localStorage.removeItem('sweet_avatar_url');
}

function mergeStoredAvatar(user) {
    if (!user?.id) return user;
    migrateLegacyAvatarStorage(user);
    const key = avatarStorageKey(user.id);
    let stored = key ? (localStorage.getItem(key) || '') : '';
    if (stored && !isCustomAvatar(stored)) {
        if (key) localStorage.removeItem(key);
        stored = '';
    }
    const avatar_url = pickAvatarUrl(user.avatar_url, stored) || null;
    if (key) {
        if (avatar_url) localStorage.setItem(key, avatar_url);
        else localStorage.removeItem(key);
    }
    return { ...user, avatar_url };
}

function bonusStorageKey(userId) {
    return userId != null ? `sweet_bonuses_${userId}` : 'sweet_bonuses';
}

function toBonusInt(value) {
    const n = parseInt(value, 10);
    return Number.isFinite(n) && n >= 0 ? n : null;
}

function migrateLegacyBonusStorage(user) {
    if (!user?.id) return;
    const legacy = localStorage.getItem('sweet_bonuses');
    if (legacy == null || legacy === '') return;
    const key = bonusStorageKey(user.id);
    if (key && localStorage.getItem(key) == null) {
        localStorage.setItem(key, legacy);
    }
    localStorage.removeItem('sweet_bonuses');
}

function pickBonusPoints(serverPts, storedPts) {
    const server = toBonusInt(serverPts);
    const stored = toBonusInt(storedPts);
    if (server !== null) return server;
    if (stored !== null) return stored;
    return 0;
}

function mergeStoredBonuses(user) {
    if (!user?.id) return user;
    migrateLegacyBonusStorage(user);
    const key = bonusStorageKey(user.id);
    const stored = key ? localStorage.getItem(key) : null;
    const bonus_points = pickBonusPoints(user.bonus_points, stored);
    if (key) localStorage.setItem(key, String(bonus_points));
    if (typeof state !== 'undefined') state.bonusPoints = bonus_points;
    return { ...user, bonus_points };
}

function persistBonuses(points, user) {
    const u = user || (typeof Auth !== 'undefined' ? Auth.getUser() : null);
    const bonus_points = toBonusInt(points) ?? 0;
    if (typeof state !== 'undefined') state.bonusPoints = bonus_points;
    if (u?.id) {
        localStorage.setItem(bonusStorageKey(u.id), String(bonus_points));
        u.bonus_points = bonus_points;
        localStorage.setItem('bonbon_user', JSON.stringify(u));
    } else {
        localStorage.setItem('sweet_bonuses', String(bonus_points));
    }
    return bonus_points;
}

function syncBonusesToServer(points) {
    if (typeof Auth === 'undefined' || !Auth.isLoggedIn()) return Promise.resolve(null);
    const bonus_points = toBonusInt(points) ?? 0;
    return api.put('/auth/me/bonuses', { bonus_points })
        .then((updated) => {
            if (!updated?.id) return null;
            const merged = mergeStoredBonuses(updated);
            localStorage.setItem('bonbon_user', JSON.stringify(merged));
            if (typeof updateProfileStats === 'function') updateProfileStats();
            if (typeof updateCartTotals === 'function') updateCartTotals();
            return merged;
        })
        .catch((e) => {
            console.warn('Bonus sync failed:', e);
            return null;
        });
}

function applyBonusPoints(points) {
    persistBonuses(points);
    if (typeof updateProfileStats === 'function') updateProfileStats();
    if (typeof updateCartTotals === 'function') updateCartTotals();
    syncBonusesToServer(points);
}

function getUserInitials(name) {
    if (!name) return '?';
    const guestRu = 'Гость', guestEn = 'Guest';
    if (name === guestRu || name === guestEn) return '?';
    return name.trim().split(/\s+/).map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';
}

function setAvatarEl(letterEl, imgEl, name, avatarUrl) {
    if (!letterEl) return;
    const url = isCustomAvatar(avatarUrl) ? avatarUrl : '';
    if (url && imgEl) {
        imgEl.src = url;
        imgEl.classList.remove('hidden');
        letterEl.classList.add('hidden');
        return;
    }
    if (imgEl) {
        imgEl.src = '';
        imgEl.classList.add('hidden');
    }
    letterEl.classList.remove('hidden');
    letterEl.textContent = getUserInitials(name);
}

function getUserAvatarUrl() {
    const u = typeof Auth !== 'undefined' ? Auth.getUser() : null;
    if (!u?.id) return '';
    const key = avatarStorageKey(u.id);
    const stored = key ? (localStorage.getItem(key) || '') : '';
    return pickAvatarUrl(u.avatar_url, stored);
}

function applyUserAvatar(avatarUrl) {
    const url = isCustomAvatar(avatarUrl) ? avatarUrl : '';
    const u = typeof Auth !== 'undefined' ? Auth.getUser() : null;

    if (u?.id) {
        const key = avatarStorageKey(u.id);
        if (url) {
            localStorage.setItem(key, url);
            u.avatar_url = url;
        } else {
            localStorage.removeItem(key);
            delete u.avatar_url;
        }
        localStorage.setItem('bonbon_user', JSON.stringify(u));
    }

    syncUserUI(u);
    if (typeof syncUserReviewsAvatar === 'function') syncUserReviewsAvatar(url);

    if (typeof Auth !== 'undefined' && Auth.isLoggedIn()) {
        api.put('/auth/me/avatar', { avatar_url: url || null })
            .then((updated) => {
                if (!updated?.id) return;
                migrateLegacyAvatarStorage(updated);
                const merged = mergeStoredAvatar(updated);
                localStorage.setItem('bonbon_user', JSON.stringify(merged));
                const key = avatarStorageKey(merged.id);
                if (key && merged.avatar_url) localStorage.setItem(key, merged.avatar_url);
                else if (key) localStorage.removeItem(key);
                syncUserUI(merged);
                if (typeof syncUserReviewsAvatar === 'function') syncUserReviewsAvatar(merged.avatar_url || '');
            })
            .catch((e) => console.warn('Avatar save failed:', e));
    }
}

function refreshAiChatUserAvatars() {
    const url = getUserAvatarUrl();
    const name = (typeof Auth !== 'undefined' && Auth.getUser()?.full_name) || '';
    document.querySelectorAll('.ai-row-avatar--user').forEach(el => {
        if (url) {
            el.innerHTML = `<img src="${url}" alt="" class="w-full h-full object-cover rounded-full">`;
            return;
        }
        const initials = getUserInitials(name);
        if (initials !== '?') {
            el.innerHTML = `<span class="text-[10px] font-bold leading-none">${initials}</span>`;
        } else {
            el.innerHTML = `<i data-lucide="user" class="w-4 h-4"></i>`;
            if (typeof refreshIcons === 'function') refreshIcons(el);
        }
    });
}

function renderReviewAvatarHtml(review) {
    const url = review.avatarUrl || review.avatar_url;
    const size = 'w-12 h-12 rounded-full mb-1.5 flex-shrink-0 shadow-[0_2px_6px_rgba(0,0,0,0.15),inset_0_1px_0_rgba(255,255,255,0.4)]';
    if (url) {
        return `<div class="${size} overflow-hidden"><img src="${url}" class="w-full h-full object-cover" alt=""></div>`;
    }
    const color = review.color || 'from-[var(--accent)] to-[var(--accent-contrast)]';
    const initials = review.initials || getUserInitials(review.name);
    return `<div class="${size} bg-gradient-to-br ${color} flex items-center justify-center text-white font-bold text-xs">${initials}</div>`;
}

function setDetailReviewAvatar(review) {
    const el = document.getElementById('detail-avatar');
    if (!el || !review) return;
    const url = review.avatarUrl || review.avatar_url;
    if (url) {
        el.className = 'w-12 h-12 rounded-full overflow-hidden shadow-md flex-shrink-0';
        el.innerHTML = `<img src="${url}" class="w-full h-full object-cover" alt="">`;
    } else {
        el.className = 'w-12 h-12 rounded-full bg-gradient-to-br from-[var(--accent)] to-[var(--accent-contrast)] flex items-center justify-center text-white font-bold shadow-md flex-shrink-0';
        el.textContent = review.initials || getUserInitials(review.name);
    }
}

function syncUserUI(user) {
    const u = user !== undefined ? user : Auth.getUser();
    const isLoggedIn = !!(u && u.email);
    const name = isLoggedIn ? (u.full_name || u.email || '') : '';
    const email = isLoggedIn ? (u.email || '') : '';
    const avatarUrl = isLoggedIn ? getUserAvatarUrl() : '';
    const profileGuestTitle = (typeof tr === 'function') ? tr('profile_sign_in') : 'Войдите в аккаунт';

    const setText = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
    };

    if (isLoggedIn) {
        setText('account-display-name', name);
        setText('dropdown-display-name', name);
        setText('profile-display-name', name);
    } else {
        setText('profile-display-name', profileGuestTitle);
    }

    const accountEmail = document.getElementById('account-display-email');
    if (accountEmail) {
        accountEmail.textContent = email;
        accountEmail.classList.toggle('hidden', !email);
    }
    const dropdownEmail = document.getElementById('dropdown-display-email');
    if (dropdownEmail) {
        dropdownEmail.textContent = email;
        dropdownEmail.classList.toggle('hidden', !email);
    }
    const profileEmailWrap = document.getElementById('profile-display-email');
    const profileEmailText = document.getElementById('profile-display-email-text');
    if (profileEmailText) profileEmailText.textContent = email;
    if (profileEmailWrap) profileEmailWrap.classList.toggle('hidden', !email);

    const avatarName = isLoggedIn ? name : '';
    if (isLoggedIn) {
        setAvatarEl(
            document.getElementById('account-avatar-letter'),
            document.getElementById('account-avatar-img'),
            avatarName,
            avatarUrl
        );
        setAvatarEl(
            document.getElementById('dropdown-avatar-letter'),
            document.getElementById('dropdown-avatar-img'),
            avatarName,
            avatarUrl
        );
    }
    setAvatarEl(
        document.getElementById('avatar-letter'),
        document.getElementById('avatar-img'),
        avatarName,
        avatarUrl
    );

    const loginBtn = document.getElementById('header-login-btn');
    const notifWrap = document.getElementById('notif-wrap');
    const notifDivider = document.getElementById('notif-account-divider');
    const accountWrap = document.getElementById('account-wrap');
    const accountArrow = document.getElementById('account-arrow');
    if (loginBtn) loginBtn.classList.toggle('hidden', isLoggedIn);
    if (notifWrap) notifWrap.classList.toggle('hidden', !isLoggedIn);
    if (notifDivider) notifDivider.classList.toggle('hidden', !isLoggedIn);
    if (accountWrap) accountWrap.classList.toggle('hidden', !isLoggedIn);
    if (accountArrow) accountArrow.classList.toggle('hidden', !isLoggedIn);
    if (!isLoggedIn) {
        closeAccountDropdown?.();
        closeNotifications?.();
    }

    if (isLoggedIn && typeof state !== 'undefined') {
        const bonusUser = typeof mergeStoredBonuses === 'function' ? mergeStoredBonuses(u) : u;
        if (bonusUser !== u) {
            localStorage.setItem('bonbon_user', JSON.stringify(bonusUser));
        }
        state.bonusPoints = bonusUser.bonus_points ?? state.bonusPoints;
        state.isAdmin = typeof isAdminSessionActive === 'function' ? isAdminSessionActive() : false;
        if (typeof updateProfileStats === 'function') updateProfileStats();
    } else if (typeof state !== 'undefined') {
        state.isAdmin = false;
        localStorage.removeItem('sweet_isAdmin');
        try { sessionStorage.removeItem('sweet_isAdmin'); } catch (e) { /* ignore */ }
    }

    if (typeof updateUserSinceStatus === 'function') {
        updateUserSinceStatus(isLoggedIn ? u : null);
    }

    refreshAiChatUserAvatars();
    if (typeof syncNotificationsForAuth === 'function') syncNotificationsForAuth();
    if (typeof syncReviewUserIds === 'function') syncReviewUserIds();
    if (typeof syncAdminSettingsTabUI === 'function') syncAdminSettingsTabUI();
}
