// Run node tools/check.mjs, or add --data-only while editing the UI. No packages or network required.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => readFileSync(resolve(root, path), 'utf8');
const json = path => {
    try { return JSON.parse(read('data/' + path)); }
    catch (err) { throw new Error(path + ': ' + err.message); }
};
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
function fields(record, keys, context) {
    for (const key of keys.split(' ')) assert(nonempty(record?.[key]), context + ': missing ' + key);
}
function unique(values, context) {
    const seen = new Set();
    for (const value of values) {
        assert(nonempty(value), context + ': empty value');
        assert(!seen.has(value), context + ': duplicate ' + value);
        seen.add(value);
    }
    return seen;
}
function ids(rows, context) {
    assert(Array.isArray(rows) && rows.length, context + ': empty list');
    const keys = unique(rows.map(row => row.id), context);
    for (const key of keys) assert.match(key, /^[a-z0-9-]+$/, context + ': invalid id ' + key);
    return keys;
}
function sources(rows, context) {
    assert(Array.isArray(rows) && rows.length, context + ': no sources');
    for (const row of rows) {
        fields(row, 'label url', context);
        assert.equal(new URL(row.url).protocol, 'https:', context + ': invalid source ' + row.url);
    }
}

const { units } = json('course.json');
const lessons = units.flatMap(unit => unit.lessons);
const lessonIds = ids(lessons, 'lessons');
assert(units.length >= 4 && lessons.length >= 20, 'Incomplete course');
for (const unit of units) {
    fields(unit, 'title subtitle', 'unit');
    assert(unit.lessons.length, unit.title + ': no lessons');
    for (const { id, paragraphs, example, check, ...lesson } of unit.lessons) {
        fields(lesson, 'title term question takeaway', id);
        assert(paragraphs.length >= 3 && paragraphs.every(nonempty), id + ': paragraphs');
        fields(example, 'caption', id);
        assert(example.rows.length >= 2 && example.rows.every(row => row.length === 3 && row.every(nonempty)), id + ': example');
        fields(check, 'prompt why', id);
        const choices = unique(check.choices, id + ': choices');
        assert(choices.size >= 3 && Number.isInteger(check.answer) && check.answer >= 0 && check.answer < choices.size, id + ': answer index');
        sources(lesson.sources, id);
    }
}

const { scripts } = json('scripts.json');
const scriptIds = ids(scripts, 'scripts');
const types = new Set(['全音素文字', '輔音文字', '元音附標文字', '音節文字', '語素音節文字', '混合書寫']);
assert(scriptIds.size >= 30, 'Incomplete script atlas');
assert.deepEqual(new Set(scripts.map(script => script.type)), types, 'Script type filters');
for (const script of scripts) {
    const { id, related } = script;
    fields(script, 'name english sample type region period direction languages unit history analysis caution', id);
    sources(script.sources, id);
    assert(related.length, id + ': no related scripts');
    for (const ref of unique(related, id)) assert(ref !== id && scriptIds.has(ref), id + ': invalid related script ' + ref);
}

const { stories, relationTypes } = json('history-stories.json');
const storyIds = ids(stories, 'history');
const steps = stories.flatMap(story => story.steps);
assert(stories.length >= 10 && steps.length >= 34, 'Incomplete historical routes');
function validPoint(point, context) {
    assert(Array.isArray(point) && point.length === 2 && point.every(Number.isFinite)
        && Math.abs(point[0]) <= 90 && Math.abs(point[1]) <= 180, context + ': invalid latitude / longitude ' + point);
}
for (const story of stories) {
    const { id, origin } = story;
    fields(story, 'title summary category color', id);
    assert.match(story.color, /^#[0-9a-f]{6}$/i);
    validPoint([origin.lat, origin.lng], id);
    sources(story.sources, id);
    assert(story.steps.length >= 3, id + ': too few steps');
    for (const step of story.steps) {
        fields(step, 'period title body relation', id);
        const context = id + ': ' + step.title;
        validPoint(step.map.center, context);
        assert(Number.isFinite(step.map.zoom) && step.map.zoom > 0, context + ': zoom');
        const nodes = step.layers.filter(layer => layer.type === 'node');
        assert(nodes.length, context + ': no nodes');
        for (const layer of step.layers) {
            if (layer.type === 'node') {
                fields(layer, 'chars label', context);
                validPoint([layer.lat, layer.lng], context);
            } else {
                assert(layer.type === 'arrow' && Object.hasOwn(relationTypes, layer.relation), context + ': invalid relation');
                for (const point of [layer.start, layer.end]) {
                    validPoint(point, context);
                    assert(nodes.some(node => node.lat === point[0] && node.lng === point[1]), context + ': missing endpoint ' + point);
                }
            }
        }
    }
}

const practice = json('practice.json');
const practiceIds = ids(practice.languages, 'practice');
assert.deepEqual(practice.itemFormat, ['char', 'group', 'name', 'sound', 'example', 'speak', 'letterSpeak', 'cue']);
assert.deepEqual(practice.wordFormat, ['native', 'translation', 'category']);
// The progress IDs include the group and absolute row index. Append new items; don't reorder saved ones.
const inventory = {
    thai: ['กจฎฏดตบปอ', 'ขฃฉฐถผฝศษสห', 'คฅฆงชซฌญฑฒณทธนพฟภมยรลวฬฮ'],
    vietnamese: ['aăâeêioôơuưy', 'bcdđghklmnpqrstvx', 'aáàảãạ'],
    japanese: ['あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん',
        'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン'],
    korean: ['ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ', 'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ']
};
const savedGroupIds = {
    thai: ['mid', 'high', 'low'], vietnamese: ['vowel', 'consonant', 'tone'],
    japanese: ['hiragana', 'katakana'], korean: ['consonant', 'vowel']
};
const spoken = {
    thai: /^[\p{Script=Thai} ]+$/u, vietnamese: /^[\p{Script=Latin} ]+$/u,
    japanese: /^[\p{Script=Hiragana}\p{Script=Katakana}ー ]+$/u, korean: /^[\p{Script=Hangul} ]+$/u
};
for (const key of Object.keys(inventory)) assert(practiceIds.has(key), 'Missing practice language ' + key);
let itemCount = 0, wordCount = 0;
for (const language of practice.languages) {
    const { id, items, starterWords, groups } = language;
    fields(language, 'name nativeName langCode guide', id);
    sources(language.sources, id);
    const groupIds = ids(groups, id);
    const rows = items.map(row => {
        assert(row.length === practice.itemFormat.length && row.every(nonempty), id + ': invalid row ' + row[0]);
        return Object.fromEntries(practice.itemFormat.map((field, i) => [field, row[i]]));
    });
    unique(rows.map(row => row.cue), id + ': quiz cues');
    for (const row of rows) {
        const context = id + ': ' + row.char;
        assert(groupIds.has(row.group), context + ': unknown group');
        assert(!row.cue.includes(row.char), context + ': quiz cue reveals the answer');
        for (const value of [row.letterSpeak, row.speak]) {
            if (spoken[id]) assert(spoken[id].test(value), context + ': unexpected script in speech ' + value);
        }
    }
    if (inventory[id]) {
        const expected = inventory[id].flatMap((chars, index) => [...chars].map(char => [char, savedGroupIds[id][index]]));
        assert.deepEqual(items.slice(0, expected.length).map(row => row.slice(0, 2)), expected, id + ': changed practice IDs');
    }
    for (const group of groups) {
        const members = rows.filter(row => row.group === group.id);
        unique(members.map(row => row.char), id + ': ' + group.id);
        // All four options must have different readings; e.g. お and を cannot compete in audio questions.
        assert(new Set(members.map(row => row.letterSpeak)).size >= 4, id + ': too few distinct options in ' + group.id);
    }
    assert(new Set(rows.map(row => row.char)).size >= 5, id + ': too few distinct quiz targets');
    assert(starterWords.length >= 12 && starterWords.every(row => row.length === 3 && row.every(nonempty)), id + ': starter words');
    unique(starterWords.map(row => row[0]), id + ': starter words');
    itemCount += items.length;
    wordCount += starterWords.length;
}

const world = json('countries.geojson');
assert(world.type === 'FeatureCollection' && world.features.length >= 170, 'Missing world geometry');
const polygons = unique(world.features.map(feature => feature.properties.ADMIN), 'map features');
for (const { geometry, properties } of world.features) {
    assert(['Polygon', 'MultiPolygon'].includes(geometry.type), properties.ADMIN + ': unrecognized geometry');
    const rings = geometry.type === 'Polygon' ? geometry.coordinates : geometry.coordinates.flat();
    assert(rings.length, properties.ADMIN + ': empty geometry');
    for (const ring of rings) {
        assert(ring.length >= 4, properties.ADMIN + ': invalid ring');
        assert.deepEqual(ring[0], ring.at(-1), properties.ADMIN + ': unclosed ring');
        for (const [longitude, latitude] of ring) validPoint([latitude, longitude], properties.ADMIN);
    }
}

const genealogy = json('genealogy.json');
const { languages, families, countries } = genealogy;
fields(genealogy, 'version license source', 'Glottolog');
assert.equal(new URL(genealogy.source).protocol, 'https:');
const familyIds = Object.keys(families), languageIds = Object.keys(languages);
assert(languageIds.length >= 7600 && familyIds.length >= 4600 && Object.keys(countries).length >= 170, 'Incomplete Glottolog index');
for (const id of unique([...familyIds, ...languageIds], 'Glottocode')) assert.match(id, /^[a-z0-9]{4}\d{4}$/);
for (const [name, code] of Object.entries(countries)) {
    assert(polygons.has(name), 'Map has no feature ' + name);
    assert.match(code, /^[A-Z]{2}$/, 'Invalid map code ' + name);
}
unique(Object.values(countries), 'map region codes');
// Check every branch, even those not reachable from a language. Iterative traversal avoids stack overflow.
const visited = new Set();
for (const start of familyIds) {
    const path = new Set();
    let id = start;
    while (id !== '' && !visited.has(id)) {
        assert(Object.hasOwn(families, id), start + ': missing parent ' + id);
        assert(!path.has(id), 'Family cycle: ' + [...path, id].join(' / '));
        path.add(id);
        const row = families[id];
        assert(row.length === 2 && nonempty(row[0]) && typeof row[1] === 'string', id + ': invalid family');
        id = row[1];
    }
    for (const key of path) visited.add(key);
}
const isoCodes = [];
for (const [id, row] of Object.entries(languages)) {
    const [name, iso, parent, codes] = row;
    assert(row.length === 4 && nonempty(name) && typeof codes === 'string', id + ': language shape');
    assert(parent === '' || visited.has(parent), id + ': unrecognized family ' + parent);
    assert(iso === '' || /^[a-z]{3}$/.test(iso), id + ': invalid ISO 639-3');
    if (iso) isoCodes.push(iso);
    // Island territories can be present in Glottolog but absent from the low-resolution basemap.
    if (codes) for (const code of unique(codes.split(';'), id)) assert.match(code, /^[A-Z]{2}$/);
}
unique(isoCodes, 'ISO 639-3');

const html = read('index.html').replace(/<!--[\s\S]*?-->/g, '');
const attributes = name => [...html.matchAll(new RegExp('\\s' + name + '\\s*=\\s*["\\x27]([^"\\x27]*)["\\x27]', 'gi'))].map(m => m[1]);
const htmlIds = unique(attributes('id'), 'index.html IDs');
for (const attr of ['aria-controls', 'aria-labelledby', 'aria-describedby', 'for']) {
    for (const refs of attributes(attr)) for (const id of refs.split(/\s+/)) assert(htmlIds.has(id), attr + ': missing #' + id);
}
const buttons = attributes('data-system');
for (const table of buttons) {
    const { headers, rows, sources: refs } = json(table + '.json');
    if (['abjad','abugida','alphabet'].includes(table)) sources(refs, table);
    assert(rows.length && rows.every(row => row.characters.length + 1 === headers.length), table + ': misaligned columns');
    for (const header of headers.filter(header => header.hasDetail)) json('details/' + (header.countryCode || header.langCode) + '.json');
}
for (const code of ['TW','TH','FR']) sources(json('details/' + code + '.json').sources, code);
const features = json('language-features.json');
const featureIds = ids(features.languages, 'language profiles');
sources(features.sharedSources, 'language profiles');
for (const id of practiceIds) assert(featureIds.has(id), 'No language profile for ' + id);
const local = path => !/^(?:#|[a-z]+:|\/\/)/i.test(path);
function requireFile(path, from = 'index.html') {
    const file = resolve(root, dirname(from), path.split(/[?#]/)[0]);
    assert(existsSync(file), from + ': missing asset ' + path);
}

// Read only literal references, never execute the browser code or its data.
const atlas = read('js/atlas.js');
const exhibits = atlas.match(/const exhibits\s*=\s*\[([\s\S]*?)\n\s*\];/)?.[1];
const resources = atlas.match(/const resources\s*=\s*\{([\s\S]*?)\n\s*\};/)?.[1];
assert(exhibits && resources, 'Atlas: missing exhibit or resource catalog');
const objectIds = unique([...exhibits.matchAll(/\bid:\s*['"]([^'"]+)['"]/g)].map(m => m[1]), 'exhibits');
assert(objectIds.size >= 4, 'Incomplete exhibits');
for (const [, key, value] of exhibits.matchAll(/\b(src|script|route):\s*['"]([^'"]+)['"]/g)) {
    if (key === 'src') requireFile('assets/' + value + '.webp');
    else assert((key === 'script' ? scriptIds : storyIds).has(value), 'Exhibit: unknown ' + key + ' ' + value);
}
for (const [, image] of exhibits.matchAll(/\[\s*['"]([a-z0-9-]+)['"]\s*,/g)) requireFile('assets/' + image + '.webp');
const resourceKeys = [...resources.matchAll(/['"]?([a-z0-9-]+)['"]?\s*:\s*\[\s*\[/g)].map(m => m[1]);
assert.deepEqual(unique(resourceKeys, 'lesson cross-references'), lessonIds, 'Lesson links out of sync');
const regions = new Set(Object.values(countries));
for (const row of Object.values(languages)) for (const code of row[3].split(';').filter(Boolean)) regions.add(code);
const routeIds = {
    lesson: lessonIds, script: scriptIds, history: storyIds, objects: objectIds,
    practice: new Set([...practiceIds, ...attributes('data-learning-view')]),
    course: new Set(units.map((_, i) => String(i + 1))),
    compare: scriptIds, families: new Set(languageIds), geography: regions
};
function checkLink(path, from) {
    const [page, ...keys] = path.split('/');
    if (!keys.length) {
        assert(['phonetics', 'system', 'scripts', 'course', 'practice', 'families', 'geography', 'history', 'objects', 'sources', 'notebook', 'review', 'home'].includes(page), from + ': unknown page ' + path);
        return;
    }
    assert(Object.hasOwn(routeIds, page) && keys.every(key => routeIds[page].has(key)), from + ': invalid link ' + path);
}
for (const [, path] of resources.matchAll(/\[\s*['"]([a-zA-Z0-9/-]+)['"]\s*,/g)) checkLink(path, 'lesson resources');
for (const link of attributes('href').filter(value => value.startsWith('#'))) checkLink(link.slice(1), 'index.html');
for (const [, id] of read('js/families.js').matchAll(/\b([a-z0-9]{4}\d{4})\b/g)) {
    assert(Object.hasOwn(languages, id) || visited.has(id), 'Unrecognized Glottocode: ' + id);
}
const sourcesJS = new Set(readdirSync(resolve(root, 'js')).filter(name => name.endsWith('.js')).map(name => 'js/' + name));
for (const path of attributes('src').filter(path => local(path) && path.endsWith('.js'))) sourcesJS.add(path);
for (const path of sourcesJS) {
    if (path.startsWith('assets/')) continue;
    for (const [, ref] of read(path).matchAll(/fetch\(["'](data\/[^"']+)["']/g)) requireFile(ref);
}
for (const [, id] of read('js/app.js').matchAll(/getElementById\(['"]([^'"]+)['"]\)/g)) {
    assert(htmlIds.has(id), 'js/app.js references missing #' + id);
}
for (const path of ['index.html', ...[...sourcesJS].filter(path => path.startsWith('js/'))]) {
    for (const [, link] of read(path).matchAll(/#((?:lesson|script|history|practice|objects|compare|families|geography|course)\/[a-zA-Z0-9/-]+)(?=["'\x60])/g)) {
        if (!link.endsWith('/')) checkLink(link, path);
    }
}
console.log('Data OK:', lessons.length, 'lessons,', scripts.length, 'scripts,', stories.length, 'routes,', steps.length, 'steps,',
    itemCount, 'practice items,', wordCount, 'words,', languageIds.length, 'languages,', familyIds.length, 'groups,',
    htmlIds.size, 'HTML IDs.');
if (!process.argv.includes('--data-only')) {
    for (const path of [...attributes('src'), ...attributes('href')].filter(local)) requireFile(path);
    const styles = readdirSync(resolve(root, 'css')).filter(name => name.endsWith('.css'));
    for (const css of styles) {
        for (const [, url] of read('css/' + css).matchAll(/url\(\s*["']?([^"')\s]+)["']?\s*\)/gi)) {
            if (local(url)) requireFile(url, 'css/' + css);
        }
    }
    for (const path of sourcesJS) execFileSync(process.execPath, ['--check', resolve(root, path)], { stdio: 'inherit' });
    console.log('Assets and syntax OK:', sourcesJS.size, 'JS files,', styles.length, 'project stylesheets.');
}
