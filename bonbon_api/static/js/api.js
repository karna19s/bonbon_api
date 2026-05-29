// static/js/api.js
const API_BASE = '/api';

const api = {
    async request(endpoint, options = {}) {
        const token = localStorage.getItem('bonbon_token');
        
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` }),
                ...options.headers
            },
            ...options
        };

        if (options.body && typeof options.body === 'object') {
            config.body = JSON.stringify(options.body);
        }

        try {
            const response = await fetch(`${API_BASE}${endpoint}`, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Ошибка сервера');
            }
            return data;
        } catch (error) {
            if (error.message.includes('401') || error.message.includes('Unauthorized')) {
                localStorage.removeItem('bonbon_token');
                localStorage.removeItem('bonbon_user');
                window.location.href = '/';
            }
            throw error;
        }
    },

    // Используем обычные функции, чтобы 'this' указывал на объект api
    get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    },
    
    post(endpoint, body) {
        return this.request(endpoint, { method: 'POST', body });
    },
    
    put(endpoint, body) {
        return this.request(endpoint, { method: 'PUT', body });
    },
    
    // 'delete' переименован в 'del', так как delete - зарезервированное слово
    del(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }
};