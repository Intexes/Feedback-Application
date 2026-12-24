const API_URL = 'http://localhost:8000/api';
const CURRENT_USER_ID = 1;

document.addEventListener('DOMContentLoaded', () => {
    const menuBtn = document.getElementById('menuBtn');
    const closeSidebar = document.getElementById('closeSidebar');
    const sidebarMenu = document.getElementById('sidebarMenu');

    const searchBtn = document.getElementById('searchBtn');
    const searchContainer = document.getElementById('searchContainer');
    const searchInput = document.getElementById('searchInput');

    const themeBtn = document.getElementById('ThemBtn');
    const themeIcon = document.getElementById('themeIcon');
    const langBtn = document.getElementById('LangBtn');
    const logoImg = document.getElementById('logoImg');

    function showToast(message, isError = false) {
        let toast = document.getElementById('fbToast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'fbToast';
            toast.style.cssText = 'position:fixed;top:105px;right:30px;z-index:10000;padding:12px 20px;border-radius:12px;font-size:13px;font-weight:600;color:#fff;box-shadow:0 8px 25px rgba(0,0,0,0.3);transition:opacity 0.3s,transform 0.3s;opacity:0;transform:translateY(-10px);';
            document.body.appendChild(toast);
        }
        toast.style.background = isError ? '#ef4444' : '#10b981';
        toast.textContent = message;
        toast.style.opacity = '1';
        toast.style.transform = 'translateY(0)';
        clearTimeout(toast._timer);
        toast._timer = setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(-10px)';
        }, 3000);
    }

    const collapsePanelBtn = document.getElementById('collapsePanelBtn');
    const reviewsPanel = document.getElementById('reviewsPanel');
    if (collapsePanelBtn && reviewsPanel) {
        collapsePanelBtn.addEventListener('click', () => {
            reviewsPanel.classList.toggle('collapsed');
            collapsePanelBtn.textContent = reviewsPanel.classList.contains('collapsed') ? '»' : '«';
        });
    }

    let currentTheme = localStorage.getItem('app-theme') || 'dark';
    let currentLang = localStorage.getItem('app-lang') || 'ru';

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('app-theme', theme);
        if (logoImg) {
            logoImg.src = (theme === 'light') ? 'all_img/logo-black.png' : 'all_img/logo-white.png';
        }
        if (themeIcon) {
            themeIcon.innerHTML = '';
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

            if (theme === 'light') {
                const circle = document.createElementNS(svgNS, 'circle');
                circle.setAttribute('cx', '12');
                circle.setAttribute('cy', '12');
                circle.setAttribute('r', '5');
                svg.appendChild(circle);

                const rays = [
                    '12,1,12,3',
                    '12,21,12,23',
                    '4.22,4.22,5.64,5.64',
                    '18.36,18.36,19.78,19.78',
                    '1,12,3,12',
                    '21,12,23,12',
                    '4.22,19.78,5.64,18.36',
                    '18.36,5.64,19.78,4.22'
                ];
                rays.forEach(str => {
                    const c = str.split(',');
                    const line = document.createElementNS(svgNS, 'line');
                    line.setAttribute('x1', c[0]);
                    line.setAttribute('y1', c[1]);
                    line.setAttribute('x2', c[2]);
                    line.setAttribute('y2', c[3]);
                    svg.appendChild(line);
                });
            } else {
                const path = document.createElementNS(svgNS, 'path');
                path.setAttribute('d', 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z');
                path.setAttribute('transform', 'rotate(30 12 12)');
                svg.appendChild(path);
            }

            themeIcon.style.display = 'flex';
            themeIcon.style.alignItems = 'center';
            themeIcon.style.justifyContent = 'center';
            themeIcon.appendChild(svg);
        }
    }

    const selectPairs = [
        { trigger: 'modeTrigger', dropdown: 'modeDropdown', value: 'modeValue', key: 'operation_mode' },
        { trigger: 'lengthTrigger', dropdown: 'lengthDropdown', value: 'lengthValue', key: 'response_length' },
        { trigger: 'aiModelTrigger', dropdown: 'aiModelDropdown', value: 'aiModelValue', key: 'ai_model' },
        { trigger: 'toneTrigger', dropdown: 'toneDropdown', value: 'toneValue', key: 'tone_of_voice' },
        { trigger: 'parseTrigger', dropdown: 'parseDropdown', value: 'parseValue', key: 'parse_interval' }
    ];

    function applyLanguage(lang) {
        localStorage.setItem('app-lang', lang);
        if (langBtn) {
            const langText = langBtn.querySelector('.lang-text');
            if (langText) langText.textContent = lang.toUpperCase();
        }
        document.querySelectorAll('[data-' + lang + ']').forEach(el => {
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                const ph = el.getAttribute('data-' + lang + '-placeholder');
                if (ph) el.setAttribute('placeholder', ph);
            } else {
                el.textContent = el.getAttribute('data-' + lang);
            }
        });
        document.querySelectorAll('[data-i18n]').forEach(el => {
            if (typeof window.t === 'function') {
                el.textContent = window.t(el.getAttribute('data-i18n'));
            }
        });

        // Принудительный перевод плейсхолдеров поиска и блокнота
        if (searchInput && typeof t === 'function') {
            searchInput.setAttribute('placeholder', t('search_input_ph'));
        }
        const notepadEl = document.querySelector('.notepad-input');
        if (notepadEl && typeof t === 'function') {
            notepadEl.setAttribute('placeholder', t('notes_input_ph'));
        }

        selectPairs.forEach(pair => {
            const dropdownEl = document.getElementById(pair.dropdown);
            const valueEl = document.getElementById(pair.value);
            if (dropdownEl && valueEl) {
                const activeOption = dropdownEl.querySelector('.dropdown-option.active');
                if (activeOption) {
                    valueEl.textContent = activeOption.getAttribute('data-' + lang) || activeOption.textContent;
                }
            }
        });

        window.dispatchEvent(new CustomEvent('fb:langChanged', { detail: { lang } }));
    }

    applyTheme(currentTheme);

    function toggleSidebar() {
        if (sidebarMenu) {
            sidebarMenu.classList.toggle('active');
            document.body.classList.toggle('sidebar-open');
        }
    }

    if (menuBtn) menuBtn.addEventListener('click', toggleSidebar);
    if (closeSidebar) closeSidebar.addEventListener('click', toggleSidebar);

    if (searchBtn && searchContainer) {
        searchBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            searchContainer.classList.toggle('active');
            if (searchContainer.classList.contains('active') && searchInput) searchInput.focus();
        });
    }

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            currentTheme = (currentTheme === 'dark') ? 'light' : 'dark';
            applyTheme(currentTheme);
        });
    }

    if (langBtn) {
        langBtn.addEventListener('click', () => {
            currentLang = (currentLang === 'ru') ? 'en' : 'ru';
            applyLanguage(currentLang);
        });
    }

    selectPairs.forEach(pair => {
        const triggerEl = document.getElementById(pair.trigger);
        const dropdownEl = document.getElementById(pair.dropdown);
        const valueEl = document.getElementById(pair.value);

        if (triggerEl && dropdownEl) {
            triggerEl.addEventListener('click', (e) => {
                e.stopPropagation();
                selectPairs.forEach(p => {
                    if (p.trigger !== pair.trigger) {
                        const d = document.getElementById(p.dropdown);
                        const t = document.getElementById(p.trigger);
                        if (d) d.classList.remove('active');
                        if (t) t.classList.remove('open');
                    }
                });
                dropdownEl.classList.toggle('active');
                triggerEl.classList.toggle('open');
            });

            dropdownEl.querySelectorAll('.dropdown-option').forEach(option => {
                option.addEventListener('click', (e) => {
                    e.stopPropagation();
                    dropdownEl.querySelectorAll('.dropdown-option').forEach(opt => opt.classList.remove('active'));
                    option.classList.add('active');
                    if (valueEl) {
                        const lang = localStorage.getItem('app-lang') || 'ru';
                        valueEl.textContent = option.getAttribute('data-' + lang) || option.textContent;
                    }
                    dropdownEl.classList.remove('active');
                    triggerEl.classList.remove('open');
                });
            });
        }
    });

    applyLanguage(currentLang);

    document.addEventListener('click', (e) => {
        if (sidebarMenu && sidebarMenu.classList.contains('active') && !sidebarMenu.contains(e.target) && (!menuBtn || !menuBtn.contains(e.target))) {
            toggleSidebar();
        }
        if (searchContainer && searchContainer.classList.contains('active') && !searchContainer.contains(e.target) && (!searchBtn || !searchBtn.contains(e.target))) {
            searchContainer.classList.remove('active');
        }
        selectPairs.forEach(pair => {
            const dropdown = document.getElementById(pair.dropdown);
            const trigger = document.getElementById(pair.trigger);
            if (dropdown && dropdown.classList.contains('active') && !dropdown.contains(e.target) && (!trigger || !trigger.contains(e.target))) {
                dropdown.classList.remove('active');
                if (trigger) trigger.classList.remove('open');
            }
        });
    });

    const slides = document.querySelectorAll('.slide');
    const progressBar = document.querySelector('.timer-progress');
    if (slides.length > 0 && progressBar) {
        let slideIndex = 0;
        let slideInterval;

        function updateSlide(index) {
            slides.forEach(s => s.classList.remove('active'));
            progressBar.style.transition = 'none';
            progressBar.style.width = '0%';
            setTimeout(() => {
                if (slides[index]) slides[index].classList.add('active');
                progressBar.style.transition = 'width 6000ms linear';
                progressBar.style.width = '100%';
            }, 50);
            slideIndex = index;
        }

        function moveNext() { updateSlide((slideIndex + 1) % slides.length); }
        function startTimer() {
            clearInterval(slideInterval);
            slideInterval = setInterval(moveNext, 6000);
        }

        const nextBtn = document.getElementById('nextSlide');
        const prevBtn = document.getElementById('prevSlide');
        if (nextBtn) nextBtn.addEventListener('click', () => { moveNext(); startTimer(); });
        if (prevBtn) prevBtn.addEventListener('click', () => { updateSlide((slideIndex - 1 + slides.length) % slides.length); startTimer(); });

        updateSlide(0);
        startTimer();
    }

    const notepad = document.querySelector('.notepad-input');
    const saveBtn = document.querySelector('.save-notes-btn');
    if (notepad) notepad.value = localStorage.getItem('manager_notes') || '';
    if (saveBtn) {
        saveBtn.addEventListener('click', () => {
            localStorage.setItem('manager_notes', notepad.value);
            showToast('Заметки успешно сохранены!');
        });
    }

    async function loadDashboardStats() {const analyticsBlock = document.querySelector('.analytics-preview-block');
if (!analyticsBlock) return;
let posPct = 75, neuPct = 20, negPct = 5;
try {
const res = await fetch(API_URL + '/statistics');
if (res.ok) {
const data = await res.json();
const statDigits = analyticsBlock.querySelectorAll('.stat-value-digits');
if (statDigits.length >= 2) {
statDigits[0].textContent = data.pending_reviews;
statDigits[1].textContent = data.total_reviews;
}
posPct = data.sentiment.positive_pct;
neuPct = data.sentiment.neutral_pct;
negPct = data.sentiment.negative_pct;
}
} catch (err) {
console.warn('API статистики недоступен:', err);
}
const barLine = analyticsBlock.querySelector('.sentiment-bar-line');
const targetContainer = barLine ? barLine.parentElement : null;
if (targetContainer) {
targetContainer.innerHTML = '';
const chartContainer = document.createElement('div');
chartContainer.className = 'sentiment-chart-container';
const donutWrap = document.createElement('div');
donutWrap.className = 'sentiment-donut-wrapper';
const donut = document.createElement('div');
donut.className = 'sentiment-donut';
const posEnd = posPct;
const neuEnd = posPct + neuPct;
donut.style.background = 'conic-gradient(#10b981 0% ' + posEnd + '%, #64748b ' + posEnd + '% ' + neuEnd + '%, #ef4444 ' + neuEnd + '% 100%)';
donutWrap.appendChild(donut);
const legendList = document.createElement('div');
legendList.className = 'sentiment-legend-list';
const rows = [
                { key: 'chart_pos', pct: posPct, color: '#10b981' },
                { key: 'chart_neu', pct: neuPct, color: '#64748b' },
                { key: 'chart_neg', pct: negPct, color: '#ef4444' }
            ];
            rows.forEach(item => {
                const row = document.createElement('div');
                row.className = 'legend-item';
                const left = document.createElement('span');
                left.className = 'legend-label';
                const dot = document.createElement('i');
                dot.className = 'legend-dot';
                dot.style.background = item.color;
                const labelSpan = document.createElement('span');
                labelSpan.setAttribute('data-i18n', item.key);
                labelSpan.textContent = typeof window.t === 'function' ? window.t(item.key) : item.key;
                left.appendChild(dot);
                left.appendChild(labelSpan);
                const right = document.createElement('strong');
                right.textContent = item.pct + '%';
                row.appendChild(left);
                row.appendChild(right);
                legendList.appendChild(row);
            });
chartContainer.appendChild(donutWrap);
chartContainer.appendChild(legendList);
targetContainer.appendChild(chartContainer);
}
}
let pendingReviews = [];
let selectedReview = null;
function showEmptyWorkspaceState() {
const editorPanel = document.querySelector('.main-editor-panel');
if (!editorPanel) return;
Array.from(editorPanel.children).forEach(child => {
if (!child.classList.contains('processed-history-box')) {
child.remove();
}
});
if (document.getElementById('emptyWorkspaceCard')) return;
const card = document.createElement('div');
card.id = 'emptyWorkspaceCard';
card.className = 'card-bg-styled empty-workspace-state';
const icon = document.createElement('div');
icon.className = 'empty-state-icon';
icon.textContent = '✓';
icon.style.fontSize = '28px';
icon.style.fontWeight = '700';
const h3 = document.createElement('h3');
h3.textContent = t('empty_title');
const p = document.createElement('p');
p.textContent = t('empty_desc');
const btns = document.createElement('div');
btns.style.cssText = 'display:flex;gap:12px;margin-top:8px;';
const homeLink = document.createElement('a');
homeLink.href = 'index.html';
homeLink.className = 'action-btn secondary';
homeLink.style.textDecoration = 'none';
homeLink.textContent = t('empty_home_btn');
const demoBtn = document.createElement('button');
demoBtn.type = 'button';
demoBtn.className = 'action-btn primary';
demoBtn.textContent = t('empty_demo_btn');
demoBtn.addEventListener('click', async () => {
demoBtn.textContent = t('empty_demo_loading');
try {
const res = await fetch(API_URL + '/pipeline/run', { method: 'POST' });
if (res.ok) window.location.reload();
} catch (e) {
showToast('Сервер недоступен', true);
}
});
btns.appendChild(homeLink);
btns.appendChild(demoBtn);
card.appendChild(icon);
card.appendChild(h3);
card.appendChild(p);
card.appendChild(btns);
editorPanel.insertBefore(card, editorPanel.firstChild);
}
async function loadWorkspaceQueue() {
const queueContainer = document.querySelector('.queue-scroll-container');
if (!queueContainer) return;
try {
const res = await fetch(API_URL + '/reviews/pending');
if (!res.ok) return;
pendingReviews = await res.json();
renderQueueList();
if (pendingReviews.length > 0) {
selectReview(pendingReviews[0]);
} else {
showEmptyWorkspaceState();
}
} catch (err) {
console.warn('Не удалось загрузить очередь:', err);
}
}
function renderQueueList() {
const queueContainer = document.querySelector('.queue-scroll-container');
if (!queueContainer) return;
queueContainer.innerHTML = '';
if (pendingReviews.length === 0) {
const emptyMsg = document.createElement('div');
emptyMsg.style.cssText = 'padding:20px;text-align:center;color:var(--text-muted);font-size:13px;';
emptyMsg.textContent = 'Все отзывы обработаны! Очередь пуста.';
queueContainer.appendChild(emptyMsg);
return;
}
pendingReviews.forEach(rev => {
const card = document.createElement('div');
card.className = 'review-queue-card' + ((selectedReview && selectedReview.id === rev.id) ? ' active' : '');
card.setAttribute('data-id', rev.id);
const meta = document.createElement('div');
meta.className = 'card-top-meta';
const plat = document.createElement('span');
plat.textContent = rev.platform;
const badge = document.createElement('span');
badge.className = 'rating-badge ' + (rev.sentiment === 'positive' ? 'positive' : (rev.sentiment === 'negative' ? 'negative' : 'neutral'));
badge.textContent = rev.rating + ' ★';
meta.appendChild(plat);
meta.appendChild(badge);
const author = document.createElement('div');
author.className = 'card-author-name';
author.textContent = rev.author_name;
const preview = document.createElement('div');
preview.className = 'card-text-preview';
preview.textContent = rev.review_text;
card.appendChild(meta);
card.appendChild(author);
card.appendChild(preview);
card.addEventListener('click', () => selectReview(rev));
queueContainer.appendChild(card);
});
}
function selectReview(rev) {
selectedReview = rev;
renderQueueList();
const displayBox = document.querySelector('.original-review-display');
const aiTextArea = document.getElementById('aiResponseText');
if (displayBox) {
displayBox.innerHTML = '';
const meta = document.createElement('div');
meta.className = 'card-top-meta';
meta.style.fontSize = '13px';
const left = document.createElement('span');
const strong = document.createElement('strong');
strong.textContent = rev.author_name;
left.appendChild(strong);
left.appendChild(document.createTextNode(' • ' + rev.platform));
const badge = document.createElement('span');
badge.className = 'rating-badge ' + (rev.sentiment === 'positive' ? 'positive' : (rev.sentiment === 'negative' ? 'negative' : 'neutral'));
badge.textContent = rev.rating + ' / 5 (' + rev.sentiment + ')';
meta.appendChild(left);
meta.appendChild(badge);
const fullText = document.createElement('div');
fullText.className = 'review-full-text';
fullText.textContent = rev.review_text;
displayBox.appendChild(meta);
displayBox.appendChild(fullText);
}
if (aiTextArea) {
aiTextArea.value = rev.ai_response || '';
aiTextArea.setAttribute('readonly', true);
}
}
const editBtn = document.querySelector('.action-btn.secondary');
const approveBtn = document.querySelector('.action-btn.primary');
const regenBtn = document.querySelector('.regenerate-btn');
const aiTextArea = document.getElementById('aiResponseText');
if (editBtn && aiTextArea) {
editBtn.addEventListener('click', () => {
aiTextArea.removeAttribute('readonly');
aiTextArea.focus();
showToast('Режим ручного редактирования включен');
});
}
if (regenBtn && aiTextArea) {
regenBtn.addEventListener('click', async () => {
if (!selectedReview) return;
regenBtn.textContent = 'Генерация...';
try {
const res = await fetch(API_URL + '/reviews/' + selectedReview.id + '/regenerate', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ tone: 'business', length: 'medium' })
});
if (res.ok) {
const data = await res.json();
selectedReview.ai_response = data.ai_response;
aiTextArea.value = data.ai_response;
showToast('Новый вариант ответа сгенерирован!');
}
} finally {
regenBtn.textContent = 'Перегенерировать';
}
});
}
if (approveBtn && aiTextArea) {
approveBtn.addEventListener('click', async () => {
if (!selectedReview) return;
const isEdited = !aiTextArea.hasAttribute('readonly');
try {
const res = await fetch(API_URL + '/reviews/' + selectedReview.id + '/response', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ response_text: aiTextArea.value, is_edited: isEdited })
});
if (res.ok) {
showToast('Ответ утвержден и сохранен в PostgreSQL!');
pendingReviews = pendingReviews.filter(r => r.id !== selectedReview.id);
selectedReview = pendingReviews[0] || null;
renderQueueList();
if (typeof window.refreshNotificationsBell === 'function') window.refreshNotificationsBell();
if (typeof window.refreshProcessedHistory === 'function') window.refreshProcessedHistory();
if (selectedReview) selectReview(selectedReview);
else showEmptyWorkspaceState();
}
} catch (err) {
showToast('Ошибка связи с сервером', true);
}
});
}
async function loadAccountHistory() {
        const tbody = document.querySelector('.history-logs-table tbody');
        if (!tbody) return;
        try {
            const res = await fetch(API_URL + '/reviews');
            if (!res.ok) return;
            const reviews = await res.json();
            const statusMap = {
                pending: typeof t === 'function' ? t('status_pending') : 'Ожидает проверки',
                approved: typeof t === 'function' ? t('status_approved') : 'Утверждено (ruGPT-3)',
                manual_edited: typeof t === 'function' ? t('status_manual_edited') : 'Отредактировано вручную',
                auto_sent: typeof t === 'function' ? t('status_auto_sent') : 'Авто-ответ отправлен'
            };
            tbody.innerHTML = '';
            reviews.slice(0, 8).forEach(r => {
                const tr = document.createElement('tr');

                // 1. Время
                const td1 = document.createElement('td');
                td1.textContent = typeof formatLocalDate === 'function'
                    ? formatLocalDate(r.review_date)
                    : new Date(r.review_date).toLocaleDateString('ru-RU');

                // 2. Площадка
                const td2 = document.createElement('td');
                td2.textContent = r.platform + ' (' + r.author_name + ')';

                // 3. Оценка (вернули 3-ю колонку!)
                const td3 = document.createElement('td');
                const badge = document.createElement('span');
                badge.className = 'rating-badge ' + (r.sentiment === 'positive' ? 'positive' : (r.sentiment === 'negative' ? 'negative' : 'neutral'));
                badge.textContent = r.rating + ' ★';
                td3.appendChild(badge);

                // 4. Статус действия
                const td4 = document.createElement('td');
                td4.className = 'status-indicator-text';
                td4.textContent = statusMap[r.status] || r.status;

                tr.appendChild(td1);
                tr.appendChild(td2);
                tr.appendChild(td3);
                tr.appendChild(td4);
                tbody.appendChild(tr);
            });
        } catch (err) {
            console.warn('История недоступна:', err);
        }
    }
    
    const saveSettingsBtn = document.querySelector('.save-settings-btn');
    if (saveSettingsBtn) {
        saveSettingsBtn.addEventListener('click', async () => {
            const getSelectedVal = (dropdownId, fallback) => {
                const options = Array.from(document.querySelectorAll('#' + dropdownId + ' .dropdown-option'));
                const activeIdx = options.findIndex(opt => opt.classList.contains('active'));
                const opt = activeIdx >= 0 ? options[activeIdx] : null;
                if (!opt) return fallback;
                if (opt.getAttribute('data-value')) return opt.getAttribute('data-value');
                const mapByIndex = {
                    modeDropdown: ['manual', 'autopilot'],
                    lengthDropdown: ['short', 'medium', 'long'],
                    toneDropdown: ['business', 'friendly', 'reserved'],
                    parseDropdown: ['30m', '2h', '24h']
                };
                return (mapByIndex[dropdownId] && mapByIndex[dropdownId][activeIdx]) || fallback;
            };
            const emailInput = document.querySelector('input[type="email"], input[placeholder*="@hotel"], input[value*="@hotel"]');
            const tgInput = document.querySelector('input[placeholder*="@hotel_ops"], input[placeholder*="Telegram"], input[value*="@hotel_ops"]');
            const payload = {
                operation_mode: getSelectedVal('modeDropdown', 'manual'),
                response_length: getSelectedVal('lengthDropdown', 'medium'),
                tone_of_voice: getSelectedVal('toneDropdown', 'business'),
                parse_interval: getSelectedVal('parseDropdown', '30m'),
                alert_email: emailInput && emailInput.value ? emailInput.value : 'alert@hotel-corp.ru',
                alert_telegram_id: tgInput && tgInput.value ? tgInput.value : '@hotel_ops_bot'
            };
            try {
                const res = await fetch(API_URL + '/settings/' + CURRENT_USER_ID, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                if (res.ok) showToast('Настройки сохранены в базе данных!');
            } catch (err) {
                showToast('Ошибка сохранения настроек', true);
            }
        });
    }
async function loadUserSettings() {
if (!document.querySelector('.save-settings-btn')) return;
try {
const res = await fetch(API_URL + '/settings/' + CURRENT_USER_ID);
if (!res.ok) return;
const data = await res.json();
const emailInput = document.querySelector('input[type="email"], input[placeholder*="@hotel"], input[value*="@hotel"]');
const tgInput = document.querySelector('input[placeholder*="@hotel_ops"], input[placeholder*="Telegram"], input[value*="@hotel_ops"]');
if (emailInput) emailInput.value = data.alert_email || '';
if (tgInput) tgInput.value = data.alert_telegram_id || '';
const applyDropdownValue = (dropdownId, valueId, savedVal, orderedValues) => {
const dropdown = document.getElementById(dropdownId);
const valueEl = document.getElementById(valueId);
if (!dropdown || !valueEl || !savedVal) return;
const options = Array.from(dropdown.querySelectorAll('.dropdown-option'));
let targetOpt = options.find(opt => opt.getAttribute('data-value') === savedVal);
if (!targetOpt) {
const idx = orderedValues.indexOf(savedVal);
if (idx >= 0 && options[idx]) targetOpt = options[idx];
}
if (targetOpt) {
options.forEach(opt => opt.classList.remove('active'));
targetOpt.classList.add('active');
const lang = localStorage.getItem('app-lang') || 'ru';
valueEl.textContent = targetOpt.getAttribute('data-' + lang) || targetOpt.textContent.trim();
}
};
applyDropdownValue('modeDropdown', 'modeValue', data.operation_mode, ['manual', 'autopilot']);
applyDropdownValue('lengthDropdown', 'lengthValue', data.response_length, ['short', 'medium', 'long']);
applyDropdownValue('toneDropdown', 'toneValue', data.tone_of_voice, ['business', 'friendly', 'reserved']);
applyDropdownValue('parseDropdown', 'parseValue', data.parse_interval, ['30m', '2h', '24h']);
} catch (err) {
console.warn('Не удалось загрузить настройки из БД:', err);
}
}
window.FeedbacketApp = {
    API_URL,
    showToast,
    applyLanguage,
    getPendingReviews: () => pendingReviews,
    selectReview
};
loadDashboardStats();
loadWorkspaceQueue();
loadAccountHistory();
loadUserSettings();
window.addEventListener('fb:langChanged', () => {
        loadDashboardStats();
        loadAccountHistory();
        renderQueueList();
        const emptyCard = document.getElementById('emptyWorkspaceCard');
        if (emptyCard) {
            emptyCard.remove();
            showEmptyWorkspaceState();
        }
    });});