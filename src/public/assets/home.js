/* Uygulama ana ekranı: sekmeler, günlük durum ve geri sayım. */
(function () {
  'use strict';
  const tabs = ['bugun', 'arsiv', 'istatistik', 'ayarlar'];
  function showTab() {
    const id = tabs.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'bugun';
    document.querySelectorAll('[data-tab]').forEach(el => { el.hidden = el.dataset.tab !== id; });
    document.querySelectorAll('[data-tab-link]').forEach(el => {
      if (el.dataset.tabLink === id) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
    });
    window.scrollTo(0, 0);
  }
  const labels = { completed: ['Bitti', 'done'], started: ['Devam et', 'started'] };
  function refresh() {
    const progress = window.TrPuzzleProgress ? window.TrPuzzleProgress(new Date()) : {};
    let done = 0;
    document.querySelectorAll('.row[data-game]').forEach(row => {
      const state = progress[row.dataset.game];
      const [text, cls] = labels[state] || ['Oyna', 'play'];
      const status = row.querySelector('[data-status]');
      status.textContent = text; status.className = 'status ' + cls;
      if (state === 'completed') done++;
    });
    document.querySelectorAll('[data-bar]').forEach(bar => {
      const state = progress[bar.dataset.bar];
      bar.className = state === 'completed' ? 'on' : state === 'started' ? 'half' : '';
    });
    document.getElementById('done-count').textContent = done;
    const date = document.getElementById('mobile-date');
    date.textContent = new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', day: 'numeric', month: 'long', weekday: 'long' }).format(new Date());
  }
  function tick() {
    const clock = window.TrPuzzleClock; if (!clock) return;
    let k = Math.max(0, Math.floor(clock.remaining(new Date()) / 1000));
    const s = String(k % 60).padStart(2, '0'); k = Math.floor(k / 60);
    const text = String(Math.floor(k / 60)).padStart(2, '0') + ':' + String(k % 60).padStart(2, '0') + ':' + s;
    const el = document.getElementById('next-time');
    if (el.textContent !== text) el.textContent = text;
    if (text === '00:00:00') setTimeout(refresh, 1500);
  }
  window.addEventListener('hashchange', showTab);
  ['focus', 'pageshow', 'storage'].forEach(type => window.addEventListener(type, refresh));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  showTab(); refresh(); tick();
  setInterval(() => { if (!document.hidden) tick(); }, 1000);
})();
