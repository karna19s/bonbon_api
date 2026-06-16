// static/js/api.js
const API_BASE = '/api';

const api = {
    async request(endpoint, options = {}) {
        const token = options.skipAuth ? null : localStorage.getItem('bonbon_token');
        
        const config = {
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` }),
                ...options.headers
            },
            ...options
        };
        delete config.skipAuth;

        if (options.body && typeof options.body === 'object') {
            config.body = JSON.stringify(options.body);
        }

        try {
            const response = await fetch(`${API_BASE}${endpoint}`, config);
            let data = {};
            try {
                data = await response.json();
            } catch (_) {
                data = {};
            }

            if (!response.ok) {
                const err = new Error(data.error || data.msg || data.message || 'Ошибка сервера');
                err.status = response.status;
                err.data = data;
                throw err;
            }
            return data;
        } catch (error) {
            const isAuthEndpoint = endpoint.startsWith('/auth/login') || endpoint.startsWith('/auth/register');
            if (error.status === 401 && !isAuthEndpoint && !options.skipAuth) {
                localStorage.removeItem('bonbon_token');
                localStorage.removeItem('bonbon_user');
            }
            throw error;
        }
    },

    get(endpoint, options = {}) {
        return this.request(endpoint, { method: 'GET', ...options });
    },
    
    post(endpoint, body, options = {}) {
        return this.request(endpoint, { method: 'POST', body, ...options });
    },
    
    put(endpoint, body, options = {}) {
        return this.request(endpoint, { method: 'PUT', body, ...options });
    },
    
    del(endpoint, options = {}) {
        return this.request(endpoint, { method: 'DELETE', ...options });
    }
};
