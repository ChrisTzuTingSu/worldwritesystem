document.addEventListener('DOMContentLoaded', () => {
    const navButtons = document.querySelectorAll('#nav-links a, .nav-tools a');
    const navToggle = document.getElementById('nav-toggle');
    const navLinks = document.getElementById('nav-links');
    const sections = document.querySelectorAll('.module-section');
    const sysButtons = document.querySelectorAll('.sys-btn');
    const detailModal = document.getElementById('detail-modal');
    const closeModal = document.getElementById('close-modal');
    const modalBody = document.getElementById('modal-body');
    const tableContainer = document.getElementById('table-container');
    const descContainer = document.getElementById('description-container');
    const synth = window.speechSynthesis;

    const escapeHTML = (value = '') => String(value).replace(/[&<>'"]/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    })[char]);

    let historyMapInitPromise;
    let isSystemLoaded = false;
    let learningReady;

    navToggle?.addEventListener('click', () => {
        const isOpen = navLinks.classList.toggle('open');
        navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    function hideModal() {
        detailModal?.classList.add('modal-hidden');
    }

    closeModal?.addEventListener('click', hideModal);
    detailModal?.addEventListener('click', event => {
        if (event.target === detailModal) hideModal();
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') hideModal();
    });

    const pages = {
        home: 'home', practice: 'learning', system: 'system', phonetics: 'phonetics',
        geography: 'modern-map', history: 'history-map', families: 'families',
        course: 'study', lesson: 'study', scripts: 'study', script: 'study', compare: 'study',
        objects: 'study', notebook: 'study', sources: 'study', review: 'study'
    };
    const menu = { lesson: 'course', review: 'course', script: 'scripts', compare: 'scripts', system: 'scripts', objects: 'home' };
    function closeNav() {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
    }
    document.addEventListener('keydown', event => { if (event.key === 'Escape') closeNav(); });
    document.addEventListener('click', event => {
        if (!event.target.closest('#global-nav')) closeNav();
        const link = event.target.closest('a[href^="#"]');
        if (!link) return;
        if (link.classList.contains('modal-jump-link')) {
            event.preventDefault();
            document.getElementById(link.hash.slice(1))?.scrollIntoView({ block: 'start' });
        } else if (link.hash === location.hash) {
            event.preventDefault();
            navigate();
        }
    });
    let routeId = 0;
    async function navigate() {
        const token = ++routeId;
        const [name, ...parts] = location.hash.slice(1).split('/');
        const page = Object.hasOwn(pages, name) ? name : 'home';
        const section = document.getElementById(pages[page] + '-section');
        section.querySelector(':scope > .error-panel')?.remove();
        hideModal();
        closeNav();
        document.querySelector('#search-panel').close();
        synth?.cancel();
        navButtons.forEach(link => {
            if (link.hash === '#' + (menu[page] || page)) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });
        sections.forEach(panel => panel.classList.toggle('active', panel === section));
        document.body.dataset.page = page;
        document.getElementById('main-content').focus({ preventScroll: true });
        window.scrollTo(0, 0);
        try {
            if (page === 'geography') {
                await window.renderGeography(document.getElementById('geo-root'), parts);
            } else if (page === 'families') {
                await window.renderFamilies(document.getElementById('family-root'), parts);
            } else if (page === 'history') {
                historyMapInitPromise ||= initHistoryMap();
                const render = await historyMapInitPromise;
                if (!render) historyMapInitPromise = null;
                else if (token === routeId) render(parts[0]);
            } else if (page === 'system' && !isSystemLoaded) {
                isSystemLoaded = true;
                await window.loadSystemData('alphabet');
            } else if (page === 'practice') {
                learningReady ||= initLearningLab().catch(error => { learningReady = null; throw error; });
                await learningReady;
                if (token === routeId) window.showLearningRoute(parts[0]);
            } else if (page === 'home' || pages[page] === 'study') {
                await window.renderAtlas(page, parts);
            }
            if (token === routeId) document.title = (section.querySelector('h1,h2')?.textContent || navLinks.querySelector('[aria-current]')?.textContent || '學習手記') + '｜世界文字圖鑑';
        } catch (error) {
            console.error(error);
            if (page === 'history') historyMapInitPromise = null;
            if (token !== routeId) return;
            const notice = document.createElement('div');
            notice.className = 'error-panel';
            notice.innerHTML = '這一頁暫時無法載入，請檢查連線。 <button class="btn">重新載入</button>';
            notice.querySelector('button').onclick = () => location.reload();
            section.prepend(notice);
        }
    }
    history.scrollRestoration = 'manual';
    window.addEventListener('hashchange', navigate);

    sysButtons.forEach(button => {
        button.addEventListener('click', event => {
            sysButtons.forEach(btn => btn.classList.remove('active'));
            event.currentTarget.classList.add('active');
            window.loadSystemData?.(event.currentTarget.dataset.system);
        });
    });

    window.openLangDetail = async function(targetCode) {
        const origin = routeId;
        try {
            const response = await fetch(`data/details/${targetCode}.json`);
            if (!response.ok) throw new Error('Detail fetch failed');
            const data = await response.json();
            const displayTitle = data.title || data.language;
            let contentHTML = `<h2>${escapeHTML(displayTitle)}</h2>`;

            if (data.intro) contentHTML += `<p><strong>概論：</strong>${escapeHTML(data.intro)}</p>`;
            if (data.region) contentHTML += `<p><strong>主要使用地區：</strong>${escapeHTML(data.region)}</p>`;
            if (data.population) contentHTML += `<p><strong>使用人數：</strong>${escapeHTML(data.population)}</p>`;

            if (Array.isArray(data.languages)) {
                contentHTML += '<div class="modal-language-nav"><strong>語言導覽：</strong><br>';
                data.languages.forEach((lang, index) => {
                    contentHTML += `<a href="#lang-sec-${index}" class="modal-jump-link">${escapeHTML(lang.name)}</a>`;
                });
                contentHTML += '</div>';

                data.languages.forEach((lang, index) => {
                    contentHTML += `<h3 id="lang-sec-${index}" class="modal-section-title">${escapeHTML(lang.name)}</h3>`;
                    contentHTML += `<p>${escapeHTML(lang.desc)}</p><div class="alphabet-grid">`;
                    (lang.alphabet || []).forEach(item => {
                        const speakAttrs = lang.engineCode
                            ? `data-speak="${escapeHTML(item.char)}" data-lang="${escapeHTML(lang.engineCode)}"`
                            : '';
                        contentHTML += `<div class="alphabet-card" ${speakAttrs}><span class="alphabet-char">${escapeHTML(item.char)}</span><div class="alphabet-name">${escapeHTML(item.name)}</div></div>`;
                    });
                    contentHTML += '</div>';
                });
            } else if (data.alphabet) {
                contentHTML += '<h3>字母表（點擊發音）</h3><div class="alphabet-grid">';
                data.alphabet.forEach(item => {
                    const speakAttrs = data.engineCode
                        ? `data-speak="${escapeHTML(item.char)}" data-lang="${escapeHTML(data.engineCode)}"`
                        : '';
                    contentHTML += `<div class="alphabet-card" ${speakAttrs}><span class="alphabet-char">${escapeHTML(item.char)}</span><div class="alphabet-name">${escapeHTML(item.name)}</div></div>`;
                });
                contentHTML += '</div>';
            }

            if (origin !== routeId) return;
            if (data.sources?.length) {
                contentHTML += '<h3>資料來源</h3><ul class="bibliography">' + data.sources.map(s =>
                    `<li><a href="${escapeHTML(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(s.label)}</a></li>`
                ).join('') + '</ul>';
            }
            modalBody.innerHTML = contentHTML;
            modalBody.querySelectorAll('[data-speak]').forEach(card => {
                card.setAttribute('role', 'button');
                card.tabIndex = 0;
                card.onkeydown = event => {
                    if (event.key !== 'Enter' && event.key !== ' ') return;
                    event.preventDefault();
                    card.click();
                };
                card.addEventListener('click', () => window.speakText(card.dataset.speak, card.dataset.lang));
            });
            detailModal.classList.remove('modal-hidden');
            modalBody.parentElement.scrollTop = 0;
            closeModal.focus({ preventScroll:true });
        } catch (error) {
            console.error('Detail error:', error);
            alert('尚無此國家或語言的詳細資料。');
        }
    };

    window.speakText = function(text, lang, callbacks = {}) {
        if (!synth || !lang || typeof window.SpeechSynthesisUtterance !== 'function') {
            callbacks.onError?.();
            return false;
        }
        try {
            synth.cancel();
            const utterance = new window.SpeechSynthesisUtterance(String(text));
            const languageBase = String(lang).toLowerCase().split('-')[0];
            const matchingVoice = synth.getVoices?.().find(voice =>
                voice.lang.toLowerCase() === String(lang).toLowerCase()
                || voice.lang.toLowerCase().split('-')[0] === languageBase
            );
            if (matchingVoice) utterance.voice = matchingVoice;
            utterance.lang = lang;
            utterance.rate = 0.78;
            utterance.onstart = () => callbacks.onStart?.();
            utterance.onend = () => callbacks.onEnd?.();
            utterance.onerror = () => callbacks.onError?.();
            synth.speak(utterance);
            return true;
        } catch (error) {
            console.warn('Speech playback is unavailable', error);
            callbacks.onError?.();
            return false;
        }
    };

    let systemRequest = 0;
    window.loadSystemData = async function(systemName) {
        if (!tableContainer || !descContainer) return;
        const request = ++systemRequest;
        const fetchUrl = `data/${systemName}.json`;

        try {
            const response = await fetch(fetchUrl);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            if (request === systemRequest) renderSystemContent(data);
        } catch (error) {
            if (request !== systemRequest) return;
            document.getElementById('table-sources').hidden = true;
            descContainer.textContent = '';
            console.error('System data error:', error);
            tableContainer.innerHTML = `<div class="error-panel"><h3>資料載入失敗</h3><p>找不到 ${escapeHTML(fetchUrl)}，請檢查檔案是否完整上傳。</p></div>`;
        }
    };

    function renderSystemContent(data) {
        descContainer.innerHTML = `<h2>${escapeHTML(data.title)}</h2><p>${escapeHTML(data.description)}</p>`;
        let tableHTML = '<table class="evolution-table"><thead><tr>';
        data.headers.forEach(header => {
            if (header.langCode && header.hasDetail) {
                const detailCode = header.countryCode || header.langCode;
                tableHTML += `<th class="lang-header" data-detail="${escapeHTML(detailCode)}">${escapeHTML(header.name)}</th>`;
            } else {
                tableHTML += `<th>${escapeHTML(header.name)}</th>`;
            }
        });
        tableHTML += '</tr></thead><tbody>';

        data.rows.forEach(row => {
            tableHTML += `<tr><td>${escapeHTML(row.phonetic)}</td>`;
            row.characters.forEach((charData, index) => {
                if (!charData.char) {
                    tableHTML += '<td class="char-empty"></td>';
                    return;
                }
                const langCode = data.headers[index + 1]?.langCode;
                const speakAttrs = langCode
                    ? ` data-speak="${escapeHTML(charData.char)}" data-lang="${escapeHTML(langCode)}"`
                    : '';
                tableHTML += `<td class="char-cell"${speakAttrs}>${escapeHTML(charData.char)}</td>`;
            });
            tableHTML += '</tr>';
        });

        tableContainer.innerHTML = `${tableHTML}</tbody></table>`;
        const refs = document.getElementById('table-sources');
        refs.hidden = !data.sources?.length;
        refs.querySelector('ul').innerHTML = (data.sources || []).map(s =>
            `<li><a href="${escapeHTML(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(s.label)}</a></li>`
        ).join('');
        tableContainer.querySelectorAll('[data-detail]').forEach(header => {
            header.addEventListener('click', () => window.openLangDetail(header.dataset.detail));
        });
        tableContainer.querySelectorAll('[data-speak]').forEach(cell => {
            cell.addEventListener('click', () => window.speakText(cell.dataset.speak, cell.dataset.lang));
        });
    }

    async function initLearningLab() {
        const practiceLanguageTabs = document.getElementById('practice-language-tabs');
        const practiceGroupTabs = document.getElementById('practice-group-tabs');
        const practiceCharacterTabs = document.getElementById('practice-character-tabs');
        const practiceLanguageGuide = document.getElementById('practice-language-guide');
        const practiceGuide = document.getElementById('practice-guide');
        const practiceGlyph = document.getElementById('practice-glyph');
        const practiceCanvas = document.getElementById('practice-canvas');
        const practiceBoard = document.getElementById('practice-board');
        const practiceStatus = document.getElementById('practice-status');
        const practicePosition = document.getElementById('practice-position');
        const practiceSpeak = document.getElementById('practice-speak');
        const practiceExampleSpeak = document.getElementById('practice-example-speak');
        const autoSpeakButton = document.getElementById('practice-auto-speak');
        const toggleGuideButton = document.getElementById('practice-toggle-guide');
        const clearButton = document.getElementById('practice-clear');
        const previousButton = document.getElementById('practice-previous');
        const nextButton = document.getElementById('practice-next');
        const masteredButton = document.getElementById('practice-mastered');
        const progressText = document.getElementById('learning-progress-text');
        const progressBar = document.getElementById('learning-progress-bar');
        const progressTrack = document.querySelector('.progress-track');
        const progressReset = document.getElementById('learning-progress-reset');
        const wordLanguageTabs = document.getElementById('word-language-tabs');
        const wordGrid = document.getElementById('word-grid');
        const quizLanguageTabs = document.getElementById('quiz-language-tabs');
        const quizStart = document.getElementById('quiz-start');
        const quizStartPanel = document.getElementById('quiz-start-panel');
        const quizQuestionPanel = document.getElementById('quiz-question-panel');
        const quizSummary = document.getElementById('quiz-summary');
        const quizCounter = document.getElementById('quiz-counter');
        const quizQuestion = document.getElementById('quiz-question');
        const quizListen = document.getElementById('quiz-listen');
        const quizOptions = document.getElementById('quiz-options');
        const quizFeedback = document.getElementById('quiz-feedback');
        const quizNext = document.getElementById('quiz-next');
        let practiceData;
        let featureData;
        let currentLanguage;
        let currentItem;
        let currentItems = [];
        let currentGroup = 'all';
        let currentWordLanguage;
        let currentQuizLanguage;
        let quizItems = [];
        let quizIndex = 0;
        let quizCorrect = 0;
        let quizAnswered = false;
        let guideVisible = true;
        let glyphFitRequest = 0;
        let speechRequest = 0;
        let currentView = 'practice';
        const progressKey = 'worldwritesystem-learning-v2';
        const autoSpeakKey = 'worldwritesystem-auto-speak';
        const positionKey = 'worldwritesystem-last-letter';
        let lastLetter;
        const speechSupported = Boolean(synth && typeof window.SpeechSynthesisUtterance === 'function');
        let autoSpeakEnabled = speechSupported;
        try {
            autoSpeakEnabled = speechSupported && localStorage.getItem(autoSpeakKey) !== 'false';
            lastLetter = JSON.parse(localStorage.getItem(positionKey));
        } catch (error) {
            console.warn('Practice preferences could not be read', error);
        }
        let learningProgress = loadProgress();

        function loadProgress() {
            try {
                const saved = JSON.parse(localStorage.getItem(progressKey));
                return saved && typeof saved === 'object'
                    ? { letters: saved.letters || {}, words: saved.words || {}, quiz: saved.quiz || { correct: 0, total: 0 } }
                    : { letters: {}, words: {}, quiz: { correct: 0, total: 0 } };
            } catch (error) {
                return { letters: {}, words: {}, quiz: { correct: 0, total: 0 } };
            }
        }

        function saveProgress() {
            try {
                localStorage.setItem(progressKey, JSON.stringify(learningProgress));
            } catch (error) {
                console.warn('Learning progress could not be saved', error);
            }
            updateProgressSummary();
        }

        try {
            const [practiceResponse, featureResponse] = await Promise.all([
                fetch('data/practice.json'),
                fetch('data/language-features.json')
            ]);
            if (!practiceResponse.ok || !featureResponse.ok) throw new Error('Learning data fetch failed');
            [practiceData, featureData] = await Promise.all([
                practiceResponse.json(),
                featureResponse.json()
            ]);
            const itemFields = practiceData.itemFormat || ['char', 'group', 'name', 'sound', 'example', 'speak', 'letterSpeak', 'cue'];
            const wordFields = practiceData.wordFormat || ['native', 'translation', 'category'];
            practiceData.languages.forEach(language => {
                language.items = language.items.map((entry, index) => {
                    const item = Array.isArray(entry)
                        ? Object.fromEntries(itemFields.map((field, fieldIndex) => [field, entry[fieldIndex]]))
                        : { ...entry };
                    return {
                        ...item,
                        id: `${language.id}-${item.group || 'all'}-${index}`,
                        letterSpeak: item.letterSpeak || item.char,
                        cue: item.cue || item.example.split(' · ').at(-1),
                        note: item.note || '試著先描一次，再隱藏導引，憑記憶重寫。'
                    };
                });
                language.starterWords = (language.starterWords || []).map((entry, index) => {
                    const word = Array.isArray(entry)
                        ? Object.fromEntries(wordFields.map((field, fieldIndex) => [field, entry[fieldIndex]]))
                        : { ...entry };
                    return { ...word, id: `${language.id}-word-${index}` };
                });
            });
        } catch (error) {
            console.error('Learning data error:', error);
            throw error;
        }

        const expandButton = document.createElement('button');
        expandButton.type = 'button';
        expandButton.className = 'btn show-alphabet';
        expandButton.textContent = '展開全部';
        expandButton.setAttribute('aria-controls', practiceCharacterTabs.id);
        expandButton.setAttribute('aria-expanded', 'false');
        practiceCharacterTabs.before(expandButton);
        expandButton.addEventListener('click', () => {
            const expanded = practiceCharacterTabs.classList.toggle('expanded');
            expandButton.setAttribute('aria-expanded', String(expanded));
            expandButton.textContent = expanded ? '收合字表' : '展開全部';
            if (!expanded) centerActiveLetter();
        });

        const viewTabs = [...document.querySelectorAll('[data-learning-view]')];
        function showView(viewName) {
            if (currentView !== viewName) stopSpeech();
            currentView = viewName;
            viewTabs.forEach(tab => {
                const active = tab.dataset.learningView === viewName;
                tab.classList.toggle('active', active);
                tab.setAttribute('aria-selected', String(active));
                tab.tabIndex = active ? 0 : -1;
            });
            document.querySelectorAll('.learning-view').forEach(view => {
                const active = view.id === `${viewName}-view`;
                view.classList.toggle('active', active);
                view.hidden = !active;
            });
            if (viewName === 'practice' && currentItem) {
                fitPracticeGlyph();
                requestAnimationFrame(() => {
                    sizeCanvas();
                    centerActiveLetter();
                });
            }
        }

        function syncPracticeHash() {
            const part = currentView === 'practice' ? currentLanguage.id : currentView;
            if (location.hash.split('/')[0] === '#practice') {
                history.replaceState(history.state, '', `#practice/${part}`);
            }
        }

        viewTabs.forEach((tab, index) => {
            tab.addEventListener('click', () => {
                showView(tab.dataset.learningView);
                syncPracticeHash();
            });
            tab.addEventListener('keydown', event => {
                const next = {ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: viewTabs.length - 1}[event.key];
                if (next === undefined) return;
                event.preventDefault();
                const targetTab = viewTabs[(next + viewTabs.length) % viewTabs.length];
                targetTab.focus();
                targetTab.click();
            });
        });

        function progressList(kind, languageId) {
            if (!learningProgress[kind][languageId]) learningProgress[kind][languageId] = [];
            return learningProgress[kind][languageId];
        }

        function hasProgress(kind, languageId, itemId) {
            return progressList(kind, languageId).includes(itemId);
        }

        function toggleProgress(kind, languageId, itemId) {
            const items = progressList(kind, languageId);
            const index = items.indexOf(itemId);
            if (index >= 0) items.splice(index, 1);
            else items.push(itemId);
            saveProgress();
            return index < 0;
        }

        function updateProgressSummary() {
            if (!practiceData) return;
            const totals = practiceData.languages.reduce((summary, language) => {
                summary.total += language.items.length + language.starterWords.length;
                summary.done += language.items.filter(item => hasProgress('letters', language.id, item.id)).length;
                summary.done += language.starterWords.filter(word => hasProgress('words', language.id, word.id)).length;
                return summary;
            }, { done: 0, total: 0 });
            const percent = totals.total ? Math.round(totals.done / totals.total * 100) : 0;
            progressText.textContent = `已學 ${totals.done}／${totals.total} 項 · 測驗 ${learningProgress.quiz.correct}／${learningProgress.quiz.total} 題答對`;
            progressBar.style.width = `${percent}%`;
            progressTrack.setAttribute('aria-valuenow', String(percent));
            if (currentItem && currentLanguage) {
                const learned = hasProgress('letters', currentLanguage.id, currentItem.id);
                masteredButton.classList.toggle('learned', learned);
                masteredButton.textContent = learned ? '已學會，可取消' : '標記已學';
                masteredButton.setAttribute('aria-pressed', String(learned));
            }
        }

        progressReset.addEventListener('click', () => {
            if (!window.confirm('要清除這台裝置上的字母、單字與測驗紀錄嗎？')) return;
            learningProgress = { letters: {}, words: {}, quiz: { correct: 0, total: 0 } };
            try { localStorage.removeItem(positionKey); } catch { /* Browser storage is optional. */ }
            saveProgress();
            if (currentWordLanguage) renderWordCards(currentWordLanguage);
            if (currentQuizLanguage) selectQuizLanguage(currentQuizLanguage);
        });

        function clearCanvas(message = '已清除筆跡，可以重新描摹。') {
            const context = practiceCanvas.getContext('2d');
            context.clearRect(0, 0, practiceCanvas.width, practiceCanvas.height);
            practiceStatus.textContent = message;
        }

        function sizeCanvas() {
            const rect = practiceCanvas.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const width = Math.round(rect.width * dpr);
            const height = Math.round(rect.height * dpr);
            if (practiceCanvas.width === width && practiceCanvas.height === height) return;
            // Resizing a canvas clears its bitmap, even when the dimensions are unchanged.
            const ink = document.createElement('canvas');
            ink.width = practiceCanvas.width;
            ink.height = practiceCanvas.height;
            ink.getContext('2d').drawImage(practiceCanvas, 0, 0);
            practiceCanvas.width = width;
            practiceCanvas.height = height;
            const context = practiceCanvas.getContext('2d');
            context.drawImage(ink, 0, 0, width, height);
            context.setTransform(width / rect.width, 0, 0, height / rect.height, 0, 0);
            context.lineCap = 'round';
            context.lineJoin = 'round';
            context.lineWidth = Math.max(7, rect.width / 42);
            context.strokeStyle = '#1676a8';
        }

        const inkMetrics = document.createElement('canvas').getContext('2d');
        function fitPracticeGlyph() {
            const requestId = ++glyphFitRequest;
            const glyph = practiceGlyph.textContent;
            const align = () => {
                if (requestId !== glyphFitRequest || !glyph) return;
                // SVG getBBox includes room for unused ascenders and tone marks.
                // Measure the visible ink relative to the same centred baseline.
                const style = getComputedStyle(practiceGlyph);
                const measure = size => {
                    inkMetrics.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
                    inkMetrics.textAlign = 'center';
                    inkMetrics.textBaseline = 'alphabetic';
                    return inkMetrics.measureText(glyph);
                };
                const m = measure(250);
                const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
                const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
                if (!w || !h) return;
                const size = Math.min(310, 250 * 212 / w, 250 * 196 / h);
                const box = measure(size);
                practiceGlyph.style.fontSize = size + 'px';
                practiceGlyph.setAttribute('x', 160 + (box.actualBoundingBoxLeft - box.actualBoundingBoxRight) / 2);
                practiceGlyph.setAttribute('y', 160 + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2);
            };
            requestAnimationFrame(() => {
                align();
                document.fonts?.ready.then(align);
            });
        }
        function stopSpeech() {
            speechRequest++;
            synth?.cancel?.();
        }

        function canSpeak(language) {
            if (!speechSupported) return false;
            // An empty list can mean the browser is still discovering its voices.
            const voices = synth.getVoices?.() || [];
            const base = language.langCode.toLowerCase().split('-')[0];
            return !voices.length || voices.some(voice => voice.lang.toLowerCase().split(/[-_]/)[0] === base);
        }

        function speakPracticeItem(item = currentItem, kind = 'letter') {
            if (!item || !currentLanguage) return false;
            if (!canSpeak(currentLanguage)) {
                practiceStatus.textContent = `尚無可用的${currentLanguage.name}語音，可繼續描摹或查看讀音提示。`;
                return false;
            }
            const request = ++speechRequest;
            const isLetter = kind === 'letter';
            const speechText = isLetter ? item.letterSpeak : item.speak;
            return window.speakText(speechText, currentLanguage.langCode, {
                onStart: () => {
                    if (currentItem !== item || speechRequest !== request) return;
                    practiceStatus.textContent = isLetter
                        ? `正在播放：${speechText}`
                        : `正在播放例詞：${item.example}`;
                },
                onEnd: () => {
                    if (currentItem === item && speechRequest === request) practiceStatus.textContent = '發音播放完成，可沿字形輪廓描摹。';
                },
                onError: () => {
                    if (currentItem === item && speechRequest === request) practiceStatus.textContent = '語音未能播放。可按發音按鈕重試，或查看讀音提示。';
                }
            });
        }

        function updatePracticeItem(item, { autoSpeak = false } = {}) {
            const changed = currentItem !== item;
            if (changed) stopSpeech();
            currentItem = item;
            const position = { language: currentLanguage.id, item: item.id, group: currentGroup };
            try { localStorage.setItem(positionKey, JSON.stringify(position)); } catch { /* Session-only practice still works. */ }
            document.getElementById('practice-name').textContent = item.name;
            practiceSpeak.textContent = item.group === 'tone' ? '聽聲調名'
                : currentLanguage.id === 'japanese' ? '聽假名' : '聽字母名稱';
            const characterHeading = document.getElementById('practice-character');
            characterHeading.textContent = item.char;
            characterHeading.lang = currentLanguage.langCode;
            practiceGlyph.textContent = item.char;
            practiceGlyph.setAttribute('lang', currentLanguage.langCode);
            practiceGuide.dataset.language = currentLanguage.id;
            document.getElementById('practice-sound').textContent = item.sound;
            document.getElementById('practice-example').textContent = item.example;
            document.getElementById('practice-note').textContent = item.note;
            fitPracticeGlyph();
            practiceCharacterTabs.querySelectorAll('button').forEach(button => {
                const isActive = button.dataset.itemId === item.id;
                button.classList.toggle('active', isActive);
                button.setAttribute('aria-pressed', String(isActive));
            });
            const itemIndex = currentItems.findIndex(candidate => candidate.id === item.id);
            practicePosition.textContent = `${itemIndex + 1}／${currentItems.length} · ${currentLanguage.groups?.find(group => group.id === item.group)?.label || '字母練習'}`;
            previousButton.disabled = currentItems.length < 2;
            nextButton.disabled = currentItems.length < 2;
            updateProgressSummary();
            if (changed) clearCanvas('沿淺灰字形描摹，或隱藏導引試寫。');
            if (autoSpeak && autoSpeakEnabled) speakPracticeItem(item, 'letter');
        }

        function renderCharacterTabs(language, group = 'all', { autoSpeak = false, itemId } = {}) {
            currentGroup = group;
            currentItems = group === 'all'
                ? language.items
                : language.items.filter(item => item.group === group);
            practiceCharacterTabs.replaceChildren();
            practiceCharacterTabs.scrollLeft = 0;
            currentItems.forEach(item => {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'practice-character-button';
                button.dataset.itemId = item.id;
                button.textContent = item.char;
                button.lang = language.langCode;
                button.setAttribute('aria-label', `練習 ${item.name}`);
                button.addEventListener('click', () => updatePracticeItem(item, { autoSpeak: true }));
                practiceCharacterTabs.appendChild(button);
            });
            const selected = currentItems.find(item => item.id === itemId) || currentItems[0];
            if (selected) updatePracticeItem(selected, { autoSpeak });
            if (itemId) requestAnimationFrame(centerActiveLetter);
        }

        function renderGroupTabs(language, selectedGroup) {
            practiceGroupTabs.replaceChildren();
            [{ id: 'all', label: `全部 · ${language.items.length}` }, ...(language.groups || [])].forEach(group => {
                const button = document.createElement('button');
                button.type = 'button';
                button.textContent = group.label;
                button.classList.toggle('active', group.id === selectedGroup);
                button.setAttribute('aria-pressed', String(group.id === selectedGroup));
                button.addEventListener('click', () => {
                    practiceGroupTabs.querySelectorAll('button').forEach(item => {
                        const active = item === button;
                        item.classList.toggle('active', active);
                        item.setAttribute('aria-pressed', String(active));
                    });
                    renderCharacterTabs(language, group.id, { autoSpeak: true });
                });
                practiceGroupTabs.appendChild(button);
            });
        }

        function selectPracticeLanguage(language, { autoSpeak = false, resume } = {}) {
            currentLanguage = language;
            if (currentWordLanguage !== language) renderWordCards(language);
            if (currentQuizLanguage !== language) selectQuizLanguage(language);
            updateAutoSpeakButton();
            practiceLanguageGuide.textContent = language.guide;
            practiceLanguageTabs.querySelectorAll('button').forEach(button => {
                const isActive = button.dataset.language === language.id;
                button.classList.toggle('active', isActive);
                button.setAttribute('aria-pressed', String(isActive));
            });
            const sources = document.getElementById('practice-sources');
            sources.innerHTML = language.sources.map(source =>
                `<li><a href="${escapeHTML(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(source.label)}</a></li>`
            ).join('');
            const group = language.groups.some(entry => entry.id === resume?.group) ? resume.group : 'all';
            renderGroupTabs(language, group);
            renderCharacterTabs(language, group, { autoSpeak, itemId: resume?.item });
        }

        addLanguageButtons(practiceLanguageTabs, language => {
            if (currentLanguage !== language) selectPracticeLanguage(language, { autoSpeak: true });
            else if (autoSpeakEnabled) speakPracticeItem();
            syncPracticeHash();
        });
        document.getElementById('practice-notice').textContent = practiceData.notice;

        function stepPractice(direction) {
            if (!currentItem || currentItems.length < 2) return;
            const index = currentItems.findIndex(item => item.id === currentItem.id);
            const nextIndex = (index + direction + currentItems.length) % currentItems.length;
            updatePracticeItem(currentItems[nextIndex], { autoSpeak: true });
            centerActiveLetter();
        }

        function centerActiveLetter() {
            if (practiceCharacterTabs.classList.contains('expanded')) return;
            const activeButton = practiceCharacterTabs.querySelector('.practice-character-button.active');
            if (activeButton) {
                const list = practiceCharacterTabs.getBoundingClientRect();
                const active = activeButton.getBoundingClientRect();
                const left = practiceCharacterTabs.scrollLeft + active.left - list.left - (list.width - active.width) / 2;
                practiceCharacterTabs.scrollTo({ left: Math.max(0, left), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
            }
        }

        previousButton.addEventListener('click', () => stepPractice(-1));
        nextButton.addEventListener('click', () => stepPractice(1));
        masteredButton.addEventListener('click', () => {
            if (!currentItem || !currentLanguage) return;
            const learned = toggleProgress('letters', currentLanguage.id, currentItem.id);
            practiceStatus.textContent = learned ? '已加入這台裝置的學習紀錄。' : '已從學習紀錄移除。';
        });

        function updateAutoSpeakButton() {
            if (!currentLanguage) return;
            const available = canSpeak(currentLanguage);
            autoSpeakButton.disabled = practiceSpeak.disabled = practiceExampleSpeak.disabled = !available;
            practiceSpeak.title = practiceExampleSpeak.title = available ? '' : '這個瀏覽器目前沒有相符語音';
            if (!available) {
                autoSpeakButton.setAttribute('aria-pressed', 'false');
                autoSpeakButton.textContent = '此語言暫無語音';
                return;
            }
            autoSpeakButton.setAttribute('aria-pressed', String(autoSpeakEnabled));
            autoSpeakButton.textContent = `自動發音：${autoSpeakEnabled ? '開' : '關'}`;
            autoSpeakButton.classList.toggle('is-off', !autoSpeakEnabled);
        }

        autoSpeakButton.addEventListener('click', () => {
            autoSpeakEnabled = !autoSpeakEnabled;
            try {
                localStorage.setItem(autoSpeakKey, String(autoSpeakEnabled));
            } catch (error) {
                console.warn('Audio preference could not be saved', error);
            }
            updateAutoSpeakButton();
            if (autoSpeakEnabled) speakPracticeItem(currentItem, 'letter');
            else {
                stopSpeech();
                practiceStatus.textContent = '自動播放已關閉；仍可手動聆聽發音或例詞。';
            }
        });

        toggleGuideButton.addEventListener('click', () => {
            guideVisible = !guideVisible;
            practiceGuide.classList.toggle('guide-hidden', !guideVisible);
            toggleGuideButton.textContent = guideVisible ? '隱藏導引' : '顯示導引';
        });
        clearButton.addEventListener('click', () => clearCanvas());
        practiceSpeak.addEventListener('click', () => speakPracticeItem(currentItem, 'letter'));
        practiceExampleSpeak.addEventListener('click', () => speakPracticeItem(currentItem, 'example'));
        synth?.addEventListener?.('voiceschanged', updateAutoSpeakButton);

        let isDrawing = false;
        const drawContext = practiceCanvas.getContext('2d');
        function pointFromEvent(event) {
            const rect = practiceCanvas.getBoundingClientRect();
            return { x: event.clientX - rect.left, y: event.clientY - rect.top };
        }
        practiceCanvas.addEventListener('pointerdown', event => {
            isDrawing = true;
            practiceCanvas.setPointerCapture(event.pointerId);
            const point = pointFromEvent(event);
            drawContext.beginPath();
            drawContext.moveTo(point.x, point.y);
            practiceStatus.textContent = '描摹中⋯⋯';
        });
        practiceCanvas.addEventListener('pointermove', event => {
            if (!isDrawing) return;
            const point = pointFromEvent(event);
            drawContext.lineTo(point.x, point.y);
            drawContext.stroke();
        });
        function finishDrawing() {
            if (!isDrawing) return;
            isDrawing = false;
            drawContext.closePath();
            practiceStatus.textContent = '完成一次描摹；目前版本不進行正確度評分。';
        }
        practiceCanvas.addEventListener('pointerup', finishDrawing);
        practiceCanvas.addEventListener('pointercancel', finishDrawing);
        practiceCanvas.addEventListener('lostpointercapture', finishDrawing);
        new ResizeObserver(sizeCanvas).observe(practiceBoard);

        function setActiveLanguageButton(container, languageId) {
            container.querySelectorAll('button').forEach(button => {
                const active = button.dataset.language === languageId;
                button.classList.toggle('active', active);
                button.setAttribute('aria-pressed', String(active));
            });
        }

        function addLanguageButtons(container, onSelect) {
            practiceData.languages.forEach(language => {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'practice-language-button';
                button.dataset.language = language.id;
                button.innerHTML = `<strong>${escapeHTML(language.name)}</strong><span>${escapeHTML(language.nativeName)}</span>`;
                button.addEventListener('click', () => onSelect(language));
                container.appendChild(button);
            });
        }

        function renderWordCards(language) {
            if (currentWordLanguage !== language && currentView === 'words') stopSpeech();
            currentWordLanguage = language;
            setActiveLanguageButton(wordLanguageTabs, language.id);
            wordGrid.innerHTML = language.starterWords.map(word => {
                const learned = hasProgress('words', language.id, word.id);
                return `<article class="word-card${learned ? ' learned' : ''}" data-word-id="${escapeHTML(word.id)}">
                    <span class="word-category">${escapeHTML(word.category)}</span>
                    <h2 lang="${escapeHTML(language.langCode)}">${escapeHTML(word.native)}</h2>
                    <p>${escapeHTML(word.translation)}</p>
                    <div>
                        <button type="button" data-word-speak="${escapeHTML(word.id)}"${speechSupported ? '' : ' disabled'}>${speechSupported ? '播放' : '暫無語音'}</button>
                        <button type="button" data-word-master="${escapeHTML(word.id)}" aria-pressed="${String(learned)}">${learned ? '已學會' : '標記已學'}</button>
                    </div>
                </article>`;
            }).join('');
            wordGrid.querySelectorAll('[data-word-speak]').forEach(button => {
                button.addEventListener('click', () => {
                    const word = language.starterWords.find(item => item.id === button.dataset.wordSpeak);
                    if (!word) return;
                    const onError = () => { button.textContent = '語音不可用'; };
                    if (!canSpeak(language)) return onError();
                    window.speakText(word.native, language.langCode, {
                        onStart: () => { button.textContent = '播放'; },
                        onError
                    });
                });
            });
            wordGrid.querySelectorAll('[data-word-master]').forEach(button => {
                button.addEventListener('click', () => {
                    toggleProgress('words', language.id, button.dataset.wordMaster);
                    renderWordCards(language);
                });
            });
        }

        function shuffle(items) {
            const copy = [...items];
            for (let index = copy.length - 1; index > 0; index -= 1) {
                const swapIndex = Math.floor(Math.random() * (index + 1));
                [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
            }
            return copy;
        }

        function selectQuizLanguage(language) {
            if (currentView === 'quiz') stopSpeech();
            currentQuizLanguage = language;
            quizItems = [];
            quizIndex = quizCorrect = 0;
            quizAnswered = false;
            quizListen.onclick = null;
            quizOptions.replaceChildren();
            quizStartPanel.hidden = false;
            quizQuestionPanel.hidden = true;
            quizStart.textContent = '開始挑戰';
            setActiveLanguageButton(quizLanguageTabs, language.id);
            quizSummary.textContent = `${language.name}有 ${language.items.length} 個練習項目。每回隨機抽五題，答完可看解析。`;
        }

        function startQuiz() {
            if (!currentQuizLanguage) return;
            // Randomize before deduplicating: Vietnamese “a” can be a vowel or a tone example.
            const seen = new Set();
            quizItems = shuffle(currentQuizLanguage.items).filter(item => {
                if (seen.has(item.char)) return false;
                seen.add(item.char);
                return true;
            }).slice(0, 5);
            quizIndex = 0;
            quizCorrect = 0;
            quizStartPanel.hidden = true;
            quizQuestionPanel.hidden = false;
            renderQuizQuestion();
        }

        const quizText = document.createElement('button');
        quizText.className = 'btn quiz-text';
        quizText.type = 'button';
        quizText.textContent = '改看文字題';
        quizListen.after(quizText);
        quizQuestion.setAttribute('aria-live', 'polite');

        function renderQuizQuestion() {
            const target = quizItems[quizIndex];
            quizAnswered = false;
            quizCounter.textContent = `第 ${quizIndex + 1}／${quizItems.length} 題`;
            quizFeedback.textContent = '';
            quizFeedback.className = 'quiz-feedback';
            quizNext.hidden = true;
            const language = currentQuizLanguage;
            const groupName = language.groups.find(group => group.id === target.group)?.label.split(' · ')[0];
            const listeningQuestion = quizIndex % 2 === 1 && canSpeak(language);
            const useText = () => {
                if (quizItems[quizIndex] !== target || quizAnswered) return;
                quizQuestion.textContent = `哪個字形符合「${target.cue}」？`;
                quizText.hidden = quizListen.hidden = true;
            };
            quizText.hidden = quizListen.hidden = !listeningQuestion;
            quizText.onclick = () => { stopSpeech(); useText(); };
            quizListen.onclick = () => {
                const request = ++speechRequest;
                window.speakText(target.letterSpeak, language.langCode, {
                    onError: () => {
                        if (request === speechRequest) useText();
                    }
                });
            };
            if (listeningQuestion) {
                quizQuestion.textContent = `聽發音，選出對應的${groupName}。`;
            } else useText();
            const sounds = new Set([target.letterSpeak]);
            const chars = new Set([target.char]);
            const distractors = shuffle(language.items).filter(item => {
                if (item.group !== target.group || chars.has(item.char) || sounds.has(item.letterSpeak)) return false;
                chars.add(item.char);
                sounds.add(item.letterSpeak);
                return true;
            }).slice(0, 3);
            const options = shuffle([target, ...distractors]);
            quizOptions.innerHTML = options.map(item =>
                `<button type="button" data-answer="${escapeHTML(item.id)}" aria-label="選擇 ${escapeHTML(item.char)}"><span lang="${escapeHTML(language.langCode)}">${escapeHTML(item.char)}</span></button>`
            ).join('');
            quizOptions.querySelectorAll('button').forEach(button => {
                button.addEventListener('click', () => answerQuiz(button, target));
            });
        }

        function answerQuiz(button, target) {
            if (quizAnswered || quizItems[quizIndex] !== target) return;
            quizAnswered = true;
            quizText.hidden = true;
            const correct = button.dataset.answer === target.id;
            quizOptions.querySelectorAll('button').forEach(option => {
                option.disabled = true;
                const isCorrect = option.dataset.answer === target.id;
                option.classList.toggle('correct', isCorrect);
                option.classList.toggle('wrong', option === button && !isCorrect);
            });
            learningProgress.quiz.total += 1;
            if (correct) {
                quizCorrect += 1;
                learningProgress.quiz.correct += 1;
                if (!hasProgress('letters', currentQuizLanguage.id, target.id)) {
                    progressList('letters', currentQuizLanguage.id).push(target.id);
                }
                quizFeedback.textContent = `答對了！${target.name}。${target.sound}　例：${target.example}`;
                quizFeedback.classList.add('correct');
            } else {
                quizFeedback.textContent = `正確答案是 ${target.name}。${target.sound}　例：${target.example}`;
                quizFeedback.classList.add('wrong');
            }
            saveProgress();
            quizNext.textContent = quizIndex === quizItems.length - 1 ? '查看結果' : '下一題';
            quizNext.hidden = false;
        }

        function advanceQuiz() {
            if (!quizAnswered || quizQuestionPanel.hidden) return;
            stopSpeech();
            quizIndex += 1;
            if (quizIndex < quizItems.length) {
                renderQuizQuestion();
                return;
            }
            quizQuestionPanel.hidden = true;
            quizStartPanel.hidden = false;
            quizSummary.textContent = `本回答對 ${quizCorrect}／${quizItems.length} 題。答對的字母已加入本機學習紀錄。`;
            quizStart.textContent = '再挑戰一次';
        }

        addLanguageButtons(wordLanguageTabs, renderWordCards);
        addLanguageButtons(quizLanguageTabs, language => {
            if (language !== currentQuizLanguage) selectQuizLanguage(language);
        });
        quizStart.addEventListener('click', startQuiz);
        quizNext.addEventListener('click', advanceQuiz);

        function renderFeatureCards(filter = 'all') {
            const featureGrid = document.getElementById('feature-grid');
            const languages = filter === 'all'
                ? featureData.languages
                : featureData.languages.filter(language => language.id === filter);
            featureGrid.innerHTML = languages.map(language => `
                <article class="feature-card">
                    <header><div><p>${escapeHTML(language.nativeName)}</p><h2>${escapeHTML(language.name)}</h2></div><span>${escapeHTML(language.wordOrder)}</span></header>
                    <dl>
                        <div><dt>語系</dt><dd>${escapeHTML(language.family)}</dd></div>
                        <div><dt>文字</dt><dd>${escapeHTML(language.script)}</dd></div>
                        <div><dt>文法性別</dt><dd>${escapeHTML(language.gender)}</dd></div>
                        <div><dt>詞法輪廓</dt><dd>${escapeHTML(language.morphology)}</dd></div>
                    </dl>
                    <div class="feature-tags">${language.highlights.map(item => `<span>${escapeHTML(item)}</span>`).join('')}</div>
                    <p class="feature-example">${escapeHTML(language.example)}</p>
                    ${language.source ? `<a href="${escapeHTML(language.source)}" target="_blank" rel="noopener noreferrer">查看語言資料頁 →</a>` : ''}
                </article>`).join('');
        }

        const featureFilter = document.getElementById('feature-filter');
        [{ id: 'all', name: '全部比較' }, ...featureData.languages].forEach((language, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.dataset.featureFilter = language.id;
            button.textContent = language.name;
            button.classList.toggle('active', index === 0);
            button.addEventListener('click', () => {
                featureFilter.querySelectorAll('button').forEach(item => item.classList.toggle('active', item === button));
                renderFeatureCards(language.id);
            });
            featureFilter.appendChild(button);
        });
        document.getElementById('feature-method-note').textContent = featureData.methodNote;
        document.getElementById('feature-sources-list').innerHTML = featureData.sharedSources.map(source =>
            `<li><a href="${escapeHTML(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(source.label)}</a></li>`
        ).join('');

        window.showLearningRoute = (part = '') => {
            const language = practiceData.languages.find(entry => entry.id === part);
            const mode = viewTabs.find(tab => tab.dataset.learningView === part)?.dataset.learningView;
            showView(language ? 'practice' : mode || currentView);
            if (!currentLanguage || (language && language !== currentLanguage)) {
                const initial = language || practiceData.languages.find(entry => entry.id === lastLetter?.language)
                    || practiceData.languages[0];
                const resume = !currentLanguage && lastLetter?.language === initial.id ? lastLetter : null;
                const active = document.getElementById('learning-section').classList.contains('active');
                selectPracticeLanguage(initial, { autoSpeak: currentView === 'practice' && active, resume });
            }
        };

        renderFeatureCards();
        updateProgressSummary();
        requestAnimationFrame(sizeCanvas);
    }

    async function initHistoryMap() {
        const mapContainer = document.getElementById('leaflet-map-container');
        const storyContainer = document.getElementById('story-container');
        const backBtn = document.getElementById('history-back-btn');

        let historyData;
        let worldData;
        if (!window.L) {
            storyContainer.classList.add('active');
            storyContainer.innerHTML = '<div class="history-error"><h2>互動地圖元件載入失敗</h2><p>請檢查網路連線後，再切換到其他頁面並返回重試。</p></div>';
            mapContainer.setAttribute('aria-label', '互動地圖元件載入失敗');
            return false;
        }
        try {
            const [historyResponse, worldResponse] = await Promise.all([
                fetch('data/history-stories.json'),
                fetch('data/countries.geojson')
            ]);
            if (!historyResponse.ok) throw new Error(`History HTTP ${historyResponse.status}`);
            if (!worldResponse.ok) throw new Error(`World map HTTP ${worldResponse.status}`);
            [historyData, worldData] = await Promise.all([
                historyResponse.json(),
                worldResponse.json()
            ]);
        } catch (error) {
            console.error('History data error:', error);
            storyContainer.classList.add('active');
            storyContainer.innerHTML = '<div class="history-error"><h2>歷史資料載入失敗</h2><p>請確認歷史路線與本機世界底圖資料已完整上傳。</p></div>';
            return false;
        }

        window.leafletMapInstance = L.map('leaflet-map-container', {
            attributionControl: false,
            zoomControl: true,
            scrollWheelZoom: false,
            minZoom: 1.5,
            zoomSnap: 0.25,
            maxBounds: [[-70, -190], [88, 190]],
            maxBoundsViscosity: 0.8
        }).setView([25, 35], 2);

        L.geoJSON(worldData, {
            interactive: false,
            style: {
                color: '#afbdbe',
                fillColor: '#f4f1e8',
                fillOpacity: 0.98,
                weight: 0.7
            }
        }).addTo(window.leafletMapInstance);
        L.control.attribution({ prefix: false, position: 'bottomright' })
            .addAttribution('<a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a> public domain · Leaflet')
            .addTo(window.leafletMapInstance);

        const storiesById = Object.fromEntries(historyData.stories.map(story => [story.id, story]));
        let currentLayers = [];
        let overviewLayers = [];
        let currentStory = null;
        let activeStep = -1;
        const map = window.leafletMapInstance;
        map.setMaxZoom(9);
        map.zoomControl.setPosition('bottomleft');
        function createNodeIcon(chars, label) {
            return L.divIcon({
                className: 'node-icon',
                iconSize: null,
                html: `<div class="node-content"><div class="node-chars">${escapeHTML(chars)}</div><div class="node-label">${escapeHTML(label)}</div></div>`
            });
        }

        function clearLayers(layerList) {
            layerList.forEach(layer => window.leafletMapInstance.removeLayer(layer));
            layerList.length = 0;
        }

        function arrowStyle(item, story) {
            const styles = {
                descent: { dashArray: null, opacity: 0.85 },
                adaptation: { dashArray: '10 8', opacity: 0.9 },
                context: { dashArray: '2 10', opacity: 0.65 }
            };
            return { color: story.color, weight: 3, ...(styles[item.relation] || styles.descent) };
        }

        function renderMapStep(index) {
            if (!currentStory) return;
            const step = currentStory.steps[index];
            if (!step) return;
            if (activeStep === index) return;
            activeStep = index;
            clearLayers(currentLayers);
            const nodes = step.layers.filter(item => item.type === 'node');
            map.stop();
            if (nodes.length > 1) {
                map.fitBounds(nodes.map(node => [node.lat, node.lng]), {
                    padding: [Math.min(map.getSize().x / 4, 95), 52], maxZoom: Math.max(6, step.map.zoom), animate: false
                });
            } else map.setView(step.map.center, step.map.zoom, { animate: false });
            for (const item of step.layers) {
                if (item.type === 'node') {
                    currentLayers.push(L.marker([item.lat, item.lng], {
                        icon: createNodeIcon(item.chars, item.label), keyboard: false, interactive: false
                    }).addTo(map));
                } else if (item.type === 'arrow') {
                    currentLayers.push(L.polyline([item.start, item.end], {
                        ...arrowStyle(item, currentStory), interactive: false,
                        className: 'flow-line relation-' + (item.relation || 'descent')
                    }).addTo(map));
                }
            }
            storyContainer.querySelectorAll('.step').forEach(el => el.classList.toggle('active', Number(el.dataset.index) === index));
        }

        function renderStoryIndex() {
            currentStory = null;
            backBtn.style.display = 'none';
            storyContainer.classList.add('active', 'history-index');
            storyContainer.innerHTML = `
                <div class="history-index-inner">
                    <p class="kicker">SCRIPT HISTORY</p>
                    <h1>文字傳播地圖</h1>
                    <p class="history-method">${escapeHTML(historyData.methodNote)} 底圖為現代地理參照，並不代表當時疆域。</p>
                    <div class="history-legend">
                        <span><i class="legend-line solid"></i>${escapeHTML(historyData.relationTypes.descent)}</span>
                        <span><i class="legend-line dashed"></i>${escapeHTML(historyData.relationTypes.adaptation)}</span>
                        <span><i class="legend-line dotted"></i>${escapeHTML(historyData.relationTypes.context)}</span>
                    </div>
                    <div class="history-route-list">
                        ${historyData.stories.map(story => `
                            <a class="history-route-card" href="#history/${story.id}" style="--route-color:${escapeHTML(story.color)}">
                                <strong>${escapeHTML(story.title)}</strong>
                                <small>${escapeHTML(story.summary)}</small>
                            </a>`).join('')}
                    </div>
                </div>`;
            map.fitBounds(historyData.stories.map(s => [s.origin.lat, s.origin.lng]), {padding:[24,32], maxZoom: 3, animate:false});
            for (const story of historyData.stories) {
                const icon = L.divIcon({
                    className: 'global-origin', iconSize: [18, 18],
                    html: `<div class="origin-marker" style="--route-color:${escapeHTML(story.color)}" aria-hidden="true"></div>`
                });
                const marker = L.marker([story.origin.lat, story.origin.lng], { icon, title: story.title }).addTo(map);
                marker.bindTooltip(story.title, { direction: 'top', offset: [0, -8] });
                marker.on('click', () => { location.hash = 'history/' + story.id; });
                overviewLayers.push(marker);
            }
        }
        function renderStoryHTML(story) {
            const sourcesHTML = story.sources.map(source =>
                `<li><a href="${escapeHTML(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(source.label)}</a></li>`
            ).join('');

            return story.steps.map((step, index) => `
                <article class="step" data-index="${index}">
                    <p class="step-period">${index+1} / ${story.steps.length}　${escapeHTML(step.period)}</p>
                    <h2>${escapeHTML(step.title)}</h2>
                    <p>${escapeHTML(step.body)}</p>
                    <span class="relation-badge">${escapeHTML(step.relation)}</span>
                    <div class="actions">
                        ${index ? `<button class="btn" data-step="${index-1}">上一段</button>` : ''}
                        ${index+1 < story.steps.length ? `<button class="btn solid" data-step="${index+1}">下一段</button>` : '<a class="btn solid" href="#history">全部路線</a>'}
                    </div>
                    ${index === story.steps.length - 1 ? `<details class="story-sources"><summary>資料來源與延伸閱讀</summary><ul>${sourcesHTML}</ul></details>` : ''}
                </article>
            `).join('');
        }

        const observer = new IntersectionObserver(entries => {
            if (!currentStory) return;
            const entry = entries.find(e => e.isIntersecting && e.target.isConnected);
            if (entry) renderMapStep(Number(entry.target.dataset.index));
        }, { root: storyContainer, rootMargin: '-35% 0px -60% 0px', threshold: 0 });
        storyContainer.addEventListener('click', event => {
            const button = event.target.closest('[data-step]');
            if (!button) return;
            const i = Number(button.dataset.step);
            const step = storyContainer.querySelector('[data-index="' + i + '"]');
            storyContainer.scrollTop = step.offsetTop;
            renderMapStep(i);
            step.focus({preventScroll:true});
        });
        return storyId => {
            observer.disconnect();
            map.invalidateSize({animate:false});
            clearLayers(overviewLayers);
            clearLayers(currentLayers);
            activeStep = -1;
            currentStory = Object.hasOwn(storiesById, storyId) ? storiesById[storyId] : null;
            if (!currentStory) renderStoryIndex();
            else {
                storyContainer.classList.remove('history-index');
                storyContainer.innerHTML = renderStoryHTML(currentStory);
                backBtn.style.display = 'block';
                storyContainer.querySelectorAll('.step').forEach(step => {
                    step.tabIndex = -1;
                    observer.observe(step);
                });
                renderMapStep(0);
            }
            storyContainer.scrollTop = 0;
        };
    }
    navigate();
});
