(() => {
    'use strict';

    // Display labels only. Keep Glottocodes as keys, including when a local name
    // does not map one-to-one to Glottolog's language-level records.
    const names = window.langZh = {
        amis1246:'阿美語', saki1247:'撒奇萊雅語', atay1247:'泰雅語', taro1264:'賽德克語',
        bunu1267:'布農語', paiw1248:'排灣語', ruka1240:'魯凱語', puyu1239:'卑南語', thao1240:'邵語',
        tsou1248:'鄒語', saar1237:'拉阿魯哇語', kana1286:'卡那卡那富語', kava1241:'噶瑪蘭語',
        yami1254:'達悟語（雅美語）', sais1237:'賽夏語', kulo1237:'巴宰－噶哈巫語', kulo1238:'龜崙語',
        sira1267:'西拉雅語群條目', basa1287:'巴賽語', keta1243:'凱達格蘭語', papo1239:'巴布拉－洪雅語',
        babu1240:'巴布薩語', yila1234:'宜蘭克里奧爾語', ivat1242:'伊巴雅特語', ibat1238:'伊巴丹語',
        taga1270:'他加祿語', fili1244:'菲律賓語', cebu1242:'宿霧語', ilok1237:'伊洛卡諾語',
        hili1240:'希利蓋農語', indo1316:'標準印尼語', stan1306:'標準馬來語', java1254:'爪哇語',
        sund1252:'巽他語', bali1278:'峇里語', plat1254:'高地馬達加斯加語', hawa1245:'夏威夷語',
        maor1246:'紐西蘭毛利語', fiji1243:'斐濟語', samo1305:'薩摩亞語', yape1248:'雅浦語',
        mand1415:'官話（華語）', minn1241:'閩南語', yuec1235:'粵語', hakk1236:'客語', wuch1236:'吳語',
        xian1251:'湘語', ganc1239:'贛語', jiny1235:'晉語', huiz1242:'徽語', mind1253:'閩東語',
        minb1236:'閩北語', oldc1244:'上古漢語', midd1344:'中古漢語', lite1248:'文言（古典漢語）',
        nucl1643:'日語', oldj1239:'上代日語', cent2126:'沖繩語（中部）', kore1280:'韓語',
        ainu1240:'北海道阿伊努語', halh1238:'喀爾喀蒙古語', peri1253:'周邊蒙古語', manc1252:'滿語',
        tibe1272:'藏語', nucl1310:'緬甸語', dzon1239:'宗喀語', naxi1245:'納西語', lisu1250:'傈僳語',
        sich1238:'四川彝語', hmon1333:'白苗語', thai1261:'泰語', laoo1244:'寮語', viet1252:'越南語',
        cent1989:'中部高棉語', nort2741:'東北泰語', taid1247:'黑泰語', yong1276:'邕北壯語',
        stan1293:'英語', olde1238:'古英語', midd1317:'中古英語', stan1295:'德語', dutc1256:'荷蘭語',
        scot1243:'低地蘇格蘭語', oldn1244:'古諾斯語', goth1244:'哥德語', swed1254:'瑞典語',
        dani1285:'丹麥語', norw1258:'挪威語', icel1247:'冰島語', faro1244:'法羅語', afri1274:'南非荷蘭語',
        stan1290:'法語', lati1261:'拉丁語', ital1282:'義大利語', stan1288:'西班牙語', port1283:'葡萄牙語',
        stan1289:'加泰隆尼亞語', gali1258:'加利西亞語', roma1327:'羅馬尼亞語', wels1247:'威爾斯語',
        iris1253:'愛爾蘭語', scot1245:'蘇格蘭蓋爾語', bret1244:'布列塔尼語', basq1248:'巴斯克語',
        russ1263:'俄語', ukra1253:'烏克蘭語', poli1260:'波蘭語', czec1258:'捷克語', slov1269:'斯洛伐克語',
        slov1268:'斯洛維尼亞語', bulg1262:'保加利亞語', mace1250:'馬其頓語', lith1251:'立陶宛語',
        latv1249:'拉脫維亞語', finn1318:'芬蘭語', hung1274:'匈牙利語', esto1258:'愛沙尼亞語',
        mode1248:'現代希臘語', anci1242:'古希臘語（伊奧尼亞－阿提卡）', nucl1235:'東亞美尼亞語',
        nucl1302:'喬治亞語', hitt1242:'赫梯語', nucl1301:'土耳其語', nort2697:'北亞塞拜然語',
        uigh1240:'維吾爾語', kaza1248:'哈薩克語', nort2690:'北烏茲別克語', kirg1245:'吉爾吉斯語',
        hind1269:'印地語', urdu1245:'烏爾都語', sans1269:'梵語', pali1273:'巴利語', beng1280:'孟加拉語',
        nepa1254:'尼泊爾語', panj1256:'東旁遮普語', mara1378:'馬拉地語', guja1252:'古吉拉特語',
        tami1289:'泰米爾語', telu1262:'泰盧固語', nucl1305:'卡納達語', mala1464:'馬拉雅拉姆語',
        sinh1246:'僧伽羅語', kash1277:'喀什米爾語', west2369:'伊朗波斯語', dari1249:'達利語',
        nort2641:'北庫德語', nort2646:'北普什圖語', stan1318:'標準阿拉伯語', egyp1253:'埃及阿拉伯語',
        nort3139:'黎凡特阿拉伯語', hebr1245:'現代希伯來語', anci1244:'古希伯來語', impe1235:'帝國亞蘭語',
        clas1252:'古典敘利亞語', akka1240:'阿卡德語', sume1241:'蘇美語', egyp1246:'古埃及語',
        copt1239:'科普特語', amha1245:'阿姆哈拉語', tigr1271:'提格利尼亞語', soma1255:'索馬利語',
        haus1257:'豪薩語', swah1253:'斯瓦希里語', yoru1245:'約魯巴語', nucl1417:'伊博語', zulu1248:'祖魯語',
        xhos1239:'科薩語', kiny1244:'盧安達語', cher1273:'切羅基語', nava1243:'納瓦霍語',
        clas1250:'古典納瓦特爾語', yuca1254:'猶加敦馬雅語', cusc1236:'庫斯科克丘亞語', para1311:'巴拉圭瓜拉尼語'
    };
    const groups = window.familyZh = {
        aust1307:'南島語系', east2493:'東臺灣南島語群', cent2103:'中部東臺灣語群', nort2900:'北部東臺灣語群',
        west2572:'西部平原南島語群', nort2899:'西北臺灣語群', tsou1250:'鄒語群', atay1246:'泰雅語群',
        kana1292:'卡那卡那富－拉阿魯哇語群', mala1545:'馬來－玻里尼西亞語族', bata1315:'巴丹語群',
        yami1257:'達悟－伊巴雅特語群', grea1284:'大中部菲律賓語群', cent2246:'中部菲律賓語群',
        taga1280:'他加祿語群', taga1269:'他加祿－菲律賓語群', mala1554:'馬來－占語群',
        mala1538:'馬來語群', nucl1806:'核心馬來語群', stan1327:'標準馬來－印尼語群',
        east2712:'東部馬來－玻里尼西亞語群', ocea1241:'大洋洲語群', poly1242:'玻里尼西亞語群',
        nucl1485:'核心玻里尼西亞語群', east2449:'東玻里尼西亞語群', east2896:'東玻里尼西亞近支',
        sino1245:'漢藏語系', sini1245:'漢語族', minn1248:'閩語群', coas1318:'沿海閩語群',
        sout3421:'閩南－莆仙語群', sout3424:'閩南語群', clas1255:'古典至現代漢語群', midd1354:'中古至現代漢語群',
        nort3155:'北方漢語群', mand1471:'官話群', yuep1234:'粵語－平話群', sout3432:'南部粵語－平話群',
        wuhu1234:'吳－徽語群', wuic1234:'吳語群', bodi1256:'藏語支', bodi1257:'藏語群',
        japo1237:'日本語系', japa1256:'日語支', hons1234:'本州語群', japa1258:'日本－臺灣日語群',
        ryuk1243:'琉球語支', nort3255:'北琉球語群', okin1244:'沖繩語群', kore1284:'韓語系', ainu1252:'阿伊努語系',
        aust1305:'南亞語系', viet1250:'越語支', viet1251:'越－芒語群', khme1253:'高棉語支',
        taik1256:'壯侗語系', kamt1241:'侗台語族', daic1237:'台語支', sout3184:'西南台語群', laot1235:'寮－泰語群',
        hmon1336:'苗瑤語系', mong1349:'蒙古－契丹語系', mong1329:'蒙古語族', tung1282:'通古斯語系',
        turk1311:'突厥語系', drav1251:'達羅毗荼語系', sout3133:'南達羅毗荼語族', ural1272:'烏拉語系',
        finn1317:'芬蘭語支', hung1287:'匈牙利語支', kart1248:'南高加索語系', nakh1245:'東北高加索語系',
        indo1319:'印歐語系', clas1257:'古典印歐語群', germ1287:'日耳曼語族', nort3152:'西北日耳曼語群',
        west2793:'西日耳曼語支', high1289:'高地德語群', nort3175:'北海日耳曼語群', angl1264:'英語－弗里斯蘭語群',
        angl1265:'英語支', merc1242:'中古至現代英語群', ital1284:'義大利語族', lati1262:'拉丁－法利斯克語群',
        lati1263:'拉丁語支', impe1234:'帝國拉丁語群', roma1334:'羅曼語族', ital1285:'義大利－西部羅曼語群',
        west2813:'西部羅曼語群', balt1263:'波羅的－斯拉夫語族', slav1255:'斯拉夫語族', east1426:'東斯拉夫語支',
        indo1320:'印度－伊朗語族', indo1321:'印度－雅利安語支', hind1270:'印度斯坦語群',
        afro1255:'亞非語系', semi1276:'閃米特語族', west2786:'西閃語群', cent2236:'中部閃語群',
        arab1395:'阿拉伯語群', hebr1246:'希伯來語群', cana1267:'迦南語群', atla1278:'大西洋－剛果語系',
        mand1469:'曼德語系', nilo1247:'尼羅語系', cent2225:'中蘇丹語系', algi1248:'阿爾吉克語系',
        maya1287:'馬雅語系', utoa1244:'猶他－阿茲特克語系', quec1387:'克丘亞語系', tupi1275:'圖皮語系',
        araw1281:'阿拉瓦克語系', chib1249:'奇布查語系', siou1252:'蘇語系', eski1264:'愛斯基摩－阿留申語系',
        otom1299:'歐托－曼格語系', pama1250:'帕馬－紐干語系', nucl1709:'核心跨新幾內亞語系'
    };
    const aliases = {
        mand1415:'國語 普通話 現代標準漢語 中文 華語 漢語', minn1241:'臺灣台語 臺灣閩南語 台語 福建話 Hokkien Taiwanese',
        yuec1235:'廣東話 廣州話 Cantonese', hakk1236:'客家話 客家語 Hakka', stan1293:'英文 English',
        nucl1643:'日文 日本語', kore1280:'韓文 朝鮮語 韓國語 한국어', stan1295:'德文 Deutsch', stan1290:'法文 Français',
        thai1261:'泰文 ภาษาไทย', viet1252:'越南文 越語 TiếngViệt', stan1318:'阿拉伯文 阿語 العربية', stan1288:'西班牙文 西語 español',
        port1283:'葡萄牙文 葡語 português', russ1263:'俄文 русский', ital1282:'義大利文 意大利語 italiano',
        urdu1245:'烏都語 اردو', hebr1245:'希伯來文 עברית', indo1316:'印尼文 印度尼西亞語 BahasaIndonesia',
        saki1247:'撒奇萊雅 Sakiraya', amis1246:'Pangcah 阿美族', kava1241:'葛瑪蘭 噶瑪蘭',
        yami1254:'雅美 達悟 Tao 蘭嶼', taro1264:'太魯閣 德路固 Truku Taroko', taga1270:'他加洛 他加祿 塔加洛',
        saar1237:'沙阿魯阿 拉阿魯哇 Hla’alua', sira1267:'西拉雅 Siraya', kulo1237:'噶哈巫 Pazih Kaxabu',
        cent1989:'柬埔寨語', laoo1244:'老撾語', west2369:'波斯文 Farsi فارسی', hind1269:'印地文 Hindi हिन्दी',
        tami1289:'坦米爾語', swah1253:'史瓦希里語', sume1241:'蘇美爾語', cent2126:'琉球語 沖繩話'
    };
    const cases = [
        ['amis1246','taga1270','臺灣與菲律賓','隔著海，交會在哪裡？','從阿美語往上讀，會經過東臺灣南島語群；他加祿語則沿馬來－玻里尼西亞語族往上走。兩條路在南島語系交會。分類樹本身不能證明哪一群人先渡海，也不表示現代阿美語是他加祿語的祖先。'],
        ['amis1246','saki1247','臺灣東部','近鄰的分支','阿美語與撒奇萊雅語在這份分類裡共享較下層的分群。試把右側換成噶瑪蘭語，看看交會點怎麼改變。分類上的親近不等於今日一定能互通，也不替社群決定認同。'],
        ['yami1254','ivat1242','蘭嶼與巴丹群島','海峽兩岸的近鄰','蘭嶼的達悟語和巴丹群島的伊巴雅特語都在巴丹語群內。把右方換成同在臺灣的阿美語，交會點會上移。國界和語言親緣的分界，回答的是不同問題。'],
        ['minn1241','hakk1236','閩南語與客語','語言和地方變體','兩條路徑在漢語族內交會。這裡比較的是閩南語與客語的語言層級，不能把分支長度當成臺灣各地腔調的差距。若要深入，下一步是比較同源詞和規律音對應。'],
        ['nucl1643','kore1280','日語與韓語','共用過漢字，是否同源？','日語與韓語都曾大量使用漢字，這份分類卻沒有把兩者歸到同一個已確立的語系。書寫史上的接觸和語言的共同繼承，需要不同證據。'],
        ['stan1293','stan1295','英語與德語','同屬哪個日耳曼分支？','英語、德語同屬西日耳曼語支。試把右邊換成法語：雖然英語借入不少法語詞，兩者在分類樹上的交會點卻更靠近根部。'],
        ['hind1269','urdu1245','印地語與烏爾都語','文字不同，語言仍可近親','標準印地語主要用天城文，標準烏爾都語主要使用波斯－阿拉伯文字傳統。兩者卻同列於印度斯坦語群，說明字形相似度不能拿來衡量語言親緣。'],
        ['basq1248','stan1288','巴斯克語與西班牙語','什麼是孤立語言？','巴斯克語在本版沒有已確立的上層語系。這不表示它沒有歷史、沒有變體，或未曾接觸西班牙語；它只說明目前缺乏能在此分類中建立親緣的證據。']
    ];

    const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
    const fold = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').normalize('NFC')
        .toLowerCase().replace(/台/g,'臺').replace(/[\s·.－–\-()（）]/g,'');
    const label = (id, data) => names[id] || groups[id] || (data.languages[id] || data.families[id])[0];
    const route = (a,b) => '#families/' + a + '/' + b;
    const database = 'https://glottolog.org/resource/languoid/id/';
    const cache = new WeakMap();

    function buildIndex(data) {
        if (cache.has(data)) return cache.get(data);
        const families = new Map();
        const rows = Object.entries(data.languages).map(([id,[name,iso,parent,countries]]) => {
            const path = [], seen = new Set();
            for (let key = parent; key; key = data.families[key][1]) {
                if (seen.has(key) || !Object.hasOwn(data.families, key)) throw new Error('Invalid family path: ' + id);
                seen.add(key);
                path.unshift(key);
            }
            const top = path[0];
            if (top) families.set(top, (families.get(top) || 0) + 1);
            const taiwan = countries.split(';').includes('TW');
            const terms = [names[id], name, iso, id, ...(aliases[id] || '').split(' ')].filter(Boolean).map(fold);
            const lineage = path.map(key => [groups[key] || '', data.families[key][0], key].map(fold).join('|')).join('|');
            return { id, name, iso, path, top, terms, lineage, taiwan };
        });
        rows.sort((a,b) => Number(Boolean(names[b.id])) - Number(Boolean(names[a.id])) || a.name.localeCompare(b.name,'en'));
        const index = {rows, families, byId:new Map(rows.map(row => [row.id,row]))};
        cache.set(data,index);
        return index;
    }

    function lookup(index, query, filter, otherId, selectedId) {
        const terms = query.trim().split(/\s+/).map(fold).filter(Boolean);
        const results = [[],[],[],[]];
        for (const row of index.rows) {
            if (row.id === otherId || (filter === 'tw' && !row.taiwan) || (filter && filter !== 'tw' && row.top !== filter)) continue;
            if (!terms.length) {
                results[row.id === selectedId ? 0 : row.taiwan ? 1 : 2].push(row);
                continue;
            }
            let rank = 0;
            for (const term of terms) {
                const hit = row.terms.includes(term) ? 0 : row.terms.some(t => t.startsWith(term)) ? 1 :
                    row.terms.some(t => t.includes(term)) ? 2 : row.lineage.includes(term) ? 3 : -1;
                if (hit < 0) { rank = -1; break; }
                rank = Math.max(rank, hit);
            }
            if (rank >= 0) results[rank].push(row);
        }
        return results.flat();
    }

    function compare(a,b) {
        let length = 0;
        while (length < a.path.length && a.path[length] === b.path[length]) length++;
        return { common:a.path.slice(0,length), left:a.path.slice(length), right:b.path.slice(length) };
    }

    function picker(row,side,data,other) {
        const id = 'family-' + side;
        const filterName = other.top ? label(other.top,data) : '';
        return `<div class="fam-picker">
            <label for="${id}">${side === 0 ? '語言一' : '語言二'}</label>
            <div class="fam-input"><input id="${id}" type="search" value="${esc(label(row.id,data))}"
                role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="${id}-results"
                autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜尋語言或語系">
                <span aria-hidden="true">${esc(row.iso || row.id)}</span></div>
            <div class="fam-search-pop" hidden>
                <div class="fam-tools"><button type="button" data-subset="" aria-pressed="true">全部</button>
                <button type="button" data-subset="tw" aria-pressed="false">臺灣</button>
                ${other.top ? `<button type="button" data-subset="${other.top}" aria-pressed="false">限${esc(filterName)}</button>` : ''}</div>
                <div class="fam-tally" role="status"></div>
                <div id="${id}-results" role="listbox" aria-label="語言搜尋結果" class="fam-results"></div>
                <button type="button" class="fam-more">顯示更多結果</button>
            </div>
        </div>`;
    }

    function bindPicker(el,row,other,side,index,data) {
        const input = el.querySelector('input'), popup = el.querySelector('.fam-search-pop');
        const list = el.querySelector('[role=listbox]'), more = el.querySelector('.fam-more');
        const tally = el.querySelector('.fam-tally'), filters = el.querySelectorAll('[data-subset]');
        const current = label(row.id,data);
        let subset = '', active = -1, matches = [], count = 30;

        function highlight(i) {
            if (active >= 0) list.children[active]?.setAttribute('aria-selected','false');
            active = i;
            const chosen = list.children[i];
            if (!chosen) { input.removeAttribute('aria-activedescendant'); return; }
            chosen.setAttribute('aria-selected','true');
            input.setAttribute('aria-activedescendant',chosen.id);
            if (chosen.offsetTop < list.scrollTop) list.scrollTop = chosen.offsetTop;
            if (chosen.offsetTop + chosen.offsetHeight > list.scrollTop + list.clientHeight) {
                list.scrollTop = chosen.offsetTop + chosen.offsetHeight - list.clientHeight;
            }
        }
        function showMatches(append = false) {
            const start = append ? list.children.length : 0;
            if (!append) {
                highlight(-1);
                count = 30;
                matches = lookup(index,input.value,subset,other.id,row.id);
                list.replaceChildren();
                list.scrollTop = 0;
            }
            list.insertAdjacentHTML('beforeend',matches.slice(start,count).map((item,i) =>
                `<div id="${input.id}-option-${start+i}" role="option" aria-selected="false" data-code="${item.id}">
                    <span><strong>${esc(label(item.id,data))}</strong>${names[item.id] ? ' · ' + esc(item.name) : ''}</span>
                    <small>${esc(item.iso || item.id)} · ${esc(item.top ? label(item.top,data) : '孤立語言')}</small>
                </div>`).join(''));
            more.hidden = matches.length <= count;
            tally.textContent = matches.length ? `共 ${matches.length.toLocaleString('zh-TW')} 筆，已列 ${list.children.length} 筆` :
                '沒有可選的語言。試試英文名稱或代碼，或移除篩選。';
            if (!append && input.value.trim() && matches.length) highlight(0);
        }
        function open(filter = '') {
            subset = filter;
            filters.forEach(btn => btn.setAttribute('aria-pressed',String(btn.dataset.subset === subset)));
            input.value = '';
            el.classList.add('searching');
            popup.hidden = false;
            input.setAttribute('aria-expanded','true');
            showMatches();
        }
        function close() {
            popup.hidden = true;
            input.value = current;
            input.setAttribute('aria-expanded','false');
            input.removeAttribute('aria-activedescendant');
            el.classList.remove('searching');
        }
        function select(id) {
            if (!index.byId.has(id) || id === other.id) return;
            close();
            input.blur();
            if (id !== row.id) location.hash = side ? route(other.id,id) : route(id,other.id);
        }
        function addPage() {
            count += 30;
            showMatches(true);
        }
        filters.forEach(btn => btn.addEventListener('click',() => {
            subset = btn.dataset.subset;
            filters.forEach(tab => tab.setAttribute('aria-pressed',String(tab === btn)));
            showMatches();
            input.focus({preventScroll:true});
        }));
        input.addEventListener('focus',() => { if (popup.hidden) open(); });
        input.addEventListener('click',() => { if (popup.hidden) open(); });
        input.addEventListener('input',event => { if (!event.isComposing) showMatches(); });
        input.addEventListener('compositionend',() => showMatches());
        el.addEventListener('focusout',event => { if (!el.contains(event.relatedTarget)) close(); });
        el.addEventListener('keydown',event => {
            if (event.isComposing || event.keyCode === 229) return;
            if (event.key === 'Escape') { close(); input.blur(); event.preventDefault(); return; }
            if (event.target !== input) return;
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                if (popup.hidden) open();
                if (!matches.length) return;
                if (event.key === 'ArrowDown' && active === count-1 && matches.length > count) addPage();
                highlight(event.key === 'ArrowDown' ? Math.min(active+1,list.children.length-1) : Math.max(active-1,0));
            } else if (event.key === 'Enter' && !popup.hidden && active >= 0) {
                event.preventDefault(); select(matches[active].id);
            }
        });
        // Prevent the list from closing on pointerdown before the click is delivered.
        popup.addEventListener('mousedown',event => event.preventDefault());
        list.addEventListener('click',event => {
            const option = event.target.closest('[data-code]');
            if (option) select(option.dataset.code);
        });
        more.addEventListener('click',() => {
            const firstNew = list.children.length;
            addPage();
            input.focus({preventScroll:true}); highlight(firstNew);
        });
        return filter => { input.focus(); open(filter); };
    }

    function renderTree(a,b,tree,data,full) {
        const commonId = tree.common.at(-1);
        const groupLabel = id => `<span>${esc(label(id,data))}</span>${groups[id] ? `<small lang="en">${esc(data.families[id][0])}</small>` : ''}`;
        function path(ids,common,side) {
            const shown = full || ids.length <= 2 ? ids : ids.filter((id,i) => i === 0 || (i === ids.length-1 && common) ||
                (i === ids.length-1 && ids.length < 4 && groups[id]));
            return ids.flatMap((id,i) => {
                if (shown.includes(id)) {
                    const focus = common && id === commonId;
                    return [`<li class="fam-branch-node${focus ? ' fam-focus' : ''}">
                        ${focus ? '<span class="fam-badge">最近共同分類</span>' : ''}
                        <a href="${database + id}" target="_blank" rel="noopener noreferrer">${groupLabel(id)}</a></li>`];
                }
                if (i && !shown.includes(ids[i-1])) return [];
                const end = ids.findIndex((k,j) => j > i && shown.includes(k));
                const hidden = (end === -1 ? ids.length : end) - i;
                return [`<li><button type="button" class="fam-gap" data-expand="${side}" aria-label="展開省略的 ${hidden} 個分類節點">另有 ${hidden} 層</button></li>`];
            }).join('');
        }
        function branch(row,ids,side) {
            return `<ol class="fam-branch" aria-label="${esc(label(row.id,data))}的分支">
                ${path(ids,false,side)}
                ${!row.top ? '<li class="fam-isolate">孤立語言，無上層分類</li>' : ''}
                <li class="fam-leaf"><a href="${database + row.id}" target="_blank" rel="noopener noreferrer">
                    <strong>${esc(label(row.id,data))}</strong>
                    <small>${names[row.id] ? esc(row.name) + ' · ' : ''}${esc(row.iso || row.id)}</small>
                </a></li>
            </ol>`;
        }
        return `${commonId ? `<ol class="fam-stem" aria-label="共同分類路徑">${path(tree.common,true,'stem')}</ol>` :
            '<p class="fam-no-common">本版未列出共同分類，兩條路徑分開呈現。</p>'}
            <div class="fam-branches${commonId ? ' connected' : ''}">
            ${branch(a,tree.left,'left')}${branch(b,tree.right,'right')}</div>`;
    }

    const tickets = new WeakMap();
    window.renderFamilies = async function(root, parts = []) {
        const ticket = {};
        tickets.set(root,ticket);
        const loading = document.createElement('p');
        loading.className = 'lead';
        loading.textContent = '正在整理語言分類…';
        root.replaceChildren(loading);
        let data,index;
        try {
            data = await window.getGenealogy();
            index = buildIndex(data);
        } catch (error) {
            if (tickets.get(root) !== ticket || !loading.isConnected) return;
            loading.textContent = '語言資料暫時無法讀取，請檢查網路後重新整理。';
            return;
        }
        if (tickets.get(root) !== ticket || !root.contains(loading)) return;
        const a = index.byId.get(parts[0]) || index.byId.get('amis1246');
        const b = parts[1] !== a.id && index.byId.get(parts[1]) ||
            index.byId.get(a.id === 'taga1270' ? 'amis1246' : 'taga1270');
        const tree = compare(a,b);
        const same = tree.common.at(-1);
        const story = cases.find(([x,y]) => (x === a.id && y === b.id) || (x === b.id && y === a.id));
        const cleanPair = parts.length < 3 && (!parts[0] || parts[0] === a.id) && (!parts[1] || parts[1] === b.id);
        const notices = [];
        if (!cleanPair) notices.push('連結含有不存在或重複的語言，已補入可比較的項目。');
        if ([a.id,b.id].includes('taro1264')) notices.push('本索引收錄 Seediq 這一層，搜尋太魯閣語會導向此條目。臺灣族語教材另列太魯閣語與賽德克語。');
        if ([a.id,b.id].includes('minn1241')) notices.push('「臺灣台語」是搜尋別名，樹上顯示的是較廣的閩南語條目。');
        root.innerHTML = `<div class="fam-page">
            <p class="kicker">語言親緣 · GLOTTOLOG ${esc(data.version)}</p>
            <h1 class="page-title">兩種語言，在哪裡分家？</h1>
            <p class="lead">從 ${index.rows.length.toLocaleString('zh-TW')} 筆語言中選兩種，沿分類樹尋找共同分支。你也可以直接試讀下方的臺灣與世界案例。</p>
            <section class="fam-compare" aria-label="選擇兩種語言">
                <div class="fam-fields">
                    ${picker(a,0,data,b)}
                    <a class="fam-swap" href="${route(b.id,a.id)}" aria-label="對調兩種語言">對調</a>
                    ${picker(b,1,data,a)}
                </div>
                <p class="fam-hint">可用常見中文名、英文名、語系、ISO 三碼或 Glottocode 搜尋。使用上下鍵選取，按 Enter 確認。</p>
                ${notices.map(t => '<p class="fam-notice">' + t + '</p>').join('')}
            </section>
            <section class="fam-figure" aria-label="語言親緣分叉圖">
                <div class="fam-fighead">
                    <span>語言分類樹</span>
                    <button class="fam-detail" type="button" aria-controls="fam-tree" aria-expanded="false">展開完整路徑</button>
                </div>
                <div class="fam-graphic" id="fam-tree"></div>
                <p class="fam-note">從上往下讀，點節點可查原始資料。分支長度不代表年代或語言差距；這張圖不追蹤文字的傳播。</p>
            </section>
            <section class="fam-reading">
                <div>
                    <p class="kicker">${story ? esc(story[2]) : '怎麼讀這棵樹'}</p>
                    <h2>${story ? esc(story[3]) : same ? '最近的共同分類是' + esc(label(same,data)) : '沒有共同節點，代表什麼？'}</h2>
                </div>
                <div><p>${story ? esc(story[4]) : same ?
                    '兩條分類路徑最後重疊在「' + esc(label(same,data)) + '」。這是目前資料採用的分群，不是有錄音或文字紀錄的祖語，也不表示一方由另一方直接演變而來。' :
                    '這份分類沒有提供已確立的共同上層節點。這不等於證明兩語從未接觸，也不表示更早的親緣絕無可能。孤立語言也有自己的歷史與社群。'}</p>
                    <a href="#lesson/${same ? 'sound-correspondence' : 'contact'}">${same ? '延伸課程：用規律音對應檢驗親緣' : '延伸課程：借詞與語言接觸'}</a>
                </div>
            </section>
            <section class="fam-related" aria-label="查找同一語系的其他語言">
                ${[a,b].map((row,i) => {
                    if (!row.top) return '';
                    const count = index.families.get(row.top);
                    return `<button class="btn" type="button" data-related="${i}">保留${esc(label(row.id,data))}，從${esc(label(row.top,data))}另選一種（${(count-1).toLocaleString('zh-TW')}）</button>`;
                }).join('')}
            </section>
            <section class="fam-cases"><h2>換一組語言看看</h2>
                <div>${cases.map(([x,y,title]) => `<a href="${route(x,y)}"${story && story[0] === x && story[1] === y ? ' aria-current="true"' : ''}>
                    <strong>${esc(title)}</strong><span>${esc(label(x,data))} ／ ${esc(label(y,data))}</span>
                </a>`).join('')}</div>
            </section>
            <details class="fam-sources"><summary>收錄範圍、分類限制與資料來源</summary>
                <p>Hammarström, Forkel, Haspelmath &amp; Bank (2026). Glottolog ${esc(data.version)}.
                <a href="${esc(data.source)}" target="_blank" rel="noopener noreferrer">CLDF · DOI ${esc(data.source.replace('https://doi.org/',''))}</a>，
                <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>。</p>
                <p>本站擷取 Spoken_L1_Language 類別（包含部分歷史語言），保留語言及其上層分類，略去方言、手語及非親緣的管理容器。筆數不是全球現存語言的總數。分類可能隨研究修訂；沒有共同節點，不等於已排除所有遠古關係。</p>
                <p>中文別名、圖解和篩選由本站整理。臺灣篩選依資料的地區代碼 TW，不等同官方族群名錄；語言層級與地方名稱也未必一一對應。
                參照<a href="https://www.ilrdf.org.tw/basic/?mode=detail&amp;node=31" target="_blank" rel="noopener noreferrer">原住民族語言研究發展基金會學習詞表</a>。未翻譯的節點保留原名。</p>
            </details>
        </div>`;
        const graph = root.querySelector('.fam-graphic'), toggle = root.querySelector('.fam-detail');
        function draw(full) {
            graph.innerHTML = renderTree(a,b,tree,data,full);
            toggle.setAttribute('aria-expanded',String(full));
            toggle.textContent = full ? '收合為重點路徑' : '展開完整路徑';
        }
        draw(false);
        toggle.hidden = !graph.querySelector('[data-expand]');
        toggle.addEventListener('click',() => draw(toggle.getAttribute('aria-expanded') !== 'true'));
        graph.addEventListener('click',event => {
            if (event.target.closest('[data-expand]')) { draw(true); toggle.focus({preventScroll:true}); }
        });
        const pickers = [...root.querySelectorAll('.fam-picker')];
        const openers = pickers.map((el,i) => bindPicker(el,i ? b : a,i ? a : b,i,index,data));
        root.querySelectorAll('[data-related]').forEach(btn => btn.addEventListener('click',() => {
            const side = Number(btn.dataset.related);
            const dest = pickers[1-side];
            dest.scrollIntoView({block:'center'});
            openers[1-side]([a,b][side].top);
        }));
    };
})();
