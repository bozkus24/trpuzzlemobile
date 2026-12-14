// Uygulamaya özel "Bugün" ana ekranı. Oyun adları, kısa açıklamalar, ikonlar ve
// günlük ilerleme hesabı web anasayfasından (vendor/trpuzzlemain) alınır; web
// tanıtım metinleri, footer ve çerez ayarları uygulamaya girmez.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

export const slugs = { Harfle: 'harfle', 'Bağla': 'bagla', Baklava: 'baklava', Harf500: 'harf500', Tilkile: 'tilkile', Arala: 'arala', 'Şehirle': 'sehirle', Kesme: 'kesme' };
const noArchive = new Set(['Şehirle']);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export function readCards(html) {
  const cards = html.split('<article class="game-card"').slice(1).map(part => {
    const card = part.slice(0, part.indexOf('</article>'));
    const name = card.match(/class="card-name">([^<]+)/)?.[1]?.trim();
    const tagline = card.match(/class="card-tagline">([^<]+)/)?.[1]?.trim();
    const accent = card.match(/--acc-lite:\s*(#[0-9a-f]{3,6})/i)?.[1];
    const icon = card.match(/<div class="card-icon"[^>]*>([\s\S]*?)<\/div>\s*<h2/)?.[1]?.trim();
    if (!name || !tagline || !accent || !icon || !slugs[name]) throw new Error('Anasayfa kart yapısı değişti; tools/home.mjs gözden geçirilmeli: ' + name);
    return { name, tagline, accent, icon, slug: slugs[name] };
  });
  if (cards.length !== 8) throw new Error(`Anasayfada 8 oyun bekleniyordu, ${cards.length} bulundu.`);
  return cards;
}

export function progressScript(html) {
  const start = html.indexOf('  function readProgress('), end = html.indexOf('  function updatePlayLabels(');
  if (start < 0 || end < start) throw new Error('Anasayfa ilerleme hesabı bulunamadı; tools/home.mjs gözden geçirilmeli.');
  return '/* Üretilen dosya (tools/home.mjs): web anasayfasının günlük ilerleme hesabı. */\n(function () {\n  "use strict";\n'
    + html.slice(start, end) + '  window.TrPuzzleProgress = dailyProgress;\n})();\n';
}

const chevron = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
const tabIcons = {
  bugun: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  arsiv: '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>',
  istatistik: '<path d="M5 20V11M12 20V5M19 20v-6"/>',
  ayarlar: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>'
};
const icon = c => `<span class="game-icon" style="--acc:${c.accent}" aria-hidden="true">${c.icon}</span>`;

export function homeHtml(cards, version) {
  const today = cards.map(c => `
      <a class="row" href="/${c.slug}/index.html" data-game="${esc(c.name)}">
        ${icon(c)}<span class="row-text"><b>${esc(c.name)}</b><span class="row-sub">${esc(c.tagline)}</span></span>
        <span class="status" data-status>Oyna</span>
      </a>`).join('');
  const archive = cards.filter(c => !noArchive.has(c.name)).map(c => `
      <a class="row" href="/${c.slug}/index.html#arsiv">${icon(c)}<span class="row-text"><b>${esc(c.name)}</b><span class="row-sub">Geçmiş günlerin bulmacaları</span></span>${chevron}</a>`).join('');
  const stats = cards.map(c => `
      <a class="row" href="/${c.slug}/index.html#istatistik">${icon(c)}<span class="row-text"><b>${esc(c.name)}</b><span class="row-sub">Seriler ve tahmin dağılımı</span></span>${chevron}</a>`).join('');
  const bars = cards.map(c => `<i data-bar="${esc(c.name)}" style="--acc:${c.accent}"></i>`).join('');
  const tab = (id, label) => `<a href="#${id}" data-tab-link="${id}"><svg viewBox="0 0 24 24" aria-hidden="true">${tabIcons[id]}</svg><span>${label}</span></a>`;
  return `<!doctype html>
<html lang="tr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#f4f2ec"><title>TrPuzzle</title>
<link rel="stylesheet" href="/assets/fonts.css"><link rel="stylesheet" href="/app.css"></head>
<body class="app-home">
<div id="connection" role="status" hidden></div>
<section class="tab" id="tab-bugun" data-tab="bugun">
  <header class="title"><span class="date" id="mobile-date"></span><h1>Bugün</h1></header>
  <div class="progress-card">
    <div class="progress-head"><span>Bugünkü ilerlemen</span><b><span id="done-count">0</span><small> / ${cards.length}</small></b></div>
    <div class="bars">${bars}</div>
    <span class="next">Yeni bulmacalara <b id="next-time">--:--:--</b></span>
  </div>
  <nav class="list" aria-label="Bugünün bulmacaları">${today}
  </nav>
</section>
<section class="tab" id="tab-arsiv" data-tab="arsiv" hidden>
  <header class="title"><h1>Arşiv</h1><p class="lead">Kaçırdığın günlerin bulmacalarını oyna. Arşiv oyunları serini etkilemez.</p></header>
  <nav class="list" aria-label="Oyun arşivleri">${archive}
  </nav>
</section>
<section class="tab" id="tab-istatistik" data-tab="istatistik" hidden>
  <header class="title"><h1>İstatistik</h1><p class="lead">Her oyunun serisi ve sonuçları bu cihazda saklanır.</p></header>
  <nav class="list" aria-label="Oyun istatistikleri">${stats}
  </nav>
</section>
<section class="tab" id="tab-ayarlar" data-tab="ayarlar" hidden>
  <header class="title"><h1>Ayarlar</h1></header>
  <nav class="list" aria-label="Uygulama">
      <a class="row plain" href="/about.html"><span class="row-text"><b>Uygulama hakkında</b></span>${chevron}</a>
      <a class="row plain" href="https://trpuzzle.com/gizlilik.html"><span class="row-text"><b>Gizlilik Politikası</b></span>${chevron}</a>
      <a class="row plain" href="https://trpuzzle.com/kosullar.html"><span class="row-text"><b>Kullanım Koşulları</b></span>${chevron}</a>
      <a class="row plain" href="mailto:info@trpuzzle.com"><span class="row-text"><b>İletişim</b><span class="row-sub">info@trpuzzle.com</span></span>${chevron}</a>
  </nav>
  <p class="version">TrPuzzle ${esc(version)} · Oyun temaları her oyunun kendi ayarlarından seçilir.</p>
</section>
<nav class="tabbar" aria-label="Ana menü">${tab('bugun', 'Bugün')}${tab('arsiv', 'Arşiv')}${tab('istatistik', 'İstatistik')}${tab('ayarlar', 'Ayarlar')}</nav>
<script>window.__TP_SCRIPTS__=["/assets/progress.js","/assets/home.js"];</script>
<script src="/assets/mobile.js"></script>
</body></html>
`;
}

export async function buildHome(root, output) {
  const html = await readFile(path.join(root, 'vendor/trpuzzlemain/index.html'), 'utf8');
  const { version } = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
  await mkdir(path.join(output, 'assets'), { recursive: true });
  await writeFile(path.join(output, 'assets/progress.js'), progressScript(html));
  await writeFile(path.join(output, 'index.html'), homeHtml(readCards(html), version));
}
