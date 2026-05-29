// static/js/app.js
const App = {
    async init() {
        console.log('Bonbon Reve App Initializing...');
        
        // 1. Проверяем авторизацию
        await Auth.check();

        // 2. Инициализируем модули
        await Products.init();
        await Cart.load();
        
        // Если авторизован, грузим заказы
        if (Auth.isLoggedIn()) {
            await Orders.list();
        }

        // 3. Привязываем события (формы, кнопки)
        this.bindEvents();
    },

    bindEvents() {
        // Форма входа
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const email = e.target.elements['email']?.value;
                const password = e.target.elements['password']?.value;
                
                if (!email || !password) return alert('Заполните все поля');
                
                try {
                    await Auth.login(email, password);
                    window.location.reload();
                } catch (err) {
                    alert('Ошибка входа: ' + err.message);
                }
            });
        }

        // Форма регистрации
        const registerForm = document.getElementById('register-form');
        if (registerForm) {
            registerForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const email = e.target.elements['email']?.value;
                const password = e.target.elements['password']?.value;
                const fullName = e.target.elements['fullName']?.value || e.target.elements['full_name']?.value;
                const phone = e.target.elements['phone']?.value;

                if (!email || !password || !fullName) return alert('Заполните все поля');

                try {
                    await Auth.register(email, password, fullName, phone);
                    window.location.reload();
                } catch (err) {
                    alert('Ошибка регистрации: ' + err.message);
                }
            });
        }

        // Кнопки Google Login
        // Привязка кнопок Google (ищем по классу и по тексту)
        const googleButtons = document.querySelectorAll('.google-login-btn, button:has(svg)');
        googleButtons.forEach(btn => {
            // Проверяем, что кнопка действительно относится к Google
            if (btn.textContent.includes('Google') || btn.classList.contains('google-login-btn')) {
                btn.addEventListener('click', (e) => {
                    e.preventDefault();
                    console.log('Google login clicked'); // Для отладки
                    Auth.loginGoogle();
                });
        }
        });

        // Кнопка выхода
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) logoutBtn.addEventListener('click', () => Auth.logout());

        // AI форма
// AI Конструктор
        const aiForm = document.getElementById('ai-form');
            if (aiForm) {
                aiForm.addEventListener('submit', async (e) => {
                    e.preventDefault(); // Блокируем перезагрузку
                    console.log('✅ AI форма перехвачена');
        
                    const btn = aiForm.querySelector('button[type="submit"]');
                    const originalText = btn.textContent;
                    btn.disabled = true;
                    btn.textContent = 'Генерирую...';

                    try {
                        const formData = new FormData(aiForm);
                        const prompt = formData.get('prompt');
            
                        if (!prompt || prompt.trim() === '') {
                            alert('Пожалуйста, опишите торт');
                            return;
                        }

                        const result = await api.post('/ai/generate', {
                            prompt: prompt,
                            occasion: formData.get('occasion') || '',
                            style: formData.get('style') || ''
                        });

                        const resultBox = document.getElementById('ai-result');
                        if (resultBox) {
                            resultBox.innerHTML = `
                                <div class="mt-4 p-6 bg-white rounded-xl shadow-lg border border-pink-100">
                                    <h3 class="text-2xl font-bold text-gray-800">${result.title}</h3>
                                    <p class="text-gray-600 mt-2">${result.description}</p>
                        
                                    <h4 class="font-semibold mt-4 mb-2">Слои торта:</h4>
                                    <ul class="space-y-2">
                                        ${result.layers.map(l => `
                                            <li class="flex items-start gap-2">
                                                <span class="text-pink-500">•</span>
                                                <div>
                                                    <b>${l.name}:</b> ${l.type} (${l.flavor})
                                                </div>
                                            </li>
                                        `).join('')}
                                    </ul>
                        
                                    <div class="mt-4 flex gap-6 text-sm font-semibold text-gray-700">
                                        <span>⚖️ ${result.estimated_weight}</span>
                                        <span> ${result.estimated_price} Br</span>
                                        <span>👥 ${result.estimated_portions} порц.</span>
                                    </div>
                        
                                    ${result.image_url ? `
                                        <img src="${result.image_url}" alt="AI Torte" class="mt-4 w-full rounded-lg shadow">
                                    ` : ''}
                                </div>
                            `;
                        }
                    } catch (err) {
                        console.error('❌ AI Error:', err);
                        alert('Ошибка генерации: ' + err.message);
                    } finally {
                        btn.disabled = false;
                        btn.textContent = originalText;
                    }
                });
            }

        // Кнопка оформления заказа (Checkout)
        const checkoutBtn = document.getElementById('checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', async () => {
                if (!Auth.isLoggedIn()) {
                    alert('Войдите в аккаунт для оформления');
                    return;
                }
                // Собираем данные из формы заказа (упрощенно)
                const form = document.getElementById('checkout-form');
                if (form) {
                    const data = {
                        delivery_type: form.elements['delivery_type']?.value || 'delivery',
                        address_id: form.elements['address_id']?.value || null,
                        payment_method: form.elements['payment_method']?.value || 'card',
                        notes: form.elements['notes']?.value
                    };
                    try {
                        await Orders.create(data);
                    } catch (err) {
                        alert('Ошибка оформления: ' + err.message);
                    }
                }
            });
        }

        // Поиск товаров
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                Products.setFilter('search', e.target.value);
            });
        }
    }
};

// Запуск после загрузки страницы
document.addEventListener('DOMContentLoaded', () => App.init());