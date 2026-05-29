const Auth = {
    async check() {
        const token = localStorage.getItem('bonbon_token');
        if (token) {
            try {
                const user = await api.get('/auth/me');
                localStorage.setItem('bonbon_user', JSON.stringify(user));
                return user;
            } catch (e) {
                this.logout();
            }
        }
        return null;
    },

    async login(email, password) {
        const data = await api.post('/auth/login', { 
            email: email, 
            password: password 
        });
        localStorage.setItem('bonbon_token', data.access_token);
        localStorage.setItem('bonbon_user', JSON.stringify(data.user));
        return data.user;
    },

    async register(email, password, fullName, phone) {
        const data = await api.post('/auth/register', { 
            email: email, 
            password: password, 
            full_name: fullName, 
            phone: phone 
        });
        localStorage.setItem('bonbon_token', data.access_token);
        localStorage.setItem('bonbon_user', JSON.stringify(data.user));
        return data.user;
    },

    async loginGoogle() {
        try {
            const data = await api.get('/auth/google/url');
            if (data.authorization_url) {
                window.location.href = data.authorization_url;
            } else {
                alert('Ошибка: сервер не вернул ссылку для входа');
            }
        } catch (err) {
            console.error('Google Auth Error:', err);
            alert('Не удалось открыть окно входа Google: ' + err.message);
        }
    },

    logout() {
        localStorage.removeItem('bonbon_token');
        localStorage.removeItem('bonbon_user');
        window.location.href = '/';
    },

    getUser() {
        const userStr = localStorage.getItem('bonbon_user');
        return userStr ? JSON.parse(userStr) : null;
    },

    isLoggedIn() {
        return !!localStorage.getItem('bonbon_token');
    }
};