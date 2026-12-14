const messages = {
  PUZZLE_UNAVAILABLE: 'Bu günün bulmacası henüz açılmadı.',
  INVALID_MOVE: 'Bu hamle geçerli değil.', GAME_FINISHED: 'Bu oyun zaten tamamlandı.',
  INVALID_SESSION: 'Oyun kaydı doğrulanamadı. Kaydın silinmedi; yeniden dene.',
  INVALID_REQUEST: 'Oyun tarihi doğrulanamadı. Cihazının tarihini kontrol et.'
};
export function createTransport({ request, onState = () => {}, prepareDelay = 100 }) {
  const pending = new WeakSet(), prepared = new WeakMap();
  async function fetchData(body) {
    const response = await request(body);
    if (response.status === 429) throw new Error('Biraz bekleyip yeniden dene. Çok hızlı işlem yapıldı.');
    const data = response.data;
    if (response.status !== 200 || !data || typeof data.token !== 'string' || !data.view) {
      throw new Error(messages[data?.error] || 'Oyun sunucusuna ulaşılamadı. Kaydın ve tahminin korundu; yeniden dene.');
    }
    return data;
  }
  async function send(body, early) {
    onState('loading', body);
    try {
      let data;
      // Önceden hazırlanmış cevap varsa onu kullan; başarısızsa normal yoldan tekrar iste.
      if (early) { try { data = await early; } catch { data = null; } }
      if (!data) data = await fetchData(body);
      onState('ready', body, data);
      return data;
    } catch (error) {
      const message = error.name === 'AbortError' || error instanceof TypeError || error instanceof SyntaxError
        ? 'Bağlantı kurulamadı. Kaydın ve tahminin korundu; bağlantını kontrol edip yeniden dene.' : error.message;
      onState('error', body, message);
      throw new Error(message);
    }
  }
  function discard(session) {
    const entry = prepared.get(session);
    if (entry) { clearTimeout(entry.timer); prepared.delete(session); }
  }
  return Object.freeze({
    open(game, options = {}) { return send({ ...options, game, action: options.token ? 'resume' : 'start' }); },
    // Web oyunları son harf yazılınca hamleyi önceden ister (sitedeki game-remote.js ile aynı
    // sözleşme). Sunucu durumsuzdur: hazırlanan cevap yalnızca aynı hamle gönderilirse kullanılır.
    prepare(session, move) {
      if (!session || pending.has(session)) return;
      if (move == null) { discard(session); return; }
      const key = JSON.stringify(move), previous = prepared.get(session);
      if (previous && previous.token === session.token && previous.key === key && !previous.failed) return;
      discard(session);
      const entry = { token: session.token, key, promise: null, failed: false };
      entry.timer = setTimeout(() => {
        entry.promise = fetchData({ action: 'move', token: entry.token, move });
        entry.promise.catch(() => { entry.failed = true; });
      }, prepareDelay);
      prepared.set(session, entry);
    },
    async move(session, move) {
      if (pending.has(session)) throw new Error('Önceki hamle kontrol ediliyor.');
      pending.add(session);
      const entry = prepared.get(session);
      const early = entry && entry.promise && !entry.failed && entry.token === session.token && entry.key === JSON.stringify(move) ? entry.promise : null;
      discard(session);
      try {
        const next = await send({ action: 'move', token: session.token, move }, early);
        Object.assign(session, next);
        return next.view;
      } finally { pending.delete(session); }
    }
  });
}
