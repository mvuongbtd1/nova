// NOVA – đoán ý câu nói tự nhiên (giai đoạn "vector").
// Cách A (trên máy, không AI): sửa cách nói thường gặp về mẫu câu + so mặt chữ (cụm 3 chữ cái, bỏ dấu).
// Cách B (có mạng): nhờ AI tạo vector trên Cloudflare (Worker nova-thay, /vec) so NGHĨA cả câu với các câu NOVA hỏi được.
// Đoán ra câu nào cũng chỉ là "Ý bạn là: …?" — chủ bấm Đúng mới tính. Vector KHÔNG tạo ra điều NOVA biết.
import { phanTich, chuan, cauHoi, hoa, tenFn, QH_CHUAN } from './ngon-ngu.js'
import { rutGon } from './rut-gon.js'

// Bỏ dấu, bỏ gạch nối / khoảng trắng thừa: "Tô-ky-ô" → "tokyo".
export const boDau = (s) => chuan(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[-‐]/g, '').replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim()
const gon = (s) => boDau(s).replace(/ /g, '')

// Độ giống mặt chữ (Dice trên cụm 3 chữ cái, đã bỏ dấu): 0 … 1.
function cum(s) { const t = ' ' + boDau(s) + ' ', m = new Map(); for (let i = 0; i < t.length - 2; i++) { const k = t.slice(i, i + 3); m.set(k, (m.get(k) || 0) + 1) } return m }
export function giongChu(a, b) {
  const A = cum(a), B = cum(b); let chung = 0, na = 0, nb = 0
  for (const v of A.values()) na += v; for (const v of B.values()) nb += v
  for (const [k, v] of A) chung += Math.min(v, B.get(k) || 0)
  return na + nb ? (2 * chung) / (na + nb) : 0
}

// ---------- Cách A1: sửa cách nói thường về mẫu câu ----------
const LUAT = [
  [/^(?:cho (?:em|mình|tôi|tớ) hỏi|(?:em|mình|tôi|tớ) muốn (?:biết|hỏi)|bạn (?:có )?biết|nói (?:cho|với) (?:em|mình|tôi|tớ)(?: biết)?|hỏi (?:chút|tí|xíu))\s*,?\s+(?:là\s+)?/i, ''],
  [/\s+(?:hông|hôn|hem|khum|ko|k|hok|không ta|không vậy|không thế|không nhỉ|không nhể|chứ|chăng)\s*\??$/i, ' không?'],
  [/\s+(?:phải không|đúng không|phải hông|đúng hông|có phải không)\s*\??$/i, ' PHAIKHONG?'],
  [/\s+(?:vậy|thế|hả|hở|à|ạ|nhỉ|nhé|nha|ha|ta)\s*\??$/i, '?'],
  [/\s+(?:là con gì|là cái gì|là gì vậy|là gì thế|là sao|là ai|là thứ gì|là loài gì|là loại gì)\s*\??$/i, ' là gì?'],
  [/\s+(?:nằm ở đâu|nằm chỗ nào|ở chỗ nào|ở nơi nào|ở chốn nào|sống ở đâu|sống chỗ nào|nằm đâu|ở đâu vậy)\s*\??$/i, ' ở đâu?'],
  [/^(?:tại sao|sao|vì lý do gì|lý do gì mà|tại vì sao)\s+/i, 'vì sao '],
  [/ (?:sống|nằm) ở /i, ' ở '],
  [/(^|\s)(?:cái|chiếc|những|các|mấy cái)\s+/gi, '$1'],
]
function apLuat(s) {
  let t = chuan(s)
  const hoiCau = /\?\s*$/.test(t) || /(?:không|gì|đâu|nào|sao|chưa|hông|hôn|ko|k)\s*$/i.test(t) || /^(?:tại sao|sao|vì sao|có phải)/i.test(t)
  t = t.replace(/[?!.]+\s*$/, '') + (hoiCau ? '?' : '.')
  for (const [m, thay] of LUAT) t = t.replace(m, thay)
  t = t.replace(/\s+/g, ' ').trim()
  // "X là Y phải không?" → "X có phải là Y không?"; "X bay được không?" → "X có bay không?"
  t = t.replace(/^(.+?) là (.+?) PHAIKHONG\?$/i, '$1 có phải là $2 không?').replace(/^(.+?) PHAIKHONG\?$/i, '$1 không?')
  t = t.replace(/^(.+?) (?!có\b)(\S+) được không\?$/i, '$1 có $2 không?').replace(/^(.+?) có thể (\S+) không\?$/i, '$1 có $2 không?')
  return t.replace(/^\p{Ll}/u, (c) => c.toUpperCase())
}
// Tên trong câu → tên đã biết nếu giống hệt khi bỏ dấu ("Tokyo" → "Tô-ky-ô"), hoặc bỏ "con" đứng đầu.
function tenBiet(kho, ten) {
  if (!ten || kho.biet(ten)) return ten
  const bo = ten.replace(/^(?:con|loài|loại)\s+/i, '')
  if (bo !== ten && kho.biet(bo)) return bo
  const g = gon(bo)
  for (const c of kho.khaiNiem()) if (gon(c.ten) === g) return kho.ten(c.k)
  return null
}
// Đổi tên lạ trong câu đã phân tích về tên đã biết; trả về câu mới (hoặc null nếu không đổi được gì).
function sangTenBiet(kho, cau) {
  const pt = phanTich(cau, (t) => kho.biet(t))
  if (pt.kieu === 'chua_hieu' || pt.kieu === 'thieu_dau' || pt.kieu === 'rong') return null
  const ten = [pt.ct, pt.ve && pt.ve.ct, pt.ve && pt.ve.dt].filter(Boolean)
  let moi = cau, doi = false
  for (const t of ten) { const b = tenBiet(kho, t); if (b && b !== t) { moi = moi.replace(t, b); doi = true } }
  return doi ? moi.replace(/^\p{Ll}/u, (c) => c.toUpperCase()) : null
}

// ---------- các câu NOVA hỏi được (để so cách A3 / B) ----------
// So từ GIỮ dấu (bỏ dấu thì “chân” lẫn “chăn”, “chẵn”).
const tuCo = (s) => chuan(s).toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/).filter(Boolean)
const BO_QUA = new Set(['có', 'không', 'là', 'gì', 'của', 'ở', 'đâu', 'con', 'cái', 'nào', 'mấy', 'vậy', 'thế', 'thì', 'và', 'một', 'những', 'các', 'được', 'em', 'mình', 'tôi', 'bạn', 'biết', 'muốn', 'hỏi', 'nhé', 'à', 'sao', 'phải', 'hông', 'chứ'])
export function cauUngVien(kho, cau, toiDa = 300) {
  const tu = new Set(tuCo(cau).filter((w) => !BO_QUA.has(w)))
  if (!tu.size) return []
  const diem = []
  for (const c of kho.khaiNiem()) {
    const w = tuCo(c.ten); const n = w.filter((x) => tu.has(x)).length
    if (n) diem.push([c.k, n / w.length + n * 0.1])
  }
  diem.sort((a, b) => b[1] - a[1])
  const T = tenFn(kho), ra = new Set()
  const top = diem.slice(0, 25).map((x) => x[0])
  // Ghép các tên tìm thấy trong câu: "X có Y không?", "X có phải là Y không?"
  for (const a of top.slice(0, 6)) for (const b of top.slice(0, 6)) if (a !== b && !boDau(T(a)).includes(boDau(T(b))) && !boDau(T(b)).includes(boDau(T(a)))) {
    ra.add(`${hoa(T(a))} có ${T(b)} không?`); ra.add(`${hoa(T(a))} có phải là ${T(b)} không?`)
  }
  // Thuộc tính của loại cha (kế thừa): "Cá mập có vây không?" khi chỉ biết cá mập là cá, cá có vây.
  for (const a of top.slice(0, 6)) for (const p of kho.cua(a)) if ((p.qh === 'là' || p.qh === 'là một') && !p.dk.length)
    for (const q of kho.cua(p.dt)) if (q.qh === 'có' && !q.dk.length && q.tt !== 'bi_bac_bo') ra.add(cauHoi({ ...q, ct: a, phu: false }, T))
  for (const [k] of diem.slice(0, 25)) {
    const X = hoa(T(k)), cua = kho.cua(k)
    if (cua.length) ra.add(`${X} là gì?`)
    if (cua.some((p) => p.qh === 'ở')) ra.add(`${X} ở đâu?`)
    for (const p of [...cua, ...kho.toi(k)]) {
      if (p.dk.length || p.tt === 'bi_bac_bo') continue
      if (!QH_CHUAN.has(p.qh) && !p.qh.startsWith('cách ')) ra.add(`${hoa(p.qh)} của ${T(p.ct)} là gì?`)
      else if (p.qh.startsWith('cách ')) ra.add(`${hoa(p.qh)} ${T(p.ct)} là gì?`)
      else ra.add(cauHoi({ ...p, phu: false }, T))
      if (ra.size >= toiDa) break
    }
    if (ra.size >= toiDa) break
  }
  return [...ra]
}

// ---------- đoán ý (cách A) ----------
// Trả về { cau, cach: 'A' } hoặc { ung_vien: [...] } để động cơ thử tiếp cách B.
// chiTen: câu đã đúng mẫu, chỉ thử đổi tên lạ về tên đã biết (không đoán câu khác).
export function doanYA(kho, cau, chiTen = false) {
  const daNho = kho.lay('dy:' + boDau(cau)); if (daNho) return { cau: daNho.cau, cach: 'nho' }
  // Câu đã nhớ có cùng lõi khi rút gọn ("gà mấy chân z" = "gà mấy chân hả bạn").
  const loi = rutGon(cau).loi
  if (loi) for (const d of kho.tatCa('dy:')) if (d && d.noi && d.cau && rutGon(d.noi).loi === loi) return { cau: d.cau, cach: 'nho' }
  if (chiTen) { const s = sangTenBiet(kho, cau); return s ? { cau: s, cach: 'A' } : {} }
  const rg = rutGon(cau)
  const sua = apLuat(rg.hoi ? rg.gon : cau)
  const ok = (s) => { const p = phanTich(s, (t) => kho.biet(t)); return p.kieu !== 'chua_hieu' && p.kieu !== 'thieu_dau' && p.kieu !== 'rong' }
  // A1: sửa cách nói (và tên lạ → tên đã biết)
  for (const s of [sua, sangTenBiet(kho, sua)].filter(Boolean).reverse())
    if (ok(s) && boDau(s) !== boDau(cau)) return { cau: sangTenBiet(kho, s) || s, cach: 'A' }
  if (ok(cau)) { const s = sangTenBiet(kho, cau); if (s) return { cau: s, cach: 'A' } }
  // A3: câu NOVA hỏi được, giống mặt chữ nhất
  const uv = /\?\s*$/.test(sua) ? cauUngVien(kho, sua) : []
  // So chữ với các câu NOVA hỏi được, cả hai bên đã rút gọn (bỏ chữ không đổi nghĩa).
  const lSua = rutGon(sua).loi || sua
  const xep = uv.map((u) => [u, Math.max(giongChu(sua, u), giongChu(lSua, rutGon(u).loi || u))]).sort((a, b) => b[1] - a[1])
  if (xep.length && xep[0][1] >= 0.8 && (xep.length < 2 || xep[0][1] - xep[1][1] >= 0.08)) return { cau: xep[0][0], cach: 'A' }
  return { ung_vien: uv, sua }
}
// Kết quả cách B: { diem: [số] } cùng thứ tự với ung_vien. Câu tốt nhất phải ≥ 0,7;
// các câu sát nút (kém ≤ 0,05) cũng đưa ra để chủ chọn (tối đa 3).
export function chonTheoNghia(ung_vien, diem) {
  const xep = ung_vien.map((u, i) => [u, diem[i] ?? 0]).sort((a, b) => b[1] - a[1])
  if (!xep.length || xep[0][1] < 0.7) return null
  const ds = xep.filter((x) => x[1] >= xep[0][1] - 0.05).slice(0, 3).map((x) => x[0])
  return { cau: ds[0], ds, cach: 'B', diem: xep[0][1] }
}

// ---------- tên gần giống (cho tò mò) ----------
// Hai khái niệm có tên giống hệt khi bỏ dấu / gạch nối ("Tokyo" – "Tô-ky-ô"), hoặc chỉ lệch một chữ cái (tên ≥ 6 chữ cái).
function lech1(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false
  let i = 0, j = 0, sai = 0
  while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue } if (++sai > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++ } }
  return sai + (a.length - i) + (b.length - j) <= 1
}
export function tenGanGiong(kho) {
  const ds = kho.khaiNiem().filter((c) => kho.cua(c.k).length + kho.toi(c.k).length > 0).map((c) => ({ k: c.k, g: gon(c.ten) }))
  const theoG = new Map(), ra = []
  for (const c of ds) { if (!theoG.has(c.g)) theoG.set(c.g, []); theoG.get(c.g).push(c.k) }
  for (const ks of theoG.values()) if (ks.length === 2) ra.push(ks.sort())
  if (ds.length <= 3000) {
    const dai = ds.filter((c) => c.g.length >= 6 && !/\d/.test(c.g)).sort((a, b) => a.g.length - b.g.length)
    for (let i = 0; i < dai.length; i++) for (let j = i + 1; j < dai.length && dai[j].g.length - dai[i].g.length <= 1; j++)
      if (dai[i].g !== dai[j].g && lech1(dai[i].g, dai[j].g)) ra.push([dai[i].k, dai[j].k].sort())
  }
  // Bỏ cặp là anh em cùng loại có điều trái nhau, hoặc đã nối với nhau.
  return ra.filter(([a, b]) => !kho.cua(a).some((p) => p.dt === b) && !kho.cua(b).some((p) => p.dt === a))
}
