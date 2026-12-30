// يركّب ملف الصور على صفحات النظام من غير تعديلها
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  await self.clients.claim();
  const pages = await self.clients.matchAll({ type: 'window' });
  pages.forEach(p => p.navigate(p.url).catch(() => {}));
})()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith((async () => {
    const res = await fetch(e.request.url, { cache: 'no-cache' });
    if (!res.ok || !(res.headers.get('content-type') || '').includes('text/html')) return res;
    let html = await res.text();
    const i = html.lastIndexOf('</body>');
    if (i >= 0 && !html.includes('src="photos.js')) html = html.slice(0, i) + '<script src="photos.js?v=2"></script>' + html.slice(i);
    return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8' } });
  })());
});
