import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { Script } from 'node:vm';

test('release includes the theme, license, local dependencies and all entry points', () => {
  new Script(readFileSync('dist/design/site.js','utf8'));
  for (const name of ['LICENSE','README-LICENSES.md','design/base.css']) assert.ok(existsSync('dist/'+name),name);
  for (const name of ["index.html"]) {
    const file = join('dist',name);
    const html = readFileSync(file,'utf8');
    assert.match(html,/design\/site\.js/);
    assert.match(html,/id="sr-mode"/);
    assert.doesNotMatch(html,/id="(?:btnDisconnect|disconnectBtn|btnBleDisconnect)"/);
    assert.equal(html.match(/id="(?:btnConnect|connectBtn|btnBleConnect)"/g)?.length,1);
    assert.ok(html.includes('sr-home" href="https://drlechk.github.io/smartrosary/" aria-label="Smart Rosary"'),name);
    for(const [,url] of html.matchAll(/<(?:script|img|link)\b[^>]*?\s(?:src|href)="([^"]+)"/g)) {
      if (/^(?:https?:|data:|\/\/|#|\$)/.test(url)) continue;
      const path = normalize(join(dirname(file),url.split('?')[0]));
      assert.ok(path.startsWith('dist/') && existsSync(path),path);
    }
  }
});

import { build } from 'esbuild';
import { runInNewContext } from 'node:vm';

async function themeHarness({ systemDark = false, saved, blocked = false } = {}) {
  const bundle = await build({
    entryPoints: ['src/theme.ts'], write: false, format: 'iife', globalName: 'theme'
  });
  const button = new EventTarget();
  button.setAttribute = (name, value) => { button[name] = value; };
  const preference = new EventTarget();
  preference.matches = systemDark;
  const root = { lang: 'de-DE', dataset: {}, classList: { toggle() {} } };
  let render;
  const context = {
    document: {
      documentElement: root, body: { classList: root.classList },
      querySelector: id => id === '#sr-mode' ? button : null, dispatchEvent() {}
    },
    matchMedia: () => preference, CustomEvent,
    MutationObserver: class {
      constructor(fn) { render = fn; }
      observe() {}
    },
    localStorage: {
      getItem() { if (blocked) throw Error('blocked'); return saved; },
      setItem(key, value) { if (blocked) throw Error('blocked'); saved = value; }
    }
  };
  runInNewContext(bundle.outputFiles[0].text, context);
  context.theme.enableTheme();
  return { button, preference, root, render, saved: () => saved };
}

test('system changes apply until the user chooses a theme, even with storage blocked', async () => {
  const { root, button, preference } = await themeHarness({ blocked: true });
  assert.equal(root.dataset.srTheme, 'light');
  preference.matches = true;
  preference.dispatchEvent(new Event('change'));
  assert.equal(root.dataset.srTheme, 'dark');
  button.dispatchEvent(new Event('click'));
  preference.dispatchEvent(new Event('change'));
  assert.equal(root.dataset.srTheme, 'light');
});

test('saved choice wins over system settings and translated labels track the next action', async () => {
  const { root, button, render, saved } = await themeHarness({ saved: 'dark' });
  assert.equal(button['aria-label'], 'Heller Modus');
  button.dispatchEvent(new Event('click'));
  assert.equal(saved(), 'light');
  assert.equal(button.title, 'Dunkler Modus');
  const translations = new Set();
  for (const lang of ['en','pl','de','fr','pt','it','la','es']) {
    root.lang = lang;
    render();
    translations.add(button['aria-label']);
    assert.equal(button.title, button['aria-label']);
  }
  assert.equal(translations.size, 8);
  root.lang = 'unknown';
  render();
  assert.equal(button.title, 'Dark mode');
});

test('device feedback follows the last content card outside the sticky header', () => {
  const html = readFileSync('dist/index.html','utf8');
  const feedback = html.indexOf('class="sr-messages"');
  assert.ok(feedback > html.lastIndexOf('class="card'));
  assert.ok(html.indexOf('id="status"') > feedback);
  assert.match(html.slice(feedback),/role="status"/);
});

async function layoutEngine() {
  const bundle = await build({entryPoints:['src/line-breaks.ts'],bundle:true,format:'iife',globalName:'lines',write:false});
  return runInNewContext(bundle.outputFiles[0].text+';lines');
}

test('round preview keeps complete text, manual paragraphs and valid dictionary boundaries', async () => {
  const { suggest, lineWidth } = await layoutEngine();
  const measure = s => [...s].length*10;
  const samples = {
    de:'Barmherzigkeitsrosenkranz', en:'reconciliation', es:'misericordia',
    fr:'réconciliation', pl:'miłosierdzie', pt:'misericórdia'
  };
  for (const [lang,word] of Object.entries(samples)) {
    const source = Array(25).fill(word).join(' ');
    const result = suggest(source,lang,100,measure);
    assert.ok(result.includes('-\n'),lang);
    assert.equal(result.replaceAll('-\n','').replaceAll('\n',' '),source);
    result.split('\n').forEach((line,i) => assert.ok(measure(line)<=lineWidth(i),lang+' '+line));
    assert.equal(suggest('Ave\n\nMaria',lang,40,measure),'Ave\n\nMaria');
  }
  assert.ok(lineWidth(7)<lineWidth(3));
});

test('zero strength preserves words and emergency wrapping respects grapheme clusters',async () => {
  const { suggest } = await layoutEngine();
  const measure = s => [...s].length*9;
  const normal = 'Wir beten für alle Menschen in Not.';
  assert.equal(suggest(normal,'de',0,measure).replaceAll('\n',' '),normal);
  for (const glyph of ['🙏🏽','a\u0301','👩‍👩‍👧‍👦']) {
    const result = suggest(glyph.repeat(80),'fr',50,measure);
    assert.equal(result.replaceAll('\n',''),glyph.repeat(80));
    assert.ok(result.split('\n').every(line=>line.replaceAll(glyph,'')===''));
  }
  const link='https://example.org/'+('a'.repeat(220));
  assert.equal(suggest(link,'pl',100,measure).replaceAll('\n',''),link);
});

test('connected Waveshare previews use the centred rectangular LVGL area', async () => {
  const {previewShape,lineWidth,suggest} = await layoutEngine();
  assert.equal(previewShape(null),'round');
  assert.equal(previewShape('esp32-s3-touch-amoled-1-75'),'round');
  for(const shape of ['portrait','landscape']){
    assert.equal(previewShape('esp32-s3-touch-amoled-1-8-'+shape),shape);
  }
  assert.equal(lineWidth(0,true),230);
  assert.equal(lineWidth(7,true),230);
  const words='abcdefghij abcdefghijk';
  const measure=s=>s.length*10;
  assert.equal(suggest(words,'de',0,measure,true),words);
  assert.notEqual(suggest(words,'de',0,measure),words);
});

test('editing panels start collapsed and keyboard controls reference their own content', () => {
  const page = readFileSync('dist/index.html','utf8');
  for (const name of ['entries', 'editor']) {
    assert.ok(page.includes(`id="${name}Title" aria-controls="${name}Body" aria-expanded="false"`));
    assert.ok(page.includes(`id="${name}Body" hidden`));
  }
  assert.ok(page.indexOf('id="overviewCard"') < page.indexOf('id="entriesCard"'));
  assert.ok(page.indexOf('id="entriesCard"') < page.indexOf('id="editorCard"'));
});

test('the published entry point declares its own canonical URL', () => {
  const head = readFileSync('dist/index.html', 'utf8').split('</head>')[0];
  assert.deepEqual(head.match(/<link rel="canonical"[^>]*>/g), [
    '<link rel="canonical" href="https://drlechk.github.io/smartrosary-intentions-editor/">'
  ]);
  assert.doesNotMatch(head, /noindex/i);
});

test('intention preview uses a black screen behind the coloured controls', () => {
  const reader = readFileSync('dist/design/intention-reader.js', 'utf8');
  assert.match(reader, /:host\{[^}]*background:#000\}/);
  assert.match(reader, /footer\{[^}]*color:#09131f;background:#c4b1f5/);
});

test('end dates include the selected UTC day and legacy deadlines keep their cutoff', () => {
  const ctx = {};
  new Script(readFileSync('dist/design/intentions-expiry.js', 'utf8')).runInNewContext(ctx);
  const {valid, expired, text, endOfDay} = ctx.IntentionExpiry;
  assert.equal(endOfDay(NaN), 0);
  for (const day of [Date.UTC(2028,1,29), Date.UTC(2026,11,31), Date.UTC(2099,11,31)]) {
    const last = endOfDay(day);
    assert.equal(last, day / 1000 + 86399);
    assert.ok(valid(day / 1000, last));
    assert.equal(expired(last, true, day + 86399999), false);
    assert.equal(expired(last, true, day + 86400000), true);
  }
  const end = Date.UTC(2027, 1, 1) / 1000;
  assert.ok(valid(end, 0) && valid(0, end) && valid(end - 86400, end));
  for (const invalid of [-1, end - 1, end, 'invalid', 4102444801]) assert.equal(valid(end, invalid), false);
  assert.equal(expired(end, true, end * 1000 - 1), false);
  assert.equal(expired(end, true, end * 1000), true);
  assert.equal(expired(end, false, end * 1000), false);
  assert.equal(expired(0, true, end * 1000), false);
  for (const lang of ['en','de','pl','es','fr','it','pt','la']) assert.ok(text(lang).tag && text(lang).hint.includes('23:59:59 UTC'));
});
