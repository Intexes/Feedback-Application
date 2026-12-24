document.addEventListener('DOMContentLoaded', () => {
    const app = window.FeedbacketApp || {};
    const API_URL = app.API_URL || 'http://localhost:8000/api';
    const showToast = app.showToast || ((msg) => console.log(msg));
    const applyLanguage = app.applyLanguage || (() => {});

    // === 1. КОЛОКОЛЬЧИК УВЕДОМЛЕНИЙ В ШАПКЕ ===
    async function initNotificationsBell() {
        const otherMenu = document.querySelector('.Other_menu');
        if (!otherMenu || document.getElementById('notifWrapper')) return;

        const wrapper = document.createElement('div');
        wrapper.className = 'notif-wrapper';
        wrapper.id = 'notifWrapper';

        const bellBtn = document.createElement('button');
        bellBtn.type = 'button';
        bellBtn.className = 'notif-bell-btn';
        bellBtn.id = 'notifBellBtn';
        bellBtn.title = 'Уведомления';

        const existingSvg = document.querySelector('svg');
        const svgNS = existingSvg ? existingSvg.namespaceURI : 'http://w3.org';
        const svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('width', '20');
        svg.setAttribute('height', '20');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '2');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');

        const p1 = document.createElementNS(svgNS, 'path');
        p1.setAttribute('d', 'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9');
        const p2 = document.createElementNS(svgNS, 'path');
        p2.setAttribute('d', 'M13.73 21a2 2 0 0 1-3.46 0');

        svg.appendChild(p1);
        svg.appendChild(p2);
        bellBtn.appendChild(svg);

        const redDot = document.createElement('span');
        redDot.className = 'notif-red-dot';
        redDot.id = 'notifRedDot';
        bellBtn.appendChild(redDot);

        const dropdown = document.createElement('div');
        dropdown.className = 'notif-dropdown';
        dropdown.id = 'notifDropdown';

        const header = document.createElement('div');
        header.className = 'notif-dropdown-header';
        const hTitle = document.createElement('span');
        hTitle.textContent = 'Новые отзывы';
        const countBadge = document.createElement('span');
        countBadge.className = 'notif-count-badge';
        countBadge.id = 'notifCountBadge';
        countBadge.textContent = '0';
        header.appendChild(hTitle);
        header.appendChild(countBadge);

        const list = document.createElement('div');
        list.className = 'notif-items-list';
        list.id = 'notifItemsList';

        const footer = document.createElement('a');
        footer.href = 'workspace.html';
        footer.className = 'notif-footer-link';
        footer.textContent = 'Перейти в окно менеджера →';

        dropdown.appendChild(header);
        dropdown.appendChild(list);
        dropdown.appendChild(footer);
        wrapper.appendChild(bellBtn);
        wrapper.appendChild(dropdown);
        otherMenu.insertBefore(wrapper, otherMenu.firstChild);

        bellBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdown.classList.toggle('active');
        });

        document.addEventListener('click', (e) => {
            if (dropdown.classList.contains('active') && !wrapper.contains(e.target)) {
                dropdown.classList.remove('active');
            }
        });

        await window.refreshNotificationsBell();
    }

    window.refreshNotificationsBell = async function() {
        const redDot = document.getElementById('notifRedDot');
        const badge = document.getElementById('notifCountBadge');
        const list = document.getElementById('notifItemsList');
        if (!list) return;

        try {
            const res = await fetch(API_URL + '/reviews/pending');
            if (!res.ok) return;
            const items = await res.json();

            if (badge) badge.textContent = items.length;
            if (redDot) {
                if (items.length > 0) redDot.classList.add('active');
                else redDot.classList.remove('active');
            }

            list.innerHTML = '';
            if (items.length === 0) {
                const empty = document.createElement('div');
                empty.style.cssText = 'padding:20px;text-align:center;font-size:12px;color:var(--text-muted);';
                empty.textContent = 'Нет необработанных отзывов';
                list.appendChild(empty);
                return;
            }

            items.slice(0, 4).forEach(rev => {
                const item = document.createElement('a');
                item.href = 'workspace.html';
                item.className = 'notif-preview-item';

                const top = document.createElement('div');
                top.className = 'notif-item-top';
                const plat = document.createElement('span');
                plat.textContent = rev.platform;
                const rBadge = document.createElement('span');
                rBadge.className = 'rating-badge ' + (rev.sentiment === 'positive' ? 'positive' : (rev.sentiment === 'negative' ? 'negative' : 'neutral'));
                rBadge.textContent = rev.rating + ' ★';
                top.appendChild(plat);
                top.appendChild(rBadge);

                const author = document.createElement('div');
                author.className = 'notif-item-author';
                author.textContent = rev.author_name;

                const txt = document.createElement('div');
                txt.className = 'notif-item-text';
                txt.textContent = rev.review_text;

                item.appendChild(top);
                item.appendChild(author);
                item.appendChild(txt);
                list.appendChild(item);
            });
        } catch (err) {
            console.warn('Не удалось обновить уведомления:', err);
        }
    };

    // === 2. УМНЫЙ ПОИСК И СТАРТОВЫЕ ПЛИТКИ ===
    function initSmartSearch() {
        const searchContainer = document.getElementById('searchContainer');
        const searchInput = document.getElementById('searchInput');
        if (!searchInput || !searchContainer || document.getElementById('searchResultsBox')) return;

        const resultsBox = document.createElement('div');
        resultsBox.className = 'search-results-dropdown';
        resultsBox.id = 'searchResultsBox';
        searchContainer.appendChild(resultsBox);

        let allReviewsCache = [];
        const topicDictionary = {
            cleanliness: 'уборка чистота номер грязь',
            food: 'завтрак еда ресторан кухня',
            staff: 'персонал администратор ресепшн заселение',
            room: 'номер кровать вид море',
            location: 'расположение море набережная центр',
            amenities: 'вайфай wifi интернет удобства',
            service: 'сервис обслуживание'
        };

        function renderQuickTiles() {
            resultsBox.innerHTML = '';
            const sec = document.createElement('div');
            sec.className = 'search-quick-section';

            const title = document.createElement('div');
            title.className = 'search-quick-title';
            title.textContent = t('search_quick_title');

            const grid = document.createElement('div');
            grid.className = 'search-quick-grid';

            const tiles = [
                { title: t('tile_tone_title'), desc: t('tile_tone_desc'), href: 'settings.html' },
                { title: t('tile_neg_title'), desc: t('tile_neg_desc'), href: 'workspace.html?filter=low' },
                { title: t('tile_stats_title'), desc: t('tile_stats_desc'), href: 'index.html' }
            ];

            tiles.forEach(t => {
                const a = document.createElement('a');
                a.href = t.href;
                a.className = 'search-quick-tile';
                const st = document.createElement('strong');
                st.textContent = t.title;
                const sp = document.createElement('span');
                sp.textContent = t.desc;
                a.appendChild(st);
                a.appendChild(sp);
                grid.appendChild(a);
            });

            const runBtn = document.createElement('button');
            runBtn.type = 'button';
            runBtn.className = 'search-quick-tile';
            const rSt = document.createElement('strong');
            rSt.textContent = t('tile_parse_title');
            const rSp = document.createElement('span');
            rSp.textContent = t('tile_parse_desc');
            runBtn.appendChild(rSt);
            runBtn.appendChild(rSp);

            runBtn.addEventListener('click', async (e) => {
                e.stopPropagation();
                rSt.textContent = 'Сбор данных...';
                try {
                    const res = await fetch(API_URL + '/pipeline/run', { method: 'POST' });
                    if (res.ok) {
                        showToast('Новый отзыв получен и добавлен в очередь!');
                        resultsBox.classList.remove('active');
                        window.refreshNotificationsBell();
                        if (window.location.pathname.includes('workspace.html')) {
                            setTimeout(() => window.location.reload(), 600);
                        }
                    }
                } catch (err) {
                    showToast('Ошибка запуска парсера', true);
                }
            });

            grid.appendChild(runBtn);
            sec.appendChild(title);
            sec.appendChild(grid);
            resultsBox.appendChild(sec);
            resultsBox.classList.add('active');
        }

        searchInput.addEventListener('focus', async () => {
            if (allReviewsCache.length === 0) {
                try {
                    const res = await fetch(API_URL + '/reviews');
                    if (res.ok) allReviewsCache = await res.json();
                } catch (e) {}
            }
            if (searchInput.value.trim().length < 2) renderQuickTiles();
        });

        searchInput.addEventListener('input', async () => {
            const rawQuery = searchInput.value.trim();
            const q = rawQuery.toLowerCase();
            if (q.length < 2) {
                renderQuickTiles();
                return;
            }

            if (allReviewsCache.length === 0) {
                try {
                    const res = await fetch(API_URL + '/reviews');
                    if (res.ok) allReviewsCache = await res.json();
                } catch (e) {}
            }
            const matches = allReviewsCache.filter(r => {
const replyStr = (r.final_response || r.ai_response || '').toLowerCase();
const topicsStr = (r.topics || []).map(t => topicDictionary[t] || t).join(' ').toLowerCase();
return r.author_name.toLowerCase().includes(q) ||
r.review_text.toLowerCase().includes(q) ||
r.platform.toLowerCase().includes(q) ||
replyStr.includes(q) ||
topicsStr.includes(q);
});
resultsBox.innerHTML = '';
if (matches.length === 0) {
const empty = document.createElement('div');
empty.style.cssText = 'padding:14px;font-size:12px;color:var(--text-muted);text-align:center;';
empty.textContent = 'Ничего не найдено';
resultsBox.appendChild(empty);
} else {
matches.slice(0, 6).forEach(rev => {
const statusLabel = rev.status === 'pending' ? 'В очереди' : 'В истории';
const link = document.createElement('a');
link.href = 'workspace.html?open_review=' + rev.id + '&hl=' + encodeURIComponent(rawQuery);
link.className = 'search-result-item';
const top = document.createElement('div');
top.className = 'notif-item-top';
const plat = document.createElement('span');
plat.textContent = rev.platform + ' • ' + statusLabel;
const badge = document.createElement('span');
badge.className = 'rating-badge ' + (rev.sentiment === 'positive' ? 'positive' : (rev.sentiment === 'negative' ? 'negative' : 'neutral'));
badge.textContent = rev.rating + ' ★';
top.appendChild(plat);
top.appendChild(badge);
const author = document.createElement('div');
author.className = 'notif-item-author';
author.textContent = rev.author_name;
const txt = document.createElement('div');
txt.className = 'notif-item-text';
txt.textContent = rev.review_text;
link.appendChild(top);
link.appendChild(author);
link.appendChild(txt);
link.addEventListener('click', (e) => {
if (window.location.pathname.includes('workspace.html') && typeof window.focusReviewById === 'function') {
e.preventDefault();
resultsBox.classList.remove('active');
window.focusReviewById(rev.id, rawQuery);
}
});
resultsBox.appendChild(link);
});
}
resultsBox.classList.add('active');
});
document.addEventListener('click', (e) => {
if (!searchContainer.contains(e.target)) resultsBox.classList.remove('active');
});
}
// === 3. ИСТОРИЯ ОБРАБОТАННЫХ ОТЗЫВОВ В WORKSPACE ===
let processedReviews = [];
let highlightClearTimer = null;
function createHighlightedFragment(text, query) {
const frag = document.createDocumentFragment();
if (!query || query.trim().length < 2 || !text) {
frag.appendChild(document.createTextNode(text || ''));
return frag;
}
const escaped = query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const parts = text.split(new RegExp('(' + escaped + ')', 'gi'));
parts.forEach(part => {
if (part.toLowerCase() === query.trim().toLowerCase()) {
const mark = document.createElement('mark');
mark.className = 'fb-search-mark';
mark.textContent = part;
frag.appendChild(mark);
} else {
frag.appendChild(document.createTextNode(part));
}
});
return frag;
}
async function initProcessedHistory() {
const editorPanel = document.querySelector('.main-editor-panel');
if (!editorPanel || document.getElementById('processedHistoryBox')) return;
const box = document.createElement('div');
box.className = 'processed-history-box';
box.id = 'processedHistoryBox';
const header = document.createElement('div');
header.className = 'history-accordion-header';
const left = document.createElement('div');
left.className = 'history-header-left';
const title = document.createElement('span');
title.textContent = t('hist_title');
const pill = document.createElement('span');
pill.className = 'history-count-pill';
pill.id = 'historyCountPill';
pill.textContent = '0';
left.appendChild(title);
left.appendChild(pill);
const arrow = document.createElement('span');
arrow.className = 'history-arrow';
arrow.textContent = '▼';
header.appendChild(left);
header.appendChild(arrow);
const body = document.createElement('div');
body.className = 'history-accordion-body';
const controls = document.createElement('div');
controls.className = 'history-controls-wrapper';
const filtersBar = document.createElement('div');
filtersBar.className = 'history-filters-bar';
const platFilter = document.createElement('select');
platFilter.className = 'history-filter-select';
platFilter.id = 'historyPlatformFilter';
const rateFilter = document.createElement('select');
rateFilter.className = 'history-filter-select';
rateFilter.id = 'historyRatingFilter';
const sortFilter = document.createElement('select');
sortFilter.className = 'history-filter-select';
sortFilter.id = 'historySortFilter';
[
{ val: 'newest', label: t('hist_sort_newest') },
{ val: 'oldest', label: t('hist_sort_oldest') },
{ val: 'rating_asc', label: t('hist_sort_rating_asc') }
].forEach(o => {
const opt = document.createElement('option');
opt.value = o.val;
opt.textContent = o.label;
sortFilter.appendChild(opt);
});
filtersBar.appendChild(platFilter);
filtersBar.appendChild(rateFilter);
filtersBar.appendChild(sortFilter);
const localSearch = document.createElement('input');
localSearch.type = 'text';
localSearch.className = 'history-local-search';
localSearch.id = 'historyLocalSearch';
localSearch.placeholder = t('hist_search_ph');
controls.appendChild(filtersBar);
controls.appendChild(localSearch);
const cardsList = document.createElement('div');
cardsList.className = 'history-cards-list';
cardsList.id = 'historyCardsList';
body.appendChild(controls);
body.appendChild(cardsList);
box.appendChild(header);
box.appendChild(body);
editorPanel.appendChild(box);
header.addEventListener('click', () => box.classList.toggle('expanded'));
platFilter.addEventListener('change', () => renderProcessedHistory());
rateFilter.addEventListener('change', () => renderProcessedHistory());
sortFilter.addEventListener('change', () => renderProcessedHistory());
localSearch.addEventListener('input', () => renderProcessedHistory());
await window.refreshProcessedHistory();
const params = new URLSearchParams(window.location.search);
const openId = Number(params.get('open_review'));
const hlQuery = params.get('hl') || '';
const quickFilter = params.get('filter');
if (quickFilter === 'low') {
box.classList.add('expanded');
rateFilter.value = 'low';
renderProcessedHistory();
} else if (openId) {
setTimeout(() => window.focusReviewById(openId, hlQuery), 250);
}
}
function updateHistoryFilterCounts() {
const platFilter = document.getElementById('historyPlatformFilter');
const rateFilter = document.getElementById('historyRatingFilter');
if (!platFilter || !rateFilter) return;
const prevPlat = platFilter.value || 'all';
const prevRate = rateFilter.value || 'all';
const countByPlat = (p) => processedReviews.filter(r => r.platform === p).length;
platFilter.innerHTML = '';
[
{ val: 'all', label: t('hist_plat_all', { count: processedReviews.length }) },
            { val: 'Яндекс.Карты', label: 'Яндекс.Карты (' + countByPlat('Яндекс.Карты') + ')' },
            { val: 'Google.Карты', label: 'Google.Карты (' + countByPlat('Google.Карты') + ')' },
            { val: 'Tripadvisor', label: 'Tripadvisor (' + countByPlat('Tripadvisor') + ')' },
            { val: 'Booking.com', label: 'Booking.com (' + countByPlat('Booking.com') + ')' }
].forEach(o => {
const opt = document.createElement('option');
opt.value = o.val;
opt.textContent = o.label;
platFilter.appendChild(opt);
});
platFilter.value = prevPlat;
const c5 = processedReviews.filter(r => r.rating === 5).length;
const c4 = processedReviews.filter(r => r.rating === 4).length;
const c3 = processedReviews.filter(r => r.rating === 3).length;
const cLow = processedReviews.filter(r => r.rating <= 2).length;
rateFilter.innerHTML = '';
[
{ val: 'all', label: t('hist_rate_all', { count: processedReviews.length }) },
            { val: '5', label: t('hist_rate_only', { n: 5, count: c5 }) },
            { val: '4', label: t('hist_rate_only', { n: 4, count: c4 }) },
            { val: '3', label: t('hist_rate_only', { n: 3, count: c3 }) },
            { val: 'low', label: t('hist_rate_low', { count: cLow }) }
].forEach(o => {
const opt = document.createElement('option');
opt.value = o.val;
opt.textContent = o.label;
rateFilter.appendChild(opt);
});
rateFilter.value = prevRate;
}
window.refreshProcessedHistory = async function() {
try {
const res = await fetch(API_URL + '/reviews');
if (!res.ok) return;
const all = await res.json();
processedReviews = all.filter(r => r.status !== 'pending');
const pill = document.getElementById('historyCountPill');
if (pill) pill.textContent = processedReviews.length;
updateHistoryFilterCounts();
renderProcessedHistory();
} catch (err) {
console.warn('Не удалось загрузить историю:', err);
}
};
function renderProcessedHistory(highlightId = null, highlightQuery = '') {
const list = document.getElementById('historyCardsList');
if (!list) return;
const platVal = document.getElementById('historyPlatformFilter')?.value || 'all';
const rateVal = document.getElementById('historyRatingFilter')?.value || 'all';
const sortVal = document.getElementById('historySortFilter')?.value || 'newest';
const localQ = (document.getElementById('historyLocalSearch')?.value || '').trim().toLowerCase();
let filtered = processedReviews.filter(r => {
const matchPlat = (platVal === 'all') || (r.platform === platVal);
let matchRate = true;
if (rateVal === 'low') matchRate = (r.rating <= 2);
else if (rateVal !== 'all') matchRate = (r.rating === Number(rateVal));
let matchText = true;
if (localQ.length > 0) {
const replyStr = (r.final_response || r.ai_response || '').toLowerCase();
matchText = r.author_name.toLowerCase().includes(localQ) ||
r.review_text.toLowerCase().includes(localQ) ||
replyStr.includes(localQ);
}
return matchPlat && matchRate && matchText;
});
filtered.sort((a, b) => {
if (sortVal === 'oldest') return new Date(a.review_date) - new Date(b.review_date);
if (sortVal === 'rating_asc') return a.rating - b.rating;
return new Date(b.review_date) - new Date(a.review_date);
});
list.innerHTML = '';
if (filtered.length === 0) {
const empty = document.createElement('div');
empty.style.cssText = 'padding:18px;text-align:center;font-size:13px;color:var(--text-muted);';
empty.textContent = 'По выбранным фильтрам отзывов не найдено.';
list.appendChild(empty);
return;
}
const statusNames = {
approved: t('status_approved'),
            manual_edited: t('status_manual_edited'),
            auto_sent: t('status_auto_sent')
};
const activeMarkWord = highlightQuery || localQ;
filtered.forEach(rev => {
const card = document.createElement('div');
card.className = 'history-review-card' + ((highlightId === rev.id) ? ' highlight-found' : '');
card.id = 'hist-rev-' + rev.id;
const top = document.createElement('div');
top.className = 'history-card-top';
const leftInfo = document.createElement('span');
const strongAuthor = document.createElement('strong');
const shouldMark = (highlightId === rev.id && highlightQuery) || (localQ.length >= 2);
strongAuthor.appendChild(createHighlightedFragment(rev.author_name, shouldMark ? activeMarkWord : ''));
leftInfo.appendChild(strongAuthor);
leftInfo.appendChild(document.createTextNode(' • ' + rev.platform + ' • ' + new Date(rev.review_date).toLocaleDateString('ru-RU')));
const rightBadges = document.createElement('div');
rightBadges.style.cssText = 'display:flex;align-items:center;gap:8px;';
const stTag = document.createElement('span');
stTag.className = 'history-status-tag';
stTag.textContent = statusNames[rev.status] || rev.status;
const rBadge = document.createElement('span');
rBadge.className = 'rating-badge ' + (rev.sentiment === 'positive' ? 'positive' : (rev.sentiment === 'negative' ? 'negative' : 'neutral'));
rBadge.textContent = rev.rating + ' ★';
rightBadges.appendChild(stTag);
rightBadges.appendChild(rBadge);
top.appendChild(leftInfo);
top.appendChild(rightBadges);
const guestDiv = document.createElement('div');
guestDiv.className = 'history-guest-text';
guestDiv.appendChild(createHighlightedFragment(rev.review_text, shouldMark ? activeMarkWord : ''));
const replyDiv = document.createElement('div');
replyDiv.className = 'history-hotel-reply';
const replyPrefix = document.createElement('strong');
replyPrefix.textContent = t('hist_hotel_reply');
replyDiv.appendChild(replyPrefix);
const rawReply = rev.final_response || rev.ai_response || 'Ответ отправлен';
replyDiv.appendChild(createHighlightedFragment(rawReply, shouldMark ? activeMarkWord : ''));
card.appendChild(top);
card.appendChild(guestDiv);
card.appendChild(replyDiv);
list.appendChild(card);
});
if (highlightId && highlightQuery) {
clearTimeout(highlightClearTimer);
highlightClearTimer = setTimeout(() => {
document.querySelectorAll('mark.fb-search-mark').forEach(m => m.classList.add('fading-out'));
const card = document.getElementById('hist-rev-' + highlightId);
if (card) card.classList.remove('highlight-found');
setTimeout(() => renderProcessedHistory(), 1200);
}, 7000);
}
}
window.focusReviewById = function(revId, hlQuery = '') {
const pendingList = app.getPendingReviews ? app.getPendingReviews() : [];
const inPending = pendingList.find(r => r.id === revId);
if (inPending && app.selectReview) {
app.selectReview(inPending);
showToast('Отзыв найден в текущей очереди');
return;
}
const inHistory = processedReviews.find(r => r.id === revId);
if (inHistory) {
const box = document.getElementById('processedHistoryBox');
const platFilter = document.getElementById('historyPlatformFilter');
const rateFilter = document.getElementById('historyRatingFilter');
const localSearch = document.getElementById('historyLocalSearch');
if (platFilter) platFilter.value = 'all';
if (rateFilter) rateFilter.value = 'all';
if (localSearch) localSearch.value = '';
if (box) box.classList.add('expanded');
renderProcessedHistory(revId, hlQuery);
setTimeout(() => {
const cardEl = document.getElementById('hist-rev-' + revId);
if (cardEl) cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
}, 100);
showToast('Отзыв открыт в истории');
}
};
// === 4. AI ЧАТ-БОТ ===
function initFeedbacketChat() {
if (document.getElementById('fbChatWidget')) return;
const widget = document.createElement('div');
widget.className = 'fb-chat-widget';
widget.id = 'fbChatWidget';
const win = document.createElement('div');
win.className = 'fb-chat-window';
win.id = 'fbChatWindow';
const header = document.createElement('div');
header.className = 'fb-chat-header';
const titleGrp = document.createElement('div');
titleGrp.className = 'fb-chat-title-group';
const dot = document.createElement('div');
dot.className = 'fb-status-dot';
const titles = document.createElement('div');
const h4 = document.createElement('h4');
h4.textContent = t('chat_title');
const sub = document.createElement('span');
sub.textContent = t('chat_subtitle');
titles.appendChild(h4);
titles.appendChild(sub);
titleGrp.appendChild(dot);
titleGrp.appendChild(titles);
const closeBtn = document.createElement('button');
closeBtn.className = 'fb-chat-close';
closeBtn.textContent = '×';
header.appendChild(titleGrp);
header.appendChild(closeBtn);
const messages = document.createElement('div');
messages.className = 'fb-chat-messages';
const welcome = document.createElement('div');
welcome.className = 'fb-msg bot';
welcome.textContent = t('chat_welcome');
messages.appendChild(welcome);
const chips = document.createElement('div');
        chips.className = 'fb-chat-chips';
        const defaultChips = [
            { key: 'chat_chip_1', fallback: 'Сводка по базе' },
            { key: 'chat_chip_2', fallback: 'Главные жалобы' },
            { key: 'chat_chip_3', fallback: 'Сколько в очереди?' }
        ];
        defaultChips.forEach(item => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'fb-chip';
            const label = (typeof window.t === 'function' && window.t(item.key) !== item.key)
                ? window.t(item.key)
                : item.fallback;
            btn.textContent = label;
            btn.addEventListener('click', () => processUserMessage(btn.textContent));
            chips.appendChild(btn);
        });

        const form = document.createElement('form');
        form.className = 'fb-chat-form';
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'fb-chat-input';
        input.placeholder = (typeof window.t === 'function' && window.t('chat_input_ph') !== 'chat_input_ph')
            ? window.t('chat_input_ph')
            : 'Спросите об отзывах отеля...';
        const sendBtn = document.createElement('button');
        sendBtn.type = 'submit';
        sendBtn.className = 'fb-chat-send';
        sendBtn.textContent = '➤';
        form.appendChild(input);
        form.appendChild(sendBtn);

        win.appendChild(header);
        win.appendChild(messages);
        win.appendChild(chips);
        win.appendChild(form);

        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'fb-chat-toggle';
        toggleBtn.title = 'AI-помощник';

        const existingSvg = document.querySelector('svg');
        const svgNS = existingSvg ? existingSvg.namespaceURI : 'http://w3.org';
        const chatSvg = document.createElementNS(svgNS, 'svg');
        chatSvg.setAttribute('width', '24');
        chatSvg.setAttribute('height', '24');
        chatSvg.setAttribute('viewBox', '0 0 24 24');
        chatSvg.setAttribute('fill', 'none');
        chatSvg.setAttribute('stroke', 'currentColor');
        chatSvg.setAttribute('stroke-width', '2');
        chatSvg.setAttribute('stroke-linecap', 'round');
        chatSvg.setAttribute('stroke-linejoin', 'round');

        const chatPath = document.createElementNS(svgNS, 'path');
        chatPath.setAttribute('d', 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z');
        chatSvg.appendChild(chatPath);
        toggleBtn.appendChild(chatSvg);

        widget.appendChild(win);
        widget.appendChild(toggleBtn);
        document.body.appendChild(widget);

        toggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            win.classList.toggle('open');
            if (win.classList.contains('open')) input.focus();
        });

        closeBtn.addEventListener('click', () => win.classList.remove('open'));
        document.addEventListener('click', (e) => {
            if (win.classList.contains('open') && !widget.contains(e.target)) {
                win.classList.remove('open');
            }
        });
function appendMessage(text, sender) {
const div = document.createElement('div');
div.className = 'fb-msg ' + sender;
div.textContent = text;
messages.appendChild(div);
messages.scrollTop = messages.scrollHeight;
return div;
}
async function processUserMessage(text) {
if (!text.trim()) return;
appendMessage(text, 'user');
input.value = '';
const lang = localStorage.getItem('app-lang') || 'ru';
const typingEl = appendMessage('Запрос к базе PostgreSQL...', 'bot fb-typing');
try {
const res = await fetch(API_URL + '/chat', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ message: text, lang: lang })
});
typingEl.remove();
if (res.ok) {
const data = await res.json();
appendMessage(data.reply, 'bot');
} else {
appendMessage('Ошибка ответа от сервера FastAPI.', 'bot');
}
} catch (err) {
typingEl.remove();
appendMessage('Сервер FastAPI (localhost:8000) не запущен.', 'bot');
}
}
form.addEventListener('submit', (e) => {
e.preventDefault();
processUserMessage(input.value);
});
}
initNotificationsBell();
initSmartSearch();
initProcessedHistory();
initFeedbacketChat();
window.addEventListener('fb:langChanged', () => {
        // 1. Колокольчик
        const notifHeader = document.querySelector('#notifDropdown .notif-dropdown-header span');
        const notifFooter = document.querySelector('#notifDropdown .notif-footer-link');
        if (notifHeader) notifHeader.textContent = t('notif_title');
        if (notifFooter) notifFooter.textContent = t('notif_go_workspace');
        window.refreshNotificationsBell();

        // 2. История отзывов
        const histTitle = document.querySelector('#processedHistoryBox .history-header-left span');
        const sortFilter = document.getElementById('historySortFilter');
        const localSearch = document.getElementById('historyLocalSearch');
        if (histTitle) histTitle.textContent = t('hist_title');
        if (localSearch) localSearch.placeholder = t('hist_search_ph');
        if (sortFilter && sortFilter.options.length >= 3) {
            sortFilter.options[0].textContent = t('hist_sort_newest');
            sortFilter.options[1].textContent = t('hist_sort_oldest');
            sortFilter.options[2].textContent = t('hist_sort_rating_asc');
        }
        updateHistoryFilterCounts();
        renderProcessedHistory();

        // 3. Чат-бот
        const chatH4 = document.querySelector('#fbChatWindow .fb-chat-header h4');
        const chatSub = document.querySelector('#fbChatWindow .fb-chat-header span');
        const chatInput = document.querySelector('#fbChatWindow .fb-chat-input');
        const firstBotMsg = document.querySelector('#fbChatWindow .fb-msg.bot');
        const chipBtns = document.querySelectorAll('#fbChatWindow .fb-chip');
        if (chatH4) chatH4.textContent = t('chat_title');
        if (chatSub) chatSub.textContent = t('chat_subtitle');
        if (chatInput) chatInput.placeholder = t('chat_input_ph');
        if (firstBotMsg) firstBotMsg.textContent = t('chat_welcome');
        if (chipBtns.length >= 3) {
            chipBtns[0].textContent = t('chat_chip_1');
            chipBtns[1].textContent = t('chat_chip_2');
            chipBtns[2].textContent = t('chat_chip_3');
        }
    });});