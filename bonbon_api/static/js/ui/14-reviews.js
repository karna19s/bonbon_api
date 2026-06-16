// =========================================
// 15. REVIEWS
// =========================================
const defaultReviews = [
{ id: 0, name: "Анна К.", initials: "АК", email: "anna.k@gmail.com", color: "from-[var(--accent)] to-[var(--accent-contrast)]", rating: 5, date: "15 марта 2024", text: "Заказывала торт на день рождения дочери. Всё было идеально: вкус, оформление, доставка вовремя! Бисквит очень нежный, крем не приторный. Обязательно закажу ещё, так как гости были в восторге от дизайна. Спасибо кондитерам за праздник!", replies: [] },
{ id: 1, name: "Мария С.", initials: "МС", email: "maria.s@gmail.com", color: "from-blue-400 to-blue-600", rating: 5, date: "3 марта 2024", text: "Шоколадный трюфель - это что-то невероятное! Тает во рту, очень насыщенный вкус какао. Рекомендую всем любителям качественного шоколада. Упаковка тоже очень стильная, приятно дарить такой подарок.", replies: [] },
{ id: 2, name: "Дмитрий В.", initials: "ДВ", email: "dmitry.v@gmail.com", color: "from-green-400 to-emerald-600", rating: 4.5, date: "20 февраля 2024", text: "Заказывали бенто-торт на годовщину. Очень красиво оформили, учли все пожелания по надписи. Единственное - хотелось бы чуть больше начинки, но в целом отлично! Сервис на высоте, доставили точно ко времени.", replies: [] },
{ id: 3, name: "Елена Л.", initials: "ЕЛ", email: "elena.l@gmail.com", color: "from-purple-400 to-pink-600", rating: 5, date: "10 апреля 2024", text: "Лучший чизкейк в городе! Пробовала много где, но здесь идеальное соотношение творожного сыра и ягодного соуса. Текстура просто воздушная. Спасибо кондитерам за то, что делаете наши дни слаще!", replies: [] },
{ id: 4, name: "Ирина П.", initials: "ИП", email: "irina.p@gmail.com", color: "from-orange-400 to-red-500", rating: 5, date: "25 апреля 2024", text: "Очень вкусный медовик! Начинка нежная, коржи пропитаны идеально. Заказывала доставку в офис, привезли аккуратно и в срок. Коллеги оценили!", replies: [] },
{ id: 5, name: "Сергей Б.", initials: "СБ", email: "sergey.b@gmail.com", color: "from-teal-400 to-cyan-600", rating: 5, date: "2 мая 2024", text: "Брал торт на юбилей жены. Она была в восторге! Дизайн превзошел ожидания, а вкус... просто пальчики оближешь. Спасибо за такой праздник!", replies: [] }
];

const PRESET_REVIEW_EMAILS = Object.fromEntries(defaultReviews.map(r => [r.id, r.email]));

function migratePresetReviewEmails(reviews) {
    if (!Array.isArray(reviews)) return reviews;
    let changed = false;
    reviews.forEach((review) => {
        const presetEmail = PRESET_REVIEW_EMAILS[review.id];
        if (!presetEmail) return;
        const current = (review.email || '').toLowerCase();
        if (current !== presetEmail && (current.endsWith('@example.com') || !current)) {
            review.email = presetEmail;
            changed = true;
        }
    });
    if (changed) {
        try { localStorage.setItem('sweet_reviews', JSON.stringify(reviews)); } catch (e) { /* ignore */ }
    }
    return reviews;
}

let reviewsData = (() => {
    try {
        const raw = localStorage.getItem('sweet_reviews');
        if (!raw) return defaultReviews.slice();
        const parsed = JSON.parse(raw);
        const list = Array.isArray(parsed) && parsed.length ? parsed : defaultReviews.slice();
        return migratePresetReviewEmails(list);
    } catch (e) {
        return defaultReviews.slice();
    }
})();
let currentReviewIndex = null; let isScrolling = false; const CARD_WIDTH = 340 + 24;

function syncReviewUserIds() {
    if (typeof Auth === 'undefined' || !Auth.isLoggedIn()) return;
    const u = Auth.getUser();
    if (!u?.email || u.id == null) return;
    const email = u.email.toLowerCase();
    let changed = false;
    reviewsData.forEach((review) => {
        if ((review.email || '').toLowerCase() !== email) return;
        if (review.userId !== u.id) {
            review.userId = u.id;
            changed = true;
        }
        if (!review.email) {
            review.email = u.email;
            changed = true;
        }
    });
    if (!changed) return;
    localStorage.setItem('sweet_reviews', JSON.stringify(reviewsData));
    if (document.getElementById('reviews-container')) initInfiniteReviews();
}

function syncUserReviewsAvatar(avatarUrl) {
    const url = typeof isCustomAvatar === 'function' && isCustomAvatar(avatarUrl) ? avatarUrl : '';
    const email = typeof Auth !== 'undefined' ? Auth.getUser()?.email : '';
    if (!email) return;
    let changed = false;
    reviewsData.forEach(review => {
        if (review.email !== email) return;
        if (avatarUrl) review.avatarUrl = avatarUrl;
        else delete review.avatarUrl;
        changed = true;
        if (review.replies) {
            review.replies.forEach(reply => {
                if (reply.email === email) {
                    if (avatarUrl) reply.avatarUrl = avatarUrl;
                    else delete reply.avatarUrl;
                }
            });
        }
    });
    if (!changed) return;
    localStorage.setItem('sweet_reviews', JSON.stringify(reviewsData));
    if (document.getElementById('reviews-container')) initInfiniteReviews();
}

function populateUserData(inputIdName, inputIdEmail) {
const u = typeof Auth !== 'undefined' ? Auth.getUser() : null;
const nameInput = document.getElementById(inputIdName);
const emailInput = inputIdEmail ? document.getElementById(inputIdEmail) : null;
if (u && nameInput && !nameInput.value) nameInput.value = u.full_name || '';
if (u && emailInput && !emailInput.value) emailInput.value = u.email || '';
}
function closeReviewModal() { document.getElementById('review-overlay').classList.remove('open'); document.getElementById('review-modal').classList.remove('open'); }
function openReplyModal() { populateUserData('reply-name', ''); document.getElementById('reply-text').value = ''; document.getElementById('reply-overlay').classList.add('open'); document.getElementById('reply-modal').classList.add('open'); refreshIcons(document.getElementById('reply-modal')); }
function closeReplyModal() { document.getElementById('reply-overlay').classList.remove('open'); document.getElementById('reply-modal').classList.remove('open'); }
   // ✨ Вспомогательная функция для сокращения имени (Имя Ф.)
function formatDisplayName(fullName) {
if (!fullName) return 'Гость';
const parts = fullName.trim().split(/\s+/);
if (parts.length === 1) return parts[0];
return `${parts[0]} ${parts[1].charAt(0).toUpperCase()}.`;
}
function createReviewCard(review, index) {
const repliesCount = review.replies ? review.replies.length : 0;
const repliesBadge = repliesCount > 0 
? `<span class="text-[7px] bg-[var(--accent-soft)] dark:bg-white/10 px-1.5 py-0.5 rounded-full ml-1.5 whitespace-nowrap">${getReplyCountText(repliesCount)}</span>` 
: '';
const avatarBlock = typeof renderReviewAvatarHtml === 'function'
    ? renderReviewAvatarHtml(review)
    : `<div class="w-12 h-12 rounded-full bg-gradient-to-br ${review.color} flex items-center justify-center text-white font-bold text-xs shadow-[0_2px_6px_rgba(0,0,0,0.15),inset_0_1px_0_rgba(255,255,255,0.4)] mb-1.5 flex-shrink-0">${review.initials}</div>`;
return `<div class="review-card min-w-[200px] md:min-w-[210px] bg-white/60 dark:bg-white/5 backdrop-blur-xl rounded-3xl p-2.5 border border-white/50 dark:border-white/10 shadow-[0_4px_10px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.7)] dark:shadow-[0_4px_12px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.05)] relative overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-[0_8px_20px_rgba(0,0,0,0.1),0_2px_4px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.8)] dark:hover:shadow-[0_8px_24px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.08)] hover:-translate-y-0.5 hover:border-[var(--accent)]/40 flex flex-col items-center text-center flex-shrink-0 group" onclick="openReviewDetail(${index})">
    ${avatarBlock}
    <div class="font-bold text-text dark:text-white text-xs mb-0.5">${formatDisplayName(review.name)}</div>
    <div class="text-[8px] text-text-muted mb-1 opacity-70">${review.email}</div>
    <div class="flex text-yellow-400 text-[10px] mb-1.5">${'<i data-lucide="star" class="w-2.5 h-2.5 fill-current"></i>'.repeat(Math.floor(review.rating))}${review.rating % 1 !== 0 ? '<i data-lucide="star-half" class="w-2.5 h-2.5 fill-current"></i>' : ''}</div>
    <div class="text-[7px] uppercase tracking-widest text-[var(--accent-contrast)] font-bold mt-auto pt-1.5 border-t border-gray-200/60 dark:border-gray-700/60 w-full flex justify-between items-center shadow-[inset_0_1px_0_rgba(0,0,0,0.03)]"><span>Читать</span> ${repliesBadge}</div>
</div>`;
}
// Форматирование количества ответов с правильным склонением
function getReplyCountText(count) {
if (count === 0) return '';
const lastDigit = count % 10;
const lastTwoDigits = count % 100;
    
if (lastTwoDigits >= 11 && lastTwoDigits <= 14) {
    return `${count} ответов`;
}
if (lastDigit === 1) {
    return `${count} ответ`;
}
if (lastDigit >= 2 && lastDigit <= 4) {
    return `${count} ответа`;
}
return `${count} ответов`;
}
function initInfiniteReviews() {
if (typeof syncReviewUserIds === 'function') syncReviewUserIds();
const container = document.getElementById('reviews-container'); if (!container) return;
if (!Array.isArray(reviewsData) || !reviewsData.length) {
    reviewsData = defaultReviews.slice();
}
const originals = reviewsData.map((r, i) => createReviewCard(r, i)).join('');
container.innerHTML = originals + originals + originals;
refreshIcons(container);
const singleSetWidth = CARD_WIDTH * reviewsData.length;
container.scrollLeft = singleSetWidth;
if (container.dataset.reviewsScrollBound) return;
container.dataset.reviewsScrollBound = '1';
container.addEventListener('scroll', () => {
if (isScrolling) return; const currentScroll = container.scrollLeft;
if (currentScroll <= 10) { isScrolling = true; container.style.transition = 'none'; container.scrollLeft = singleSetWidth * 2 - 10; setTimeout(() => { container.style.transition = ''; isScrolling = false; }, 50); }
else if (currentScroll >= singleSetWidth * 3 - 10) { isScrolling = true; container.style.transition = 'none'; container.scrollLeft = singleSetWidth + 10; setTimeout(() => { container.style.transition = ''; isScrolling = false; }, 50); }
});
}
function scrollReviews(direction) {
const container = document.getElementById('reviews-container'); if (!container || isScrolling) return; isScrolling = true;
const step = CARD_WIDTH; const maxScroll = container.scrollWidth - container.clientWidth;
let targetScroll = container.scrollLeft + (direction === 'left' ? -step : step);
if (direction === 'right') { if (targetScroll > maxScroll - 10) { container.style.transition = 'none'; container.scrollLeft = 0; container.offsetHeight; container.style.transition = 'scroll-behavior: smooth'; container.scrollTo({ left: step, behavior: 'smooth' }); } else { container.scrollTo({ left: targetScroll, behavior: 'smooth' }); } }
else { if (targetScroll < 10) { container.style.transition = 'none'; container.scrollLeft = maxScroll; container.offsetHeight; container.style.transition = ''; container.scrollTo({ left: maxScroll - step, behavior: 'smooth' }); } else { container.scrollTo({ left: targetScroll, behavior: 'smooth' }); } }
setTimeout(() => { isScrolling = false; }, 500);
}

function scrollReviewToIndex(index) {
    const container = document.getElementById('reviews-container');
    if (!container || !reviewsData.length || index < 0) return;
    const singleSetWidth = CARD_WIDTH * reviewsData.length;
    container.style.transition = 'none';
    container.scrollLeft = singleSetWidth + index * CARD_WIDTH;
    requestAnimationFrame(() => { container.style.transition = ''; });
}

function highlightReviewCards(index) {
    const container = document.getElementById('reviews-container');
    if (!container || index < 0) return;
    const cards = container.querySelectorAll('.review-card');
    cards.forEach(card => card.classList.remove('notif-highlight'));
    cards.forEach((card, i) => {
        if (i % reviewsData.length === index) card.classList.add('notif-highlight');
    });
    setTimeout(() => cards.forEach(card => card.classList.remove('notif-highlight')), 2500);
}

function openReviewById(reviewId) {
    if (typeof syncReviewUserIds === 'function') syncReviewUserIds();
    const index = reviewsData.findIndex(r => String(r.id) === String(reviewId));
    if (index === -1) return false;

    if (typeof router === 'function') router('about');

    const open = () => {
        if (typeof initInfiniteReviews === 'function') initInfiniteReviews();
        scrollReviewToIndex(index);
        highlightReviewCards(index);
        openReviewDetail(index);
    };

    setTimeout(open, 120);
    return true;
}

function openReviewDetail(index) {
    currentReviewIndex = index;
    const review = reviewsData[index];
    if (!review) return;

    document.getElementById('detail-name').textContent = review.name;
    document.getElementById('detail-email').textContent = review.email;
    document.getElementById('detail-date').textContent = review.date;
    document.getElementById('detail-text').textContent = review.text;
    if (typeof setDetailReviewAvatar === 'function') setDetailReviewAvatar(review);

    // Рендер звезд
    const starsContainer = document.getElementById('detail-stars');
    starsContainer.innerHTML = '';
    for (let i = 1; i <= 5; i++) {
        const star = document.createElement('i');
        const isFilled = i <= Math.floor(review.rating);
        const isHalf = i === Math.ceil(review.rating) && review.rating % 1 !== 0;
        star.setAttribute('data-lucide', isHalf ? 'star-half' : 'star');
        star.className = `w-3.5 h-3.5 ${(isFilled || isHalf) ? 'text-yellow-400 fill-current' : 'text-gray-300 dark:text-gray-600'}`;
        starsContainer.appendChild(star);
    }

    // Показываем ответы или заглушку
    const list = document.getElementById('review-replies-list');
    const noMsg = document.getElementById('no-replies-msg');
    list.innerHTML = '';
    if (review.replies && review.replies.length > 0) {
        noMsg.classList.add('hidden');
        list.classList.remove('hidden');
        review.replies.forEach(reply => {
            list.innerHTML += `<div class="bg-[var(--accent-soft)]/40 dark:bg-white/5 rounded-lg p-2.5 border-l-2 border-[var(--accent-contrast)]"><div class="flex items-center gap-2 mb-1"><span class="text-xs font-bold text-text dark:text-white">${reply.name}</span><span class="text-[10px] text-text-muted">${reply.date}</span></div><p class="text-xs text-text-muted">${reply.text}</p></div>`;
        });
    } else {
        list.classList.add('hidden');
        noMsg.classList.remove('hidden');
    }

    // Переключаем на экран просмотра
    document.getElementById('review-view').classList.remove('hidden');
    document.getElementById('reply-view').classList.add('hidden');

    document.getElementById('review-detail-overlay').classList.add('open');
    document.getElementById('review-detail-modal').classList.add('open');
    refreshIcons(document.getElementById('review-detail-modal'));
}

function switchToReplyView() {
    document.getElementById('review-view').classList.add('hidden');
    document.getElementById('reply-view').classList.remove('hidden');
    document.getElementById('reply-name').value = '';
    document.getElementById('reply-text').value = '';
}

function switchToReviewView() {
    document.getElementById('reply-view').classList.add('hidden');
    document.getElementById('review-view').classList.remove('hidden');
}

function closeReviewDetail() {
    document.getElementById('review-detail-overlay').classList.remove('open');
    document.getElementById('review-detail-modal').classList.remove('open');
}

async function submitReply(e) {
e.preventDefault();
if (currentReviewIndex === null) return;
    
const text = document.getElementById('reply-text').value.trim();
if (!text) {
    showToast('⚠️ Пожалуйста, напишите текст ответа');
    return;
}

// ✅ Синхронизация данных с аккаунтом
const { name, email, initials, avatarUrl } = getAccountInfo();
const reply = {
    name: name,
    initials: initials,
    email: email,
    avatarUrl: avatarUrl || undefined,
    date: new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }),
    text: text
};

// Добавляем ответ в массив
if (!reviewsData[currentReviewIndex].replies) reviewsData[currentReviewIndex].replies = [];
reviewsData[currentReviewIndex].replies.push(reply);

// 🔑 КЛЮЧЕВОЕ ИСПРАВЛЕНИЕ: Пересобираем HTML карусели, чтобы бейдж обновился
initInfiniteReviews();

localStorage.setItem('sweet_reviews', JSON.stringify(reviewsData));

await notifyReviewAuthor(reviewsData[currentReviewIndex], name);

// Обновляем модальное окно просмотра
openReviewDetail(currentReviewIndex);
    
// Очищаем поле и показываем уведомление
document.getElementById('reply-text').value = '';
showToast('✅ Ваш ответ опубликован');
}
async function submitReview(e) {
  e.preventDefault();
  const text = e.target.querySelector('textarea').value.trim();
  
  if (!text) {
showToast('⚠️ Пожалуйста, напишите текст отзыва');
return;
  }

  // ✅ Синхронизация данных с аккаунтом
  const { name, email, initials, avatarUrl } = getAccountInfo();
  const rating = parseInt(document.getElementById('rating-value').value) || 5;

  const newReview = {
id: reviewsData.length,
name: name,
initials: initials,
email: email,
userId: Auth.getUser()?.id ?? null,
avatarUrl: avatarUrl || undefined,
color: "from-[var(--accent)] to-[var(--accent-contrast)]",
rating: rating,
date: new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }),
text: text,
replies: []
  };

  reviewsData.unshift(newReview); // Новый отзыв становится первым

localStorage.setItem('sweet_reviews', JSON.stringify(reviewsData));

// 🔹 1. Временно отключаем плавную прокрутку, чтобы не было "прыжка"
  const container = document.getElementById('reviews-container');
  const wasSmooth = container.classList.contains('scroll-smooth');
  container.classList.remove('scroll-smooth');
  container.style.scrollBehavior = 'auto';
  initInfiniteReviews(); // Перестраивает HTML карусели

  // 🔹 2. Мгновенно ставим скролл на новый отзыв
  const singleSetWidth = CARD_WIDTH * reviewsData.length;
  container.scrollLeft = singleSetWidth;

  // 🔹 3. Возвращаем плавность через 50мс
  if (wasSmooth) setTimeout(() => {
container.classList.add('scroll-smooth');
container.style.scrollBehavior = '';
  }, 50);

  showToast('✅ Спасибо за ваш отзыв! Он опубликован.');
  closeReviewModal();
  e.target.reset();
  document.getElementById('rating-value').value = 0;
  
  // Сброс звёзд
  const stars = document.querySelectorAll('#star-rating svg, #star-rating i');
  stars.forEach(star => {
star.classList.remove('text-yellow-400', 'fill-current');
star.classList.add('text-gray-300', 'dark:text-gray-600');
  });
}
// ✅ Новая логика интерактивных звёзд
function setupStarRating() {
const container = document.getElementById('star-rating');
if (!container) return;

// Ждём, пока Lucide заменит <i> на <svg>
requestAnimationFrame(() => {
    const stars = container.querySelectorAll('svg');
    let selectedRating = parseInt(document.getElementById('rating-value').value) || 0;

    const updateStars = (hoverIndex = -1) => {
    const count = hoverIndex >= 0 ? hoverIndex + 1 : selectedRating;
    stars.forEach((star, i) => {
        if (i < count) {
        star.classList.add('text-yellow-400', 'fill-current');
        star.classList.remove('text-gray-300', 'dark:text-gray-600');
        } else {
        star.classList.remove('text-yellow-400', 'fill-current');
        star.classList.add('text-gray-300', 'dark:text-gray-600');
        }
    });
    };

    updateStars(); // Начальная отрисовка

    stars.forEach((star, index) => {
    star.style.cursor = 'pointer';
        
    // При наведении показываем превью
    star.addEventListener('mouseenter', () => updateStars(index));
        
    // При клике фиксируем выбор
    star.addEventListener('click', () => {
        selectedRating = index + 1;
        document.getElementById('rating-value').value = selectedRating;
        updateStars();
    });
    });

    // При уходе мыши возвращаемся к выбранному значению
    container.addEventListener('mouseleave', () => updateStars());
});
}

function openReviewModal() {
  if (typeof requireAuth === 'function' && !requireAuth('toast_auth_review')) return;
  populateUserData('new-review-name', 'new-review-email');
  document.getElementById('review-overlay').classList.add('open');
  document.getElementById('review-modal').classList.add('open');
  refreshIcons(document.getElementById('review-modal'));
  setupStarRating();
}
