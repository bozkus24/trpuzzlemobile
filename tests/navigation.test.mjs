import test from 'node:test';
import assert from 'node:assert/strict';
import { pageUrl } from '../src/navigation.js';

const home = 'https://localhost/index.html';
test('oyun klasör adresleri sayfa dosyasına çevrilir (Capacitor kök index.html döndürmesin)', () => {
  assert.equal(pageUrl('/harfle/', home), 'https://localhost/harfle/index.html');
  assert.equal(pageUrl('/kesme', home), 'https://localhost/kesme/index.html');
  assert.equal(pageUrl('/harf500/#arsiv', home), 'https://localhost/harf500/index.html#arsiv');
  assert.equal(pageUrl('/', 'https://localhost/bagla/index.html'), 'https://localhost/index.html');
});
test('dosya adresleri ve sorgular olduğu gibi kalır', () => {
  assert.equal(pageUrl('/about.html', home), 'https://localhost/about.html');
  assert.equal(pageUrl('/tilkile/index.html?x=1', home), 'https://localhost/tilkile/index.html?x=1');
});
