// Service worker NOVA: cài ra màn hình và chạy được khi mất mạng (bộ não nằm trên máy).
// Có mạng thì lấy bản mới nhất, mất mạng thì dùng bản đã giữ.
'use strict'
const KHO = 'nova-v84'
const TEP = ['./', 'index.html', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'loi/chan-tri.js', 'loi/ngon-ngu.js', 'loi/kho.js', 'loi/suy-luan.js', 'loi/to-mo.js', 'loi/lab.js', 'loi/luu.js', 'loi/goi-goc.js', 'loi/dong-co.js', 'loi/luoi-tu.js', 'loi/giao-tiep.js', 'loi/hoc.js', 'loi/thay-ai.js', 'loi/doan-y.js', 'loi/tinh-toan.js', 'loi/cach-noi.js', 'loi/tai-mieng.js', 'loi/huan-luyen.js', 'loi/tai-no-ron.js', 'loi/toan-loi-van.js', 'loi/chu-de.js', 'loi/rut-gon.js', 'loi/tu-dien.js', 'loi/them-dau.js', 'loi/hoi-tu-nhien.js', 'loi/suy-dem.js', 'loi/gia-thiet.js', 'loi/con-vat.js', 'loi/mach-chuyen.js', 'loi/ho-so.js', 'loi/quan-he.js', 'loi/truc-giac.js', 'loi/hoc-hieu.js', 'gop.html', 'worker.js']
self.addEventListener('install', (e) => { e.waitUntil(caches.open(KHO).then((c) => c.addAll(TEP)).catch(() => {})); self.skipWaiting() })
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== KHO) await caches.delete(k)
  await self.clients.claim()
})()))
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  // /may/: kho trên mây (bộ não lớn), không giữ trong bộ nhớ đệm.
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/may/') || u.pathname.startsWith('/mh/')) return
  e.respondWith((async () => {
    try {
      const r = await fetch(e.request, { cache: 'no-store' })
      if (r.ok) { const c = await caches.open(KHO); c.put(e.request, r.clone()).catch(() => {}) }
      return r
    } catch (er) {
      return (await caches.match(e.request, { ignoreSearch: true })) || (await caches.match('./')) || Response.error()
    }
  })())
})
