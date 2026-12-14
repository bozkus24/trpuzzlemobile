// Capacitor's local server (Android and iOS) treats any path without a file
// extension as a single-page-app route and serves the ROOT index.html, so
// "/harfle/" would reopen the home screen. Navigate to the page file itself.
export function pageUrl(url, base) {
  const target = new URL(url, base);
  if (target.pathname.endsWith('/')) target.pathname += 'index.html';
  else if (!/\.[a-z0-9]+$/i.test(target.pathname.split('/').pop())) target.pathname += '/index.html';
  return target.href;
}
