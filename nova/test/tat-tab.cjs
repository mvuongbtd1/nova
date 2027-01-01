// Bài thử GĐ 1–2 #2 trên trình duyệt thật: dạy liên tục rồi GIẾT trình duyệt giữa lúc ghi (như tắt tab / hết pin),
// mở lại và kiểm tra: (1) bộ não mở được, nhật ký liền mạch, không dòng hỏng;
// (2) mọi câu NOVA đã trả lời "Đã nhớ" đều còn (vì NOVA chỉ trả lời sau khi đã lưu bền).
// Chạy: node test/tat-tab.cjs [số lần, mặc định 30]. Cần Playwright + Chromium.
const { chromium } = require('playwright')
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os')
const { spawn } = require('child_process')

const GOC = path.join(__dirname, '..', 'public')
const LOAI = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' }
const LAN = Number(process.argv[2] || 30)
const ngu = (ms) => new Promise((r) => setTimeout(r, ms))

function moMayChu() {
  const s = http.createServer((req, res) => {
    let f = path.join(GOC, decodeURIComponent(req.url.split('?')[0]))
    if (!f.startsWith(GOC)) { res.writeHead(403); return res.end() }
    if (f.endsWith('/')) f += 'index.html'
    fs.readFile(f, (e, b) => { if (e) { res.writeHead(404); return res.end() } res.writeHead(200, { 'content-type': LOAI[path.extname(f)] || 'application/octet-stream' }); res.end(b) })
  })
  return new Promise((ok) => s.listen(0, '127.0.0.1', () => ok(s)))
}

async function moTrinhDuyet(thuMuc, cong) {
  const p = spawn(chromium.executablePath(), ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run', '--disable-background-networking', '--disable-component-update', '--hide-crash-restore-bubble', '--disable-session-crashed-bubble', `--user-data-dir=${thuMuc}`, `--remote-debugging-port=${cong}`, 'about:blank'], { stdio: 'ignore' })
  for (let i = 0; i < 100; i++) {
    try { const b = await chromium.connectOverCDP(`http://127.0.0.1:${cong}`); return { p, b } } catch (e) { await ngu(100) }
  }
  p.kill('SIGKILL'); throw new Error('không mở được trình duyệt')
}

async function moTrang(b, url) {
  const ctx = b.contexts()[0]
  // Sau khi bị giết, Chromium có thể tự mở lại tab NOVA cũ: đóng hết, chỉ giữ một tab.
  const pg = await ctx.newPage()
  for (const p of ctx.pages()) if (p !== pg) await p.close().catch(() => {})
  await pg.goto(url)
  await pg.waitForFunction(() => document.getElementById('trangThai').dataset.soMd !== undefined || document.getElementById('man-chan'), null, { timeout: 30000 })
  // Còn tab nào giữ bộ não thì giành (đúng như chủ bấm "Dùng NOVA ở tab này").
  if (await pg.$('#man-chan')) {
    await pg.click('#man-chan button')
    await pg.waitForFunction(() => document.getElementById('trangThai').dataset.soMd !== undefined, null, { timeout: 30000 })
  }
  return pg
}

// Đọc thẳng nhật ký trong IndexedDB.
const docNhatKy = (pg) => pg.evaluate(() => new Promise((ok, loi) => {
  const r = indexedDB.open('nova', 1)
  r.onsuccess = () => { const q = r.result.transaction('nk').objectStore('nk').getAll(); q.onsuccess = () => ok(q.result); q.onerror = () => loi(q.error) }
  r.onerror = () => loi(r.error)
}))

;(async () => {
  const may = await moMayChu()
  const url = `http://127.0.0.1:${may.address().port}/?vai=chu` // máy của chủ: được dạy
  const thuMuc = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-tat-tab-'))
  let cong = 9300 + Math.floor(Math.random() * 500)
  const daNho = new Set()
  let so = 0, sai = 0
  for (let lan = 1; lan <= LAN; lan++) {
    const { p, b } = await moTrinhDuyet(thuMuc, ++cong)
    const pg = await moTrang(b, url)
    // Kiểm tra sau lần giết trước.
    const nk = await docNhatKy(pg)
    nk.sort((a, c) => a.seq - c.seq)
    const lien = nk.every((d, i) => d.seq === nk[0].seq + i)
    const coCau = new Set(nk.filter((d) => d.viec === 'tạo').map((d) => d.ly_do))
    const mat = [...daNho].filter((c) => !coCau.has(c))
    if (!lien || mat.length) { sai++; console.log(`✗ lần ${lan}: nhật ký ${lien ? 'liền' : 'ĐỨT'}; mất ${mat.length} câu đã báo nhớ`, mat.slice(0, 3)) }
    // Theo dõi câu trả lời "Đã nhớ: …" ngay khi hiện ra.
    await pg.exposeFunction('__nho', (t) => { const m = t.match(/^Đã nhớ: (.+?\.)(?=\s|$)/); if (m) daNho.add(m[1]) }).catch(() => {})
    await pg.evaluate(() => new MutationObserver((ds) => { for (const d of ds) for (const n of d.addedNodes) if (n.classList && n.classList.contains('nova')) window.__nho(n.firstChild ? n.firstChild.textContent : n.textContent) }).observe(document.getElementById('dong'), { childList: true }))
    // Dạy dồn dập rồi giết trình duyệt ở thời điểm ngẫu nhiên.
    const giet = 300 + Math.random() * 1700, t0 = Date.now()
    // Mỗi đợt gửi 8 câu liền nhau, không chờ trả lời: lúc giết luôn có câu đang ghi dở. Giữ tối đa ~16 câu chờ
    // (NOVA chỉ báo "Đã nhớ" sau khi lưu bền, các câu gửi cùng lúc được báo cùng một lượt; dồn hàng trăm câu thì
    // chưa câu nào kịp báo trước khi giết, bài thử không đo được gì — 01/01).
    const guiTruoc = so
    while (Date.now() - t0 < giet) {
      const traLoi = await pg.evaluate(() => document.querySelectorAll('#dong .bong.nova').length).catch(() => 0)
      if (so - guiTruoc - traLoi < 16) {
        const ds = Array.from({ length: 8 }, () => `Vật thử ${++so} có màu ${so % 7}.`)
        await pg.evaluate((ds) => { const i = document.getElementById('cau'); for (const c of ds) { i.value = c; document.getElementById('o-go').requestSubmit() } }, ds).catch(() => {})
      }
      await ngu(10)
    }
    p.kill('SIGKILL')
    await new Promise((r) => p.once('exit', r))
    await b.close().catch(() => {})
    process.stdout.write(`lần ${lan}: đã dạy ${so} câu, ${daNho.size} câu được báo “Đã nhớ”\n`)
  }
  // Lần mở cuối để kiểm tra lần giết sau cùng.
  const { p, b } = await moTrinhDuyet(thuMuc, ++cong)
  const pg = await moTrang(b, url)
  const nk = await docNhatKy(pg)
  nk.sort((a, c) => a.seq - c.seq)
  const coCau = new Set(nk.filter((d) => d.viec === 'tạo').map((d) => d.ly_do))
  const mat = [...daNho].filter((c) => !coCau.has(c))
  if (!nk.every((d, i) => d.seq === nk[0].seq + i) || mat.length) { sai++; console.log('✗ lần cuối: mất', mat.length, 'câu') }
  await pg.fill('#cau', 'Vật thử 1 có màu 1 không?'); await pg.click('#o-go button')
  await pg.waitForSelector('#dong .bong.nova', { timeout: 30000 }).catch(() => {})
  const tl = await pg.$$eval('#dong .bong.nova', (ds) => ds.length ? ds[ds.length - 1].innerText : '(không trả lời)')
  p.kill('SIGKILL'); await b.close().catch(() => {}); may.close()
  // Dọn thư mục tạm: Chromium có thể còn ghi dở vài tệp, thử lại; dọn không được cũng không tính là bài thử hỏng.
  await ngu(1000)
  try { fs.rmSync(thuMuc, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }) } catch (e) { console.warn("Không dọn được thư mục tạm:", e.message) }
  if (!daNho.size) { console.log('✗ không câu nào được báo nhớ: bài thử không đo được gì'); process.exit(1) }
  if (sai) { console.log(`\n✗ ${sai} lần mất dữ liệu`); process.exit(1) }
  console.log(`\n✓ ${LAN} lần giết trình duyệt giữa lúc ghi: không mất câu nào trong ${daNho.size} câu đã báo nhớ, nhật ký liền mạch. Hỏi lại: ${tl.split('\n')[0]}`)
})().catch((e) => { console.error(e); process.exit(1) })
