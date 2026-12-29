// NOVA – giao diện. Mọi suy luận chạy trên máy; chỉ gọi mạng để tải bài của thầy AI (thẻ 📈 Học).
// Động cơ (bộ não) chạy trong Web Worker; giao diện chỉ gửi lệnh và vẽ kết quả.
import { MAU_DAY, MAU_HOI } from './loi/ngon-ngu.js'
import { TEN_TT } from './loi/chan-tri.js'
import { THAY_URL } from './loi/thay-ai.js'
import { yeuCauSoan, GOI_MOI_LAN } from './loi/huan-luyen.js'
import { CHU_DE } from './loi/chu-de.js'

const $ = (id) => document.getElementById(id)
const thoat = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
let san = false, TOM = { soMd: 0, soThac: 0 }

// ---------- gọi động cơ: Worker nếu được, không thì chạy ngay trên trang ----------
let worker = null, API = null, soLenh = 0
const choKq = new Map()
function goi(ten, ...args) {
  if (!worker && !API) return Promise.reject(new Error('NOVA chưa mở'))
  if (!worker) return Promise.resolve(API[ten](...args)).then((kq) => { if (ten !== 'ping') capNhatTom(API.tomTat()); return kq })
  return new Promise((ok, loi) => { const id = ++soLenh; choKq.set(id, { ok, loi }); worker.postMessage({ id, ten, args }) })
}
function capNhatTom(t) {
  if (!t) return
  TOM = t
  // Tiêu đề gọn một hàng (chủ 20/12): chỉ báo khi có trục trặc.
  $('trangThai').dataset.soMd = t.soMd // bộ não đã mở (bài thử tat-tab đợi dấu này)
  $('trangThai').textContent = [worker ? '' : 'không có Worker', t.loiLuu ? 'lỗi lưu!' : ''].filter(Boolean).join(' · ')
  $('chamThac').textContent = t.soThac; $('chamThac').style.display = t.soThac ? 'block' : 'none'
  // Trang Huấn luyện ẩn hẳn (chủ 22/12: "thầy vẫn nạp kiến thức, nhưng ẩn nguyên trang huấn luyện"): nút luôn ẩn.
  if (t.khach !== undefined && t.khach !== laKhach) {
    laKhach = t.khach
  }
}
let laKhach = false
async function moDongCo() {
  try {
    worker = new Worker('worker.js', { type: 'module' })
    worker.onmessage = (e) => {
      const { id, kq, loi, tom } = e.data, c = choKq.get(id); if (!c) return
      choKq.delete(id); capNhatTom(tom); loi ? c.loi(new Error(loi)) : c.ok(kq)
    }
    const hong = new Promise((_, loi) => { worker.onerror = () => loi(new Error('worker')); setTimeout(() => loi(new Error('hết giờ')), 8000) })
    await Promise.race([goi('ping'), hong])
  } catch (e) {
    if (worker) worker.terminate()
    worker = null
    API = (await import('./loi/dong-co.js')).API
  }
}

// ---------- chỉ một tab dùng bộ não ----------
// Hai tab cùng ghi một nhật ký sẽ trộn sai bộ não. Tab nào giữ khóa 'nova-nao' mới được mở động cơ.
// Tab sau hiện "NOVA đang mở ở tab khác", bấm "Dùng ở tab này" thì giành khóa: tab cũ tự dừng.
function giuKhoa(gianh) {
  if (!navigator.locks) return Promise.resolve(true)
  return new Promise((ok) => {
    navigator.locks.request('nova-nao', gianh ? { steal: true } : { ifAvailable: true }, (khoa) => {
      if (!khoa) { ok(false); return }
      ok(true)
      return new Promise(() => {}) // giữ tới khi đóng tab
    }).catch((e) => { if (e && e.name === 'AbortError') matKhoa() })
  })
}
function manChan(chu) {
  let m = $('man-chan')
  if (!m) {
    m = document.createElement('div'); m.id = 'man-chan'
    m.style.cssText = 'position:fixed;inset:0;background:rgba(245,246,251,.97);z-index:50;display:flex;align-items:center;justify-content:center;padding:24px'
    document.body.appendChild(m)
  }
  m.innerHTML = `<div class="the" style="max-width:420px;text-align:center"><h3>NOVA đang mở ở tab khác</h3><div class="mo" style="margin:6px 0 12px">${thoat(chu)}</div><button class="nut">Dùng NOVA ở tab này</button></div>`
  m.querySelector('button').onclick = () => { sessionStorage.setItem('nova-gianh', '1'); location.reload() }
}
// Tab khác đã giành bộ não: dừng hẳn động cơ ở tab này, không ghi gì nữa.
function matKhoa() {
  san = false
  if (worker) { worker.terminate(); worker = null }
  API = null
  for (const c of choKq.values()) c.loi(new Error('NOVA đã chuyển sang tab khác'))
  choKq.clear()
  manChan('Bạn vừa mở NOVA ở chỗ khác, nên tab này dừng lại để bộ não không bị trộn sai.')
}

// ---------- mở bộ não ----------
async function batDau() {
  try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist() } catch (e) {}
  const gianh = sessionStorage.getItem('nova-gianh') === '1'
  sessionStorage.removeItem('nova-gianh')
  if (!(await giuKhoa(gianh))) {
    $('trangThai').textContent = 'Đang mở ở tab khác'
    manChan('Mỗi lúc chỉ một chỗ được dùng bộ não NOVA, để những điều bạn dạy không bị trộn sai. Dùng ở đây thì tab kia sẽ tạm dừng.')
    return
  }
  // Vừa giành từ tab khác: chờ chút cho lần ghi dở bên đó xong hẳn rồi mới đọc nhật ký.
  if (gianh) await new Promise((r) => setTimeout(r, 400))
  await moDongCo()
  // Link có ?vai=chu: máy của chủ (được dạy). Máy mới mở link thường là máy khách: chỉ hỏi.
  const chu = new URLSearchParams(location.search).get('vai') === 'chu'
  if (chu) history.replaceState(null, '', location.pathname)
  $('trangThai').textContent = 'đang mở bộ não…'
  capNhatTom(await goi('mo', { chu }))
  san = true
  ve()
  setInterval(chayNgam, 20000)
  setTimeout(chayNgam, 1500)
  // Học từ thầy AI: lúc mở và mỗi 15 phút khi app đang mở (điện thoại không cho chạy ngầm khi tắt app).
  setTimeout(hocThay, 3000)
  setInterval(() => { if (!document.hidden) { hocThay(); saoLuuMay(true) } }, 15 * 60e3)
  veSaoLuu(); setTimeout(() => saoLuuMay(true), 20000)
}

// ---------- thẻ ----------
document.querySelectorAll('nav button').forEach((b) => b.addEventListener('click', () => {
  document.querySelectorAll('nav button').forEach((x) => x.classList.toggle('hien', x === b))
  document.querySelectorAll('.trang').forEach((t) => t.classList.toggle('hien', t.id === b.dataset.t))
  ve()
}))
const theDangMo = () => document.querySelector('.trang.hien').id
function ve() {
  if (!san) return
  const t = theDangMo()
  if (t === 't-day') { veThacMac(); veHoan(); goi('taiDongNghia').then(veDN, veDN).catch(() => null) }
  if (t === 't-kho') veKho()
  if (t === 't-hoc') veHoc()
  if (t === 't-huan') veHuan()
}

// ---------- trò chuyện ----------
$('o-go').addEventListener('submit', (e) => { e.preventDefault(); gui() })
let lanGo = 0
// Ô gõ tự cao theo chữ, tối đa 4 hàng; Enter là gửi (chủ 20/12).
function coOGo() {
  const o = $('cau'); o.style.height = 'auto'
  const max = parseFloat(getComputedStyle(o).maxHeight) || 140
  o.style.height = Math.min(o.scrollHeight + 2, max) + 'px'
  o.style.overflowY = o.scrollHeight + 2 > max ? 'auto' : 'hidden'
}
$('cau').addEventListener('input', () => { lanGo = Date.now(); coOGo() })
$('cau').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); gui() } })

function bong(lop, html) {
  const d = document.createElement('div'); d.className = 'bong ' + lop; d.innerHTML = html
  $('dong').appendChild(d); d.scrollIntoView({ block: 'end' }); return d
}
// Chạm vào tin nhắn thì chép chữ của tin đó (chủ 22/12). Bấm nút / liên kết trong tin thì không chép.
async function chepChu(t) {
  try { await navigator.clipboard.writeText(t); return true } catch (e) {
    const o = document.createElement('textarea'); o.value = t; o.style.position = 'fixed'; o.style.opacity = '0'; document.body.appendChild(o); o.select()
    let ok = false; try { ok = document.execCommand('copy') } catch (e2) {}
    o.parentNode.removeChild(o); return ok
  }
}
// Chép NHIỀU tin (chủ 22/12): GIỮ LÂU một tin → chế độ chọn; chạm thêm tin khác để chọn / bỏ; thanh dưới: "Chép" / "Hủy".
const chuTin = (b) => {
  const ban = b.cloneNode(true)
  for (const x of [...ban.querySelectorAll('.ly, button, .hang-nut, input, select')]) if (x.parentNode) x.parentNode.removeChild(x)
  return ban.textContent.replace(/\n{3,}/g, '\n\n').trim()
}
let dangChon = false
function thanhChon() {
  let t = document.getElementById('thanhChon')
  if (!t) {
    t = document.createElement('div'); t.id = 'thanhChon'
    t.innerHTML = '<span id="soChon"></span><button class="nut nho" id="chepChon">Chép</button><button class="nut nho xoa" id="xoaChon">Xóa</button><button class="nut nho phu" id="huyChon">Hủy</button>'
    document.body.appendChild(t)
    $('huyChon').onclick = () => thoiChon()
    // Xóa (chủ 22/12): chỉ xóa tin khỏi khung chat, KHÔNG xóa điều NOVA đã nhớ (muốn bỏ điều đã nhớ thì bấm "Hoàn tác" / "Sai").
    $('xoaChon').onclick = () => {
      const ds = [...document.querySelectorAll('#dong .bong.chon')]
      if (!ds.length || !confirm(`Xóa ${ds.length} tin khỏi khung chat?`)) return
      for (const b of ds) b.parentNode.removeChild(b)
      thoiChon(); baoNho(`Đã xóa ${ds.length} tin`)
    }
    $('chepChon').onclick = async () => {
      const ds = [...document.querySelectorAll('#dong .bong.chon')].map((b) => (b.classList.contains('toi') ? 'Bạn: ' : 'NOVA: ') + chuTin(b)).filter((x) => x.length > 6)
      if (ds.length && (await chepChu(ds.join('\n\n')))) baoNho(`Đã chép ${ds.length} tin`)
      thoiChon()
    }
  }
  const n = document.querySelectorAll('#dong .bong.chon').length
  $('soChon').textContent = `Đã chọn ${n} tin`
  t.classList.toggle('hien', dangChon)
}
function thoiChon() { dangChon = false; for (const b of document.querySelectorAll('#dong .bong.chon')) b.classList.toggle('chon', false); thanhChon() }
function baoNho(chu) {
  let n = document.getElementById('baoChep')
  if (!n) { n = document.createElement('div'); n.id = 'baoChep'; document.body.appendChild(n) }
  n.textContent = chu; n.classList.add('hien'); clearTimeout(n._t); n._t = setTimeout(() => n.classList.toggle('hien', false), 1200)
}
let giu = null, vuaGiu = false
$('dong').addEventListener('pointerdown', (e) => {
  const b = e.target.closest('.bong'); if (!b || e.target.closest('button')) return
  vuaGiu = false; clearTimeout(giu)
  giu = setTimeout(() => { vuaGiu = true; dangChon = true; b.classList.add('chon'); thanhChon(); if (navigator.vibrate) navigator.vibrate(30) }, 550)
})
for (const ev of ['pointerup', 'pointercancel', 'pointermove']) $('dong').addEventListener(ev, (e) => { if (ev !== 'pointermove' || Math.abs(e.movementX) + Math.abs(e.movementY) > 6) clearTimeout(giu) })
$('dong').addEventListener('contextmenu', (e) => { if (e.target.closest('.bong')) e.preventDefault() })
// Đang chọn: chạm = chọn / bỏ chọn (chặn ở pha bắt để không mở lý do, không chép từng tin).
$('dong').addEventListener('click', (e) => {
  const b = e.target.closest('.bong')
  if (!b || (!dangChon && !vuaGiu)) return
  e.stopPropagation(); e.preventDefault()
  if (vuaGiu) { vuaGiu = false; return }
  if (e.target.closest('button')) return
  b.classList.toggle('chon'); if (!document.querySelector('#dong .bong.chon')) dangChon = false
  thanhChon()
}, true)
$('dong').addEventListener('click', async (e) => {
  const b = e.target.closest('.bong')
  if (!b || e.target.closest('button, a, input, textarea, select, summary, label')) return
  if (String(window.getSelection ? getSelection() : '').trim()) return
  // Chép câu trả lời chính (không chép phần lý do – chạm vẫn mở / gập lý do như cũ, không chép chữ trên các nút).
  const t = chuTin(b)
  if (!t || !(await chepChu(t))) return
  b.classList.add('da-chep'); setTimeout(() => b.classList.toggle('da-chep', false), 900)
  baoNho('Đã chép · giữ lâu để chọn nhiều tin')
})
// Lời chào + câu gợi ý (chủ 23/12 "sửa lại giao diện"): chỉ hiện khi chưa có tin nào; gõ chữ thì nút gợi ý ẩn.
let cauCuoi = ''
function anChao() { if ($('chao')) $('chao').hidden = true }
$('goiY').addEventListener('click', (e) => { const b = e.target.closest('button[data-hoi]'); if (b) { $('cau').value = b.dataset.hoi; gui() } })
$('cau').addEventListener('input', () => { $('goiY').hidden = !!$('cau').value.trim() })
async function gui() {
  const cau = $('cau').value.trim(); if (!cau || !san) return
  $('cau').value = ''; coOGo(); anChao()
  bong('toi', thoat(cau)); cauCuoi = cau
  try { traLoi(await goi('gui', cau)) } catch (e) { traLoi({ chu: 'Lỗi: ' + e.message }) }
  ve()
}
// Lý do dài: hiện 3 bước cuối (gần kết luận nhất), bấm "Xem hết" để mở cả chuỗi.
function traLoi(r) {
  // Khung chỉ có câu trả lời (chủ 20/12). "(Hiểu là …)", độ chắc, "(… c = …)" và lý do: chạm vào khung mới hiện.
  const phu = [], chinh = []
  for (const dong of String(r.chu || '').split('\n')) (/^\((?:Hiểu là|Tai AI|Tai nơ-ron)/.test(dong) ? phu : chinh).push(dong.replace(/^\((.*)\)$/, '$1'))
  let chu = (r.luoi && /^Lưới từ của/.test(String(r.chu || '')) ? chinh.filter((x) => !/^• /.test(x)) : chinh).join('\n')
  chu = chu.replace(/\s*\(([^()]*(?:c = [\d.]+|độ tin [\d.]+)[^()]*)\)/g, (_, x) => { phu.push(x); return '' }).replace(/\s+([.!?])/g, '$1')
  const d = bong('nova', thoat(chu))
  if (r.tt && TEN_TT[r.tt]) phu.unshift('Độ chắc: ' + TEN_TT[r.tt])
  const buoc = [...phu, ...(r.ly_do || [])]
  if (buoc.length) {
    const ly = document.createElement('div'); ly.className = 'ly'; ly.textContent = buoc.join('\n'); d.appendChild(ly)
    d.classList.add('cham-xem'); d.addEventListener('click', (e) => { if (!e.target.closest('button')) d.classList.toggle('mo-ly') })
  }
  const hang = document.createElement('div')
  if (r.hoanTac) {
    const n = document.createElement('button'); n.className = 'lien'; n.textContent = 'Hoàn tác'
    n.onclick = async () => { if (await goi('hoanTac', r.hoanTac)) { n.textContent = 'Đã hoàn tác'; n.disabled = true; ve() } }
    hang.appendChild(n)
  }
  // NOVA đoán ý câu nói tự nhiên: chủ bấm Đúng mới làm theo (và nhớ cách nói này).
  if (r.doan) {
    const c = document.createElement('div'); c.className = 'hang-nut'
    const nut = (chu, phu, lam) => { const b = document.createElement('button'); b.className = 'nut nho' + (phu ? ' phu' : ''); b.textContent = chu; b.onclick = async () => { c.remove(); try { traLoi(await lam()) } catch (e) { traLoi({ chu: 'Lỗi: ' + e.message }) } ve() }; c.appendChild(b) }
    if (r.doan.cach === 'doan_kt') {
      // NOVA đoán điều chưa học (chủ 25/12): Đúng → nhớ; Sai → hỏi điều đúng.
      nut('Đúng', false, () => goi('xacNhanMach', r.doan.cau))
      nut('Sai', true, async () => ({ chu: r.doan.sai }))
    } else if (r.doan.cach === 'mach') {
      // Theo mạch chuyện: chọn thì làm theo câu đó, không nhớ cách nói; "Không phải" thì nhờ nói rõ tên.
      if (r.doan.ds.length > 1) for (const c2 of r.doan.ds) nut(c2, false, () => goi('xacNhanMach', c2))
      else nut('Đúng', false, () => goi('xacNhanMach', r.doan.cau))
      nut('Không phải', true, async () => ({ chu: 'Bạn nói rõ tên giúp mình nhé.' }))
    } else {
    if (r.doan.ds.length > 1) for (const c2 of r.doan.ds) nut(c2, false, () => goi('xacNhanY', r.doan.goc, c2))
    else nut('Đúng', false, () => goi('xacNhanY', r.doan.goc, r.doan.cau))
    nut('Không phải', true, () => goi('khongPhaiY', r.doan.goc, r.doan.cau))
    }
    d.appendChild(c)
  }
  // Tai nơ-ron nghe câu nói tự nhiên: chủ chấm ✓ / ✗ để nó học (chủ 20/12).
  if (r.tn) {
    const c = document.createElement('div'); c.className = 'hang-nut tn'
    c.innerHTML = `<span class="mo">${r.tn.tu === 'ai' ? 'Tai AI nghe là' : 'Nghe là'} “${thoat(r.tn.cau)}”${r.tn.nho ? ' (đã nhớ cho tai nơ-ron học)' : ''}</span>`
    const nut = (chu, phu, lam) => { const b = document.createElement('button'); b.className = 'nut nho' + (phu ? ' phu' : ''); b.textContent = chu; b.onclick = lam; c.appendChild(b) }
    nut('✓ Đúng', false, async () => { await goi('tnDung', r.tn.goc, r.tn.cau); c.innerHTML = '<span class="mo">✓ Đã nhớ, tai nơ-ron sẽ học thêm câu này.</span>' })
    nut('✗ Sai', true, async () => { c.innerHTML = '<span class="mo">✗ Đã ghi, tai nơ-ron sẽ không nghe như vậy nữa.</span>'; try { traLoi(await goi('tnSai', r.tn.goc, r.tn.cau)) } catch (e) { traLoi({ chu: 'Lỗi: ' + e.message }) } ve() })
    d.appendChild(c)
  }
  if (r.chon && r.chon.cx) {
    const c = document.createElement('div'); c.className = 'hang-nut'
    for (const p of [r.chon.a, r.chon.b]) {
      const b = document.createElement('button'); b.className = 'nut nho phu'
      b.textContent = p.chu + ' đúng'
      b.onclick = async () => { await goi('chonBen', r.chon.cx, p.id); c.innerHTML = '<span class="mo">Đã ghi bên bạn chọn.</span>'; ve() }
      c.appendChild(b)
    }
    d.appendChild(c)
  }
  // 🔗 Lưới từ (chủ 29/12): các từ nối với từ đang hỏi, chạm một từ để xem lưới của từ đó.
  if (r.luoi?.tu && r.luoi.nhom) {
    const c = document.createElement('details'); c.className = 'nghi luoi'
    const TEN = { l: 'Thuộc loại', c: 'Loại con', d: 'Đồng nghĩa', t: 'Trái nghĩa', g: 'Liên quan', n: 'Trong nghĩa có' }
    c.innerHTML = `<summary>🔗 Lưới từ: ${thoat(r.luoi.tu)}</summary>` + Object.entries(r.luoi.nhom).map(([k, ds]) =>
      `<div class="nhom"><span class="mo">${TEN[k] || k}:</span> ${ds.map((w) => `<button class="tu" data-tu="${thoat(w)}">${thoat(w)}</button>`).join('')}</div>`).join('')
    c.addEventListener('click', (e) => { const b = e.target.closest('button.tu'); if (!b) return; e.stopPropagation(); $('cau').value = 'lưới từ ' + b.dataset.tu; gui() })
    if (/^Lưới từ của/.test(String(r.chu || ''))) c.open = true
    d.appendChild(c)
  }
  // 💭 Xem NOVA nghĩ (chủ 28/12): từng bước của vòng nghĩ; chủ chấm cách nghĩ đúng / sai.
  if (r.nghi?.buoc?.length) {
    const c = document.createElement('details'); c.className = 'nghi'
    c.innerHTML = `<summary>💭 Xem NOVA nghĩ</summary><ol>${r.nghi.buoc.map((b) => `<li>${thoat(b)}</li>`).join('')}</ol>`
    if (!laKhach && r.nghi.luat?.length) {
      const h = document.createElement('div'); h.className = 'hang-nut'
      for (const [chu, tot] of [['Nghĩ đúng', true], ['Nghĩ sai', false]]) {
        const b = document.createElement('button'); b.className = 'nut nho' + (tot ? '' : ' phu'); b.textContent = chu
        b.onclick = async () => { const so = await goi('hocNghi', r.nghi.luat, tot, r.nghi.cau); h.innerHTML = `<span class="mo">${tot ? `Đã nhớ: cách nghĩ này đúng (${so} luật mạnh lên).` : `Đã ghi: cách nghĩ này sai (${so} luật yếu đi), mình hỏi thầy AI.`}</span>` }
        h.appendChild(b)
      }
      c.appendChild(h)
    }
    d.appendChild(c)
  }
  // 👍 / 👎: mối nối giữa các vật trong câu mạnh lên / yếu đi (trực giác, chủ 23/12).
  if (r.cap?.length) {
    const c = document.createElement('span'); c.className = 'cham-dap'
    for (const [nhan, tot] of [['👍', true], ['👎', false]]) {
      const b = document.createElement('button'); b.className = 'lien'; b.textContent = nhan
      b.onclick = async () => { await goi('chamDap', r.cap, tot); c.innerHTML = `<span class="mo">${tot ? '👍 Mối nối này mạnh lên.' : '👎 Mối nối này yếu đi.'}</span>` }
      c.appendChild(b)
    }
    hang.appendChild(c)
  }
  // ✏️ Sửa: hiện từng điều NOVA vừa nói (đang có trong não), bấm ✗ để quên; ô dạy câu đúng.
  if (!laKhach && r.chu && !r.hoanTac) {
    const hoi = cauCuoi
    goi('dieuTrongDap', r.chu, hoi).then((ds) => {
      if (!ds || !ds.length) return
      const n = document.createElement('button'); n.className = 'lien'; n.textContent = '✏️ Sửa'
      n.onclick = () => { n.remove(); moSua(d, ds) }
      hang.appendChild(n); if (!hang.parentNode) d.appendChild(hang)
    }).catch(() => null)
  }
  if (hang.childNodes.length) d.appendChild(hang)
}
function moSua(d, ds) {
  const o = document.createElement('div'); o.className = 'sua'
  o.innerHTML = '<div class="mo">Điều nào sai thì bấm ✗ để NOVA quên:</div>' + ds.map((c, i) => c.cha
    ? `<div class="dieu ke"><span>${thoat(c.chu)} <i class="mo">(vì là ${thoat(c.cha)})</i></span><span class="hai-nut"><button class="lien" data-r="${i}">Sai riêng ${thoat(c.ten)}</button><button class="lien" data-c="${i}">Sai với cả ${thoat(c.cha)}</button></span></div>`
    : `<div class="dieu"><span>${thoat(c.chu)}</span><button class="lien" data-i="${i}">✗ Quên</button></div>`).join('') +
    '<div style="display:flex;gap:6px;margin-top:6px"><input placeholder="Dạy câu đúng, ví dụ: Hổ có râu." style="flex:1;min-width:0"><button class="nut nho">Dạy</button></div>'
  o.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return
    e.stopPropagation()
    // Điều lấy từ loại cha: "Sai riêng voi" dạy câu "Voi không có lông."; "Sai với cả thú" quên điều của thú.
    if (b.dataset.r !== undefined || b.dataset.c !== undefined) {
      const c = ds[+(b.dataset.r ?? b.dataset.c)], dong = b.closest('.dieu'), o2 = dong.querySelector('.hai-nut')
      if (b.dataset.nhom) { await goi('hoanTac', b.dataset.nhom); dong.firstChild.classList.remove('da-quen'); o2.innerHTML = '<span class="mo">Đã hoàn tác.</span>'; ve(); return }
      const kq = b.dataset.r !== undefined ? await goi('gui', c.khong) : await goi('quenId', c.id, `${c.cha} ${c.chu.split(' ').slice(c.ten.split(' ').length).join(' ')}`)
      if (kq.hoanTac) {
        dong.firstChild.classList.add('da-quen')
        o2.innerHTML = `<span class="mo">${b.dataset.r !== undefined ? 'Đã dạy: ' + thoat(c.khong) : 'Đã quên với cả ' + thoat(c.cha)}</span> <button class="lien" data-${b.dataset.r !== undefined ? 'r' : 'c'}="${b.dataset.r ?? b.dataset.c}" data-nhom="${kq.hoanTac}">Hoàn tác</button>`
        ve()
      } else o2.innerHTML = `<span class="mo">${thoat(kq.chu || 'Không sửa được.')}</span>`
      return
    }
    if (b.dataset.i !== undefined) {
      const dong = b.parentNode, nhom = b.dataset.nhom
      if (nhom) { await goi('hoanTac', nhom); dong.firstChild.classList.remove('da-quen'); b.textContent = '✗ Quên'; delete b.dataset.nhom; ve(); return }
      const kq = await goi('quenId', ds[+b.dataset.i].id, ds[+b.dataset.i].chu)
      if (kq.hoanTac) { dong.firstChild.classList.add('da-quen'); b.textContent = 'Hoàn tác'; b.dataset.nhom = kq.hoanTac; ve() } else b.textContent = 'Không quên được'
      return
    }
    const inp = o.querySelector('input'), cau = inp.value.trim(); if (!cau) return
    inp.value = ''; bong('toi', thoat(cau)); cauCuoi = cau
    try { traLoi(await goi('gui', cau)) } catch (e2) { traLoi({ chu: 'Lỗi: ' + e2.message }) }
    ve()
  })
  d.appendChild(o)
}
// Ô "Quên" ở trang Dạy.
$('quenNut').addEventListener('click', async () => {
  const c = $('quenCau').value.trim(); if (!c || !san) return
  const kq = await goi('quen', c)
  $('quenBao').textContent = kq.hoanTac ? kq.chu + ' Hoàn tác ở mục “Vừa dạy” bên dưới.' : 'Không thấy điều này trong não NOVA (gõ đúng như NOVA nói, ví dụ: Hổ có cánh).'
  if (kq.hoanTac) $('quenCau').value = ''
  ve()
})
$('quenCau').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('quenNut').click() })

// ---------- NOVA đang thắc mắc ----------
const CHE_DO = () => localStorage.getItem('nova-to-mo') || 'bat'
function veCheDo() { document.querySelectorAll('#cheDo button').forEach((b) => b.classList.toggle('hien', b.dataset.v === CHE_DO())) }
$('cheDo').addEventListener('click', (e) => { const v = e.target.dataset.v; if (v) { localStorage.setItem('nova-to-mo', v); veCheDo(); veNgam() } })
veCheDo()

async function veThacMac() {
  if (laKhach) { $('ds-thac').innerHTML = '<div class="the mo">NOVA ở máy này đang được thầy AI huấn luyện. Thắc mắc của NOVA được gửi cho thầy AI trả lời.</div>'; veNgam(); return }
  const { ds, dem, y } = await goi('thacMac')
  $('ds-thac').innerHTML = ds.length ? '' : '<div class="the mo">Chưa có thắc mắc nào. NOVA sẽ nghĩ thêm khi rảnh.</div>'
  const tra = async (id, tl) => { await goi('traLoiThacMac', id, tl); ve() }
  for (const q of ds) {
    const the = document.createElement('div'); the.className = 'the'
    the.innerHTML = `${q.nhan ? `<div class="mo">${thoat(q.nhan)}</div>` : ''}<div>${thoat(q.cau)}</div>`
    const h = document.createElement('div'); h.className = 'hang-nut'
    const nut = (chu, tl, phu = true) => { const b = document.createElement('button'); b.className = 'nut nho' + (phu ? ' phu' : ''); b.textContent = chu; b.onclick = () => tra(q.id, tl); h.appendChild(b) }
    if (q.kieu === 'co_khong' || q.kieu === 'gop') { nut('Có', 'co', false); nut('Không', 'khong', false); if (q.kieu === 'co_khong') nut('Không biết', 'khong_biet'); nut('Bỏ qua', 'bo_qua') }
    else if (q.kieu === 'chon') { nut(q.a.chu, { chon: q.a.id }); nut(q.b.chu, { chon: q.b.id }); nut('Bỏ qua', 'bo_qua') }
    else if (q.kieu === 'sang_tao') { nut('Hay', 'hay', false); nut('Bỏ qua', 'bo_qua') }
    else if (q.kieu === 'go') {
      const i = document.createElement('input'); i.placeholder = q.mau || ''; i.style.flex = '1'
      const g = document.createElement('button'); g.className = 'nut nho'; g.textContent = 'Gửi'
      g.onclick = async () => {
        const r = await goi('traLoiThacMac', q.id, { go: i.value })
        if (!r.ok) { i.value = ''; i.placeholder = 'Chưa đúng mẫu dạy, thử lại'; return }
        ve()
      }
      h.append(i, g); nut('Bỏ qua', 'bo_qua')
    }
    the.appendChild(h); $('ds-thac').appendChild(the)
  }
  const TT = { moi: 'mới', dang_thu: 'đang thử', xac_nhan: 'được xác nhận', bi_bac: 'bị bác', bo_qua: 'bỏ qua' }
  $('ds-y').innerHTML = `<div>${Object.entries(dem).map(([k, v]) => `${TT[k]}: ${v}`).join(' · ') || 'Chưa có ý tưởng.'}</div>` +
    y.map((x) => `<div>${thoat(x.chu)} <span class="mo">— ${thoat(x.phep || '')}, ${TT[x.tt]}</span></div>`).join('')
  veNgam()
}

// ---------- chạy ngầm: tối đa 3 nhịp mỗi phút, mỗi nhịp đo thời gian (trong động cơ) ----------
const DO = { nhip: 0, tong: 0, max: 0, batDau: Date.now() }
let buoc = 0, pin = null, dangChay = false
if (navigator.getBattery) navigator.getBattery().then((b) => { pin = b }).catch(() => {})
function lyDoDung() {
  const che = CHE_DO()
  if (che === 'tat') return 'đang tắt'
  if (document.hidden) return 'app đang ẩn'
  if (Date.now() - lanGo < 5000) return 'bạn đang gõ'
  if (pin && !pin.charging && pin.level < 0.2) return 'pin dưới 20%'
  if (che === 'sac' && pin && !pin.charging) return 'chờ cắm sạc'
  if (che === 'sac' && !pin) return 'máy không báo pin'
  return ''
}
let henLai = null
async function chayNgam() {
  const ly = san ? lyDoDung() : 'chưa mở'
  if (ly) {
    // Đang gõ thì thử lại sau 6 giây, không đợi hết 20 giây.
    if (ly === 'bạn đang gõ' && !henLai) henLai = setTimeout(() => { henLai = null; chayNgam() }, 6000)
    veNgam(); return
  }
  if (dangChay) return
  dangChay = true
  try {
    const { ms } = await goi('nhip', buoc++)
    DO.nhip++; DO.tong += ms; DO.max = Math.max(DO.max, ms)
  } catch (e) { console.error(e) } finally { dangChay = false }
  ve()
}
function veNgam() {
  const ly = lyDoDung()
  const phan = DO.tong / Math.max(1, Date.now() - DO.batDau) * 100
  $('ttNgam').textContent = (ly ? `Tạm dừng: ${ly}. ` : 'Đang tò mò khi rảnh. ') + (DO.nhip ? `Đã chạy ${DO.nhip} nhịp, lâu nhất ${DO.max.toFixed(0)} ms, chiếm ${phan.toFixed(2)}% thời gian${worker ? ' (chạy riêng, không làm giật màn hình)' : ''}.` : '')
}
document.addEventListener('visibilitychange', veNgam)

// ---------- kho ----------
async function veKho() {
  const k = await goi('kho')
  $('soLieu').innerHTML = k.so.map(([t, n]) => `<div><b>${n}</b>${t}</div>`).join('')
  $('benVung').textContent = k.benVung ? 'Trình duyệt đã cho lưu bền (không tự dọn khi máy đầy).' : 'Trình duyệt chưa cho lưu bền: nên xuất tệp .nova để giữ.'
  veTim()
  $('ds-dl').innerHTML = k.dl.map((d) => `<div>${thoat(d.ten)} <span class="mo">${new Date(d.luc).toLocaleString('vi-VN')}</span> <button class="lien" data-dl="${thoat(d.ten)}">Quay về</button></div>`).join('') || '<div class="mo">Chưa có điểm lưu.</div>'
  $('ds-mau').innerHTML = '<b>Dạy</b><br>' + MAU_DAY.map((m) => `${thoat(m[0])} — <i>${thoat(m[1])}</i>`).join('<br>') + '<br><br><b>Hỏi</b><br>' + MAU_HOI.map((m) => `${thoat(m[0])} — <i>${thoat(m[1])}</i>`).join('<br>')
}
async function veHoan() {
  const k = await goi('kho')
  $('ds-hoan').innerHTML = k.hoan.filter((g) => g.ai !== 'nova' && !/^(?:cấu hình|tò mò|điểm lưu)/i.test(g.ten || '')).slice(0, 10).map((g) => `<div>${thoat(g.ten || g.nhom)} <span class="mo">${new Date(g.luc).toLocaleString('vi-VN')}</span> <button class="lien" data-h="${g.nhom}">Hoàn tác</button></div>`).join('') || '<div class="mo">Chưa có gì.</div>'
}
async function veTim() {
  const ds = await goi('tim', $('tim').value)
  $('kq-tim').innerHTML = ds.map((p) => `<div>${thoat(p.chu)}${p.dk ? ' <span class="mo">(khi: ' + thoat(p.dk) + ')</span>' : ''}${p.tg != null ? ' <span class="mo">(năm ' + p.tg + ')</span>' : ''}<br><span class="mo tt-${p.tt}">${p.ten_tt}</span> <span class="mo">· c = ${p.c.toFixed(2)} · ${thoat(p.nguon)}</span></div>`).join('') || '<div class="mo">Không thấy.</div>'
}
$('tim').addEventListener('input', veTim)
// ---------- mạng lưới quan hệ ----------
const MAU_QH = { 'là': '#3949ab', 'là một': '#3949ab', 'họ': '#8e24aa', 'ăn': '#e53935', 'thức ăn': '#e53935', 'ở': '#00897b', 'có bộ phận': '#f4511e', 'có': '#6d4c41', 'gây ra': '#d81b60', 'giống': '#43a047', 'lớn hơn': '#757575', 'nhỏ hơn': '#757575' }
let mangLs = []
async function veMang(ten) {
  ten = String(ten || '').trim(); if (!ten) return
  const m = await goi('mangLuoi', ten)
  const svg = $('mangHinh')
  if (!m) { svg.innerHTML = ''; $('mangDs').innerHTML = '<div class="mo">Mình chưa biết “' + thoat(ten) + '”.</div>'; return }
  if (mangLs[mangLs.length - 1] !== m.tam) mangLs.push(m.tam)
  if (mangLs.length > 6) mangLs = mangLs.slice(-6)
  $('mangTen').value = m.tam
  $('mangLoi').innerHTML = mangLs.map((t, i) => i < mangLs.length - 1 ? `<button class="lien" data-mang="${thoat(t)}" data-lui="${i}">${thoat(t)}</button>` : `<b>${thoat(t)}</b>`).join(' → ')
  const n = m.nut.length, R = 130
  let h = ''
  m.nut.forEach((x, i) => {
    const g = (2 * Math.PI * i) / Math.max(n, 1) - Math.PI / 2, px = R * Math.cos(g), py = R * Math.sin(g), mau = MAU_QH[x.qh] || '#9e9e9e'
    h += `<line x1="0" y1="0" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}" stroke="${mau}" stroke-width="${(1.4 * Math.min(2.5, x.w || 1)).toFixed(1)}" opacity="${x.w > 1.05 ? '.9' : '.55'}"${x.chieu === 'nguoc' ? ' stroke-dasharray="4 3"' : ''}/>`
  })
  m.nut.forEach((x, i) => {
    const g = (2 * Math.PI * i) / Math.max(n, 1) - Math.PI / 2, px = R * Math.cos(g), py = R * Math.sin(g), mau = MAU_QH[x.qh] || '#9e9e9e'
    const nhan = x.ten.length > 14 ? x.ten.slice(0, 13) + '…' : x.ten
    h += `<g data-mang="${thoat(x.ten)}" style="cursor:pointer"><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${x.biet > 3 ? 7 : 5}" fill="${mau}"/><text x="${px.toFixed(1)}" y="${(py + (py < 0 ? -10 : 17)).toFixed(1)}" font-size="10" text-anchor="middle" fill="currentColor">${thoat(nhan)}</text></g>`
  })
  h += `<circle cx="0" cy="0" r="22" fill="#3949ab"/><text x="0" y="4" font-size="11" text-anchor="middle" fill="#fff" font-weight="600">${thoat(m.tam.length > 9 ? m.tam.slice(0, 8) + '…' : m.tam)}</text>`
  svg.innerHTML = h
  $('mangDs').innerHTML = m.nut.map((x) => `<div><span style="color:${MAU_QH[x.qh] || '#9e9e9e'}">●</span> ${thoat(x.cau)} <button class="lien" data-mang="${thoat(x.ten)}">→</button></div>`).join('') +
    (m.goiY?.length ? `<div>✨ Sáng lên khi nghĩ tới ${thoat(m.tam)}: ${m.goiY.map((g) => `<button class="lien" data-mang="${thoat(g.ten)}" style="opacity:${(0.45 + 0.55 * g.sang).toFixed(2)}">${thoat(g.ten)}</button>`).join(', ')}</div>` : '') +
    `<div class="mo">${m.tong} mối nối${m.tong > n ? ', hiện ' + n : ''}. Nét đứt: thứ khác nối tới ${thoat(m.tam)}. Nét đậm: mối nối đã mạnh lên nhờ học (đã học ${m.hoc || 0} mối).${m.thieu.length ? ' Hồ sơ còn thiếu: ' + m.thieu.length + ' mục.' : ''}</div>`
}
for (const id of ['mangHinh', 'mangDs', 'mangLoi']) $(id).addEventListener('click', (e) => {
  const g = e.target.closest('[data-mang]'); if (!g) return
  if (g.dataset.lui != null) mangLs = mangLs.slice(0, +g.dataset.lui)
  veMang(g.dataset.mang)
})
$('mangXem').addEventListener('click', () => { mangLs = []; veMang($('mangTen').value) })
$('mangTen').addEventListener('keydown', (e) => { if (e.key === 'Enter') { mangLs = []; veMang($('mangTen').value) } })
$('mangBang').parentElement.addEventListener('toggle', async () => {
  const b = await goi('bangQuanHe')
  $('mangBang').innerHTML = '<table><tr><th>Quan hệ</th><th>Bắc cầu</th><th>Hai chiều</th><th>Chiều ngược</th></tr>' + b.map((x) => `<tr><td>${thoat(x.qh)}</td><td>${x.bac_cau ? '✓' : ''}</td><td>${x.doi_xung ? '✓' : ''}</td><td>${thoat(x.nghich)}</td></tr>`).join('') + '</table>'
}, { once: true })
$('ds-hoan').addEventListener('click', async (e) => { const n = e.target.dataset.h; if (n && confirm('Hoàn tác việc này?')) { await goi('hoanTacNhom', n); ve() } })
$('ds-dl').addEventListener('click', async (e) => { const n = e.target.dataset.dl; if (n && confirm('Quay về điểm lưu “' + n + '”? Mọi thay đổi sau đó sẽ được hoàn tác (vẫn hoàn tác lại được).')) { await goi('quayVe', n); ve() } })
$('datDl').addEventListener('click', async () => { const t = $('tenDl').value.trim() || new Date().toLocaleString('vi-VN'); await goi('datDiemLuu', t); $('tenDl').value = ''; ve() })
$('xuat').addEventListener('click', async () => {
  const b = new Blob([await goi('xuat')], { type: 'application/json' })
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `nova-${new Date().toISOString().slice(0, 10)}.nova`; a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
})
$('nhapNut').addEventListener('click', () => $('nhap').click())
$('taiMay').addEventListener('click', async () => {
  if (!confirm('Thay bộ não trên máy này bằng bộ não mới nhất trên mây (gói gốc + mọi bài thầy AI)? Những gì bạn tự dạy trên máy này sẽ MẤT (nên xuất tệp .nova trước).')) return
  $('taiMay').disabled = true; $('taiMay').textContent = 'Đang tải…'
  const r = await goi('taiNaoMay')
  if (r.ok) location.reload(); else { alert(r.loi); $('taiMay').disabled = false; $('taiMay').textContent = 'Tải não mới từ mây' }
})
// ---------- Sao lưu não lên mây (chủ 29/12, cách A) ----------
// Máy của chủ (đã nhập mã chủ) tự gửi bộ não (tệp .nova nén gzip) lên thầy AI mỗi ngày một lần; giữ 7 bản.
// Khôi phục: chọn một ngày, tải về, kiểm tra mã rồi thay bộ não. Máy khách / chưa có mã thì không tự gửi.
const ngayMayVN = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)
async function nenGzip(chu) { return new Response(new Blob([chu]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer() }
async function moGzip(b) { return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text() }
let dangSaoLuu = false
async function saoLuuMay(tuDong) {
  if (!san || dangSaoLuu || typeof CompressionStream !== 'function') return null
  if (tuDong && (laKhach || localStorage.getItem('nova_sl_ngay') === ngayMayVN())) return null
  const ma = tuDong ? localStorage.getItem('nova_ma_chu') : layMaChu()
  if (!ma) return null
  dangSaoLuu = true
  try {
    const chu = await goi('xuat')
    let dong = 0; try { dong = JSON.parse(chu).so_dong || 0 } catch (e) {}
    const b = await nenGzip(chu)
    const r = await fetch(THAY_URL + '/sao-luu?dong=' + dong + '&ngay=' + ngayMayVN(), { method: 'POST', headers: { 'content-type': 'application/gzip', 'x-ma-chu': ma }, body: b })
    const d = await r.json().catch(() => ({}))
    if (d.loi === 'sai_ma') { localStorage.removeItem('nova_ma_chu'); return { loi: 'Mã chủ không đúng.' } }
    if (!r.ok || !d.ok) return { loi: d.loi || 'máy chủ trả lỗi ' + r.status }
    localStorage.setItem('nova_ma_chu', ma); localStorage.setItem('nova_sl_ngay', d.ngay); localStorage.setItem('nova_sl_tin', `${d.ngay} · ${soVN(d.kb)} KB nén`)
    veSaoLuu()
    return d
  } catch (e) { return { loi: String(e.message || e) } } finally { dangSaoLuu = false }
}
function veSaoLuu() { const t = localStorage.getItem('nova_sl_tin'); $('slTin').textContent = t ? 'Bản gần nhất trên mây: ' + t : (laKhach ? 'Máy khách không sao lưu lên mây.' : 'Chưa sao lưu lên mây (cần mã chủ).') }
$('slGui').addEventListener('click', async () => {
  $('slGui').disabled = true; $('slTin').textContent = 'Đang nén và gửi…'
  const r = await saoLuuMay(false)
  $('slGui').disabled = false
  if (!r) veSaoLuu(); else if (r.loi) $('slTin').textContent = 'Chưa sao lưu được: ' + r.loi; else veSaoLuu()
})
$('slKhoiPhuc').addEventListener('click', async () => {
  const ds = $('slDs')
  if (ds.childElementCount) { ds.innerHTML = ''; return }
  const ma = layMaChu(); if (!ma) return
  try {
    const r = await fetch(THAY_URL + '/sao-luu', { headers: { 'x-ma-chu': ma } }); const d = await r.json()
    if (d.loi === 'sai_ma') { localStorage.removeItem('nova_ma_chu'); alert('Mã chủ không đúng.'); return }
    localStorage.setItem('nova_ma_chu', ma)
    if (!d.ds || !d.ds.length) { ds.innerHTML = '<div class="mo">Trên mây chưa có bản sao lưu nào.</div>'; return }
    ds.innerHTML = d.ds.slice().reverse().map((x) => `<button class="nut nho phu" data-ngay="${x.ngay}">${ten7(x.ngay)} · ${soVN(x.kb || 0)} KB</button>`).join('')
  } catch (e) { alert('Không nối được máy chủ: ' + (e.message || e)) }
})
$('slDs').addEventListener('click', async (e) => {
  const ngay = e.target.dataset?.ngay; if (!ngay) return
  if (!confirm(`Thay bộ não trên máy này bằng bản sao lưu ngày ${ten7(ngay)}? Những gì dạy sau ngày đó trên máy này sẽ mất.`)) return
  try {
    e.target.disabled = true; e.target.textContent = 'Đang tải…'
    const r = await fetch(THAY_URL + '/sao-luu?ngay=' + ngay, { headers: { 'x-ma-chu': localStorage.getItem('nova_ma_chu') || '' } })
    if (!r.ok) throw new Error('máy chủ trả lỗi ' + r.status)
    const chu = await moGzip(await r.arrayBuffer())
    const n = await goi('kiemTep', chu)
    await goi('thayNao', chu)
    localStorage.setItem('nova_sl_ngay', ngayMayVN())
    alert(`Đã khôi phục: ${soVN(n)} mệnh đề.`); location.reload()
  } catch (er) { alert('Không khôi phục được: ' + (er.message || er)); e.target.disabled = false; e.target.textContent = ten7(ngay) }
})
$('nhap').addEventListener('change', async () => {
  const f = $('nhap').files[0]; if (!f) return
  try {
    const chu = await f.text()
    const n = await goi('kiemTep', chu)
    if (!confirm(`Tệp hợp lệ: ${n} mệnh đề. Thay bộ não trên máy này bằng tệp này? (Nên xuất bản hiện tại trước.)`)) return
    await goi('thayNao', chu); location.reload()
  } catch (e) { alert('Không nhập được: ' + e.message) }
  $('nhap').value = ''
})

// ---------- Học (thầy AI + báo cáo) ----------
let dangHoc = false, ketQuaHoc = '', ngayXem = null
async function hocThay(baoNgay) {
  if (!san || dangHoc) return
  dangHoc = true
  try {
    const r = await goi('dongBoThay')
    if (r.tat) ketQuaHoc = 'Đang tắt học từ thầy AI.'
    else if (r.loi) ketQuaHoc = `Chưa nối được thầy AI (${r.loi}). Có mạng sẽ học tiếp.`
    else ketQuaHoc = r.bai ? `Vừa học ${r.bai} bài: ${r.moi} câu mới, ${r.them} câu thêm bằng chứng${r.cach_noi ? `, ${r.cach_noi} cách nói` : ''}${r.tra_loi ? `, giải ${r.tra_loi} thắc mắc` : ''}${r.thi ? `, kiểm tra: hiểu ${r.thi.hieu}/${r.thi.n}, đúng ${r.thi.dung}/${r.thi.n}` : ''}${r.mau_thuan ? `, ${r.mau_thuan} chỗ khác ý (${r.theo_thay} theo thầy, ${r.theo_chu} theo bạn)` : ''}.` : 'Chưa có bài mới (thầy soạn bài mỗi 15 phút).'
  } catch (e) { ketQuaHoc = 'Lỗi học: ' + e.message } finally { dangHoc = false }
  if (baoNgay || theDangMo() === 't-hoc') ve()
}
const ten7 = (d) => { const [y, m, n] = d.split('-'); return `${n}/${m}` }
async function veHoc() {
  const bc = await goi('baoCaoHoc', ngayXem)
  const hom = bc.ngay.at(-1), th = bc.thay
  const nTh = th && th.ngay ? th.ngay[Object.keys(th.ngay).sort().at(-1)] : null
  const o = [[hom.thay, 'thầy AI dạy'], [hom.chu, 'bạn dạy'], [hom.nova, 'NOVA tự suy ra'], [hom.giai_thay + hom.giai_chu, 'thắc mắc được giải'], [nTh ? nTh.loai : '–', 'câu bị loại (2 AI không đồng ý)'], [bc.tong, 'tổng mệnh đề NOVA biết']]
  $('hocHomNay').innerHTML = o.map(([n, t]) => `<div><b>${n}</b>${t}</div>`).join('')
  $('hocThem').textContent = th && th.so_bai != null ? `Thầy đã soạn ${th.so_bai} bài, ${th.tong_cau} câu đạt. Chủ đề kế tiếp: ${th.chu_de_ke}. Câu hỏi đang chờ thầy: ${th.hoi_cho ?? 0}.`.replace(' Chủ đề kế tiếp: undefined.', '') : 'Không có mạng: chỉ hiện số liệu trên máy.'
  // Biểu đồ cột chồng: một cột mỗi ngày, ba nguồn. Rê / chạm để xem số.
  const max = Math.max(1, ...bc.ngay.map((d) => d.thay + d.chu + d.nova))
  $('bieuDo').innerHTML = bc.ngay.map((d) => {
    const tong = d.thay + d.chu + d.nova
    const doan = [['nova', d.nova], ['chu', d.chu], ['thay', d.thay]].filter((x) => x[1]).map(([k, n]) => `<i style="height:${(n / max) * 100}%;background:var(--nguon-${k})"></i>`)
    return `<div class="cot${d.ngay === bc.xem ? ' chon' : ''}" data-ngay="${d.ngay}" title="${ten7(d.ngay)}: thầy AI ${d.thay}, bạn ${d.chu}, NOVA ${d.nova}, giải ${d.giai_thay + d.giai_chu} thắc mắc">${tong ? `<b>${tong}</b>` : ''}${doan.reverse().join('')}</div>`
  }).join('')
  $('nhanNgay').innerHTML = bc.ngay.map((d) => `<span>${ten7(d.ngay)}</span>`).join('')
  if (th && th.han_muc) {
    const pt = Math.min(100, (th.han_muc.dung / th.han_muc.gioi_han) * 100)
    $('thanhHm').style.width = pt.toFixed(1) + '%'
    $('chuHm').textContent = `Đã dùng ${th.han_muc.dung.toLocaleString('vi-VN')} / ${th.han_muc.gioi_han.toLocaleString('vi-VN')} neuron (${pt.toFixed(0)}%)${th.han_muc.het ? ' · đã hết, 7 giờ sáng mai học tiếp' : ''}. Hạn mức đặt lại lúc 7 giờ sáng.`
  } else { $('thanhHm').style.width = '0'; $('chuHm').textContent = 'Không có mạng.' }
  const TEN = { thay: 'thầy AI', chu: 'bạn', nova: 'NOVA suy ra', khac: 'khác' }
  $('tdCau').textContent = `Câu mới ngày ${ten7(bc.xem)} (${bc.cau.length})`
  $('dsCauHoc').innerHTML = bc.cau.slice(0, 200).map((c) => `<div>${thoat(c.cau)} <span class="mo">· ${TEN[c.nguon] || c.nguon}</span></div>`).join('') || '<div class="mo">Chưa có câu mới.</div>'
  const cd = bc.cai_dat
  document.querySelectorAll('#cdThay button').forEach((b) => b.classList.toggle('hien', (b.dataset.v === '1') === cd.thay_bat))
  document.querySelectorAll('#cdHuan button').forEach((b) => b.classList.toggle('hien', (b.dataset.v === '1') === cd.huan_luyen))
  document.querySelectorAll('#cdDoan button').forEach((b) => b.classList.toggle('hien', (b.dataset.v === '1') === cd.doan_y_ai))
  document.querySelectorAll('#cdTM button').forEach((b) => b.classList.toggle('hien', (b.dataset.v === '1') === cd.tai_mieng))
  document.querySelectorAll('#cdTA button').forEach((b) => b.classList.toggle('hien', (b.dataset.v === '1') === cd.tai_ai))
  document.querySelectorAll('#cdTNR button').forEach((b) => b.classList.toggle('hien', (b.dataset.v === '1') === cd.tai_no_ron))
  document.querySelectorAll('#cdNG button').forEach((b) => b.classList.toggle('hien', (b.dataset.v === '1') === cd.nghia_gan))
  const ng = bc.nghia_gan || {}
  $('nghiaGan').innerHTML = !cd.nghia_gan ? '<div class="mo">Đang tắt.</div><button class="nut" id="batNG" style="margin-top:6px">⬇️ Bật và tải (~120 MB)</button>'
    : ng.san ? '<div>✓ Đã sẵn sàng trên máy.</div>'
    : ng.loi ? `<div class="mo">Tải chưa được: ${thoat(ng.loi).slice(0, 160)}. Bấm Tắt rồi Bật lại ở hàng cài đặt để thử lại.</div>`
    : `<div>Đang ${thoat(ng.buoc || 'chuẩn bị')}… <b>${ng.tien || 0}%</b> <span class="mo">(để app mở, đừng tắt màn hình)</span></div>`
  if (cd.nghia_gan && !ng.san && !ng.loi) { clearTimeout(veHoc.hen); veHoc.hen = setTimeout(veHoc, 2000) }
  const tn = bc.tai_no_ron
  $('taiNR').innerHTML = !cd.tai_no_ron ? '<div class="mo">Đang tắt.</div>'
    : tn.dang_hoc ? `<div>Đang học… <b>${Math.round(tn.tien * 100)}%</b></div>`
    : tn.san ? `<div>Nghe đúng <b>${tn.dung == null ? '?' : Math.round(tn.dung * 100) + '%'}</b> câu thử để riêng · học từ <b>${tn.so_mau.toLocaleString('vi-VN')}</b> câu mẫu · trọng số ${tn.kb} KB</div><div class="mo">Học lúc ${new Date(tn.luc).toLocaleString('vi-VN')}${tn.cu ? ' · có cách nói mới, sẽ học lại khi rảnh' : ''}</div>`
    : '<div class="mo">Chưa học (để app mở vài giây là học xong).</div>'
  const kt = bc.kiem_tra || [], ptk = (a, n) => (n ? Math.round((a / n) * 100) : 0)
  $('kiemTra').innerHTML = !kt.length ? '<div class="mo">Chưa có bài kiểm tra (thầy hỏi thử kèm mỗi bài mới).</div>'
    : `<div>${ten7(kt.at(-1).ngay)}: hiểu <b>${ptk(kt.at(-1).hieu, kt.at(-1).n)}%</b> · đúng <b>${ptk(kt.at(-1).dung, kt.at(-1).n)}%</b> <span class="mo">(${kt.at(-1).n} câu)</span></div>`
      + (kt.length > 1 ? `<div class="mo">Các ngày trước (đúng): ${kt.slice(0, -1).map((d) => `${ten7(d.ngay)} ${ptk(d.dung, d.n)}%`).join(' · ')}</div>` : '')
      + (kt.at(-1).sai.length ? `<details style="margin-top:4px"><summary class="mo">Câu chưa đúng (${kt.at(-1).sai.length})</summary>${kt.at(-1).sai.slice().reverse().map((x) => `<div style="font-size:13px;margin-top:4px">❓ ${thoat(x.hoi)}<br><span class="mo">NOVA: ${thoat(x.nova)}</span><br><span class="mo">Đáp án: ${thoat(x.dap)}</span></div>`).join('')}</details>` : '')
  // Cách nói: tỉ lệ hiểu câu nói tự nhiên (thầy AI phỏng vấn) + số khuôn trên máy này.
  const ngNoi = th && th.ngay ? Object.keys(th.ngay).sort().map((d) => [d, th.ngay[d].noi]).filter((x) => x[1] && x[1].pv_hoi) : []
  const pt = (n) => Math.round((n.pv_hieu / n.pv_hoi) * 100)
  const cn = bc.cach_noi
  $('cachNoi').innerHTML = (ngNoi.length ? `<div>Hiểu câu nói tự nhiên: <b>${pt(ngNoi.at(-1)[1])}%</b> <span class="mo">(${ten7(ngNoi.at(-1)[0])}, ${ngNoi.at(-1)[1].pv_hoi} câu thầy hỏi thử)</span></div>` + (ngNoi.length > 1 ? `<div class="mo">Các ngày trước: ${ngNoi.slice(0, -1).map(([d, n]) => `${ten7(d)} ${pt(n)}%`).join(' · ')}</div>` : '') : '<div class="mo">Thầy chưa hỏi thử hôm nay.</div>')
    + `<div style="margin-top:4px">Trên máy này: <b>${cn.kh}</b> cách hỏi · <b>${cn.kd}</b> cách trả lời · <b>${cn.gv}</b> câu trò chuyện</div>`
    + (th && th.cach_noi && th.cach_noi.chua_hieu.length ? `<div class="mo" style="margin-top:4px">Câu NOVA còn chưa hiểu (thầy đang dạy): ${th.cach_noi.chua_hieu.map((c) => '“' + thoat(c) + '”').join(', ')}</div>` : '')
  veVinhDanh()
  $('lanHoc').textContent = (cd.lan_cuoi ? `Lần học gần nhất: ${new Date(cd.lan_cuoi.luc).toLocaleString('vi-VN')}. ` : '') + ketQuaHoc
}
// Bảng vinh danh người góp AI (thầy AI giữ; không có mã khóa, không có tài khoản).
let lucVD = 0
async function veVinhDanh() {
  const o = $('vinhDanh')
  if (Date.now() - lucVD < 30000) return
  lucVD = Date.now()
  try {
    const v = await (await fetch(THAY_URL + '/vinh-danh')).json()
    const so = (n) => Number(n || 0).toLocaleString('vi-VN')
    o.classList.toggle('mo', !v.ds.length)
    o.innerHTML = v.ds.length ? v.ds.slice(0, 20).map((c, i) => `<div class="vd-hang"><span>${['🥇', '🥈', '🥉'][i] || (i + 1) + '.'} ${thoat(c.ten)}${c.dang_gop ? '' : ' <span class="mo">(đã thôi)</span>'}</span><span>${so(c.cau)} câu${c.hom_nay ? ` <span class="mo">+${so(c.hom_nay)} hôm nay</span>` : ''}</span></div>`).join('') + `<div class="mo" style="margin-top:4px">${v.ds.filter((c) => c.dang_gop).length} người đang góp · ${so(v.tong_gop)} câu nhờ AI người góp</div>` : 'Chưa có ai góp AI. Bạn có tài khoản Cloudflare miễn phí thì góp được, NOVA học nhanh hơn.'
  } catch { o.textContent = 'Không có mạng.' }
}
$('bieuDo').addEventListener('click', (e) => { const c = e.target.closest('.cot'); if (c) { ngayXem = c.dataset.ngay; veHoc() } })
$('nghiaGan').addEventListener('click', async (e) => { if (e.target.id !== 'batNG') return; e.target.disabled = true; e.target.textContent = 'Đang bắt đầu tải…'; await goi('caiDatThay', 'nghia_gan', true); ve() })
for (const [id, ten] of [['cdThay', 'thay_bat'], ['cdHuan', 'huan_luyen'], ['cdDoan', 'doan_y_ai'], ['cdTM', 'tai_mieng'], ['cdTA', 'tai_ai'], ['cdTNR', 'tai_no_ron'], ['cdNG', 'nghia_gan']])
  $(id).addEventListener('click', async (e) => { const v = e.target.dataset.v; if (v == null) return; await goi('caiDatThay', ten, v === '1'); if (ten === 'thay_bat' && v === '1') hocThay(true); ve() })

// Kéo xuống ở đầu trang Học quá ~80px rồi thả thì học ngay (không có nút làm mới).
function keoLamMoi(vung, lam, chuLam = '↻ Đang làm mới…') {
  const bao = document.createElement('div'); bao.className = 'keoMoi'; document.body.appendChild(bao)
  let y0 = -1, x0 = 0, dy = 0, xong = false
  const oDau = (t) => { for (let e = t; e && e !== document.documentElement; e = e.parentElement) if (e.scrollTop > 0) return false; return true }
  addEventListener('touchstart', (e) => {
    y0 = -1; dy = 0; xong = false
    if (e.touches.length !== 1 || !vung.contains(e.target) || !vung.classList.contains('hien') || !oDau(e.target) || e.target.closest('input,textarea,select')) return
    y0 = e.touches[0].clientY; x0 = e.touches[0].clientX
  }, { capture: true, passive: true })
  addEventListener('touchmove', (e) => {
    if (y0 < 0) return
    if (e.touches.length !== 1) { y0 = -1; bao.classList.remove('hien'); return }
    dy = e.touches[0].clientY - y0
    if (dy <= 10 || Math.abs(e.touches[0].clientX - x0) > dy) { bao.classList.remove('hien'); return }
    bao.classList.add('hien'); bao.textContent = dy > 80 ? '↻ Thả để làm mới' : '↓ Kéo xuống để làm mới'
    bao.style.transform = 'translate(-50%,' + Math.min(dy, 120) * 0.5 + 'px)'
  }, { capture: true, passive: true })
  const tha = () => {
    if (y0 >= 0 && dy > 80 && !xong) { xong = true; bao.textContent = chuLam; setTimeout(() => bao.classList.remove('hien'), 900); lam() }
    else bao.classList.remove('hien')
    y0 = -1; dy = 0
  }
  addEventListener('touchend', tha, true); addEventListener('touchcancel', tha, true)
}
// Mọi trang đều kéo xuống để làm mới (chủ 22/12).
keoLamMoi($('t-hoc'), () => { ketQuaHoc = 'Đang học…'; ve(); hocThay(true) }, '↻ Đang học…')
keoLamMoi($('t-huan'), () => veHuan())
for (const id of ['t-chat', 't-day', 't-kho']) if ($(id)) keoLamMoi($(id), () => ve())

// ---------- chép chữ (link NOVA, yêu cầu soạn giáo án) ----------
async function chep(chu) {
  try { await navigator.clipboard.writeText(chu); return true } catch (e) {
    const t = document.createElement('textarea'); t.value = chu; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select()
    let ok = false; try { ok = document.execCommand('copy') } catch (e2) {} t.remove(); return ok
  }
}
const LINK_NOVA = 'https://nova.mvuongweb.online/'
$('chepLink').addEventListener('click', async () => {
  const ok = await chep(LINK_NOVA)
  const b = $('chepLink'); b.textContent = ok ? '✓ Đã chép' : 'Lỗi chép'
  setTimeout(() => { b.textContent = '📋 Chép' }, ok ? 1500 : 6000)
})

// ---------- Huấn luyện bằng giáo án (chỉ máy của chủ) ----------
$('nutHuan').addEventListener('click', () => {
  document.querySelectorAll('nav button').forEach((x) => x.classList.remove('hien'))
  document.querySelectorAll('.trang').forEach((t) => t.classList.toggle('hien', t.id === 't-huan'))
  ve()
})
// Chủ đề: nút ▾ xổ danh sách nhỏ gọn; gõ chữ thì lọc. Chọn xong / chạm ra ngoài thì thu lại.
function veChuDe(loc = '') {
  const q = boDauUI(loc.trim())
  const html = CHU_DE.map(([nhom, ds]) => {
    const co = ds.filter((c) => !q || boDauUI(c).includes(q) || boDauUI(nhom).includes(q))
    return co.length ? `<b>${thoat(nhom)}</b>` + co.map((c) => `<button type="button" data-c="${thoat(c)}"${c === $('hlChuDe').value ? ' class="chon"' : ''}>${thoat(c)}</button>`).join('') : ''
  }).join('')
  $('hlDs').innerHTML = html || '<b>Không có chủ đề khớp, cứ gõ chủ đề của bạn</b>'
}
const boDauUI = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
const dongChuDe = () => { $('hlDs').hidden = true }
$('hlXo').addEventListener('click', (e) => { e.stopPropagation(); const d = $('hlDs'); if (d.hidden) { veChuDe(); d.hidden = false; d.scrollTop = 0 } else dongChuDe() })
$('hlChuDe').addEventListener('input', () => { if ($('hlChuDe').value.trim()) { veChuDe($('hlChuDe').value); $('hlDs').hidden = false } else dongChuDe() })
$('hlDs').addEventListener('click', (e) => { e.stopPropagation(); const b = e.target.closest('button[data-c]'); if (!b) return; $('hlChuDe').value = b.dataset.c; dongChuDe() })
document.addEventListener('click', (e) => { if (!e.target.closest('.xo-vung')) dongChuDe() })
$('hlChep').addEventListener('click', async () => {
  const ok = await chep(yeuCauSoan($('hlChuDe').value, $('hlSo').value))
  const b = $('hlChep'); b.textContent = ok ? '✓ Đã chép, dán sang AI kia nhé' : 'Không chép được'
  setTimeout(() => { b.textContent = '📋 Chép yêu cầu' }, 2500)
})
const demDong = () => { const n = $('hlDuLieu').value.split(/\n/).filter((x) => x.trim()).length; $('hlDem').textContent = n ? `${n.toLocaleString('vi-VN')} dòng` : '' }
$('hlDuLieu').addEventListener('input', demDong)
const soVN = (n) => Number(n || 0).toLocaleString('vi-VN')
const dsGon = (tieuDe, ds) => ds.length ? `<details style="margin-top:4px"><summary>${tieuDe} (${soVN(ds.length)})</summary><div class="mo" style="max-height:220px;overflow:auto">${ds.slice(0, 300).map(thoat).join('<br>')}</div></details>` : ''
$('hlNap').addEventListener('click', async () => {
  const chu = $('hlDuLieu').value; if (!chu.trim()) return
  const kq = $('hlKetQua'), nut = $('hlNap')
  nut.disabled = true; kq.textContent = 'Đang lọc trên máy…'
  try {
    const l = await goi('locGiaoAn', chu)
    if (!l.moi.length) { kq.innerHTML = `Không có câu mới để nạp · ${soVN(l.da_biet)} câu đã biết · ${soVN(l.sai.length)} câu sai mẫu` + dsGon('Câu sai mẫu', l.sai); return }
    let ma = localStorage.getItem('nova_ma_chu')
    if (!ma) { ma = (prompt('Nhập mã chủ (chỉ hỏi một lần):') || '').trim(); if (!ma) { kq.textContent = 'Cần mã chủ để nạp vào não chung.'; return } }
    let vao = 0
    for (let i = 0; i < l.moi.length; i += GOI_MOI_LAN) {
      kq.textContent = `Đang gửi ${soVN(Math.min(i + GOI_MOI_LAN, l.moi.length))} / ${soVN(l.moi.length)} câu…`
      const r = await (await fetch(THAY_URL + '/nap', { method: 'POST', headers: { 'content-type': 'application/json', 'x-ma-chu': ma }, body: JSON.stringify({ chu_de: $('hlChuDe').value, cau: l.moi.slice(i, i + GOI_MOI_LAN) }) })).json()
      if (r.loi === 'sai_ma') { localStorage.removeItem('nova_ma_chu'); kq.textContent = 'Mã chủ không đúng. Bấm “Nạp dữ liệu” để nhập lại.'; return }
      if (r.loi) throw new Error(r.loi)
      vao += r.vao_hang || 0
    }
    localStorage.setItem('nova_ma_chu', ma)
    $('hlDuLieu').value = ''; demDong()
    kq.innerHTML = `✓ Đã xếp ${soVN(vao)} câu vào hàng chờ · ${soVN(l.da_biet)} câu đã biết · ${soVN(l.sai.length)} câu sai mẫu (bỏ)` + dsGon('Câu sai mẫu', l.sai) + '<div class="mo">Thầy AI chấm dần mỗi 15 phút, câu đạt vào não chung.</div>'
    veHuan()
  } catch (e) { kq.textContent = 'Lỗi: ' + (e.message || e) + '. Kiểm tra mạng rồi thử lại.' } finally { nut.disabled = false }
})
// Từ đồng nghĩa (chủ 22/12): nằm trong não chung trên thầy AI, chủ (mã chủ) thêm / bỏ, máy nào cũng tải về.
function layMaChu() {
  let ma = localStorage.getItem('nova_ma_chu')
  if (!ma) ma = (prompt('Nhập mã chủ (chỉ hỏi một lần):') || '').trim()
  return ma || null
}
// Từ chủ dạy trên máy này trước khi có não chung: gửi lên một lần (khi đã có mã chủ).
async function guiDNCu() {
  const ma = localStorage.getItem('nova_ma_chu'); if (!ma) return
  const cu = (await goi('dsDongNghia')).filter((d) => d.cu); if (!cu.length) return
  await goi('themDongNghia', cu.map((d) => `${d.tu} = ${d.chuan}`).join('\n'), ma).catch(() => null)
}
async function veDN() {
  const ds = await goi('dsDongNghia')
  $('dnTom').textContent = `Danh sách (${soVN(ds.length)} từ)`
  $('dnDs').innerHTML = ds.length ? ds.map((d) => `<div class="dn-dong"><span><b>${thoat(d.tu)}</b> = ${thoat(d.chuan)}</span><button type="button" data-xoa="${thoat(d.tu)}" aria-label="Bỏ">✕</button></div>`).join('') : '<div class="mo">Chưa có từ nào.</div>'
}
async function themDN(chu, nut) {
  const ma = layMaChu(); if (!ma) { $('dnBao').textContent = 'Cần mã chủ để thêm vào não chung.'; return false }
  nut.disabled = true; $('dnBao').textContent = 'Đang gửi lên não chung…'
  try {
    const r = await goi('themDongNghia', chu, ma)
    if (r.loi === 'sai_ma') { localStorage.removeItem('nova_ma_chu'); $('dnBao').textContent = 'Mã chủ không đúng, bấm lại để nhập lại.'; return false }
    if (r.loi) throw new Error(r.loi)
    localStorage.setItem('nova_ma_chu', ma)
    $('dnBao').textContent = (r.doc ? `✓ Đã thêm ${soVN(r.them)} / ${soVN(r.doc)} cặp vào não chung.` : 'Không đọc được cặp nào (mẫu: xe hơi = ô tô).') + (r.ten ? `\nGửi thầy ${r.ten} câu gộp tên (như “Xe lửa còn gọi là tàu hỏa.”).` : '') + (r.bo?.length ? `\nBỏ ${r.bo.length} dòng: ${r.bo.slice(0, 5).join(' · ')}${r.bo.length > 5 ? ' …' : ''}` : '')
    veDN(); return !!r.doc
  } catch (e) { $('dnBao').textContent = 'Lỗi: ' + (e.message || e) + '. Kiểm tra mạng rồi thử lại.'; return false } finally { nut.disabled = false }
}
$('dnThem').addEventListener('click', async () => { if (await themDN(`${$('dnTu').value} = ${$('dnChuan').value}`, $('dnThem'))) { $('dnTu').value = ''; $('dnChuan').value = '' } })
$('dnChuan').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('dnThem').click() })
$('dnNap').addEventListener('click', async () => { if ($('dnDan').value.trim() && await themDN($('dnDan').value, $('dnNap'))) $('dnDan').value = '' })
const YEU_CAU_DN = `Bạn soạn danh sách TỪ ĐỒNG NGHĨA tiếng Việt để nạp vào phần mềm NOVA. Phần mềm chỉ đọc được đúng một kiểu viết, viết sai sẽ bị bỏ.

KIỂU VIẾT BẮT BUỘC: từ = từ, các cặp cách nhau dấu phẩy, mỗi dòng 5 đến 10 cặp.
Bên phải dấu = là từ phổ thông, hay dùng nhất. Bên trái là cách nói khác (từ địa phương, từ cũ, từ nói tắt, tên gọi khác).

MẪU KẾT QUẢ (viết y như vầy):
xe hơi = ô tô, xe lửa = tàu hỏa, heo = lợn, bắp = ngô, trái thơm = quả dứa
rành = biết, thạo = biết, tại sao = vì sao, chỗ nào = ở đâu, bao nhiu = bao nhiêu
xinh = đẹp, mau = nhanh, bự = to, mắc = đắt, hổng = không

LUẬT:
1. Mỗi từ 1 đến 3 chữ, viết đủ dấu, không có số.
2. Không viết câu, không giải thích, không ghi loại từ (không viết "Đẹp là tính từ", "hai từ có nét chung").
3. Không đánh số, không gạch đầu dòng, không tiêu đề, không in đậm, không lời chào.
4. Không dùng từ một chữ cái, không dùng từ nhiều nghĩa (ba, trái, bông, má).
5. Mỗi từ bên trái chỉ xuất hiện một lần. Không viết cặp ngược lại (đã có "heo = lợn" thì không viết "lợn = heo").

Hãy viết 100 cặp. Chủ đề: cách nói hằng ngày, con vật, đồ vật, đồ ăn, cách hỏi. Bắt đầu viết ngay dòng đầu tiên, không nói gì thêm.`
$('dnChep').addEventListener('click', async () => { const ok = await chep(YEU_CAU_DN); const b = $('dnChep'); b.textContent = ok ? '✓ Đã chép, dán sang AI kia nhé' : 'Không chép được'; setTimeout(() => { b.textContent = '📋 Chép yêu cầu cho AI khác' }, 2500) })
$('dnDs').addEventListener('click', async (e) => {
  const b = e.target.closest('button[data-xoa]'); if (!b) return
  const ma = layMaChu(); if (!ma) return
  const r = await goi('xoaDongNghia', b.dataset.xoa, ma)
  if (r.loi === 'sai_ma') { localStorage.removeItem('nova_ma_chu'); $('dnBao').textContent = 'Mã chủ không đúng.'; return }
  $('dnBao').textContent = r.loi ? 'Lỗi: ' + r.loi : 'Đã bỏ “' + b.dataset.xoa + '” khỏi não chung.'; veDN()
})
// Nhớ chủ đề và số câu đã chọn (lần sau mở lại vẫn còn).
$('hlChuDe').value = localStorage.getItem('nova-hl-chu-de') || ''
$('hlSo').value = localStorage.getItem('nova-hl-so') || $('hlSo').value
const luuChon = () => { localStorage.setItem('nova-hl-chu-de', $('hlChuDe').value.trim()); localStorage.setItem('nova-hl-so', $('hlSo').value) }
$('hlChuDe').addEventListener('change', luuChon); $('hlSo').addEventListener('change', luuChon)
$('hlDs').addEventListener('click', luuChon)
async function veHuan() {
  goi('taiDongNghia').then(guiDNCu).then(veDN, veDN).catch(() => null)
  const o = $('hlHang')
  try {
    const bc = await (await fetch(THAY_URL + '/bao-cao?hang=1')).json()
    const g = bc.giao_an || { cho: 0, loai: [] }
    const hom = Object.keys(bc.ngay || {}).sort().at(-1), n = (bc.ngay || {})[hom] || {}
    const phut = Math.ceil(g.cho / 200) * 15
    o.innerHTML = `Đang chờ chấm: <b>${soVN(g.cho)}</b> câu${g.cho ? ` (khoảng ${phut < 90 ? phut + ' phút' : Math.round(phut / 60) + ' giờ'})` : ''}<br>Hôm nay: nhận ${soVN(n.nap_nhan)} câu · loại ${soVN(n.nap_loai)} câu` + (bc.han_muc?.het ? '<br>Hết lượt AI hôm nay, 7 giờ sáng mai chấm tiếp.' : '') + dsGon('Câu bị loại gần đây', g.loai)
  } catch { o.textContent = 'Không có mạng.' }
}

// ---------- Lab ----------
$('chayLab').addEventListener('click', async () => {
  $('kq-lab').innerHTML = '<div class="the mo">Đang chạy…</div>'
  const ra = await goi('lab')
  const dat = ra.filter((r) => r.ket === 'dat').length, truot = ra.filter((r) => r.ket === 'truot').length
  const daDo = DO.nhip ? `Đo trên máy này: ${DO.nhip} nhịp chạy ngầm, lâu nhất ${DO.max.toFixed(0)} ms, chiếm ${(DO.tong / Math.max(1, Date.now() - DO.batDau) * 100).toFixed(2)}% thời gian (mục tiêu ≤ 50 ms, ≤ 5%).` : 'Chưa có số đo chạy ngầm (mở thẻ Thắc mắc, để app mở vài phút).'
  $('kq-lab').innerHTML = `<div class="the"><b class="dat">${dat} đạt</b> · <b class="truot">${truot} trượt</b> · ${ra.length - dat - truot} cần máy thật / chủ chấm<div class="mo" style="margin-top:6px">${daDo}</div></div>` +
    '<div class="the"><table>' + ra.map((r) => `<tr><td class="${r.ket}">${r.ket === 'dat' ? '✓' : r.ket === 'truot' ? '✗' : '·'}</td><td><b>GĐ ${r.gd} #${r.so}</b> ${thoat(r.ten)}<br><span class="mo">${thoat(r.ghi)}${r.ms != null ? ' · ' + r.ms + ' ms' : ''}</span></td></tr>`).join('') + '</table></div>'
})

batDau().catch((e) => { $('trangThai').textContent = 'Lỗi mở bộ não: ' + e.message })

// Ghim tiêu đề ở mọi trang (chủ 22/12): bàn phím bật lên trình duyệt có thể đẩy cả trang lên.
// Thân trang luôn khớp đúng phần màn hình đang thấy (visualViewport) và không bao giờ cuộn cả trang.
;(() => {
  const vv = window.visualViewport
  const khop = () => {
    if (document.scrollingElement && document.scrollingElement.scrollTop) document.scrollingElement.scrollTop = 0
    if (document.body.scrollTop) document.body.scrollTop = 0
    if (!vv) return
    document.body.style.height = Math.round(vv.height) + 'px'
    document.body.style.transform = vv.offsetTop ? `translateY(${Math.round(vv.offsetTop)}px)` : ''
  }
  if (vv) { vv.addEventListener('resize', khop); vv.addEventListener('scroll', khop) }
  addEventListener('scroll', khop, { passive: true }); document.body.addEventListener('scroll', khop, { passive: true })
  addEventListener('focusin', () => setTimeout(khop, 50)); khop()
})()
