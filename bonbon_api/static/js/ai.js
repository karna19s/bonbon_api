// AI Конструктор - пошаговый опрос + генерация

const aiQuizState = { active: false, mode: null, step: 0, answers: {}, finished: false };

function getModeOptions() {
    return [
        { label: aiTr('ai_mode_free', 'Опишу сам'), hint: aiTr('ai_mode_free_hint', 'Свободное описание в поле ввода'), value: 'free' },
        { label: aiTr('ai_mode_quiz', 'Пройти конструктор'), hint: aiTr('ai_mode_quiz_hint', 'Пошаговый подбор начинки и декора'), value: 'quiz' },
    ];
}

function setAiInputEnabled(enabled, placeholderKey) {
    const input = document.getElementById('ai-chat-input');
    const btn = document.getElementById('ai-chat-send');
    const hint = document.getElementById('ai-compose-hint');
    if (input) {
        input.disabled = !enabled;
        input.placeholder = aiTr(placeholderKey || 'ai_input_ph', 'Опишите торт вашей мечты…');
    }
    if (btn) btn.disabled = !enabled;
    if (hint) {
        if (enabled) {
            hint.textContent = aiTr('ai_compose_hint', 'Enter - отправить сообщение');
            hint.classList.add('is-visible');
        } else {
            const idle = !aiQuizState.active && (placeholderKey === 'ai_input_ph' || !placeholderKey);
            const hintKey = idle ? 'ai_compose_hint_idle' : (placeholderKey || 'ai_input_quiz_ph');
            hint.textContent = aiTr(hintKey, idle ? 'Нажмите «Начать» в чате' : 'Ответьте кнопками выше…');
            hint.classList.add('is-visible');
        }
    }
}

function getAiQuizSteps() {
    const lang = (typeof state !== 'undefined' && state.lang) || 'ru';
    if (lang === 'en') {
        return [
            {
                id: 'occasion',
                question: 'What is the occasion?',
                options: [
                    { label: 'Wedding', hint: 'Elegant celebration', value: 'Wedding' },
                    { label: 'Birthday', hint: 'Personal and festive', value: 'Birthday' },
                    { label: 'Anniversary', hint: 'Romantic milestone', value: 'Anniversary' },
                    { label: 'Corporate event', hint: 'Branded or neutral', value: 'Corporate event' },
                    { label: 'Just because', hint: 'Everyday treat', value: 'No special occasion' },
                ],
            },
            {
                id: 'portions',
                question: 'How many guests?',
                options: [
                    { label: '2-4 (bento)', hint: 'Mini cake for two', value: '2-4 guests, bento cake' },
                    { label: '8-10', hint: 'Classic round cake', value: '8-10 guests' },
                    { label: '15-20', hint: 'Medium celebration', value: '15-20 guests' },
                    { label: '30+', hint: 'Large tiered cake', value: '30+ guests, tiered cake' },
                ],
            },
            {
                id: 'flavor',
                question: 'Choose a classic filling',
                options: [
                    { label: 'Honey cake', hint: 'Honey layers, sour cream', value: 'Honey cake (Medovik)' },
                    { label: 'Napoleon', hint: 'Puff pastry, custard', value: 'Napoleon cake' },
                    { label: 'Red Velvet', hint: 'Cocoa, cream cheese', value: 'Red Velvet' },
                    { label: 'Cheesecake', hint: 'Cream cheese, biscuit base', value: 'Cheesecake' },
                    { label: 'Tiramisu', hint: 'Mascarpone, coffee', value: 'Tiramisu' },
                    { label: 'Chocolate', hint: 'Ganache, cocoa', value: 'Chocolate' },
                    { label: 'Berry mousse', hint: 'Raspberry, strawberry', value: 'Berry mousse' },
                    { label: 'Vanilla cream', hint: 'Light vanilla filling', value: 'Vanilla diplomat cream' },
                    { label: 'Caramel & nuts', hint: 'Salted caramel, hazelnuts', value: 'Caramel and nuts' },
                    { label: 'Pistachio', hint: 'Pistachio cream, raspberry', value: 'Pistachio and raspberry' },
                    { label: 'Lemon', hint: 'Lemon curd, meringue', value: 'Lemon curd' },
                    { label: 'Condensed milk', hint: 'Classic boiled condensed milk', value: 'Condensed milk filling' },
                ],
            },
            {
                id: 'style',
                question: 'Decoration style?',
                options: [
                    { label: 'Minimalist', hint: 'Clean lines, calm tones', value: 'Minimalist' },
                    { label: 'Floral', hint: 'Fresh flowers', value: 'Fresh flowers' },
                    { label: 'Bright & fun', hint: 'Colorful and playful', value: 'Bright and playful' },
                    { label: 'Premium', hint: 'Luxury and refined', value: 'Premium elegant' },
                    { label: 'Kids theme', hint: 'Characters and colors', value: 'Kids themed' },
                ],
            },
            {
                id: 'type',
                question: 'Cake format?',
                options: [
                    { label: 'Bento', hint: 'Individual mini cake', value: 'Bento mini cake' },
                    { label: 'Classic', hint: 'Round celebration cake', value: 'Classic round cake' },
                    { label: 'Tiered', hint: 'Multi-level showpiece', value: 'Multi-tier celebration cake' },
                    { label: 'Individual pastries', hint: 'Cupcakes and petit fours', value: 'Pastries / cupcakes' },
                ],
            },
        ];
    }
    return [
        {
            id: 'occasion',
            question: 'Для какого повода нужен торт?',
            options: [
                { label: 'Свадьба', hint: 'Элегантный праздник', value: 'Свадьба' },
                { label: 'День рождения', hint: 'Яркий и личный', value: 'День рождения' },
                { label: 'Юбилей', hint: 'Торжественная дата', value: 'Юбилей' },
                { label: 'Корпоратив', hint: 'Деловой или нейтральный', value: 'Корпоративное мероприятие' },
                { label: 'Без повода', hint: 'Просто для души', value: 'Без особого повода' },
            ],
        },
        {
            id: 'portions',
            question: 'На сколько гостей?',
            options: [
                { label: '2-4 (бенто)', hint: 'Мини-торт на двоих', value: '2-4 гостя, бенто-торт' },
                { label: '8-10', hint: 'Классический круглый', value: '8-10 гостей' },
                { label: '15-20', hint: 'Средний праздник', value: '15-20 гостей' },
                { label: '30+', hint: 'Большой многоярусный', value: '30+ гостей, многоярусный торт' },
            ],
        },
        {
            id: 'flavor',
            question: 'Выберите классическую начинку',
            options: [
                { label: 'Медовик', hint: 'Мёд, сметанный крем', value: 'Медовик' },
                { label: 'Наполеон', hint: 'Заварной крем, слои', value: 'Наполеон' },
                { label: 'Красный бархат', hint: 'Какао, крем-чиз', value: 'Красный бархат' },
                { label: 'Чизкейк', hint: 'Сливочный сыр, основа', value: 'Чизкейк' },
                { label: 'Тирамису', hint: 'Маскарпоне, кофе', value: 'Тирамису' },
                { label: 'Шоколадный', hint: 'Ганаш, какао', value: 'Шоколадный' },
                { label: 'Ягодный мусс', hint: 'Малина, клубника', value: 'Ягодный мусс' },
                { label: 'Ванильный крем', hint: 'Нежный ванильный', value: 'Ванильный крем' },
                { label: 'Карамель-орех', hint: 'Солёная карамель', value: 'Карамель и орехи' },
                { label: 'Фисташка', hint: 'Фисташковый крем', value: 'Фисташка и малина' },
                { label: 'Лимонный', hint: 'Лимонный curd, безе', value: 'Лимонный' },
                { label: 'Сгущёнка', hint: 'Классическая начинка', value: 'Сгущённое молоко' },
            ],
        },
        {
            id: 'style',
            question: 'Какой стиль декора?',
            options: [
                { label: 'Минимализм', hint: 'Чистые линии, спокойные тона', value: 'Минималистичный' },
                { label: 'С цветами', hint: 'Живые цветы', value: 'С живыми цветами' },
                { label: 'Яркий', hint: 'Цветной и весёлый', value: 'Яркий и весёлый' },
                { label: 'Премиум', hint: 'Роскошь и изысканность', value: 'Премиальный элегантный' },
                { label: 'Детский', hint: 'Персонажи и яркие цвета', value: 'Детская тематика' },
            ],
        },
        {
            id: 'type',
            question: 'Формат торта?',
            options: [
                { label: 'Бенто', hint: 'Индивидуальный мини-торт', value: 'Бенто-мини' },
                { label: 'Классический', hint: 'Круглый праздничный', value: 'Классический круглый' },
                { label: 'Многоярусный', hint: 'Эффектный центр стола', value: 'Многоярусный праздничный' },
                { label: 'Пирожные', hint: 'Капкейки и порционные', value: 'Пирожные / капкейки' },
            ],
        },
    ];
}

function aiTr(key, fallback) {
    if (typeof tr === 'function') {
        const v = tr(key);
        if (v && v !== key) return v;
    }
    return fallback;
}

function escapeHtml(text) {
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function scrollAiChatToBottom() {
    const container = document.getElementById('ai-chat-messages');
    if (!container) return;
    requestAnimationFrame(() => {
        container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
    });
}

function appendAiUserMessage(text) {
    const container = document.getElementById('ai-chat-messages');
    if (!container) return;

    const url = typeof getUserAvatarUrl === 'function' ? getUserAvatarUrl() : '';
    const name = (typeof Auth !== 'undefined' && Auth.getUser()?.full_name) || '';
    let avatarInner;
    if (url) {
        avatarInner = `<img src="${url}" alt="" class="w-full h-full object-cover rounded-full">`;
    } else {
        const initials = typeof getUserInitials === 'function' ? getUserInitials(name) : '';
        avatarInner = initials && initials !== '?'
            ? `<span class="text-[10px] font-bold leading-none">${initials}</span>`
            : `<i data-lucide="user" class="w-4 h-4"></i>`;
    }

    const row = document.createElement('div');
    row.className = 'ai-row ai-row--user ai-row--in';
    row.innerHTML = `
        <div class="ai-row-avatar ai-row-avatar--user">${avatarInner}</div>
        <div class="ai-row-body">
            <span class="ai-row-label">${escapeHtml(aiTr('ai_you_label', 'Вы'))}</span>
            <div class="ai-row-bubble ai-row-bubble--user">${escapeHtml(text)}</div>
        </div>`;
    container.appendChild(row);
    scrollAiChatToBottom();
    refreshIcons(row);
}

function appendAiAssistantMessage(html, { withOptions = false } = {}) {
    const container = document.getElementById('ai-chat-messages');
    if (!container) return null;

    const row = document.createElement('div');
    row.className = 'ai-row ai-row--bot ai-row--in';
    if (withOptions) row.classList.add('ai-row--has-options');
    row.innerHTML = `
        <div class="ai-row-avatar ai-row-avatar--bot">
            <i data-lucide="sparkles" class="w-4 h-4"></i>
        </div>
        <div class="ai-row-body">
            <span class="ai-row-label">${escapeHtml(aiTr('ai_label', 'Bonbon AI'))}</span>
            <div class="ai-row-bubble ai-row-bubble--bot">${html}</div>
        </div>`;
    container.appendChild(row);
    scrollAiChatToBottom();
    refreshIcons(row);
    return row;
}

function renderQuizOptions(options, stepIndex, kind = 'quiz') {
    const chips = options.map((opt) => {
        const hint = opt.hint
            ? `<span class="ai-quiz-option__hint">${escapeHtml(opt.hint)}</span>`
            : '';
        return `<button type="button" class="ai-quiz-option ai-quiz-option--card" data-kind="${kind}" data-step="${stepIndex ?? ''}" data-value="${escapeHtml(opt.value)}" data-label="${escapeHtml(opt.label)}">
            <span class="ai-quiz-option__label">${escapeHtml(opt.label)}</span>${hint}
        </button>`;
    }).join('');
    return `<p class="ai-quiz-question"></p><div class="ai-quiz-options ai-quiz-options--cards">${chips}</div>`;
}

function bindQuizOptions(row) {
    row?.querySelectorAll('.ai-quiz-option').forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.dataset.kind === 'mode') handleModeChoice(btn);
            else handleQuizOption(btn);
        });
    });
}

function showAiTyping(text) {
    const container = document.getElementById('ai-chat-messages');
    if (!container) return null;

    const msg = text || aiTr('ai_typing', 'Готовлю концепцию…');
    const row = document.createElement('div');
    row.id = 'ai-typing-indicator';
    row.className = 'ai-row ai-row--bot ai-row--typing ai-row--in';
    row.innerHTML = `
        <div class="ai-row-avatar ai-row-avatar--bot">
            <i data-lucide="sparkles" class="w-4 h-4"></i>
        </div>
        <div class="ai-row-body">
            <span class="ai-row-label">${escapeHtml(aiTr('ai_label', 'Bonbon AI'))}</span>
            <div class="ai-row-bubble ai-row-bubble--bot">
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
                <span>${escapeHtml(msg)}</span>
            </div>
        </div>`;
    container.appendChild(row);
    scrollAiChatToBottom();
    refreshIcons(row);
    return row;
}

function hideAiTyping() {
    document.getElementById('ai-typing-indicator')?.remove();
}

function renderCakeResult(result) {
    const layers = Array.isArray(result.layers) ? result.layers : [];
    const decorations = Array.isArray(result.decoration_ideas) ? result.decoration_ideas : [];
    const colors = Array.isArray(result.color_scheme) ? result.color_scheme : [];

    const meta = [];
    if (result.estimated_weight) meta.push(`<span>⚖ ${escapeHtml(result.estimated_weight)}</span>`);
    if (result.estimated_price != null) meta.push(`<span>${escapeHtml(String(result.estimated_price))} Br</span>`);
    if (result.estimated_portions) meta.push(`<span>${escapeHtml(String(result.estimated_portions))} порц.</span>`);
    if (result.preparation_time) meta.push(`<span>${escapeHtml(result.preparation_time)}</span>`);

    const foot = [];
    if (colors.length) foot.push(`Цвета: ${colors.map(escapeHtml).join(', ')}`);
    if (decorations.length) foot.push(`Декор: ${decorations.map(escapeHtml).join(', ')}`);

    return `
        <div class="ai-recipe">
            ${result.image_url ? `
                <div class="ai-recipe-photo">
                    <img src="${escapeHtml(result.image_url)}" alt="${escapeHtml(result.title || 'Торт')}" loading="lazy">
                </div>
            ` : ''}
            <div class="ai-recipe-body">
                <h3 class="ai-recipe-title">${escapeHtml(result.title || 'Ваш торт')}</h3>
                <p class="ai-recipe-desc">${escapeHtml(result.description || '')}</p>
                ${meta.length ? `<div class="ai-recipe-meta">${meta.join('')}</div>` : ''}
                ${layers.length ? `
                    <ul class="ai-recipe-layers">
                        ${layers.map(layer => `
                            <li><b>${escapeHtml(layer.name || 'Слой')}</b> - ${escapeHtml(layer.type || '')}${layer.flavor ? `, ${escapeHtml(layer.flavor)}` : ''}</li>
                        `).join('')}
                    </ul>
                ` : ''}
                ${foot.length ? `<div class="ai-recipe-foot">${foot.join(' · ')}</div>` : ''}
                <div class="ai-recipe-actions">
                    <button type="button" class="ai-quiz-restart-btn" onclick="resetAiQuiz()">${escapeHtml(aiTr('ai_restart_btn', 'Создать ещё один'))}</button>
                    <p class="ai-recipe-order-hint">
                        ${escapeHtml(aiTr('ai_order_hint_prefix', 'Если вам подошёл дизайн, свяжитесь с магазином для оформления заказа — контакты на странице'))}
                        <button type="button" class="ai-recipe-contacts-link" onclick="router('contacts')">${escapeHtml(aiTr('title_contacts', 'Контакты'))}</button>.
                    </p>
                </div>
            </div>
        </div>`;
}

function buildPromptFromAnswers(extra = '') {
    const a = aiQuizState.answers;
    const parts = [
        `Повод: ${a.occasion || 'не указан'}`,
        `Гостей: ${a.portions || 'не указано'}`,
        `Вкус/начинка: ${a.flavor || 'не указан'}`,
        `Декор: ${a.style || 'не указан'}`,
        `Формат: ${a.type || 'не указан'}`,
    ];
    if (extra) parts.push(`Дополнительно: ${extra}`);
    return parts.join('. ');
}

function askModeChoice() {
    const row = appendAiAssistantMessage(renderQuizOptions(getModeOptions(), '', 'mode'), { withOptions: true });
    const questionEl = row?.querySelector('.ai-quiz-question');
    if (questionEl) questionEl.textContent = aiTr('ai_mode_question', 'Как удобнее создать торт?');
    bindQuizOptions(row);
    setAiInputEnabled(false, 'ai_input_quiz_ph');
}

function handleModeChoice(btn) {
    if (aiQuizState.finished || aiQuizState.mode) return;

    const value = btn.dataset.value;
    const label = btn.dataset.label || btn.textContent;
    if (value !== 'free' && value !== 'quiz') return;

    btn.closest('.ai-quiz-options')?.querySelectorAll('.ai-quiz-option').forEach(el => {
        el.disabled = true;
        el.classList.toggle('ai-quiz-option--picked', el === btn);
    });

    aiQuizState.mode = value;
    appendAiUserMessage(label);

    if (value === 'free') {
        setAiInputEnabled(true, 'ai_input_ph');
        appendAiAssistantMessage(`<p>${escapeHtml(aiTr('ai_free_hint', 'Распишите торт в поле ниже: повод, вкус, декор, количество гостей - и нажмите отправку.'))}</p>`);
        document.getElementById('ai-chat-input')?.focus();
        return;
    }

    setAiInputEnabled(false, 'ai_input_quiz_ph');
    appendAiAssistantMessage(
        `<p>${escapeHtml(aiTr('ai_quiz_start_msg', 'Отлично! Ответьте на несколько коротких вопросов - так я точнее подберу торт.'))}</p>`
    );
    setTimeout(() => askQuizStep(0), 400);
}

function askQuizStep(stepIndex) {
    const steps = getAiQuizSteps();
    const step = steps[stepIndex];
    if (!step) return;

    const row = appendAiAssistantMessage(renderQuizOptions(step.options, stepIndex, 'quiz'), { withOptions: true });
    const questionEl = row?.querySelector('.ai-quiz-question');
    if (questionEl) questionEl.textContent = step.question;
    bindQuizOptions(row);
}

function handleQuizOption(btn) {
    if (aiQuizState.finished || aiQuizState.mode !== 'quiz') return;

    const stepIndex = parseInt(btn.dataset.step, 10);
    const steps = getAiQuizSteps();
    const step = steps[stepIndex];
    if (!step || stepIndex !== aiQuizState.step) return;

    const label = btn.dataset.label || btn.textContent;
    const value = btn.dataset.value || label;

    btn.closest('.ai-quiz-options')?.querySelectorAll('.ai-quiz-option').forEach(el => {
        el.disabled = true;
        el.classList.toggle('ai-quiz-option--picked', el === btn);
    });

    aiQuizState.answers[step.id] = value;
    appendAiUserMessage(label);

    aiQuizState.step += 1;

    if (aiQuizState.step < steps.length) {
        setTimeout(() => askQuizStep(aiQuizState.step), 350);
        return;
    }

    setTimeout(() => generateAiCake({}), 400);
}

async function generateAiCake({ extraText = '', prompt: customPrompt } = {}) {
    const btn = document.getElementById('ai-chat-send');
    if (btn) btn.disabled = true;

    aiQuizState.finished = true;
    document.querySelectorAll('.ai-quiz-option').forEach(el => { el.disabled = true; });
    setAiInputEnabled(false, 'ai_input_quiz_ph');

    if (extraText && !customPrompt) appendAiUserMessage(extraText);

    showAiTyping(aiTr('ai_generating', 'Создаю концепцию и фото…'));

    const prompt = customPrompt || buildPromptFromAnswers(extraText);
    const a = aiQuizState.answers;

    try {
        const result = await api.post('/ai/generate', {
            prompt,
            occasion: customPrompt ? undefined : a.occasion,
            style: customPrompt ? undefined : a.style,
        });
        hideAiTyping();
        const row = appendAiAssistantMessage(renderCakeResult(result));
        row?.classList.add('ai-row--recipe');
    } catch (err) {
        hideAiTyping();
        console.error('AI Error:', err);
        const message = (err.message || '').includes('model_not_found')
            ? aiTr('ai_model_error', 'Модель AI временно недоступна. Перезапустите сервер и попробуйте снова.')
            : (err.message || aiTr('ai_gen_error', 'Ошибка генерации'));
        showToast('❌ ' + message);
        appendAiAssistantMessage(escapeHtml(aiTr('ai_fail_msg', 'Не удалось создать дизайн. Нажмите «Создать ещё один» и попробуйте снова.')));
        aiQuizState.finished = false;
        if (aiQuizState.mode === 'free') setAiInputEnabled(true, 'ai_input_ph');
    } finally {
        if (btn && !aiQuizState.finished) btn.disabled = false;
    }
}

function startAiQuiz() {
    if (aiQuizState.active) return;

    aiQuizState.active = true;
    aiQuizState.mode = null;
    aiQuizState.step = 0;
    aiQuizState.answers = {};
    aiQuizState.finished = false;

    document.getElementById('ai-chat-intro')?.remove();
    const input = document.getElementById('ai-chat-input');
    if (input) input.value = '';

    askModeChoice();
}

function resetAiQuiz() {
    const container = document.getElementById('ai-chat-messages');
    if (!container) return;

    aiQuizState.active = false;
    aiQuizState.mode = null;
    aiQuizState.step = 0;
    aiQuizState.answers = {};
    aiQuizState.finished = false;

    container.innerHTML = `
        <div id="ai-chat-intro" class="ai-welcome-card ai-row--in">
            <div class="ai-welcome-card__icon">
                <i data-lucide="sparkles" class="w-5 h-5"></i>
            </div>
            <div class="ai-welcome-card__body">
                <span class="ai-welcome-card__label">${escapeHtml(aiTr('ai_label', 'Bonbon AI'))}</span>
                <p class="ai-welcome-card__text">${escapeHtml(aiTr('ai_welcome', 'Привет! Я задам несколько вопросов о торте и соберу для вас концепцию с фото.'))}</p>
                <button type="button" id="ai-quiz-start" class="ai-quiz-start-btn">${escapeHtml(aiTr('ai_start_btn', 'Начать'))}</button>
            </div>
        </div>`;

    setAiInputEnabled(false, 'ai_input_ph');
    const input = document.getElementById('ai-chat-input');
    if (input) input.value = '';

    bindAiQuizStart();
    if (typeof applyBuilderI18n === 'function') applyBuilderI18n();
    refreshIcons(container);
}

function bindAiQuizStart() {
    const startBtn = document.getElementById('ai-quiz-start');
    if (!startBtn || startBtn.dataset.bound) return;
    startBtn.dataset.bound = '1';
    startBtn.addEventListener('click', startAiQuiz);
}

function bindAiChatForm() {
    const aiForm = document.getElementById('ai-chat-form');
    if (!aiForm || aiForm.dataset.bound) return;
    aiForm.dataset.bound = '1';

    aiForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!aiQuizState.active || aiQuizState.finished || !aiQuizState.mode) return;

        const input = document.getElementById('ai-chat-input');
        const text = (input?.value || '').trim();

        if (aiQuizState.mode === 'free') {
            if (!text) {
                showToast('⚠️ ' + aiTr('ai_input_ph', 'Опишите торт вашей мечты…'));
                input?.focus();
                return;
            }
            if (input) input.value = '';
            appendAiUserMessage(text);
            await generateAiCake({ prompt: text });
        }
    });
}

bindAiQuizStart();
bindAiChatForm();
setAiInputEnabled(false, 'ai_input_ph');
