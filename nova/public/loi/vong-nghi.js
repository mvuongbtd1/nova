// NOVA – VÒNG NGHĨ (chủ 28/12 "tìm cách cho nova suy nghĩ thật sự" → "a"): đặt mục tiêu → nảy ý cả hai phía (có / không)
// → thử từng ý nhiều bước (trực tiếp, kế thừa từ tổ tiên, loại trừ "đẻ con / đẻ trứng", hai loại rời nhau "cá / thú")
// → tự soát mâu thuẫn → cân nhắc → kết luận, có ngân sách. Mỗi đường nghĩ ghi các LUẬT đã dùng; chủ bảo nghĩ đúng / sai
// thì luật mạnh lên / yếu đi (kng:), luật sai 2 lần mà chưa lần nào đúng thì bỏ (rút kinh nghiệm cách nghĩ).
import { tv, nhe } from './kho.js'
import { phanTich } from './ngon-ngu.js'
import { toTien, moiNganSach } from './suy-luan.js'

const LA = new Set(['là', 'là một'])
const dung = (p) => p && p.tt !== 'bi_bac_bo' && !p.dk?.length && tv(p).f > 0.5
const sai = (p) => p && p.tt !== 'bi_bac_bo' && !p.dk?.length && tv(p).f <= 0.5
const hoa = (s) => String(s).replace(/^\p{Ll}/u, (c) => c.toUpperCase())
const BUOC_TOI = 4000
// "Thú không là loài đẻ trứng" (là + việc làm) cũng là "thú không đẻ trứng".
const cungQh = (pq, qh) => pq === qh || (qh === 'có' && LA.has(pq))

// ---------- kinh nghiệm ----------
export function heSo(kho, luat) {
  const o = kho.lay('kng:' + luat)
  if (!o) return 1
  if (o.sai >= 2 && !o.dung) return 0
  return (o.dung + 1) / (o.dung + o.sai + 1)
}
export function hocNghi(kho, luat, tot) {
  const ds = [...new Set(luat || [])].slice(0, 20)
  if (!ds.length) return 0
  kho.giaoDich(`Rút kinh nghiệm: nghĩ ${tot ? 'đúng' : 'sai'}`, () => {
    for (const l of ds) { const o = kho.lay('kng:' + l) || { l, dung: 0, sai: 0 }; o[tot ? 'dung' : 'sai']++; kho.dat('kng:' + l, o, 'kinh nghiệm', `${l}: ${tot ? 'đúng' : 'sai'}`, 'chu') }
  })
  return ds.length
}

// ---------- công cụ ----------
function moiDem() { return { n: 0 } }
const het = (dem) => ++dem.n > BUOC_TOI
// Hai thuộc tính loại trừ nhau, học từ dữ liệu: cùng chữ đầu ("đẻ con" / "đẻ trứng"), mỗi bên ≥ 3 con có, không con nào có cả hai.
const LT = new WeakMap()
function loaiTru(kho, Y) {
  let m = LT.get(kho); if (!m || m.v !== kho.nk?.length) { m = { v: kho.nk?.length, c: new Map() }; LT.set(kho, m) }
  if (m.c.has(Y)) return m.c.get(Y)
  const tenY = kho.ten(Y), dau = tenY.split(' ')[0], ra = []
  if (tenY.includes(' ') && dau.length >= 2) {
    const giu = new Map() // dt → Set(con)
    for (const p of kho.menhDe()) if (p.qh === 'có' && dung(p)) { const t = kho.ten(p.dt); if (t.split(' ')[0] === dau && t.includes(' ')) { if (!giu.has(p.dt)) giu.set(p.dt, new Set()); giu.get(p.dt).add(p.ct) } }
    const a = giu.get(Y)
    if (a && a.size >= 3) for (const [Q, b] of giu) if (Q !== Y && b.size >= 1 && ![...a].some((x) => b.has(x))) ra.push(Q)
  }
  for (const p of kho.cua(Y)) if (p.qh === 'trái với' && dung(p)) ra.push(p.dt)
  for (const p of kho.toi(Y)) if (p.qh === 'trái với' && dung(p)) ra.push(p.ct)
  m.c.set(Y, [...new Set(ra)])
  return m.c.get(Y)
}
const chaTT = (kho, x) => kho.cua(x).filter((p) => LA.has(p.qh) && dung(p) && !nhe(p)).map((p) => p.dt)
// Hai loại rời nhau: cùng một loại cha trực tiếp, không loại nào nằm trong loại kia, chưa con nào thuộc cả hai.
function roiNhau(kho, Z, Y, tienZ, tienY) {
  if (Z === Y || tienZ.has(Y) || tienY.has(Z)) return false
  const cz = new Set(chaTT(kho, Z))
  if (!chaTT(kho, Y).some((c) => cz.has(c))) return false
  const conY = new Set(kho.toi(Y).filter((p) => LA.has(p.qh) && dung(p)).map((p) => p.ct))
  return !kho.toi(Z).some((p) => LA.has(p.qh) && dung(p) && conY.has(p.ct))
}
const chuoiChu = (kho, x, a) => [kho.ten(x), ...a.chuoi.map((p) => kho.ten(p.dt))].join(' là ')

// Bằng chứng cho / chống "X qh Y" (qh là 'là' hoặc 'có'). Trả { ds: [{phe, w, chu, luat}] }.
export function canNhac(kho, X, qh, Y, dem = moiDem()) {
  const ds = [], T = (k) => kho.ten(k)
  const ns = moiNganSach({ buoc: 1500, sau: 6, ms: 250 })
  const tien = toTien(kho, X, ns), tienSet = new Set(tien.map((a) => a.n))
  const them = (phe, w, chu, luat) => { const h = luat ? heSo(kho, luat) : 1; if (h > 0 && w * h > 0.05) ds.push({ phe, w: w * h, chu: chu + (h !== 1 ? ` (kinh nghiệm ×${h.toFixed(2)})` : ''), luat }) }
  // 1. Trực tiếp.
  for (const p of kho.cua(X)) if ((LA.has(qh) ? LA.has(p.qh) : cungQh(p.qh, qh)) && p.dt === Y && p.tt !== 'bi_bac_bo' && !p.dk?.length) them(dung(p) ? 1 : -1, tv(p).c * (nhe(p) ? 0.6 : 1.2), `Mình đã học: ${T(X)} ${dung(p) ? '' : 'không '}${LA.has(qh) ? 'là' : p.qh === 'có' && kho.laViNgu?.(Y) ? '' : 'có'} ${T(Y)}.`.replace(/\s+/g, ' '), null)
  if (LA.has(qh)) {
    // 2a. Chuỗi "là" tới Y.
    const a = tien.find((o) => o.n === Y)
    if (a && a.xa > 1) them(1, a.tv.c * 0.95, `Lần theo loại: ${chuoiChu(kho, X, a)}.`, 'chuoi_la')
    // 3a. Thuộc một loại rời với Y.
    if (!a) {
      const tienY = new Set(toTien(kho, Y, ns).map((o) => o.n))
      for (const o of tien.slice(0, 8)) { if (het(dem)) break; const tZ = new Set(toTien(kho, o.n, ns).map((u) => u.n)); if (roiNhau(kho, o.n, Y, tZ, tienY)) { them(-1, o.tv.c * 0.8, `${T(X)} là ${T(o.n)}, mà ${T(o.n)} và ${T(Y)} là hai loại khác nhau (cùng thuộc ${chaTT(kho, o.n).filter((c) => chaTT(kho, Y).includes(c)).map(T).join(', ')}).`, `roi:${o.n}|${Y}`); break } }
      // 3b. Y có điều X không có.
      for (const p of kho.cua(Y)) {
        if (het(dem) || p.qh !== 'có' || !dung(p) || p.tt !== 'da_xac_minh') continue
        const r = coKhong(kho, X, 'có', p.dt, dem, tien)
        if (r && r.phe < 0) { them(-1, 0.75 * r.w, `${hoa(T(Y))} có ${T(p.dt)}, nhưng ${r.chu.replace(/\.$/, '')}.`, `dt:${Y}|${p.dt}`); break }
      }
    }
  } else {
    // 2b. Kế thừa từ tổ tiên gần nhất (gần thắng xa: ngoại lệ).
    let gan = null
    for (const a of tien.slice(0, 15)) {
      if (het(dem)) break
      for (const p of kho.cua(a.n)) if (cungQh(p.qh, qh) && p.dt === Y && p.tt !== 'bi_bac_bo' && !p.dk?.length && !nhe(p)) { gan = gan || { a, p }; if (gan.a === a && gan.p !== p && sai(p)) gan = { a, p } }
      if (gan) break
    }
    if (gan) them(dung(gan.p) ? 1 : -1, gan.a.tv.c * tv(gan.p).c * Math.pow(0.92, gan.a.xa), `${chuoiChu(kho, X, gan.a)}, mà ${T(gan.a.n)} ${dung(gan.p) ? '' : 'không '}${kho.laViNgu?.(Y) ? '' : 'có '}${T(Y)}.`, `kt:${gan.a.n}|${qh}|${Y}`)
    // 3c. Loại trừ: X (hay tổ tiên) có Q, mà Q và Y không đi cùng nhau.
    for (const Q of loaiTru(kho, Y)) {
      if (het(dem)) break
      const r = coKhong(kho, X, 'có', Q, dem, tien, true)
      if (r && r.phe > 0) { them(-1, 0.8 * r.w, `${r.chu.replace(/\.$/, '')}, mà ${T(Q)} và ${T(Y)} không đi cùng nhau (chưa con nào có cả hai).`, `lt:${Q}|${Y}`); break }
    }
  }
  return { ds, tien }
}
// Có / không nhanh (trực tiếp hoặc tổ tiên gần nhất), dùng làm bước con.
function coKhong(kho, X, qh, Y, dem, tien, chiCo = false) {
  const T = (k) => kho.ten(k)
  for (const p of kho.cua(X)) if (cungQh(p.qh, qh) && p.dt === Y && p.tt !== 'bi_bac_bo' && !p.dk?.length) return { phe: dung(p) ? 1 : -1, w: tv(p).c, chu: `${T(X)} ${dung(p) ? '' : 'không '}${kho.laViNgu?.(Y) ? '' : 'có '}${T(Y)}.` }
  for (const a of (tien || []).slice(0, 12)) {
    if (het(dem)) return null
    for (const p of kho.cua(a.n)) if (cungQh(p.qh, qh) && p.dt === Y && p.tt !== 'bi_bac_bo' && !p.dk?.length && !nhe(p) && (!chiCo || dung(p))) return { phe: dung(p) ? 1 : -1, w: a.tv.c * tv(p).c, chu: `${chuoiChu(kho, X, a)}, mà ${T(a.n)} ${dung(p) ? '' : 'không '}${kho.laViNgu?.(Y) ? '' : 'có '}${T(Y)}.` }
  }
  return null
}

// ---------- câu có / không ----------
function nghiCoKhong(kho, ve, cauHoi) {
  if (!kho.biet(ve.ct) || !kho.biet(ve.dt)) return null
  const X = kho.khoaCua(ve.ct), Y = kho.khoaCua(ve.dt), qh = LA.has(ve.qh) ? 'là' : ve.qh === 'có' ? 'có' : null
  if (!qh || X === Y) return null
  const T = (k) => kho.ten(k), vn = qh === 'có' && kho.laViNgu?.(Y)
  const khang = `${T(X)} ${qh === 'là' ? 'là' : vn ? '' : 'có'} ${T(Y)}`.replace(/\s+/g, ' ')
  const buoc = [`🎯 Mục tiêu: xem “${hoa(khang)}” đúng hay sai.`, `💡 Hai ý: (1) đúng là vậy; (2) không phải vậy. Mình đi tìm lý do cho cả hai.`]
  const dem = moiDem()
  const { ds } = canNhac(kho, X, qh, Y, dem)
  if (!ds.length) return null
  const cho = ds.filter((d) => d.phe > 0).sort((a, b) => b.w - a.w), chong = ds.filter((d) => d.phe < 0).sort((a, b) => b.w - a.w)
  for (const d of cho) buoc.push(`✔ Ủng hộ (1): ${d.chu}`)
  for (const d of chong) buoc.push(`✘ Ủng hộ (2): ${d.chu}`)
  const sc = cho.reduce((s, d) => Math.max(s, d.w), 0), sk = chong.reduce((s, d) => Math.max(s, d.w), 0)
  if (cho.length && chong.length) buoc.push(`🔍 Tự soát: hai phía trái nhau. Mình cân lý do mạnh nhất mỗi bên: ${sc.toFixed(2)} và ${sk.toFixed(2)}.`)
  else buoc.push('🔍 Tự soát: không thấy lý do nào trái ngược.')
  const lech = sc - sk
  if (Math.abs(lech) < 0.12) { buoc.push('⚖ Hai bên ngang nhau: mình chưa kết luận được.'); return { chu: `Mình nghĩ mãi mà hai phía ngang nhau, chưa dám nói “${khang}” đúng hay sai.`, tt: 'chua_biet', nghi: { buoc, luat: [], phe: 0 }, ly_do: [] } }
  const co = lech > 0, tot = co ? cho[0] : chong[0], manh = Math.max(sc, sk)
  const doi = co ? chong : cho, tt0 = (d) => !d.luat // lý do trực tiếp (đã học) không cần luật
  const chac = manh >= 0.85 && (!doi.length || (tt0(tot) && !doi.some(tt0))) ? '' : manh >= 0.6 ? 'Mình nghĩ là ' : 'Mình đoán là '
  if (doi.length && tt0(tot) && !doi.some(tt0)) buoc.push('📌 Điều đã học trực tiếp mạnh hơn điều suy từ loài (đây là ngoại lệ).')
  const ket = co ? `${khang}` : `${T(X)} ${qh === 'là' ? 'không phải là' : vn ? 'không' : 'không có'} ${T(Y)}`.replace(/\s+/g, ' ')
  buoc.push(`✅ Kết luận: ${hoa(ket)}${chac ? ' (chưa chắc hẳn)' : ''}. Lý do chính: ${tot.chu}`)
  const luat = (co ? cho : chong).map((d) => d.luat).filter(Boolean)
  return { chu: `${chac ? chac + (co ? 'có' : 'không') + ': ' : co ? 'Có. ' : 'Không. '}${hoa(ket)}. ${tot.chu}`, tt: chac ? 'chua_chac' : 'tra_cuu', ly_do: (co ? cho : chong).slice(0, 4).map((d) => '• ' + d.chu), nghi: { buoc, luat, phe: co ? 1 : -1, cau: cauHoi } }
}

// ---------- "con gì vừa A vừa B", "con gì A mà không B" ----------
export const VUA_RE = /^(?:con|loài|vật|cái|thứ)(?:\s+vật)?\s+(?:gì|nào)\s+(?:vừa\s+)?(.+?)\s+(?:vừa|lại|và|mà|nhưng)\s+(không\s+|chẳng\s+)?(.+)$/i
function dacDiem(kho, chu) {
  const pt = phanTich(`Gà ${chu.trim()}.`, (t) => kho.biet(t))
  if (pt.kieu !== 'day' || !pt.ve || (pt.ve.qh !== 'có' && !LA.has(pt.ve.qh)) || !kho.biet(pt.ve.dt)) return null
  return { qh: LA.has(pt.ve.qh) ? 'là' : 'có', Y: kho.khoaCua(pt.ve.dt), phu: !!pt.ve.phu, chu: chu.trim() }
}
function nghiVua(kho, m, cauHoi) {
  const sua = (x) => x.replace(/^phải\s+(?:là\s+)?/i, 'là ')
  const a = dacDiem(kho, sua(m[1])), b = dacDiem(kho, sua(m[3]))
  if (!a || !b) return null
  if (m[2]) b.phu = !b.phu
  const T = (k) => kho.ten(k), dem = moiDem()
  const noi = (d) => (d.qh === 'là' ? `${d.phu ? 'không phải ' : ''}là ${T(d.Y)}`.replace('không phải là', 'không phải') : d.chu ? (d.phu && !/^(?:không|chẳng)\s/.test(d.chu) ? 'không ' + d.chu : d.chu) : `${d.phu ? 'không ' : ''}${kho.laViNgu?.(d.Y) ? '' : 'có '}${T(d.Y)}`)
  const buoc = [`🎯 Mục tiêu: tìm con ${noi(a)} và ${noi(b)}.`, `💡 Chia nhỏ: (1) tìm con ${noi(a)}; (2) trong đó lọc con ${noi(b)}; (3) tự soát từng con.`]
  // (1) Ứng viên: con có A trực tiếp, và con cháu (tới 3 bậc) của chúng.
  const ung = new Map()
  if (a.qh === 'là') ung.set(a.Y, null)
  else for (const p of kho.toi(a.Y)) if (cungQh(p.qh, 'có') && dung(p) && !p.dk?.length) ung.set(p.ct, null)
  let hang = [...ung.keys()]
  for (let bac = 0; bac < 3 && hang.length && ung.size < 600; bac++) {
    const moi = []
    for (const x of hang) for (const p of kho.toi(x)) if (LA.has(p.qh) && dung(p) && !ung.has(p.ct)) { ung.set(p.ct, x); moi.push(p.ct) }
    hang = moi
  }
  const coDV = kho.biet('động vật') ? kho.khoaCua('động vật') : null
  const ns = moiNganSach({ buoc: 800, sau: 6, ms: 120 })
  const kq = [], bo = []
  let xet = 0
  for (const x of ung.keys()) {
    if (het(dem) || ++xet > 400) break
    const tien = toTien(kho, x, ns)
    if (/^(?:con|loài|vật)/i.test(cauHoi.trim()) && coDV && !tien.some((o) => o.n === coDV)) continue
    if ((a.qh === 'là' && x === a.Y) || (b.qh === 'là' && x === b.Y)) continue
    const tienS = new Set(tien.map((o) => o.n))
    // Loại ("là"): tra cây loại; điều ("có"): trực tiếp hoặc thừa hưởng. "Không …" cần bằng chứng "không", chưa biết thì không tính.
    const xem = (d) => d.qh === 'là' ? { phe: tienS.has(d.Y) ? 1 : -1, w: 1, chu: `${T(x)} ${tienS.has(d.Y) ? 'là' : 'không phải là'} ${T(d.Y)}.` } : coKhong(kho, x, 'có', d.Y, dem, tien)
    const ra = xem(a), rb = xem(b)
    const okA = ra && (ra.phe > 0) !== a.phu, okB = rb && (rb.phe > 0) !== b.phu
    if (ra && !okA) { bo.push(`${T(x)}: ${ra.chu}`); continue }
    if (okA && okB) kq.push({ x, ly: [ra?.chu, rb?.chu].filter(Boolean) })
  }
  buoc.push(`🔎 (1) Có ${ung.size} con ${noi(a)} (kể cả con thừa hưởng từ loài của nó), mình xét ${Math.min(xet, ung.size)} con.`)
  buoc.push(`🔎 (2) Lọc còn ${kq.length} con ${noi(b)}.`)
  if (bo.length) buoc.push(`🔍 (3) Tự soát, bỏ: ${bo.slice(0, 4).join('; ')}${bo.length > 4 ? '…' : ''}`)
  if (!kq.length) { buoc.push('✅ Kết luận: chưa tìm được con nào.'); return { chu: `Mình nghĩ kỹ rồi mà chưa tìm được con nào ${noi(a)} và ${noi(b)}.`, tt: 'chua_biet', nghi: { buoc, luat: [], phe: 0 }, ly_do: [] } }
  const ten = kq.map((o) => T(o.x))
  buoc.push(`✅ Kết luận: ${ten.slice(0, 8).join(', ')}${ten.length > 8 ? '…' : ''}.`)
  return { chu: `Con ${noi(a)} và ${noi(b)}: ${ten.slice(0, 8).join(', ')}${ten.length > 8 ? ` và ${ten.length - 8} con khác` : ''}.`, tt: 'tra_cuu', ly_do: kq.slice(0, 5).map((o) => `• ${o.ly.join(' ')}`), nghi: { buoc, luat: [], phe: 1, cau: cauHoi }, vua: true }
}

export function nghi(kho, cau) {
  const s = String(cau || '').trim().replace(/^\(Hiểu là[^\n]*\n/, '')
  const s2 = s.replace(/[?!.]+\s*$/, '')
  const m = s2.match(VUA_RE)
  if (m) return nghiVua(kho, m, s2)
  const pt = phanTich(s, (t) => kho.biet(t))
  if (pt.kieu === 'co_khong' && pt.ve) return nghiCoKhong(kho, pt.ve, s)
  return null
}

// ---------- C. Mượn thầy khi bí (chủ 28/12 "a+c") ----------
// Thầy gợi ý 1–3 câu theo mẫu; NOVA tự kiểm từng câu bằng vòng nghĩ: câu nào trái với điều đã biết (lý do ngược ≥ 0.6) thì bỏ.
// Câu đầu còn lại phải nói về đúng vật trong câu hỏi. Trả { chu, cau (câu để nhớ khi chủ bấm Đúng), buoc } hay null.
export function kiemGoiY(kho, cauHoi, ds) {
  const T = (k) => kho.ten(k), buoc = [`🎯 Mục tiêu: trả lời “${String(cauHoi).trim()}”.`, '🤔 Mình nghĩ bí: chưa có điều nào đủ để trả lời.', '📨 Mình hỏi thầy AI để lấy ý.']
  const pq = phanTich(cauHoi, (t) => kho.biet(t)), vat = pq?.ve?.ct ? kho.khoaCua(pq.ve.ct) : null
  const nhan = [], bo = []
  for (const c of (ds || []).slice(0, 3)) {
    const s = String(c).trim().replace(/([^.!?])$/, '$1.')
    const pt = phanTich(s, (t) => kho.biet(t))
    if (pt.kieu !== 'day' || !pt.ve) { bo.push(`“${s}” (mình không đọc được theo mẫu)`); continue }
    const qh = LA.has(pt.ve.qh) ? 'là' : pt.ve.qh === 'có' ? 'có' : null
    if (qh && kho.biet(pt.ve.ct) && kho.biet(pt.ve.dt)) {
      const X = kho.khoaCua(pt.ve.ct), Y = kho.khoaCua(pt.ve.dt)
      if (X === Y) { bo.push(`“${s}” (tự chỉ mình)`); continue }
      const { ds: ly } = canNhac(kho, X, qh, Y)
      const nguoc = ly.filter((d) => (d.phe > 0) === !!pt.ve.phu).sort((a, b) => b.w - a.w)[0]
      if (nguoc && nguoc.w >= 0.6) { bo.push(`“${s}” vì ${nguoc.chu.replace(/\.$/, '')}`); continue }
    }
    // Câu lý do chỉ kể ra khi chính NOVA cũng thấy đúng (có lý do ủng hộ ≥ 0.5).
    let ung = false
    if (qh && kho.biet(pt.ve.ct) && kho.biet(pt.ve.dt)) { const { ds: ly } = canNhac(kho, kho.khoaCua(pt.ve.ct), qh, kho.khoaCua(pt.ve.dt)); ung = ly.some((d) => (d.phe > 0) === !pt.ve.phu && d.w >= 0.5) }
    nhan.push({ s, ung })
  }
  buoc.push(`💡 Thầy gợi ý: ${(ds || []).map((x) => `“${x}”`).join(' ') || '(không có)'}`)
  if (bo.length) buoc.push(`🔍 Tự kiểm, bỏ: ${bo.join('; ')}.`)
  else if (nhan.length) buoc.push('🔍 Tự kiểm: không thấy câu nào trái với điều mình đã biết.')
  const dau = nhan[0]?.s
  if (!dau) { buoc.push('✅ Kết luận: chưa có ý nào đáng tin.'); return null }
  if (vat) { const p0 = phanTich(dau, (t) => kho.biet(t)); if (!p0.ve || kho.khoaCua(p0.ve.ct) !== vat) { buoc.push('✅ Kết luận: ý của thầy không nói về đúng vật được hỏi.'); return null } }
  buoc.push(`✅ Kết luận (gợi ý của thầy, chưa chắc): ${dau}`)
  const vi = nhan.slice(1).filter((x) => x.ung).map((x) => x.s)
  return { cau: dau, buoc, chu: `Mình nghĩ bí nên hỏi thầy AI. Thầy gợi ý: ${dau.replace(/\.$/, '')}${vi.length ? ` (mình cũng biết: ${vi.map((x) => x.replace(/\.$/, '').replace(/^\p{Lu}/u, (c) => c.toLowerCase())).join(', ')})` : ''}. Mình kiểm lại bằng điều đã biết: ${bo.length ? `đã bỏ ${bo.length} ý trái ngược, ` : ''}không thấy mâu thuẫn. Nên mình nghĩ: ${dau.replace(/\.$/, '')} (gợi ý của thầy, chưa chắc). Đúng không?` }
}
// Vài điều NOVA biết về các vật trong câu hỏi, gửi kèm cho thầy.
export function bietQuanh(kho, cauHoi) {
  const pt = phanTich(cauHoi, (t) => kho.biet(t)), ra = []
  for (const t of [pt?.ve?.ct, pt?.ve?.dt]) {
    if (!t || !kho.biet(t)) continue
    for (const p of kho.cua(kho.khoaCua(t)).filter(dung).slice(0, 6)) ra.push(`${kho.ten(p.ct)} ${LA.has(p.qh) ? 'là' : p.qh === 'có' ? (kho.laViNgu?.(p.dt) ? '' : 'có') : p.qh} ${kho.ten(p.dt)}.`.replace(/\s+/g, ' '))
  }
  return ra.slice(0, 12)
}
