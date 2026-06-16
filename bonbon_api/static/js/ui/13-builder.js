// =========================================
// 14. BUILDER
// =========================================
let builderState = { type: '', flavors: [], decor: '' };
function selectOption(category, value) { if (category === 'type') { builderState.type = value; document.querySelectorAll('[data-type]').forEach(btn => { btn.classList.toggle('active', btn.dataset.type === value); }); } updateAI(); }
function updateAI() { builderState.flavors = Array.from(document.querySelectorAll('.flavor-checkbox:checked')).map(cb => cb.value); const decorRadio = document.querySelector('input[name="decor"]:checked'); builderState.decor = decorRadio ? decorRadio.value : ''; }
function generateCake() { if (!builderState.type) { showToast('⚠️ Выберите тип торта'); return; } if (builderState.flavors.length === 0) { showToast('⚠️ Выберите хотя бы один вкус'); return; } document.getElementById('ai-result').innerHTML = `<div class="flex flex-col items-center"><div class="w-16 h-16 border-4 border-[var(--accent)] border-t-transparent rounded-full animate-spin mb-4"></div><p class="text-text-muted">ИИ создаёт ваш идеальный торт...</p></div>`; setTimeout(() => { showCakeResult(); }, 1500); }
function showCakeResult() {
const typeNames = { 'classic': 'Классический бисквитный', 'mousse': 'Муссовый', 'bento': 'Бенто-торт', 'cheesecake': 'Чизкейк' };
const flavorNames = { 'chocolate': 'шоколад', 'berry': 'ягоды', 'caramel': 'карамель', 'nuts': 'орехи', 'fruit': 'фрукты' };
const decorNames = { 'minimal': 'минималистичный декор', 'flowers': 'украшение цветами', 'elegant': 'элегантное оформление', 'fun': 'весёлый дизайн' };
const flavors = builderState.flavors.map(f => flavorNames[f]).join(', '); const decor = decorNames[builderState.decor] || 'классический декор';
document.getElementById('result-name').textContent = `${typeNames[builderState.type]} с ${flavors}`;
document.getElementById('result-desc').textContent = `Нежный ${typeNames[builderState.type].toLowerCase()} торт с начинкой из ${flavors}. ${decor.charAt(0).toUpperCase() + decor.slice(1)}. Идеально подойдёт для вашего праздника!`;
const basePrice = { 'classic': 2500, 'mousse': 3200, 'bento': 950, 'cheesecake': 2800 };
document.getElementById('result-price').textContent = `от ${(basePrice[builderState.type] + (builderState.flavors.length * 300)).toLocaleString()} Br`;
document.getElementById('ai-result').classList.add('hidden'); document.getElementById('cake-result').classList.remove('hidden'); refreshIcons(document.getElementById('cake-result'));
}
function orderCustomCake() { showToast('🎂 Заявка на индивидуальный торт отправлена!'); setTimeout(() => { router('contacts'); }, 1000); }
