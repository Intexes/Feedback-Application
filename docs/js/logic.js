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
            themeIcon.innerHTML = (theme === 'light')
                ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:100%;height:100%;color:#0f172a;"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>'
                : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:100%;height:100%;color:#ffffff;"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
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
            } else if (!el.classList.contains('dropdown-option')) {
                el.textContent = el.getAttribute('data-' + lang);
            }
        });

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

        function moveNext() {
            updateSlide((slideIndex + 1) % slides.length);
        }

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
async function loadDashboardStats() {
        const analyticsBlock = document.querySelector('.analytics-preview-block');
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
            console.warn('API статистики недоступен, используем базовые значения:', err);
        }

        const barLine = analyticsBlock.querySelector('.sentiment-bar-line');
        const targetContainer = barLine ? barLine.parentElement : null;

        if (targetContainer) {
            const posEnd = posPct;
            const neuEnd = posPct + neuPct;
            const gradient = 'conic-gradient(#10b981 0% ' + posEnd + '%, #64748b ' + posEnd + '% ' + neuEnd + '%, #ef4444 ' + neuEnd + '% 100%)';

            targetContainer.innerHTML =
                '<div class="sentiment-chart-container">' +
                    '<div class="sentiment-donut-wrapper">' +
                        '<div class="sentiment-donut" style="background: ' + gradient + ';"></div>' +
                    '</div>' +
                    '<div class="sentiment-legend-list">' +
                        '<div class="legend-item">' +
                            '<span class="legend-label"><i class="legend-dot" style="background:#10b981;"></i>Положительные</span>' +
                            '<strong>' + posPct + '%</strong>' +
                        '</div>' +
                        '<div class="legend-item">' +
                            '<span class="legend-label"><i class="legend-dot" style="background:#64748b;"></i>Нейтральные</span>' +
                            '<strong>' + neuPct + '%</strong>' +
                        '</div>' +
                        '<div class="legend-item">' +
                            '<span class="legend-label"><i class="legend-dot" style="background:#ef4444;"></i>Негативные</span>' +
                            '<strong>' + negPct + '%</strong>' +
                        '</div>' +
                    '</div>' +
                '</div>';
        }
    }

    // 2. Рабочая зона (workspace.html)
    let pendingReviews = [];
    let selectedReview = null;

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
            }
        } catch (err) {
            console.warn('Не удалось загрузить очередь:', err);
        }
    }

    function renderQueueList() {
        const queueContainer = document.querySelector('.queue-scroll-container');
        if (!queueContainer) return;

        if (pendingReviews.length === 0) {
            queueContainer.innerHTML = '<div style="padding:20px;text-align:center;color:var(--text-muted);font-size:13px;">Все отзывы обработаны! Очередь пуста.</div>';
            return;
        }

        queueContainer.innerHTML = pendingReviews.map(rev => {
            const isActive = (selectedReview && selectedReview.id === rev.id) ? 'active' : '';
            const badgeClass = rev.sentiment === 'positive' ? 'positive' : (rev.sentiment === 'negative' ? 'negative' : 'neutral');
            return '<div class="review-queue-card ' + isActive + '" data-id="' + rev.id + '">' +
                '<div class="card-top-meta"><span>' + rev.platform + '</span><span class="rating-badge ' + badgeClass + '">' + rev.rating + ' ★</span></div>' +
                '<div class="card-author-name">' + rev.author_name + '</div>' +
                '<div class="card-text-preview">' + rev.review_text + '</div>' +
                '</div>';
        }).join('');

        queueContainer.querySelectorAll('.review-queue-card').forEach(card => {
            card.addEventListener('click', () => {
                const id = Number(card.getAttribute('data-id'));
                const found = pendingReviews.find(r => r.id === id);
                if (found) selectReview(found);
            });
        });
    }

    function selectReview(rev) {
        selectedReview = rev;
        renderQueueList();

        const displayBox = document.querySelector('.original-review-display');
        const aiTextArea = document.getElementById('aiResponseText');
        if (displayBox) {
            const badgeClass = rev.sentiment === 'positive' ? 'positive' : (rev.sentiment === 'negative' ? 'negative' : 'neutral');
            displayBox.innerHTML = '<div class="card-top-meta" style="font-size:13px;">' +
                '<span><strong>' + rev.author_name + '</strong> • ' + rev.platform + '</span>' +
                '<span class="rating-badge ' + badgeClass + '">' + rev.rating + ' / 5 (' + rev.sentiment + ')</span>' +
                '</div>' +
                '<div class="review-full-text">' + rev.review_text + '</div>';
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
                    if (selectedReview) selectReview(selectedReview);
                    else aiTextArea.value = '';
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
                pending: 'Ожидает проверки',
                approved: 'Утверждено (ruGPT-3)',
                manual_edited: 'Отредактировано вручную',
                auto_sent: 'Авто-ответ отправлен'
            };
            tbody.innerHTML = reviews.slice(0, 8).map(r => {
                const dateStr = new Date(r.review_date).toLocaleDateString('ru-RU');
                return '<tr><td>' + dateStr + '</td><td>' + r.platform + ' (' + r.author_name + ')</td><td>' + (statusMap[r.status] || r.status) + '</td></tr>';
            }).join('');
        } catch (err) {
            console.warn('История недоступна:', err);
        }
    }

    // 4. Настройки (settings.html)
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
    // 5. AI ЧАТ-БОТ
    function initFeedbacketChat() {
        if (document.getElementById('fbChatWidget')) return;
        const chatHTML =
            '<div class="fb-chat-widget" id="fbChatWidget">' +
                '<div class="fb-chat-window" id="fbChatWindow">' +
                    '<div class="fb-chat-header">' +
                        '<div class="fb-chat-title-group">' +
                            '<div class="fb-status-dot"></div>' +
                            '<div>' +
                                '<h4 data-ru="Ассистент ruGPT-3" data-en="ruGPT-3 Assistant">Ассистент ruGPT-3</h4>' +
                                '<span data-ru="Сити Парк Отель Сочи • PostgreSQL" data-en="City Park Hotel Sochi • PostgreSQL">Сити Парк Отель Сочи • PostgreSQL</span>' +
                            '</div>' +
                        '</div>' +
                        '<button class="fb-chat-close" id="fbChatClose" title="Закрыть">&times;</button>' +
                    '</div>' +
                    '<div class="fb-chat-messages" id="fbChatMessages">' +
                        '<div class="fb-msg bot" data-ru="Здравствуйте, Артём! Я подключен к базе PostgreSQL. Могу показать актуальную сводку по отзывам отеля или найти главные жалобы гостей." data-en="Hello, Artem! Connected to PostgreSQL. Ask me for a review summary or main guest complaints.">Здравствуйте, Артём! Я подключен к базе PostgreSQL. Могу показать актуальную сводку по отзывам отеля или найти главные жалобы гостей.</div>' +
                    '</div>' +
                    '<div class="fb-chat-chips" id="fbChatChips">' +
                        '<button type="button" class="fb-chip" data-ru="Сводка по базе" data-en="Database summary">Сводка по базе</button>' +
                        '<button type="button" class="fb-chip" data-ru="Главные жалобы" data-en="Top complaints">Главные жалобы</button>' +
                        '<button type="button" class="fb-chip" data-ru="Сколько в очереди?" data-en="Pending count">Сколько в очереди?</button>' +
                    '</div>' +
                    '<form class="fb-chat-form" id="fbChatForm">' +
                        '<input type="text" class="fb-chat-input" id="fbChatInput" placeholder="Спросите об отзывах отеля..." data-ru-placeholder="Спросите об отзывах отеля..." data-en-placeholder="Ask about hotel reviews..." autocomplete="off">' +
                        '<button type="submit" class="fb-chat-send" title="Отправить">' +
                            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
                                '<line x1="22" y1="2" x2="11" y2="13"></line>' +
                                '<polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>' +
                            '</svg>' +
                        '</button>' +
                    '</form>' +
                '</div>' +
                '<button class="fb-chat-toggle" id="fbChatToggle" title="AI-помощник">' +
                    '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                        '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>' +
                    '</svg>' +
                '</button>' +
            '</div>';

        document.body.insertAdjacentHTML('beforeend', chatHTML);

        const chatWindow = document.getElementById('fbChatWindow');
        const chatToggle = document.getElementById('fbChatToggle');
        const chatClose = document.getElementById('fbChatClose');
        const chatForm = document.getElementById('fbChatForm');
        const chatInput = document.getElementById('fbChatInput');
        const chatMessages = document.getElementById('fbChatMessages');

        applyLanguage(localStorage.getItem('app-lang') || 'ru');

        chatToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            chatWindow.classList.toggle('open');
            if (chatWindow.classList.contains('open')) chatInput.focus();
        });

        chatClose.addEventListener('click', () => chatWindow.classList.remove('open'));

        document.addEventListener('click', (e) => {
            const widget = document.getElementById('fbChatWidget');
            if (chatWindow.classList.contains('open') && widget && !widget.contains(e.target)) {
                chatWindow.classList.remove('open');
            }
        });

        function appendMessage(text, sender) {
            const msgDiv = document.createElement('div');
            msgDiv.className = 'fb-msg ' + sender;
            msgDiv.textContent = text;
            chatMessages.appendChild(msgDiv);
            chatMessages.scrollTop = chatMessages.scrollHeight;
            return msgDiv;
        }

        async function processUserMessage(text) {
            if (!text.trim()) return;
            appendMessage(text, 'user');
            chatInput.value = '';

            const lang = localStorage.getItem('app-lang') || 'ru';
            const typingEl = appendMessage(lang === 'en' ? 'Querying PostgreSQL...' : 'Запрос к базе PostgreSQL...', 'bot fb-typing');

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
                appendMessage('Сервер FastAPI (localhost:8000) не запущен. Запустите python main.py в папке backend.', 'bot');
            }
        }

        chatForm.addEventListener('submit', (e) => {
            e.preventDefault();
            processUserMessage(chatInput.value);
        });

        document.querySelectorAll('.fb-chip').forEach(chip => {
            chip.addEventListener('click', () => processUserMessage(chip.textContent));
        });
    }

    loadDashboardStats();
    loadWorkspaceQueue();
    loadAccountHistory();
    loadUserSettings();
    initFeedbacketChat();
});