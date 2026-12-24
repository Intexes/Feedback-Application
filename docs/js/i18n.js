(function() {
    const DICTIONARY = {
        ru: {
            chart_pos: 'Положительные',
            chart_neu: 'Нейтральные',
            chart_neg: 'Негативные',

            notif_title: 'Новые отзывы',
            notif_empty: 'Нет необработанных отзывов',
            notif_go_workspace: 'Перейти в окно менеджера →',

            search_quick_title: 'Быстрые действия',
            tile_tone_title: 'Тональность ИИ',
            tile_tone_desc: 'Изменить стиль ответов ruGPT-3',
            tile_neg_title: 'Негатив (1–2 ★)',
            tile_neg_desc: 'Открыть критичные отзывы в истории',
            tile_stats_title: 'Сводка за смену',
            tile_stats_desc: 'Диаграмма тональности и рейтинг',
            tile_parse_title: 'Собрать отзывы',
            tile_parse_desc: 'Запустить парсер площадок',
            tile_parse_loading: 'Сбор данных...',
            search_nothing: 'Ничего не найдено',
            search_in_queue: 'В очереди',
            search_in_history: 'В истории',

            empty_title: 'Все отзывы обработаны!',
            empty_desc: 'Очередь модерации пуста. Все обработанные обращения доступны в истории ниже.',
            empty_home_btn: 'На главную',
            empty_demo_btn: 'Загрузить тестовый отзыв',
            empty_demo_loading: 'Загрузка...',
            queue_empty_short: 'Все отзывы обработаны! Очередь пуста.',
            status_pending: 'Ожидает проверки',
            search_input_ph: 'Поиск по отзывам, гостям и действиям...',
            notes_input_ph: 'Записать важную информацию по номерам или жалобам...',

            hist_title: 'История обработанных отзывов',
            hist_sort_newest: 'Сортировка: Сначала новые',
            hist_sort_oldest: 'Сначала старые',
            hist_sort_rating_asc: 'Сначала низкие (1 → 5 ★)',
            hist_search_ph: 'Быстрый фильтр по имени, тексту или ответу отеля...',
            hist_plat_all: 'Площадка: Все ({count})',
            hist_rate_all: 'Оценка: Все ({count})',
            hist_rate_only: 'Только {n} ★ ({count})',
            hist_rate_low: 'Негатив 1–2 ★ ({count})',
            hist_empty_filter: 'По выбранным фильтрам отзывов не найдено.',
            hist_hotel_reply: 'Ответ отеля: ',
            status_approved: 'Утверждено ruGPT-3',
            status_manual_edited: 'Отредактировано вручную',
            status_auto_sent: 'Авто-ответ',

            chat_title: 'Ассистент ruGPT-3',
            chat_subtitle: 'Сити Парк Отель Сочи • PostgreSQL',
            chat_welcome: 'Здравствуйте, Артём! Я подключен к базе PostgreSQL. Могу показать актуальную сводку по отзывам отеля или найти главные жалобы гостей.',
            chat_chip_1: 'Сводка по базе',
            chat_chip_2: 'Главные жалобы',
            chat_chip_3: 'Сколько в очереди?',
            chat_input_ph: 'Спросите об отзывах отеля...',
            chat_typing: 'Запрос к базе PostgreSQL...',
            chat_err_server: 'Сервер FastAPI (localhost:8000) не запущен.',

            toast_notes_saved: 'Заметки успешно сохранены!',
            toast_edit_on: 'Режим ручного редактирования включен',
            toast_regen_ok: 'Новый вариант ответа сгенерирован!',
            toast_approved_ok: 'Ответ утвержден и сохранен в PostgreSQL!',
            toast_settings_ok: 'Настройки сохранены в базе данных!',
            toast_new_review: 'Новый отзыв получен и добавлен в очередь!',
            toast_found_queue: 'Отзыв найден в текущей очереди',
            toast_found_hist: 'Отзыв открыт в истории',
            toast_net_err: 'Ошибка связи с сервером'
        },
        en: {
            chart_pos: 'Positive',
            chart_neu: 'Neutral',
            chart_neg: 'Negative',

            notif_title: 'New Reviews',
            notif_empty: 'No pending reviews',
            notif_go_workspace: 'Go to Manager Workspace →',

            search_quick_title: 'Quick Actions',
            tile_tone_title: 'AI Tone of Voice',
            tile_tone_desc: 'Change ruGPT-3 reply style',
            tile_neg_title: 'Negative (1–2 ★)',
            tile_neg_desc: 'Open critical reviews in history',
            tile_stats_title: 'Shift Summary',
            tile_stats_desc: 'Sentiment chart and rating',
            tile_parse_title: 'Collect Reviews',
            tile_parse_desc: 'Run platform parser',
            tile_parse_loading: 'Collecting...',
            search_nothing: 'Nothing found',
            search_in_queue: 'In queue',
            search_in_history: 'In history',

            empty_title: 'All reviews processed!',
            empty_desc: 'Moderation queue is empty. All handled reviews are available in the history below.',
            empty_home_btn: 'Home',
            empty_demo_btn: 'Load test review',
            empty_demo_loading: 'Loading...',
            queue_empty_short: 'All reviews processed! Queue is empty.',
            status_pending: 'Pending review',
            search_input_ph: 'Search reviews, guests, and actions...',
            notes_input_ph: 'Write important notes about rooms or complaints...',

            hist_title: 'Processed Reviews History',
            hist_sort_newest: 'Sort: Newest first',
            hist_sort_oldest: 'Oldest first',
            hist_sort_rating_asc: 'Lowest rating (1 → 5 ★)',
            hist_search_ph: 'Quick filter by name, text, or hotel reply...',
            hist_plat_all: 'Platform: All ({count})',
            hist_rate_all: 'Rating: All ({count})',
            hist_rate_only: 'Only {n} ★ ({count})',
            hist_rate_low: 'Negative 1–2 ★ ({count})',
            hist_empty_filter: 'No reviews match the selected filters.',
            hist_hotel_reply: 'Hotel reply: ',
            status_approved: 'Approved (ruGPT-3)',
            status_manual_edited: 'Edited manually',
            status_auto_sent: 'Auto-replied',

            chat_title: 'ruGPT-3 Assistant',
            chat_subtitle: 'City Park Hotel Sochi • PostgreSQL',
            chat_welcome: 'Hello, Artem! I am connected to PostgreSQL. I can show a live review summary or find top guest complaints.',
            chat_chip_1: 'Database summary',
            chat_chip_2: 'Top complaints',
            chat_chip_3: 'Pending count?',
            chat_input_ph: 'Ask about hotel reviews...',
            chat_typing: 'Querying PostgreSQL...',
            chat_err_server: 'FastAPI server (localhost:8000) is offline.',

            toast_notes_saved: 'Notes saved successfully!',
            toast_edit_on: 'Manual editing mode enabled',
            toast_regen_ok: 'New reply draft generated!',
            toast_approved_ok: 'Reply approved and saved to PostgreSQL!',
            toast_settings_ok: 'Settings saved to database!',
            toast_new_review: 'New review collected and added to queue!',
            toast_found_queue: 'Review found in active queue',
            toast_found_hist: 'Review opened in history',
            toast_net_err: 'Server connection error'
        }
    };

    window.t = function(key, vars = {}) {
        const lang = localStorage.getItem('app-lang') || 'ru';
        const dict = DICTIONARY[lang] || DICTIONARY.ru;
        let str = dict[key] || DICTIONARY.ru[key] || key;
        Object.keys(vars).forEach(k => {
            str = str.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]);
        });
        return str;
    };

    window.formatLocalDate = function(isoDate) {
        const lang = localStorage.getItem('app-lang') || 'ru';
        return new Date(isoDate).toLocaleDateString(lang === 'en' ? 'en-US' : 'ru-RU');
    };
})();t('empty_demo_btn');