(() => {
    'use strict';
    const $ = selector => document.querySelector(selector);
    const esc = (value = '') => String(value).replace(/[&<>"']/g, c =>
        ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
    const pad = n => String(n).padStart(2, '0');
    const data = new Map();
    function load(name) {
        if (!data.has(name)) data.set(name, fetch('data/' + name + '.json').then(async response => {
            if (!response.ok) throw new Error('HTTP ' + response.status);
            return response.json();
        }).catch(error => { data.delete(name); throw error; }));
        return data.get(name);
    }
    window.getGenealogy = () => load('genealogy');
    const key = 'worldwritesystem-study-v1';
    let state = {done: [], saved: [], revise: [], notes: {}, last: ''};
    try {
        const prior = JSON.parse(localStorage.getItem(key));
        if (prior && ['done','saved','revise'].every(k => Array.isArray(prior[k])) && prior.notes) state = prior;
    } catch { /* Private browsing can disable storage. */ }
    function save() {
        try { localStorage.setItem(key, JSON.stringify(state)); return true; }
        catch {
            if (!$('#storage-warning')) $('#main-content').insertAdjacentHTML('beforebegin', '<div id="storage-warning" role="status">瀏覽器無法儲存進度。關閉分頁前，請至「我的筆記」下載筆記。</div>');
            return false;
        }
    }
    function mark(list, id, value) {
        if (value && !list.includes(id)) list.push(id);
        if (!value && list.includes(id)) list.splice(list.indexOf(id),1);
        save();
    }
    const links = items => items.map(([path,title]) => `<a class="btn" href="#${path}">${esc(title)}</a>`).join('');
    const sources = items => `<ul class="bibliography">${items.map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a></li>`).join('')}</ul>`;
    const heading = (label, title, intro) => `<header class="section-intro"><p class="kicker">${esc(label)}</p><h1 class="page-title">${esc(title)}</h1><p class="lead">${esc(intro)}</p></header>`;
    const study = $('#study');
    const exhibits = [
        {id:'tablet', src:'tablet', title:'古巴比倫習字泥板', era:'約西元前 20 至前 16 世紀', material:'黏土 · 美索不達米亞', met:321878, script:'cuneiform', route:'cuneiform',
        prompt:'同一個星形，為什麼連寫三次？', views:[['tablet','正面'],['tablet-back','背面'],['tablet-tracing','正面摹本']],
        text:['先在每行左端找一個星狀的刻痕，再移到右端找另一組符號。把畫面換成摹本，看看哪些凹痕被抄錄者當成筆畫。','館方辨識出這是神名 Uraš 的習字板。第一個符號在這裡是限定符，提醒讀者後面是神名。第二個符號在別處可表 ib 或 ip，在這裡卻記整個名字。','翻面後可以看見類似的排列。這類泥板常由老師在正面示範，學生在背面重寫。摹本呈現的是研究者的判讀，不能用它取代原件上模糊或破損的細節。']},
        {id:'greek',src:'252475',title:'阿提卡法令殘片',era:'約西元前 4 至前 3 世紀',material:'大理石 · 希臘',met:252475,script:'greek',route:'mediterranean-alphabets',
        prompt:'缺了左右邊緣，還能讀到什麼？',
        text:['沿著最上面保存較好的幾行，找出圓形和三角形的筆畫。試著在紙上畫出你確定看得到的部分；不確定的地方先留空。','館方將殘片定為阿提卡的一份法令。殘片的形狀和刻痕是直接觀察，文書種類與斷代則是研究者比對其他材料後的判定。','不要用現代單字間距去猜缺字數。若要補全一行，需要先估計原石寬度、字距，並找出同時代法令中重複出現的固定語句。']},
        {id:'blue',src:'454662',title:'《藍色古蘭經》殘葉',era:'9 世紀後半至 10 世紀中葉',material:'金、銀與靛染羊皮紙 · 可能來自北非',met:454662,script:'arabic',route:'aramaic-branches',
        prompt:'為什麼一行文字裡，有些橫筆特別長？',
        text:['從右向左看第二、三行。比較金色橫筆的長度，再看每行在左邊停下來的位置。即使不懂阿拉伯語，也能看出抄寫者在安排版面。','館方指出，為了使各行等長，抄寫者調整了字形。這頁還省略部分用以辨別字母的點，因此有些形狀要靠詞彙與上下文辨認。','這些區別字母的點，與標短母音的符號功能不同。看見一頁早期手稿沒有附點，不能推論當時的口語也沒有那些語音差別。']},
        {id:'couplet',src:'36124',title:'梁同書行書對聯',era:'18 世紀',material:'紙本水墨 · 清代',met:36124,script:'han',route:'east-asian-writing',
        prompt:'一筆連著下一筆，字的邊界還在嗎？',
        text:['先看右聯，再看左聯。各從上往下數大字，暫時跳過邊上的小字與印記。筆畫有連帶、疏密也不一樣，你如何判斷上一個字在哪裡結束？','把兩聯的字沿水平方向配對，試著找出相對的位置。行距、字距和對聯體裁都能協助斷讀，並非每個字都靠畫出明確的方框來辨認。','行書是書體，漢字是文字系統。換成楷書排印可以保留原來的詞句，卻會失去運筆、墨色與落款位置等物件特徵。']}
    ];
    const resources = {
        'language-script': [['script/bopomofo','漢字與注音'],['geography/TW','臺灣語言名錄']],
        'sound-units': [['phonetics','發音部位與方式'],['practice/japanese','練習日文假名']],
        'vowel-strategies': [['compare/arabic/devanagari','阿拉伯文字與天城文'],['system','字形對照表']],
        'morpheme-syllable': [['script/han','漢字'],['objects/couplet','行書對聯']],
        'glyph-code': [['practice/vietnamese','練習越南文'],['script/latin','拉丁字母']],
        'phoenician-greek': [['history/mediterranean-alphabets','地中海傳播路線'],['compare/phoenician/greek','腓尼基與希臘字母']],
        'greek-latin': [['objects/greek','希臘銘文'],['compare/greek/latin','希臘與拉丁字母']],
        'brahmi-branches': [['history/brahmi-family','婆羅米文字家族'],['compare/devanagari/tamil','天城文與泰米爾文字']],
        'han-kana': [['history/east-asian-writing','東亞書寫文化圈'],['compare/han/kana','漢字與假名']],
        'hangul-design': [['script/hangul','韓文字母'],['practice/korean','練習韓文']],
        'cognate-loan': [['families/stan1293/stan1290','比較英語和法語']],
        'sound-correspondence': [['families/stan1293/lati1261','比較英語和拉丁語'],['phonetics','發音方法']],
        'reconstruction': [['families/xian1251/wuch1236','比較湘語和吳語'],['phonetics','國際音標']],
        'conditioned-change': [['phonetics','語音學基礎']], 'merger-split': [['lesson/reconstruction','重看擬音案例']],
        analogy: [['practice/features','語言特徵比較']], grammaticalization: [['lesson/morpheme-syllable','字與語素']],
        contact: [['history/vietnam','越南的多種書寫傳統'],['families/stan1293/stan1290','英語和法語的關係']],
        orthography: [['history/greek-slavic','斯拉夫文字的改造'],['practice/features','拼寫與語法']],
        'reading-evidence': [['history/egypt','解讀羅塞塔石碑'],['history/maya','解讀馬雅銘文'],['objects/tablet','原件與摹本']]
    };
    const samples = ['<em>氵</em>青','𐤀 <em>Α</em> A','<em>p</em> : f','牛 <em>beef</em>'];
    let units, lessons, scripts, stories;
    const allLessons = () => units.flatMap(u => u.lessons);
    const completed = list => list.filter(l => state.done.includes(l.id)).length;
    const resume = () => lessons.find(l => l.id === state.last && !state.done.includes(l.id)) || lessons.find(l => !state.done.includes(l.id));
    const unitBanner = (u,i) => `<div class="unit-plate u${i}" aria-hidden="true"><span>${samples[i]}</span></div>`;
    function home() {
        const next = resume();
        $('#begin').textContent = !next ? '回顧全部課程' : state.last ? '繼續第 ' + (lessons.indexOf(next)+1) + ' 課' : '開始第一課';
        $('#begin').href = next ? '#lesson/'+next.id : '#course';
        $('#path-progress').textContent = completed(lessons) ? '已通過 ' + completed(lessons) + ' / ' + lessons.length + ' 課' : '4 個單元・20 堂課';
        $('#unit-cards').innerHTML = units.map((u,i) => `
            <a class="unit-card" href="#course/${i+1}">
                ${unitBanner(u,i)}
                <div><small>單元 ${pad(i+1)} <span>${completed(u.lessons) ? completed(u.lessons) + ' / 5 已通過' : '5 堂課'}</span></small>
                <h3>${esc(u.title)}</h3><p>${esc(u.subtitle)}</p></div>
            </a>`).join('');
        $('#object-cards').innerHTML = exhibits.map(o=>`<a href="#objects/${o.id}"><img src="assets/${o.src}.webp" alt="${o.title}" loading="lazy"><b>${o.title}</b><small>${o.era}</small></a>`).join('');
    }
    const lessonLink = l => `<a class="lesson-link" href="#lesson/${l.id}"><span>${pad(lessons.indexOf(l)+1)}</span><div><strong>${esc(l.title)}</strong><small>${esc(l.term)}</small></div><small>${state.revise.includes(l.id) ? '待複習' : state.done.includes(l.id) ? '已通過' : '閱讀'}</small></a>`;
    function course(part) {
        const next = resume();
        const idx = Number(part)-1;
        const unit = units[idx];
        study.innerHTML = heading('COURSE OF STUDY',unit ? unit.title : '系統課程',unit ? unit.subtitle : '每堂課從一個問題開始。先觀察例子，再用一題新材料檢驗自己的推論。答對會記錄進度，答錯的題目會收入複習清單。') +
        `<div class="course-actions actions">${unit ? '<a class="btn" href="#course">全部單元</a>' : ''}${next ? `<a class="btn solid" href="#lesson/${next.id}">${state.last ? '繼續學習' : '開始第一課'}</a>` : ''}<a class="btn" href="#review">綜合自測</a><a class="btn" href="#notebook">我的筆記</a><span>已通過 ${completed(lessons)} / ${lessons.length} 課</span></div>
        ${units.map((u,i)=> unit && i!==idx ? '' : `<section class="course-unit">
           <div>${unitBanner(u,i)}<p class="kicker">單元 ${pad(i+1)}</p><h2>${esc(u.title)}</h2><p>${esc(u.subtitle)}</p></div>
           <div>${u.lessons.map(lessonLink).join('')}</div></section>`).join('')}
        ${unit && units[idx+1] ? `<a class="btn" href="#course/${idx+2}">下一單元：${esc(units[idx+1].title)}</a>` : ''}`;
    }

    function question(root, l, nextAction) {
        const q = l.check;
        root.innerHTML = `<h3>${esc(q.prompt)}</h3><div class="answers">${q.choices.map((choice,i)=>`<button type="button"><span>${'ABC'[i]}</span>${esc(choice)}</button>`).join('')}</div><div class="explain" aria-live="polite"></div>`;
        const answers = [...root.querySelectorAll('button')];
        answers.forEach((btn,i)=>btn.onclick = () => {
            const ok = i === q.answer;
            mark(state.revise,l.id,!ok);
            if (ok) mark(state.done,l.id,true);
            answers.forEach((b,j)=> {
                b.disabled = true;
                b.classList.toggle('good', j === q.answer);
                b.classList.toggle('bad', j !== q.answer && i === j);
            });
            const result = root.querySelector('.explain');
            result.innerHTML = `<strong>${ok ? '答對了' : '再想一想，答案是 ' + 'ABC'[q.answer]}</strong><p>${esc(q.why)}</p>`;
            if (nextAction) nextAction(ok, result);
            else {
                $('#lesson-state').textContent = ok ? '已通過' : '已列入複習';
                if (!ok) {
                    result.insertAdjacentHTML('beforeend','<button class="btn">再試一次</button>');
                    result.querySelector('button').onclick = () => { question(root,l); root.querySelector('button').focus(); };
                }
            }
        });
    }
    const points = text => Array.from(text, c => 'U+' + c.codePointAt(0).toString(16).padStart(4,'0').toUpperCase()).join(' + ');

    function workshop(id) {
        const table = $('.reader .evidence');
        if (id === 'sound-correspondence') {
            const row = table.children[3];
            const answer = row.querySelector('span').textContent;
            const form = row.querySelector('span');
            const result = row.querySelector('p');
            const note = result.textContent;
            form.textContent = answer.split('／')[0] + '／ ？';
            result.setAttribute('aria-live','polite');
            result.innerHTML = '預測英語詞首<div class="actions"><button class="btn">/p/</button><button class="btn">/f/</button></div>';
            result.querySelectorAll('button').forEach(button => {
                button.onclick = () => {
                    form.textContent = answer;
                    result.textContent = (button.textContent === '/f/' ? '預測符合！' : '注意前兩組對應的是不同的音。') + note;
                };
            });
            return;
        }
        if (!['hangul-design','glyph-code'].includes(id)) return;
        const panel = document.createElement('section');
        panel.className = 'workshop';
        table.after(panel);
        if (id === 'hangul-design') {
            const fields = [
                ['初聲','ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ','ㅎ'],
                ['中聲','ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ','ㅏ'],
                ['收音','無ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ','ㄴ']
            ];
            panel.innerHTML = `<h3>動手組一個音節</h3>
                <p>先拿掉收音，再把中聲換成 ㅗ。注意 ㅎ 的大小與位置。</p>
                <div class="jamo">${fields.map(([label,set,start])=>`<label>${label}<select>${[...set].map(c=>`<option ${c===start?'selected':''}>${c}</option>`).join('')}</select></label>`).join('')}</div>
                <output aria-live="polite"></output>
                <small>依 <a href="https://www.unicode.org/versions/Unicode17.0.0/core-spec/chapter-3/#G24646" target="_blank" rel="noopener noreferrer">Unicode §3.12</a> 組合現代韓文。能組成音節塊，不代表它一定是有意義的詞。</small>`;
            const refresh = () => {
                const [l,v,t] = Array.from(panel.querySelectorAll('select'), s=>s.selectedIndex);
                const block = String.fromCodePoint(0xac00 + (l * 21 + v) * 28 + t);
                const letters = [fields[0][1][l],fields[1][1][v],t ? fields[2][1][t] : ''].filter(Boolean);
                panel.querySelector('output').innerHTML = `<strong lang="ko">${block}</strong><span>${letters.join(' ＋ ')}<br>${points(block)}</span>`;
            };
            panel.onchange = refresh;
            refresh();
            return;
        }
        panel.innerHTML = `<h3>同一個字，電腦怎麼存？</h3>
            <label>輸入一小段文字，或選下方例子<input type="text" dir="auto" maxlength="32" value="ắ" spellcheck="false"></label>
            <div class="actions">${['ắ','한','é','a̍','AΑ'].map(c=>`<button class="btn">${c}</button>`).join('')}</div>
            <div class="codepoints" aria-live="polite"></div>
            <small>比較兩種正規化形式。試試最後一組：拉丁字母 A 和希臘字母 Α 外觀接近，正規化後仍有不同的碼位。</small>`;
        const input = panel.querySelector('input');
        const segmenter = typeof Intl.Segmenter === 'function' && new Intl.Segmenter('zh-Hant',{granularity:'grapheme'});
        const render = () => {
            const sample = input.value;
            const lines = [['原始',sample],['組合 NFC',sample.normalize('NFC')],['分解 NFD',sample.normalize('NFD')]];
            panel.querySelector('.codepoints').innerHTML = !sample ? '請先輸入文字。' :
                (segmenter ? `<p>共 ${[...segmenter.segment(sample)].length} 個延伸字素叢集</p>` : '') +
                lines.map(([label,form])=>`<div><b>${label}</b> · ${[...form].length} 個碼位<br><code>${points(form)}</code></div>`).join('');
        };
        panel.querySelectorAll('button').forEach(b => b.onclick = () => { input.value = b.textContent; render(); });
        input.oninput = render;
        render();
    }

    function lesson(id) {
        const i = lessons.findIndex(l=>l.id===id);
        const l = lessons[i];
        if (!l) return course();
        const u = units.findIndex(unit=>unit.lessons.includes(l));
        state.last = id; save();
        study.innerHTML = `<div class="reader"><article>
            <div class="breadcrumb"><a href="#course">系統課程</a> / <a href="#course/${u+1}">${esc(units[u].title)}</a></div>
            <p class="kicker">第 ${i+1} 課　<span id="lesson-state">${state.revise.includes(id) ? '待複習' : state.done.includes(id) ? '已通過' : ''}</span></p>
            <h1 class="page-title">${esc(l.title)}</h1><p class="term">${esc(l.term)}</p>
            <p class="lead question-lead">${esc(l.question)}</p>
            <p>${esc(l.paragraphs[0])}</p>
            <figure class="evidence"><figcaption>${esc(l.example.caption)}</figcaption>
            ${l.example.rows.map(([label,form,note])=>`<div><b>${esc(label)}</b><span dir="auto">${esc(form)}</span><p>${esc(note)}</p></div>`).join('')}</figure>
            ${l.paragraphs.slice(1).map(p=>`<p>${esc(p)}</p>`).join('')}
            <blockquote>${esc(l.takeaway)}</blockquote>
            <details class="refs"><summary>本課出處與延伸閱讀（${l.sources.length}）</summary>${sources(l.sources)}</details>
            <section class="exercise"><p class="kicker">課後練習</p><div id="lesson-check"></div></section>
            <div class="actions page-turn">${i>0 ? `<a href="#lesson/${lessons[i-1].id}" class="btn">上一課</a>` : ''}${lessons[i+1] ? `<a class="btn solid" href="#lesson/${lessons[i+1].id}">下一課：${esc(lessons[i+1].title)}</a>` : '<a class="btn solid" href="#review">結業自測</a>'}</div>
            </article><aside class="margin-notes">
            <p class="kicker">本單元課程 · ${units[u].lessons.indexOf(l)+1} / ${units[u].lessons.length}</p>
            ${units[u].lessons.map(v=>`<a href="#lesson/${v.id}" ${id===v.id ? 'aria-current="page"' : ''}>${pad(lessons.indexOf(v)+1)}　${esc(v.title)}</a>`).join('')}
            <div class="actions">${links(resources[id] || [])}</div>
            <label for="note">我的筆記</label><textarea id="note" maxlength="12000" placeholder="觀察到什麼？還有哪些證據要找？">${esc(state.notes[id] || '')}</textarea>
            <small id="note-state" role="status">儲存在這個瀏覽器</small>
            <div class="actions"><button id="bookmark" class="btn"></button><a href="#notebook">查看筆記</a></div></aside></div>`;
        const sync = () => {
            const saved = state.saved.includes(id);
            $('#bookmark').textContent = saved ? '取消收藏' : '收藏本課';
            $('#bookmark').setAttribute('aria-pressed',String(saved));
        };
        sync();
        $('#bookmark').onclick = () => { mark(state.saved,id,!state.saved.includes(id)); sync(); };
        $('#note').oninput = e => {
            state.notes[id] = e.target.value;
            $('#note-state').textContent = save() ? '已儲存在這個瀏覽器' : '暫存於這個分頁';
        };
        workshop(id);
        question($('#lesson-check'), l);
    }
    function notebook() {
        const notes = lessons.filter(l=> state.notes[l.id]?.trim() || state.saved.includes(l.id));
        const wrong = lessons.filter(l=>state.revise.includes(l.id));
        study.innerHTML = heading('FIELD NOTES','我的筆記','筆記、收藏與答題進度只保存在目前的瀏覽器。可下載純文字筆記供其他裝置閱讀。') +
        `<div class="actions"><a class="btn solid" href="#course">課程目錄</a><button class="btn" id="export" ${notes.length ? '' : 'disabled'}>下載筆記</button></div>
        <div class="note-grid"><div><h2>收藏與筆記 · ${notes.length}</h2>${notes.map(l=>lessonLink(l)+(state.notes[l.id] ? `<p class="written">${esc(state.notes[l.id])}</p>`:'')).join('') || '<p>打開任一課，按「收藏本課」或寫下想法。</p>'}</div>
        <div><h2>待複習 · ${wrong.length}</h2>${wrong.map(lessonLink).join('') || '<p>目前沒有待複習的題目。</p>'}<a href="#review${wrong.length ? '/retry' : ''}" class="btn">${wrong.length ? '複習錯題' : '綜合自測'}</a></div></div>`;
        $('#export').onclick = () => {
            const body = notes.map(l=>l.title+'\n'+new URL('#lesson/'+l.id,location.href).href+'\n'+(state.notes[l.id]||'')+'\n'+l.sources.map(s=>s.url).join('\n')).join('\n\n');
            const a = document.createElement('a');
            a.href = URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'})); a.download='世界文字圖鑑-學習筆記.txt'; a.click();
            setTimeout(()=>URL.revokeObjectURL(a.href),2000);
        };
    }
    function review(mode) {
        const items = mode==='retry' ? lessons.filter(l=>state.revise.includes(l.id)) : [...lessons];
        for (let i=items.length-1;i>0;i--) {
            const j=Math.floor(Math.random()*(i+1));
            [items[i],items[j]]=[items[j],items[i]];
        }
        const queue = mode==='retry' ? items : items.slice(0,5);
        let index = 0, score = 0;
        const missed = [];
        const step = () => {
            const l=queue[index];
            study.innerHTML = `<div class="review">${heading('REVIEW',mode==='retry'?'錯題複習':'綜合自測', l ? '第 '+(index+1)+' / '+queue.length+' 題　·　答錯的題目會留在「我的筆記」。' : queue.length ? '答對 '+score+' / '+queue.length+' 題。' : '沒有待複習題目。')}<div id="round"></div></div>`;
            window.scrollTo(0,0);
            if (!l) {
                $('#round').innerHTML=missed.map(lessonLink).join('') + '<div class="actions"><button class="btn solid" id="again">再測五題</button><a class="btn" href="#notebook">查看筆記</a></div>';
                $('#again').onclick=()=>review(); return;
            }
            question($('#round'),l,(ok, result)=>{
                if (ok) score++; else missed.push(l);
                result.insertAdjacentHTML('beforeend',`<div class="actions"><button class="btn solid">${index+1===queue.length?'查看結果':'下一題'}</button><a href="#lesson/${l.id}">回到相關課程</a></div>`);
                result.querySelector('button').onclick=()=>{index++;step();};
            });
        };
        step();
    }

    const practice = {hangul:'korean',kana:'japanese',japanese:'japanese',thai:'thai',latin:'vietnamese'};
    const routeByScript = {
        'mediterranean-alphabets':['phoenician','greek','latin'], 'greek-slavic':['glagolitic','cyrillic'],
        'aramaic-branches':['hebrew','aramaic','syriac','arabic'], 'brahmi-family':['brahmi','devanagari','bengali','sinhala','tamil','thai','lao','khmer','myanmar'],
        'east-asian-writing':['han','kana','japanese','hangul','bopomofo'], 'designed-scripts':['cherokee','nko','vai'],
        egypt:['egyptian'], cuneiform:['cuneiform']
    };
    const scriptById = id => scripts.find(s => s.id === id);
    const opts = (values,selected) => values.map(([v,n])=>`<option value="${esc(v)}" ${v===selected?'selected':''}>${esc(n)}</option>`).join('');
    const field = (title, id, values,selected) => `<label>${title}<select id="${id}">${opts(values,selected)}</select></label>`;
    const filters = {q:'',type:'',region:''};
    function catalogue() {
        const choices = (prop,title) => [['',title],...[...new Set(scripts.map(s=>s[prop]))].map(t=>[t,t])];
        study.innerHTML = heading('WRITING SYSTEMS','文字圖鑑','從一組字形開始，觀察符號記錄了什麼。類型標示的是這則案例的主要原理；同一種文字可以跨地區使用，也可能兼具幾種功能。') +
            `<div class="actions"><a href="#compare/han/hangul" class="btn solid">兩種文字並排比較</a><a href="#system" class="btn">開啟字形對照表</a></div>
            <div class="catalogue-filters"><label>搜尋文字、符號或語言<input type="search" id="script-search" placeholder="例如：あ、漢字、越南語" value="${esc(filters.q)}"></label>
            ${field('書寫原理','type',choices('type','全部類型'),filters.type)}${field('歷史地域','region',choices('region','全部區域'),filters.region)}
            <button class="btn" id="reset-scripts">清除篩選</button></div>
            <p id="script-count" role="status"></p><div id="specimens"></div>`;
        const refresh = () => {
            filters.q = $('#script-search').value;
            filters.type = $('#type').value;
            filters.region = $('#region').value;
            const matches = scripts.filter(s=>(!filters.type || s.type===filters.type) && (!filters.region || s.region===filters.region)
                && [s.name,s.english,s.sample,s.languages,s.analysis,s.type,s.history,s.region].join(' ').toLowerCase().includes(filters.q.trim().toLowerCase()));
            $('#script-count').textContent = matches.length ? '顯示 '+matches.length+' / '+scripts.length+' 筆' : '沒有符合的條目，試試清除篩選或改用其他名稱。';
            $('#specimens').innerHTML = matches.map(s=>`<a class="specimen" href="#script/${s.id}"><div class="specimen-type">${esc(s.region)} · ${esc(s.type)}</div><div class="glyph" dir="auto">${esc(s.sample)}</div><h2>${esc(s.name)}</h2><small>${esc(s.english)}</small></a>`).join('');
        };
        $('.catalogue-filters').oninput=refresh;
        $('#reset-scripts').onclick=()=>{ $('#script-search').value=$('#type').value=$('#region').value=''; refresh(); };
        refresh();
    }
    function scriptTools(s) {
        const targets = [];
        const route = Object.keys(routeByScript).find(k=>routeByScript[k].includes(s.id));
        if (route) targets.push(['history/'+route,'查看歷史地圖']);
        if (practice[s.id]) targets.push(['practice/'+practice[s.id],s.id==='latin' ? '練習越南文' : '進入字形練習']);
        const obj=exhibits.find(o=>o.script===s.id);
        if (obj) targets.push(['objects/'+obj.id,'細看館藏']);
        return links(targets);
    }
    const facts = {type:'主要原理',unit:'記錄單位',languages:'使用語言',direction:'書寫方向',period:'年代線索',history:'歷史脈絡',analysis:'如何讀例字',caution:'判讀限制'};
    function specimen(id) {
        const s = scriptById(id);
        if (!s) return catalogue();
        study.innerHTML = `<div class="breadcrumb"><a href="#scripts">文字圖鑑</a> / ${esc(s.region)}</div>
            <div class="specimen-layout"><div class="sample-sheet"><div dir="auto" class="glyph">${esc(s.sample)}</div><span>${esc(s.english)}</span></div>
            <article><p class="kicker">${esc(s.type)}</p><h1 class="page-title">${esc(s.name)}</h1>
            <p class="lead">${esc(s.analysis)}</p><div class="actions"><a href="#compare/${s.id}/${s.related[0]}" class="btn solid">與其他文字比較</a>${scriptTools(s)}</div></article></div>
            <div class="text-pair"><section><h2>書寫原理</h2><dl>${['unit','languages','direction','period'].map(k=>`<dt>${facts[k]}</dt><dd>${esc(s[k])}</dd>`).join('')}</dl></section>
            <section><h2>歷史脈絡</h2><p>${esc(s.history)}</p><blockquote>${esc(s.caution)}</blockquote><h3>接著看</h3><div class="actions">${links(s.related.map(id=>['script/'+id,scriptById(id).name]))}</div></section></div>
            <h2>資料來源</h2>${sources(s.sources)}`;
    }
    function comparison(a,b) {
        const first = scriptById(a) || scriptById('han');
        const second = scriptById(b) && b!==first.id ? scriptById(b) : scriptById(first.related[0]);
        const pair = [first,second];
        study.innerHTML = `<div class="breadcrumb"><a href="#scripts">文字圖鑑</a> / 並排比較</div>
            <h1 class="page-title">兩種文字怎麼比？</h1><p class="lead">先看例字，再比對記錄單位與傳播史。外形相似、原理相同和歷史同源是三個不同的判斷。</p>
            <div class="compare-head">${pair.map((s,i)=>field(i?'右側文字':'左側文字','pick-'+i,scripts.filter(t=>t!==pair[1-i]).map(t=>[t.id,t.name]),s.id)).join('')}</div>
            <div class="compare-grid">${pair.map(s=>`<a href="#script/${s.id}"><div class="glyph" dir="auto">${esc(s.sample)}</div>${esc(s.name)}</a>`).join('')}</div>
            ${Object.entries(facts).map(([k,title])=>`<h2 class="band-title">${title}</h2><div class="compare-grid">${pair.map(s=>`<p>${esc(s[k])}</p>`).join('')}</div>`).join('')}
            <div class="compare-grid">${pair.map(s=>`<div>${sources(s.sources)}</div>`).join('')}</div>`;
        $('.compare-head').onchange=()=>{ location.hash='compare/'+$('#pick-0').value+'/'+$('#pick-1').value; };
    }

    function objectView(id) {
        const o=exhibits.find(x=>x.id===id) || exhibits[0];
        const images=o.views || [[o.src,'全貌']];
        study.innerHTML=`<p class="kicker">OBJECT STUDIES</p><h1 class="page-title">館藏細讀</h1>
            <div class="actions exhibit-tabs">${exhibits.map(x=>`<a href="#objects/${x.id}" class="btn ${x===o?'solid':''}">${x.title}</a>`).join('')}</div>
            <div class="object-view"><div><div class="object-stage"><img id="object-image" alt="${o.title}" src="assets/${o.src}.webp"></div>
            <div class="actions">${images.length>1 ? images.map(([src,title],i)=>`<button class="btn" data-image="${src}" aria-pressed="${!i}">${title}</button>`).join(''):''}
            <button class="btn" id="enlarge" aria-pressed="false">放大細看</button></div>
            <p class="photo-credit"><a target="_blank" rel="noopener noreferrer" href="https://www.metmuseum.org/art/collection/search/${o.met}">The Metropolitan Museum of Art · 查看原館藏</a> · Public Domain</p></div>
            <article><p class="kicker">${o.era}</p><h2>${o.title}</h2><p class="term">${o.material}</p>
            <h3>${o.prompt}</h3>${o.text.map(t=>`<p>${t}</p>`).join('')}
            <div class="actions">${links([['script/'+o.script,'對照文字圖鑑'],['history/'+o.route,'查看歷史路線'],['lesson/reading-evidence','史料判讀課']])}</div></article></div>`;
        const zoom = on => {
            $('.object-stage').classList.toggle('zoom',on);
            $('#enlarge').setAttribute('aria-pressed',String(on));
            $('#enlarge').textContent = on ? '還原大小' : '放大細看';
        };
        $('#enlarge').onclick=()=>zoom(!$('.object-stage').classList.contains('zoom'));
        study.querySelectorAll('[data-image]').forEach(btn=>btn.onclick=()=>{
            zoom(false);
            $('#object-image').src='assets/'+btn.dataset.image+'.webp';
            $('#object-image').alt=o.title+' · '+btn.textContent;
            study.querySelectorAll('[data-image]').forEach(item=>item.setAttribute('aria-pressed',String(item===btn)));
        });
    }
    function credits() {
        study.innerHTML=heading('REFERENCES','資料來源與範圍','課程與圖鑑的解說是教學整理。每課、每筆文字與每條歷史路線都附上可回查的文獻或館藏，以下列出共用資料。')+`
            <div class="credits"><h2>語言分類與地區</h2><p>Hammarström, Harald, Robert Forkel, Martin Haspelmath &amp; Sebastian Bank. 2026. <a href="https://glottolog.org/">Glottolog 5.4</a>. Leipzig: Max Planck Institute for Evolutionary Anthropology. <a href="https://doi.org/10.5281/zenodo.24101243">CLDF 資料集</a>，依 <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> 節錄、重組，另加繁體中文名稱。</p>
            <p>選取 Spoken L1 Language 類別的 7,685 筆條目，含歷史語言。省略方言、手語及非親緣的分類容器。分支採這個版本的分析，並非唯一學說。地區關聯不等於官方地位或人口分布。</p>
            <h2>書寫材料</h2><p>文字原理與編碼參考 <a href="https://www.unicode.org/versions/Unicode17.0.0/core-spec/">Unicode 核心規範</a>。編碼字形不等於特定年代的手寫實物；歷史、字源與解讀請對照各節出處。</p>
            <p>下列圖像取自大都會藝術博物館開放館藏，為公領域圖像；網頁採用壓縮版與局部特寫。</p>
            ${sources(exhibits.map(o=>({label:o.title,url:'https://www.metmuseum.org/art/collection/search/'+o.met})))}
            <h2>地圖與字型</h2><p><a href="https://www.naturalearthdata.com/about/terms-of-use/">Natural Earth 1:110m</a> 公領域地理資料，簡化邊界並保留繪圖所需欄位。互動地圖採 <a href="assets/leaflet-license.txt">Leaflet</a>。標題選字使用 <a href="assets/fonts/serif-license.txt">Noto Serif TC</a>；特定文字依需要載入 <a href="assets/fonts/rare/LICENSE.txt">Noto 開放字型及授權清單</a>。</p>
            <h2>練習與隱私</h2><p>字音由裝置或瀏覽器選用的語音服務合成，並非真人錄音或古音還原。描摹格顯示字型輪廓，不指示傳統筆順。筆記與學習紀錄由目前瀏覽器保存，清除網站資料後會一併移除。</p></div>`;
    }

    const panel=$('#search-panel');
    function findMatches() {
        const term=$('#atlas-query').value.trim().toLocaleLowerCase();
        const index = [
            ...lessons.map(l=>['課程',l.title,'lesson/'+l.id,[l.term,l.question,l.takeaway,...l.paragraphs,...l.example.rows.flat()]]),
            ...scripts.map(s=>['圖鑑',s.name,'script/'+s.id,[s.english,s.sample,s.region,s.analysis,s.history,s.type,s.languages]]),
            ...stories.map(s=>['路線',s.title,'history/'+s.id,[s.summary,...s.steps.map(t=>t.title+' '+t.body)]]),
            ...exhibits.map(o=>['館藏',o.title,'objects/'+o.id,o.text]),
            ...Object.entries(window.langZh || {}).map(([id,name])=>['語言',name,'families/'+id+'/'+(id==='amis1246'?'taga1270':'amis1246'),[id]])
        ];
        const match=term ? index.filter(([,title,,words])=>[title,...words].join(' ').toLowerCase().includes(term))
            .sort((a,b)=>Number(b[1].includes(term))-Number(a[1].includes(term))) : index.slice(0,5);
        $('#search-results').innerHTML = `<small>${term ? '符合 '+match.length+' 筆' : '從第一單元開始'}</small>`+
            match.map(([type,title,path])=>`<a href="#${path}"><span>${type}</span>${esc(title)}</a>`).join('')+
            '<a href="#families">到語系探索搜尋完整語言庫</a>';
    }
    const prepare=async()=> {
        const [courseData,scriptData,historyData] = await Promise.all([load('course'),load('scripts'),load('history-stories')]);
        units = courseData.units; lessons = allLessons(); scripts=scriptData.scripts; stories=historyData.stories;
    };
    $('#open-search').onclick=async()=>{
        panel.showModal();
        $('#atlas-query').value='';
        $('#atlas-query').focus();
        try { await prepare(); findMatches(); }
        catch { $('#search-results').textContent='暫時無法讀取索引，請重新開啟搜尋。'; }
    };
    $('#atlas-query').oninput=()=>{ if (stories) findMatches(); };
    document.addEventListener('keydown',e=>{
        if (e.key==='/'&&!panel.open && !e.target.closest('input,textarea,select,[contenteditable]') && !e.metaKey && !e.ctrlKey) {
            e.preventDefault(); $('#open-search').click();
        }
    });
    window.renderAtlas = async (page,parts) => {
        const hash=location.hash;
        if (page!=='home') study.innerHTML='<p role="status">正在開啟教材…</p>';
        await prepare();
        if (location.hash!==hash) return;
        const pages={home,course,lesson,notebook,review,scripts:catalogue,script:specimen,compare:comparison,objects:objectView,sources:credits};
        pages[page](...parts);
    };
})();
