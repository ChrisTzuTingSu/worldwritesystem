(() => {
    'use strict';

    const views = new WeakMap();
    const featured = ['TW', 'TH', 'FR'];
    const pageSize = 10;
    const normalize = value => String(value || '').toLowerCase().normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '').replaceAll('臺', '台').trim();
    const regionNames = typeof Intl.DisplayNames === 'function'
        ? new Intl.DisplayNames(['zh-Hant', 'en'], { type: 'region' }) : null;
    const englishNames = typeof Intl.DisplayNames === 'function'
        ? new Intl.DisplayNames('en', { type: 'region' }) : null;
    const regionName = code => code === 'TW' ? '臺灣' : regionNames?.of(code) || code;
    const languageName = id => window.langZh?.[id] || '';
    const tag = (name, value, className) => {
        const element = document.createElement(name);
        if (className) element.className = className;
        element.textContent = value;
        return element;
    };

    function indexRegions({ languages, families, countries }) {
        const areas = new Map();
        const include = code => {
            if (!areas.has(code)) {
                const name = regionName(code);
                areas.set(code, { code, name, rows: [], groups: new Map(),
                    key: normalize([code, name, englishNames?.of(code)].join(' ')) });
            }
            return areas.get(code);
        };
        Object.values(countries).forEach(include);
        for (const [id, [name, iso, branch, codes]] of Object.entries(languages)) {
            let family = branch;
            while (family && families[family][1]) family = families[family][1];
            const original = family ? families[family][0] : '';
            const label = family ? (window.familyZh?.[family] || original) : '孤立語';
            const zh = languageName(id);
            const key = normalize([id, iso, name, zh, label, original].join(' '));
            const entry = { id, iso, name, zh, family: family || 'isolate', label, key };
            for (const code of new Set(codes.split(';').filter(Boolean))) {
                const area = include(code);
                area.rows.push(entry);
                const group = area.groups.get(entry.family) || { count: 0, label };
                group.count++;
                area.groups.set(entry.family, group);
            }
        }
        for (const area of areas.values()) {
            area.rows.sort((a, b) => Number(Boolean(b.zh)) - Number(Boolean(a.zh)) ||
                a.name.localeCompare(b.name, 'en'));
        }
        return areas;
    }

    // The area search and list work even if map data or the map library fails to load.
    function createMap(panel, world, areas, countries, choose) {
        const canvas = panel.querySelector('.geo-canvas');
        const zoom = panel.querySelector('[data-geo-zoom]');
        const reset = panel.querySelector('[data-geo-reset]');
        const message = panel.querySelector('.geo-map-note');
        if (!window.L || !world?.features?.length) {
            canvas.textContent = '底圖暫時無法顯示，仍可用地區選單查詢。';
            zoom.disabled = reset.disabled = true;
            return () => {};
        }
        const map = L.map(canvas, {
            scrollWheelZoom: false, zoomSnap: 0.25, zoomDelta: 0.5, maxZoom: 8, minZoom: 0,
            maxBounds: [[-84, -195], [86, 195]], maxBoundsViscosity: 0.85,
            attributionControl: false, zoomControl: false
        });
        L.control.zoom({ zoomInTitle: '放大', zoomOutTitle: '縮小' }).addTo(map);
        L.control.attribution({ prefix: false })
            .addAttribution('<a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a> · Leaflet')
            .addTo(map);
        const layers = new Map();
        let active, marker;
        let overview = true;
        const showWorld = () => {
            if (canvas.clientWidth && canvas.clientHeight) {
                map.fitBounds([[-56, -174], [76, 178]], { padding: [6, 6], animate: false });
            } else {
                map.setView([20, 0], 1, { animate: false });
            }
            overview = true;
        };
        showWorld();
        map.on('dragstart zoomstart', () => { overview = false; });
        const style = code => ({
            weight: code === active ? 1.7 : 0.85,
            color: code === active ? '#7f3e18' : '#f7faf7',
            fillColor: code === active ? '#d87c42' : areas.get(code)?.rows.length ? '#72a9a0' : '#d4dcda',
            fillOpacity: 1
        });
        L.geoJSON(world, {
            style: feature => style(countries[feature.properties.ADMIN]),
            onEachFeature(feature, layer) {
                const code = countries[feature.properties.ADMIN];
                const area = areas.get(code);
                if (!area) return;
                layers.set(code, layer);
                layer.bindTooltip(tag('span', area.name + ' · ' + area.rows.length + ' 筆'));
                layer.on('mouseover', () => layer.setStyle({ fillColor: '#277e74' }));
                layer.on('mouseout', () => layer.setStyle(style(code)));
                layer.on('click', () => { layer.closeTooltip(); choose(code); });
            }
        }).addTo(map);
        // A multipart boundary may cross the date line or include distant territories.
        // Use the largest polygon only to locate the zoom control and the selection marker.
        function primaryBounds(layer) {
            const shape = layer.feature.geometry;
            if (shape.type !== 'MultiPolygon') return layer.getBounds();
            const area = ring => Math.abs(ring.slice(1).reduce((sum, [x,y], i) =>
                sum + ring[i][0] * y - x * ring[i][1], 0));
            const main = shape.coordinates.reduce((best, p) => area(p[0]) > area(best[0]) ? p : best);
            return L.latLngBounds(main[0].map(([x,y]) => [y,x]));
        }
        function locate() {
            const layer = layers.get(active);
            if (!layer) return;
            map.fitBounds(primaryBounds(layer), { maxZoom: 6, padding: [42, 42], animate: false });
            overview = false;
        }
        zoom.addEventListener('click', locate);
        reset.addEventListener('click', showWorld);
        new ResizeObserver(() => {
            if (!canvas.clientWidth || !canvas.clientHeight) return;
            map.invalidateSize({ animate: false });
            if (overview) showWorld();
        }).observe(canvas);
        return code => {
            map.invalidateSize({ animate: false });
            const oldCode = active;
            active = code;
            if (marker) marker.remove();
            layers.get(oldCode)?.setStyle(style(oldCode));
            const layer = layers.get(active);
            zoom.disabled = !layer;
            message.hidden = !!layer;
            if (!layer) {
                message.textContent = regionName(code) + '未在這張簡圖中單獨繪出，請參閱語言名錄。';
                showWorld();
                return;
            }
            layer.setStyle(style(code)).bringToFront();
            const bounds = primaryBounds(layer);
            marker = L.circleMarker(bounds.getCenter(), {
                radius: 5, color: '#fff', weight: 2, fillColor: '#a54718',
                fillOpacity: 1, interactive: false
            }).addTo(map);
            if (!map.getBounds().contains(bounds.getCenter())) showWorld();
        };
    }

    function connectView(root, data, world) {
        const areas = indexRegions(data);
        const options = [...areas.values()].sort((a,b) => a.name.localeCompare(b.name, 'zh-Hant'));
        const panel = document.createElement('div');
        panel.className = 'geo-page wrap page-pad';
        panel.innerHTML = `
            <header class="geo-heading">
                <p class="kicker">LANGUAGE GEOGRAPHY</p>
                <h1 class="page-title">語言地理</h1>
                <p class="lead">同一個地方，能找到幾種語系？點選地圖或搜尋地區，再選一種語言查看它的親緣關係。</p>
            </header>
            <div class="geo-columns">
                <section class="geo-atlas" aria-label="互動地圖">
                    <div class="geo-toolbar">
                        <div class="geo-picker">
                            <button type="button" class="geo-trigger" aria-expanded="false" aria-controls="geo-choices"></button>
                            <div id="geo-choices" class="geo-choices" hidden>
                                <input type="search" class="geo-find-area" placeholder="中文、英文或地區代碼" aria-label="搜尋國家或地區" autocomplete="off">
                                <select size="7" class="geo-areas" aria-label="國家或地區"></select>
                                <div class="geo-confirm"><span class="geo-areas-count" role="status"></span><button type="button" class="btn solid" data-geo-confirm>查看</button></div>
                            </div>
                        </div>
                        <button type="button" class="btn" data-geo-zoom>放大選區</button>
                        <button type="button" class="btn" data-geo-reset>世界全圖</button>
                    </div>
                    <div class="geo-canvas" role="region" aria-label="世界地圖，可改用地區選單操作"></div>
                    <div class="geo-legend">
                        <span>已選地區</span><span>有關聯條目</span><span>無條目或未對應</span>
                    </div>
                    <p class="geo-map-note" role="status" hidden></p>
                    <div class="geo-features"><strong>地區特寫</strong></div>
                    <details class="geo-method">
                        <summary>怎麼讀這張地圖？</summary>
                        <p>只取 Glottolog 分類中的口語第一語言條目，不包含方言層級、手語或未分類項目。地區代碼代表資料庫的關聯，包含歷史語言；同一種語言可以連到多個地區，筆數不能直接相加。</p>
                        <p>底圖是 Natural Earth 的現代地理簡圖，並未單獨繪出所有島嶼和地區。色塊不代表語言邊界、領土主張、官方地位或使用人數。圓點只為協助找到所選區域，不是語言起源地。</p>
                        <p>資料來源：<a class="geo-source" target="_blank" rel="noopener noreferrer"></a>，依 <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a> 篩選並重整；國界取自 <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a>。</p>
                    </details>
                </section>
                <section class="geo-reader" aria-label="地區語言名錄">
                    <div class="geo-record">
                        <div><h2></h2><p class="geo-summary"></p></div>
                        <button type="button" class="btn solid geo-detail">讀地區特寫</button>
                    </div>
                    <p class="geo-scope">依 Glottolog 的地區關聯列出，含歷史語言。筆數不代表使用人口，收錄與否也不表示官方地位。</p>
                    <div class="geo-filters">
                        <input type="search" class="geo-query" aria-label="在本區搜尋語言" placeholder="語言名稱或代碼" autocomplete="off">
                        <label class="geo-family-field">
                            <select class="geo-family" aria-label="篩選語系"></select>
                        </label>
                    </div>
                    <div class="geo-results-head">
                        <span class="geo-count" role="status"></span>
                        <button type="button" class="geo-clear" hidden>清除篩選</button>
                    </div>
                    <ol class="geo-results"></ol>
                    <nav class="geo-pagination" aria-label="語言名錄分頁">
                        <button type="button" class="btn" data-geo-prev>上一頁</button>
                        <label class="geo-family-field"><select class="geo-page-number" aria-label="跳到指定頁"></select></label>
                        <button type="button" class="btn" data-geo-next>下一頁</button>
                    </nav>
                </section>
            </div>`;
        root.replaceChildren(panel);
        const find = sel => panel.querySelector(sel);
        const trigger = find('.geo-trigger'), picker = find('.geo-choices');
        const areaQuery = find('.geo-find-area'), select = find('.geo-areas');
        const search = find('.geo-query'), family = find('.geo-family');
        const detail = find('.geo-detail'), entries = find('.geo-results');
        const pageNav = find('.geo-pagination'), prev = find('[data-geo-prev]'), next = find('[data-geo-next]');
        const source = find('.geo-source');
        source.textContent = 'Glottolog ' + data.version;
        source.href = data.source;
        let current, page = 0;
        const updateMap = createMap(panel, world, areas, data.countries, code => choose(code));
        function showResults() {
            const q = normalize(search.value);
            const all = current.rows.filter(row =>
                (!family.value || row.family === family.value) && (!q || row.key.includes(q)));
            const start = page * pageSize;
            const count = all.length;
            const matched = all.slice(start, start + pageSize);
            find('.geo-clear').hidden = !(search.value || family.value);
            find('.geo-count').textContent = count
                ? '第 ' + (start + 1) + '–' + (start + matched.length) + ' 筆，共 ' + count + ' 筆'
                : '沒有符合的條目';
            pageNav.hidden = count <= pageSize;
            prev.disabled = page === 0;
            next.disabled = start + pageSize >= count;
            const totalPages = Math.ceil(count / pageSize);
            const selector = find('.geo-page-number');
            if (selector.options.length !== totalPages) {
                selector.replaceChildren(...Array.from({ length: totalPages }, (_, n) =>
                    new Option((n + 1) + ' / ' + totalPages, String(n))));
            }
            selector.value = String(page);
            entries.replaceChildren();
            if (!count) entries.append(tag('li', current.rows.length ? '請換個關鍵字或清除語系篩選。' : '這份索引未列出關聯語言，不代表當地無人使用語言。', 'geo-empty'));
            for (const row of matched) {
                const item = document.createElement('li');
                const link = document.createElement('a');
                const other = row.id === 'amis1246' ? 'taga1270' : 'amis1246';
                link.href = '#families/' + row.id + '/' + other;
                const title = tag('span', '', 'geo-lang-title');
                title.append(tag('strong', row.zh || row.name));
                title.append(tag('small', [row.zh && row.name, row.iso || row.id].filter(Boolean).join(' · ')));
                link.append(title, tag('span', row.label, 'geo-family-label'));
                item.append(link);
                entries.append(item);
            }
        }
        function resetPage() { page = 0; showResults(); }
        function fillPicker() {
            const q = normalize(areaQuery.value);
            const found = options.filter(a => !q || a.key.includes(q));
            select.replaceChildren(...found.map(a =>
                new Option(a.name + ' · ' + a.code + '（' + a.rows.length + '）', a.code)));
            select.value = found.some(a => a.code === current.code) && !q
                ? current.code : found.find(a => a.code.toLowerCase() === q)?.code || found[0]?.code || '';
            find('[data-geo-confirm]').disabled = !found.length;
            find('.geo-areas-count').textContent = found.length
                ? '共 ' + found.length + ' 個地區' : '找不到地區，請更換關鍵字。';
        }
        function closePicker(focus = false) {
            picker.hidden = true;
            trigger.setAttribute('aria-expanded', 'false');
            if (focus) trigger.focus({ preventScroll: true });
        }
        function choose(code, replace = true) {
            closePicker();
            current = areas.get(code) || areas.get('TW');
            if (replace) history.replaceState(history.state, '', '#geography/' + current.code);
            trigger.textContent = current.name + ' · ' + current.code;
            trigger.setAttribute('aria-label', '選擇國家或地區，目前為' + current.name);
            find('.geo-record h2').textContent = current.name;
            const isolates = current.groups.get('isolate')?.count || 0;
            const totalFamilies = current.groups.size - Number(Boolean(isolates));
            find('.geo-summary').textContent = current.rows.length + ' 筆語言條目 · ' + totalFamilies + ' 個語系' +
                (isolates ? ' · 另有 ' + isolates + ' 筆孤立語' : '');
            detail.hidden = !featured.includes(current.code);
            search.value = '';
            family.replaceChildren(new Option('全部語系', ''));
            for (const [id, g] of [...current.groups].sort((a,b) => b[1].count - a[1].count)) {
                family.add(new Option(g.label + '（' + g.count + '）', id));
            }
            resetPage();
            updateMap(current.code);
        }
        trigger.addEventListener('click', () => {
            if (!picker.hidden) return closePicker();
            areaQuery.value = '';
            picker.hidden = false;
            trigger.setAttribute('aria-expanded', 'true');
            fillPicker();
            areaQuery.focus({ preventScroll: true });
        });
        areaQuery.addEventListener('input', fillPicker);
        function confirmArea() {
            if (!select.value) return;
            choose(select.value);
            trigger.focus({ preventScroll: true });
        }
        areaQuery.addEventListener('keydown', event => {
            if (event.key === 'Enter' && !event.isComposing) confirmArea();
            if (event.key === 'ArrowDown') { event.preventDefault(); select.focus(); }
        });
        select.addEventListener('click', event => {
            if (event.target.tagName === 'OPTION') confirmArea();
        });
        find('[data-geo-confirm]').addEventListener('click', confirmArea);
        select.addEventListener('keydown', e => {
            if (e.key === 'Enter') { e.preventDefault(); confirmArea(); }
        });
        picker.addEventListener('keydown', e => {
            if (e.key === 'Escape') closePicker(true);
        });
        panel.addEventListener('pointerdown', e => {
            if (!e.target.closest('.geo-picker')) closePicker();
        });
        find('.geo-picker').addEventListener('focusout', e => {
            if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) closePicker();
        });
        detail.addEventListener('click', () => window.openLangDetail(current.code));
        for (const code of featured) {
            const shortcut = tag('button', regionName(code), 'btn');
            shortcut.type = 'button';
            shortcut.addEventListener('click', () => { choose(code); window.openLangDetail(code); });
            find('.geo-features').append(shortcut);
        }
        search.addEventListener('input', resetPage);
        family.addEventListener('change', resetPage);
        find('.geo-clear').addEventListener('click', () => {
            search.value = family.value = '';
            resetPage();
            search.focus({ preventScroll: true });
        });
        function turn(delta) {
            page += delta;
            showResults();
            find('.geo-filters').scrollIntoView({ block: 'start', behavior: 'instant' });
            entries.querySelector('a')?.focus({ preventScroll: true });
        }
        prev.addEventListener('click', () => turn(-1));
        next.addEventListener('click', () => turn(1));
        find('.geo-page-number').addEventListener('change', e => turn(Number(e.target.value) - page));
        return {
            panel,
            show(code) {
                if (current?.code !== code) return choose(code, false);
                // Coming back from the family comparison should retain filters and page.
                closePicker();
                updateMap(code);
            }
        };
    }

    window.renderGeography = async function(root, parts = []) {
        let view = views.get(root);
        const code = String(parts[0] || 'TW').toUpperCase();
        if (!view || (view.panel && view.panel.parentNode !== root)) {
            view = {};
            views.set(root, view);
            view.ready = Promise.all([
                window.getGenealogy(),
                fetch('data/countries.geojson').then(r => r.ok ? r.json() : null).catch(() => null)
            ]).then(([data, world]) => Object.assign(view, connectView(root, data, world)));
        }
        view.code = code;
        try {
            await view.ready;
            if (view.code === code) view.show(code);
        } catch (error) {
            views.delete(root);
            throw error;
        }
    };
})();
