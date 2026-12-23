// NOVA – trực giác cho bộ nhớ (chủ 23/12: "nó bắt đầu giống 1 mạng lưới nơ-ron đơn giản", "làm cả 3 ý").
// Vẫn là mạng tri thức đọc được, thêm ba thứ giống mạng nơ-ron mà vẫn giải thích được:
//   1. kichHoat: lan truyền kích hoạt. Hỏi một vật thì nút gần sáng mạnh, nút xa sáng yếu dần
//      (độ sáng = độ chắc của điều × trọng số đã học ÷ độ "đông" của nút). Dùng để gợi ý thứ liên quan.
//   2. TrongSo: học kiểu Hebb. Hai vật được nhắc cùng nhau (hỏi – đáp) thì mối nối mạnh lên một chút; chủ bấm 👍 thì mạnh
//      hơn nữa, 👎 thì yếu đi. Trọng số lưu riêng trên máy (luu.js, khóa 'trong_so'), KHÔNG ghi vào Kho: không đổi điều đã biết.
//   3. doanHangXom: chưa biết điều gì của X thì xem những con giống X nhất (cùng loại, cùng họ, cùng ô hồ sơ); phần lớn
//      chúng có điều đó thì ĐOÁN X cũng vậy, nói rõ "mình đoán", vẫn gửi thầy để biết chắc.
import { tv } from './kho.js'
import { canh, NUT_CHUNG } from './quan-he.js'
import { hoSo, chaCua, conCua, docSoDo } from './ho-so.js'

const ten = (D, k) => (D.ten ? D.ten(k) : D.lay('kn:' + k)?.ten) || k
const khoa = (D, t) => (D.khoaCua ? D.khoaCua(t) : t)
const hoa = (s) => String(s || '').replace(/^\p{Ll}/u, (c) => c.toUpperCase())

// ---------- 2. trọng số học (Hebb) ----------
export class TrongSo {
  constructor(o) { this.w = new Map(Object.entries(o?.w || {})); this.doi = false }
  static khoa(a, b) { return a < b ? a + '|' + b : b + '|' + a }
  lay(a, b) { return this.w.get(TrongSo.khoa(a, b)) ?? 1 }
  // d > 0: mạnh lên, d < 0: yếu đi. Trọng số trong [0.2, 3].
  doiW(a, b, d) {
    if (!a || !b || a === b) return
    const k = TrongSo.khoa(a, b), w = Math.min(3, Math.max(0.2, (this.w.get(k) ?? 1) + d))
    if (Math.abs(w - 1) < 1e-6) this.w.delete(k); else this.w.set(k, +w.toFixed(3))
    this.doi = true
    if (this.w.size > 6000) { const bo = [...this.w.entries()].sort((x, y) => Math.abs(x[1] - 1) - Math.abs(y[1] - 1)).slice(0, 1000); for (const [kk] of bo) this.w.delete(kk) }
  }
  // Hebb: mọi cặp (vật hỏi, vật đáp) cùng sáng thì nối mạnh thêm d.
  cungSang(ksA, ksB, d) { for (const a of ksA) for (const b of ksB) this.doiW(a, b, d) }
  xuat() { return { w: Object.fromEntries(this.w) } }
  get so() { return this.w.size }
}

// ---------- 1. lan truyền kích hoạt ----------
const doDong = (D, k) => D.cua(k).length + D.toi(k).length
const chac = (p) => { const t = tv(p); return Math.max(0.05, t.f * t.c) }
// nguon: [khóa]. Trả về [{ k, ten, sang, buoc }] (không gồm nguồn), sáng nhất trước.
export function kichHoat(D, ts, nguon, { buoc = 2, giam = 0.55, toiDa = 20, moiNut = 60 } = {}) {
  const sang = new Map(), dau = new Set(nguon)
  let tang = new Map(nguon.map((k) => [k, 1]))
  for (let b = 1; b <= buoc && tang.size; b++) {
    const moi = new Map()
    for (const [k, s] of tang) {
      const ds = canh(D, k).slice(0, moiNut)
      for (const e of ds) {
        if (dau.has(e.toi)) continue
        const chung = NUT_CHUNG.test(String(ten(D, e.toi)).toLowerCase()) ? 0.15 : 1
        const v = s * giam * chac(e.p) * (ts ? ts.lay(k, e.toi) : 1) * chung / Math.log2(2 + doDong(D, e.toi))
        moi.set(e.toi, (moi.get(e.toi) || 0) + v)
      }
    }
    for (const [k, v] of moi) if (!sang.has(k) || sang.get(k).sang < v) sang.set(k, { sang: (sang.get(k)?.sang || 0) + v, buoc: sang.get(k)?.buoc || b })
    tang = new Map([...moi.entries()].sort((x, y) => y[1] - x[1]).slice(0, 40))
  }
  const max = Math.max(1e-9, ...[...sang.values()].map((x) => x.sang))
  return [...sang.entries()].map(([k, x]) => ({ k, ten: ten(D, k), sang: +(x.sang / max).toFixed(3), buoc: x.buoc }))
    .sort((a, b) => b.sang - a.sang).slice(0, toiDa)
}

// ---------- 3. đoán theo hàng xóm ----------
// Đặc điểm của một vật: loại cha (3 tầng) + ô hồ sơ "cột:giá trị" (bỏ ô số đo).
function dacDiem(D, k) {
  const ra = new Set()
  for (const c of chaCua(D, k, 3)) if (!NUT_CHUNG.test(String(ten(D, c)).toLowerCase())) ra.add('là:' + c)
  const hs = hoSo(D, ten(D, k))
  if (hs) for (const [cot, ds] of hs.o) if (!['loai', 'khoi_luong', 'chieu_dai', 'chieu_cao', 'tuoi_tho', 'toc_do', 'khac'].includes(cot)) for (const x of ds) ra.add(cot + ':' + x.gt)
  return ra
}
export function giongNhau(D, a, b, dA) {
  const A = dA || dacDiem(D, a), B = dacDiem(D, b)
  if (!A.size || !B.size) return 0
  let chung = 0
  for (const x of A) if (B.has(x)) chung += x.startsWith('là:') || x.startsWith('ho:') ? 2 : 1
  return chung / (Math.sqrt(A.size * B.size) + 1)
}
// Những vật giống X nhất: anh em cùng loại cha gần (và cùng họ), xếp theo giongNhau × trọng số học.
export function hangXom(D, ts, x, n = 8) {
  const k = khoa(D, x), dA = dacDiem(D, k), ung = new Set()
  for (const c of chaCua(D, k, 2)) {
    if (NUT_CHUNG.test(String(ten(D, c)).toLowerCase()) && ung.size > 10) continue
    for (const y of conCua(D, c, 2, 300)) if (y !== k) ung.add(y)
  }
  const hs = hoSo(D, ten(D, k)), ho = hs?.o.get('ho')?.[0]?.gt
  if (ho && D.biet('họ ' + ho)) for (const p of D.toi(khoa(D, 'họ ' + ho))) if (p.ct !== k) ung.add(p.ct)
  return [...ung].slice(0, 400).map((y) => ({ k: y, ten: ten(D, y), d: giongNhau(D, k, y, dA) * (ts ? Math.sqrt(ts.lay(k, y)) : 1) }))
    .filter((o) => o.d > 0.15).sort((a, b) => b.d - a.d).slice(0, n)
}
// kiem(khóa hàng xóm) → giá trị (chuỗi / true / false) hoặc null khi nó cũng chưa biết.
// Đoán khi phiếu nặng nhất ≥ 60% tổng và có ≥ 2 hàng xóm cùng ý.
export function doanHangXom(D, ts, x, kiem, n = 8) {
  const xom = hangXom(D, ts, x, n * 2)
  const phieu = new Map()
  let tong = 0, dung = 0
  for (const o of xom) {
    const v = kiem(o.k)
    if (v == null) continue
    const key = typeof v === 'string' ? v : String(v)
    const e = phieu.get(key) || { v, d: 0, ai: [] }
    e.d += o.d; e.ai.push(o.ten); phieu.set(key, e); tong += o.d
    if (++dung >= n) break
  }
  const top = [...phieu.values()].sort((a, b) => b.d - a.d)[0]
  if (!top || top.d < 0.6 * tong || top.ai.length < 2) return null
  return { v: top.v, ai: top.ai.slice(0, 4), tin: +(top.d / tong).toFixed(2), so: dung }
}

// ---------- câu hỏi chưa biết → đoán ----------
const COT_HOI = [
  [/^(.+?) (?:thường )?ăn (?:những )?(?:gì|món gì|thức ăn gì)$/, 'thuc_an', (x, v) => `${x} ăn ${v}`],
  [/^(.+?) (?:sống |thường sống )?ở đâu$/, 'noi_song', (x, v) => `${x} sống ở ${v}`],
  [/^(.+?) (?:thuộc|là|ở|trong) họ (?:gì|nào)$/, 'ho', (x, v) => `${x} thuộc họ ${v}`],
  [/^(.+?) (?:có )?màu (?:gì|nào)$/, 'mau', (x, v) => `${x} màu ${v}`],
]
const BO_LOAI = /^(?:con|cái|quả|trái|cây|chiếc|loài)\s+/
const vatGo = (D, s) => { const t = String(s || '').trim().toLowerCase(); return D.biet(t) ? t : D.biet(t.replace(BO_LOAI, '')) ? t.replace(BO_LOAI, '') : null }
// ra: câu trả lời "chưa biết" đã có. Trả về câu đoán (hoặc null).
export function doanChoCau(D, ts, cauGo, tachSoDo) {
  const s = String(cauGo || '').replace(/^\(Hiểu là: “|”\)$/g, '').trim().replace(/[?!.]+$/, '').replace(/\s+/g, ' ').toLowerCase()
  let m
  // "X có Y không" → có / không theo hàng xóm.
  if ((m = s.match(/^(.+?) có (.+?) không$/))) {
    const x = vatGo(D, m[1]); if (!x) return null
    const y = m[2].replace(/^(?:được|bị)\s+/, '')
    const kiem = (k) => {
      const ps = D.cua(k).filter((p) => p.qh === 'có' && String(ten(D, p.dt)).toLowerCase().replace(/^\d+\s+/, '') === y)
      if (!ps.length) { const hs = hoSo(D, ten(D, k)); return hs && [...hs.o.values()].flat().some((o) => String(o.gt).replace(/^\d+\s+/, '') === y) ? true : null }
      return ps.some((p) => tv(p).f > 0.5)
    }
    const d = doanHangXom(D, ts, x, kiem)
    if (!d) return null
    return { chu: `Mình chưa biết chắc, nhưng mình đoán ${d.v ? 'có' : 'không'}: ${x} ${d.v ? 'có' : 'không có'} ${y}.`, tt: 'gia_thuyet', doan_xom: { x, cau: `${hoa(x)} ${d.v ? 'có' : 'không có'} ${y}.` },
      ly_do: [`Vì ${d.ai.join(', ')} giống ${x} nhất ${d.v ? 'đều có' : 'đều không có'} ${y} (độ đồng thuận ${Math.round(d.tin * 100)}%).`, 'Đây là đoán theo hàng xóm, chưa phải điều đã biết.'], cap: d.ai.map((t) => [x, t]) }
  }
  for (const [re, cot, noi] of COT_HOI) {
    if (!(m = s.match(re))) continue
    const x = vatGo(D, m[1]); if (!x) return null
    const d = doanHangXom(D, ts, x, (k) => {
      const hs = hoSo(D, ten(D, k)), v = hs?.o.get(cot)?.[0]
      if (v && !v.suy) return v.gt
      // "Hổ ăn thịt" nằm ở cột tập tính ("ăn thịt") → cũng là thức ăn.
      if (cot === 'thuc_an') { const t = (hs?.o.get('tap_tinh') || []).find((o) => !o.suy && /^ăn /.test(o.gt)); if (t) return t.gt.slice(3) }
      return null
    })
    if (!d) return null
    return { chu: `Mình chưa biết chắc, nhưng mình đoán ${noi(x, d.v)}.`, tt: 'gia_thuyet', doan_xom: { x, cau: hoa(noi(x, d.v)) + '.' },
      ly_do: [`Vì ${d.ai.join(', ')} giống ${x} nhất đều như vậy (độ đồng thuận ${Math.round(d.tin * 100)}%).`, 'Đây là đoán theo hàng xóm, chưa phải điều đã biết.'], cap: d.ai.map((t) => [x, t]) }
  }
  // Số đo: lấy khoảng của các hàng xóm cùng đơn vị.
  const t = tachSoDo && tachSoDo(D, s)
  if (t) {
    const x = vatGo(D, t.x) || t.x; if (!D.biet(x)) return null
    const xom = hangXom(D, ts, x, 12), ds = []
    for (const o of xom) {
      const p = D.cua(o.k).find((p) => t.L.qh.includes(p.qh) && tv(p).f > 0.5)
      const sd = p && docSoDo(p.dt)
      if (sd && sd.a) ds.push({ ...sd, ai: o.ten })
      if (ds.length >= 5) break
    }
    if (ds.length < 2) return null
    const dv = ds.map((x) => x.dv).sort((a, b) => ds.filter((x) => x.dv === b).length - ds.filter((x) => x.dv === a).length)[0]
    const cung = ds.filter((x) => x.dv === dv)
    if (cung.length < 2) return null
    const lo = Math.min(...cung.map((x) => x.a)), hi = Math.max(...cung.map((x) => x.b ?? x.a))
    const g = (n) => (n >= 100 ? Math.round(n) : +n.toFixed(1)).toLocaleString('vi-VN')
    return { chu: `Mình chưa biết chắc, nhưng mình đoán ${x} ${t.L.dong} khoảng ${g(lo)}${hi > lo ? '–' + g(hi) : ''} ${dv}.`, tt: 'gia_thuyet',
      ly_do: [`Vì những con giống ${x}: ${cung.map((c) => `${c.ai} ${g(c.a)}${c.b ? '–' + g(c.b) : ''} ${c.dv}`).join(', ')}.`, 'Đây là đoán theo hàng xóm, chưa phải điều đã biết.'], cap: cung.map((c) => [x, c.ai]) }
  }
  return null
}
