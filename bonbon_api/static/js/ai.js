// AI Конструктор
const aiForm = document.getElementById('ai-chat-form');
if (aiForm) {
    aiForm.addEventListener('submit', async (e) => {
        e.preventDefault(); // 🔥 ОБЯЗАТЕЛЬНО: блокирует перезагрузку
        
        const formData = new FormData(aiForm);
        const prompt = formData.get('prompt');
        const occasion = formData.get('occasion') || '';
        const style = formData.get('style') || '';
        
        if (!prompt) {
            alert('Опишите торт, чтобы AI мог помочь');
            return;
        }

        try {
            const btn = aiForm.querySelector('button[type="submit"]');
            const originalText = btn.textContent;
            btn.disabled = true;
            btn.textContent = 'Генерирую...';

            const result = await api.post('/ai/generate', { 
                prompt, 
                occasion, 
                style 
            });

            // Рендерим результат (если есть функция UI.renderAIResult)
            const resultBox = document.getElementById('ai-result');
            if (resultBox) {
                resultBox.innerHTML = `
                    <div class="ai-result-card p-4 bg-white rounded-xl shadow mt-4">
                        <h3 class="text-xl font-bold">${result.title}</h3>
                        <p class="text-gray-600 mt-2">${result.description}</p>
                        <ul class="mt-3 space-y-1">
                            ${result.layers.map(l => `<li>• <b>${l.name}:</b> ${l.type} (${l.flavor})</li>`).join('')}
                        </ul>
                        <div class="mt-4 flex gap-4 text-sm font-semibold">
                            <span>⚖️ ${result.estimated_weight}</span>
                            <span>💰 ${result.estimated_price} Br</span>
                        </div>
                    </div>
                `;
            }
        } catch (err) {
            console.error('AI Error:', err);
            alert('Ошибка генерации: ' + err.message);
        } finally {
            const btn = aiForm.querySelector('button[type="submit"]');
            if (btn) {
                btn.disabled = false;
                btn.textContent = 'Сгенерировать';
            }
        }
    });
}