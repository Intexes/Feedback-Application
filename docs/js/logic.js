document.addEventListener('DOMContentLoaded', () => {
    // --- Системные элементы интерфейса ---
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

    // --- Сворачивание очереди на рабочей странице ---
    const collapsePanelBtn = document.getElementById('collapsePanelBtn');
    const reviewsPanel = document.getElementById('reviewsPanel');

    const editBtn = document.querySelector('.action-btn.secondary');
    const aiTextArea = document.getElementById('aiResponseText');

    const notepad = document.querySelector('.notepad-input');
    const saveBtn = document.querySelector('.save-notes-btn');

    if (collapsePanelBtn && reviewsPanel) {
    collapsePanelBtn.addEventListener('click', () => {
        reviewsPanel.classList.toggle('collapsed');
        
        // Меняем стрелочку в зависимости от состояния
        if (reviewsPanel.classList.contains('collapsed')) {
            collapsePanelBtn.textContent = '»'; // Развернуть
        } else {
            collapsePanelBtn.textContent = '«'; // Свернуть
        }
    });
}

    // --- Инициализация состояний из localStorage ---
    let currentTheme = localStorage.getItem('app-theme') || 'dark';
    let currentLang = localStorage.getItem('app-lang') || 'ru';

    // Функция применения темы и обновления SVG-иконки (Солнце / Луна)
    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('app-theme', theme);
        
        if (logoImg) {
            logoImg.src = (theme === 'light') ? 'all_img/logo-black.png' : 'all_img/logo-white.png';
        }

        if (themeIcon) {
            if (theme === 'light') {
                themeIcon.innerHTML = `
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:100%; height:100%; color:#0f172a;">
                        <circle cx="12" cy="12" r="5"></circle>
                        <line x1="12" y1="1" x2="12" y2="3"></line>
                        <line x1="12" y1="21" x2="12" y2="23"></line>
                        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                        <line x1="1" y1="12" x2="3" y2="12"></line>
                        <line x1="21" y1="12" x2="23" y2="12"></line>
                        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
                    </svg>
                `;
            } else {
                themeIcon.innerHTML = `
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:100%; height:100%; color:#ffffff;">
                        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                    </svg>
                `;
            }
        }
    }

    // Применение языка и локализация активных элементов селекторов
    function applyLanguage(lang) {
        localStorage.setItem('app-lang', lang);
        if (langBtn) {
            const langText = langBtn.querySelector('.lang-text');
            if (langText) langText.textContent = lang.toUpperCase();
        }

        document.querySelectorAll('[data-ru]').forEach(el => {
            if (lang === 'ru') {
                if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                    if (el.hasAttribute('data-ru-placeholder')) {
                        el.setAttribute('placeholder', el.getAttribute('data-ru-placeholder'));
                    }
                } else {
                    if (!el.classList.contains('dropdown-option')) {
                        el.textContent = el.getAttribute('data-ru');
                    }
                }
            }
        });

        document.querySelectorAll('[data-en]').forEach(el => {
            if (lang === 'en') {
                if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                    if (el.hasAttribute('data-en-placeholder')) {
                        el.setAttribute('placeholder', el.getAttribute('data-en-placeholder'));
                    }
                } else {
                    if (!el.classList.contains('dropdown-option')) {
                        el.textContent = el.getAttribute('data-en');
                    }
                }
            }
        });

        // Синхронизируем отображаемый текст в селекторах под текущий язык
        selectPairs.forEach(pair => {
            const dropdownEl = document.getElementById(pair.dropdown);
            const valueEl = document.getElementById(pair.value); // Может быть null для aiModel
            if (dropdownEl && valueEl) {
                const activeOption = dropdownEl.querySelector('.dropdown-option.active');
                if (activeOption) {
                    valueEl.textContent = activeOption.getAttribute(`data-${lang}`) || activeOption.textContent;
                }
            }
        });
    }

    // Первичный вызов конфигурации
    applyTheme(currentTheme);

    // Управление сайдбаром
    function toggleSidebar() {
        if (sidebarMenu) {
            sidebarMenu.classList.toggle('active');
            document.body.classList.toggle('sidebar-open');
        }
    }

    if (menuBtn) menuBtn.addEventListener('click', toggleSidebar);
    if (closeSidebar) closeSidebar.addEventListener('click', toggleSidebar);

    // Поиск анимированный
    if (searchBtn && searchContainer) {
        searchBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            searchContainer.classList.toggle('active');
            if (searchContainer.classList.contains('active') && searchInput) {
                searchInput.focus();
            }
        });
    }

    // Переключатели в шапке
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

    // --- Кастомные выпадающие списки (Настройки) ---
    const selectPairs = [
        { trigger: 'modeTrigger', dropdown: 'modeDropdown', value: 'modeValue' },
        { trigger: 'lengthTrigger', dropdown: 'lengthDropdown', value: 'lengthValue' },
        { trigger: 'aiModelTrigger', dropdown: 'aiModelDropdown', value: 'aiModelValue' }, // Добавили гипотетический value или обработаем ниже безопаснее
        { trigger: 'toneTrigger', dropdown: 'toneDropdown', value: 'toneValue' },
        { trigger: 'parseTrigger', dropdown: 'parseDropdown', value: 'parseValue' }
    ];

    selectPairs.forEach(pair => {
        const triggerEl = document.getElementById(pair.trigger);
        const dropdownEl = document.getElementById(pair.dropdown);
        const valueEl = document.getElementById(pair.value);

        // Безопасная проверка: вешаем события, только если триггер и дропдаун существуют на странице
        if (triggerEl && dropdownEl) {
            triggerEl.addEventListener('click', (e) => {
                e.stopPropagation();
                // Закрываем другие открытые списки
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
                    
                    // Обновляем текст, только если текстовый элемент существует
                    if (valueEl) {
                        const lang = localStorage.getItem('app-lang') || 'ru';
                        valueEl.textContent = option.getAttribute(`data-${lang}`) || option.textContent;
                    }
                    
                    dropdownEl.classList.remove('active');
                    triggerEl.classList.remove('open');
                });
            });
        }
    });

    // Поздняя инициализация языка (после регистрации структуры selectPairs)
    applyLanguage(currentLang);

    // Глобальный клик: закрытие окон поиска, сайдбара и селекторов при клике в пустую область
    document.addEventListener('click', (e) => {
        // Безопасная проверка сайдбара
        if (sidebarMenu && sidebarMenu.classList.contains('active')) {
            const isClickInsideSidebar = sidebarMenu.contains(e.target);
            const isClickOnMenuBtn = menuBtn && menuBtn.contains(e.target);
            
            if (!isClickInsideSidebar && !isClickOnMenuBtn) {
                toggleSidebar();
            }
        }
        
        // Безопасная проверка контейнера поиска
        if (searchContainer && searchContainer.classList.contains('active')) {
            const isClickInsideSearch = searchContainer.contains(e.target);
            const isClickOnSearchBtn = searchBtn && searchBtn.contains(e.target);
            
            if (!isClickInsideSearch && !isClickOnSearchBtn) {
                searchContainer.classList.remove('active');
            }
        }
        
        // Безопасная проверка кастомных селекторов
        selectPairs.forEach(pair => {
            const dropdown = document.getElementById(pair.dropdown);
            const trigger = document.getElementById(pair.trigger);
            if (dropdown && dropdown.classList.contains('active')) {
                if (!dropdown.contains(e.target) && (!trigger || !trigger.contains(e.target))) {
                    dropdown.classList.remove('active');
                    if (trigger) trigger.classList.remove('open');
                }
            }
        });
    });

    // --- Автоматический слайдер новостей ---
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
            let next = (slideIndex + 1) % slides.length;
            updateSlide(next);
        }

        function startTimer() {
            clearInterval(slideInterval);
            slideInterval = setInterval(moveNext, 6000);
        }

        const nextBtn = document.getElementById('nextSlide');
        const prevBtn = document.getElementById('prevSlide');

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                moveNext();
                startTimer();
            });
        }
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                let prev = (slideIndex - 1 + slides.length) % slides.length;
                updateSlide(prev);
                startTimer();
            });
        }

        updateSlide(0);
        startTimer();
    }

    if (editBtn) {
    editBtn.addEventListener('click', () => {
        if (aiTextArea && aiTextArea.hasAttribute('readonly')) {
            aiTextArea.removeAttribute('readonly');
            aiTextArea.focus();
        }
    });
    }

    // Загружаем заметку при старте страницы
        if (notepad) {
            notepad.value = localStorage.getItem('manager_notes') || '';
        }

    // Сохраняем по клику
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
            localStorage.setItem('manager_notes', notepad.value);
            alert('Заметки успешно сохранены локально!');
            });
}
function initFeedbacketChat() {
        if (document.getElementById('fbChatWidget')) return;

        const chatHTML = `
            <div class="fb-chat-widget" id="fbChatWidget">
                <div class="fb-chat-window" id="fbChatWindow">
                    <div class="fb-chat-header">
                        <div class="fb-chat-title-group">
                            <div class="fb-status-dot"></div>
                            <div>
                                <h4 data-ru="Ассистент ruGPT-3" data-en="ruGPT-3 Assistant">Ассистент ruGPT-3</h4>
                                <span data-ru="Сити Парк Отель Сочи • Онлайн" data-en="City Park Hotel Sochi • Online">Сити Парк Отель Сочи • Онлайн</span>
                            </div>
                        </div>
                        <button class="fb-chat-close" id="fbChatClose" title="Закрыть">&times;</button>
                    </div>

                    <div class="fb-chat-messages" id="fbChatMessages">
                        <div class="fb-msg bot" data-ru="Здравствуйте, Артём! Я помощник системы Feedbacket. Могу сделать сводку по тональности отзывов, найти частые жалобы или помочь с ответом гостю." data-en="Hello, Artem! I am the Feedbacket assistant. I can summarize review sentiment, find frequent complaints, or help draft a guest reply.">
                            Здравствуйте, Артём! Я помощник системы Feedbacket. Могу сделать сводку по тональности отзывов, найти частые жалобы или помочь с ответом гостю.
                        </div>
                    </div>

                    <div class="fb-chat-chips" id="fbChatChips">
                        <button type="button" class="fb-chip" data-query="Сводка за сегодня" data-ru="Сводка за сегодня" data-en="Today's summary">Сводка за сегодня</button>
                        <button type="button" class="fb-chip" data-query="Главные жалобы" data-ru="Главные жалобы" data-en="Top complaints">Главные жалобы</button>
                        <button type="button" class="fb-chip" data-query="Негатив по уборке" data-ru="Негатив по уборке" data-en="Cleaning issues">Негатив по уборке</button>
                    </div>

                    <form class="fb-chat-form" id="fbChatForm">
                        <input type="text" class="fb-chat-input" id="fbChatInput" placeholder="Спросите об отзывах отеля..." data-ru-placeholder="Спросите об отзывах отеля..." data-en-placeholder="Ask about hotel reviews..." autocomplete="off">
                        <button type="submit" class="fb-chat-send" title="Отправить">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                                <line x1="22" y1="2" x2="11" y2="13"></line>
                                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                            </svg>
                        </button>
                    </form>
                </div>

                <button class="fb-chat-toggle" id="fbChatToggle" title="AI-помощник">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>
                </button>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', chatHTML);

        const chatWindow = document.getElementById('fbChatWindow');
        const chatToggle = document.getElementById('fbChatToggle');
        const chatClose = document.getElementById('fbChatClose');
        const chatForm = document.getElementById('fbChatForm');
        const chatInput = document.getElementById('fbChatInput');
        const chatMessages = document.getElementById('fbChatMessages');
        const chips = document.querySelectorAll('.fb-chip');

        // Переключаем язык внутри нового виджета под текущую настройку
        applyLanguage(localStorage.getItem('app-lang') || 'ru');

        chatToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            chatWindow.classList.toggle('open');
            if (chatWindow.classList.contains('open')) {
                chatInput.focus();
            }
        });

        chatClose.addEventListener('click', () => {
            chatWindow.classList.remove('open');
        });

        // Закрытие при клике вне виджета
        document.addEventListener('click', (e) => {
            const widget = document.getElementById('fbChatWidget');
            if (chatWindow.classList.contains('open') && widget && !widget.contains(e.target)) {
                chatWindow.classList.remove('open');
            }
        });

        function appendMessage(text, sender) {
            const msgDiv = document.createElement('div');
            msgDiv.className = `fb-msg ${sender}`;
            msgDiv.textContent = text;
            chatMessages.appendChild(msgDiv);
            chatMessages.scrollTop = chatMessages.scrollHeight;
            return msgDiv;
        }

        function generateDemoReply(query) {
            const q = query.toLowerCase();
            const isEn = (localStorage.getItem('app-lang') || 'ru') === 'en';

            if (q.includes('сводк') || q.includes('summary')) {
                return isEn
                    ? 'Today: 148 reviews processed. 75% positive, 20% neutral, 5% negative. 12 reviews are currently waiting in your queue.'
                    : 'За сегодня обработано 148 отзывов: 75% положительных, 20% нейтральных и 5% негативных. В очереди на апрув осталось 12 отзывов.';
            }
            if (q.includes('жалоб') || q.includes('complaint')) {
                return isEn
                    ? 'Top issues this week: check-in queue times (Google Maps) and housekeeping delays on the 3rd floor.'
                    : 'Главные жалобы недели: ожидание при заселении на ресепшене (Google.Карты) и задержка уборки номеров.';
            }
            if (q.includes('уборк') || q.includes('clean') || q.includes('грязн')) {
                return isEn
                    ? 'Found 2 critical reviews mentioning cleaning (including Maria Kovaleva, 2/5). I recommend offering a complimentary breakfast or room upgrade.'
                    : 'Найдено 2 критических отзыва об уборке (включая отзыв Марии Ковалевой на 2/5). Рекомендую предложить гостю комплимент от отеля при следующем визите.';
            }
            return isEn
                ? 'This is a UI demo mode. Once connected to /api/chat, I will analyze your live hotel review database in real time!'
                : 'Сейчас активен демонстрационный режим интерфейса. После подключения эндпоинта /api/chat я смогу анализировать базу отзывов в реальном времени!';
        }

        function processUserMessage(text) {
            if (!text.trim()) return;
            appendMessage(text, 'user');
            chatInput.value = '';

            const isEn = (localStorage.getItem('app-lang') || 'ru') === 'en';
            const typingEl = appendMessage(isEn ? 'ruGPT-3 is typing...' : 'ruGPT-3 печатает...', 'bot fb-typing');

            setTimeout(() => {
                typingEl.remove();
                appendMessage(generateDemoReply(text), 'bot');
            }, 650);
        }

        chatForm.addEventListener('submit', (e) => {
            e.preventDefault();
            processUserMessage(chatInput.value);
        });

        chips.forEach(chip => {
            chip.addEventListener('click', () => {
                const text = chip.textContent;
                processUserMessage(text);
            });
        });
    }

    initFeedbacketChat();
});