// Oyun ekranının uygulama çerçevesi: web logosunun yerine "‹ Oyun adı" geri
// düğmesi, web ara sayfasını ("Oyna") atlama ve İstatistik sekmesinden gelince
// oyunun kendi istatistik ekranını açma. Görünüm game-app.css'tedir.
const names = { harfle: 'Harfle', harf500: 'Harf500', baklava: 'Baklava', bagla: 'Bağla', kesme: 'Kesme', sehirle: 'Şehirle', tilkile: 'Tilkile', arala: 'Arala' };
const brands = ['header.bar > a.bar-brand', 'header.ustbar > a.logo', '.topbar-inner > a.brandwrap', '.ust-serit > a.logo-link',
  '.topbar-inner > .tb-left', '.topbar-inner > a.brand-group', 'header.topbar > h1.brand', 'header > .brandwrap'];
const statsButtons = { harf500: '#dugme-istatistik', baklava: '#cdBtn', arala: '#btnStats', tilkile: '#stats-btn', kesme: '#btnStats',
  bagla: '#btnIst', sehirle: 'button[aria-label="İstatistikler"]' };
const helpClose = '#dugme-yardim-anladim, #helpClose, #btnYardimAnladim, #helpGotIt, #help-modal .help-ok, #helpOk';
const back = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';

export function gameSlug(pathname) { return pathname.split('/').filter(Boolean)[0] || ''; }

function whenPresent(find, timeout = 6000) {
  return new Promise(resolve => {
    const found = find(); if (found) return resolve(found);
    const observer = new MutationObserver(() => { const el = find(); if (el) { observer.disconnect(); clearTimeout(timer); resolve(el); } });
    const timer = setTimeout(() => { observer.disconnect(); resolve(null); }, timeout);
    observer.observe(document.body, { childList: true, subtree: true });
  });
}

export async function applyGameChrome(slug) {
  const name = names[slug]; if (!name) return;
  document.body.classList.add('app-game');
  // Web ara sayfası uygulamada gizlidir; arşiv bağlantısı kendi akışını kullanır.
  const play = document.getElementById('tpPlay');
  if (play && location.hash !== '#arsiv') play.click();
  const brand = await whenPresent(() => document.querySelector(brands.join(',')));
  const host = brand ? brand.parentElement : document.querySelector('header');
  if (host && !host.querySelector('.app-back')) {
    const link = document.createElement('a');
    link.className = 'app-back'; link.href = '/index.html'; link.setAttribute('aria-label', 'Ana ekrana dön: ' + name);
    link.innerHTML = back; link.append(name);
    host.insertBefore(link, host.firstChild);
  }
  if (location.hash === '#istatistik' && statsButtons[slug]) {
    const button = await whenPresent(() => document.querySelector(statsButtons[slug]));
    setTimeout(() => {
      // İlk ziyarette açılan "Nasıl Oynanır" istatistiğin arkasında kalmasın.
      document.querySelectorAll(helpClose).forEach(el => { if (el.getClientRects().length) el.click(); });
      button?.click();
    }, 300);
  }
}
