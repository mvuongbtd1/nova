// NOVA – bộ tính toán: phép tính, đổi đơn vị, so sánh, chẵn lẻ. Không AI, không cần học: tính chính xác bằng phân số.
// Không phải tri thức (không vào kho). Câu không đúng hẳn dạng phép tính thì trả null để động cơ hiểu như câu thường.
// Giải thích từng bước như sách giáo khoa ("Vì sao?").

// ---------- số hữu tỉ chính xác (BigInt) ----------
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a }
const Q = (n, d = 1n) => { if (d === 0n) throw new LoiTinh('Không chia được cho 0.'); if (d < 0n) { n = -n; d = -d } const g = gcd(n, d) || 1n; return { n: n / g, d: d / g } }
const cong = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d)
const tru = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d)
const nhan = (a, b) => Q(a.n * b.n, a.d * b.d)
const chia = (a, b) => { if (b.n === 0n) throw new LoiTinh('Không chia được cho 0.'); return Q(a.n * b.d, a.d * b.n) }
const soSanh = (a, b) => { const x = a.n * b.d - b.n * a.d; return x > 0n ? 1 : x < 0n ? -1 : 0 }
const laNguyen = (a) => a.d === 1n
class LoiTinh extends Error {}

function mu(a, b) {
  if (!laNguyen(b)) throw new LoiTinh('Mình chỉ tính lũy thừa với số mũ nguyên.')
  let e = b.n; if (e > 1000n || e < -1000n) throw new LoiTinh('Số mũ lớn quá, mình không tính.')
  const am = e < 0n; if (am) e = -e
  const r = Q(a.n ** e, a.d ** e)
  if (String(r.n).length > 400) throw new LoiTinh('Kết quả lớn quá, mình không ghi hết được.')
  return am ? chia(Q(1n), r) : r
}
function canNguyen(n) { if (n < 2n) return n; let x = BigInt(Math.floor(Math.sqrt(Number(n)))); while (x * x > n) x--; while ((x + 1n) * (x + 1n) <= n) x++; return x }
function can(a) {
  if (a.n < 0n) throw new LoiTinh('Không có căn bậc hai của số âm.')
  const p = canNguyen(a.n), q = canNguyen(a.d)
  if (p * p === a.n && q * q === a.d) return { v: Q(p, q), dung: true }
  return { v: soThapPhan(Math.sqrt(Number(a.n) / Number(a.d))), dung: false }
}
function soThapPhan(x) { const s = x.toFixed(6); const [nguyen, le = ''] = s.split('.'); return Q(BigInt(nguyen + le), 10n ** BigInt(le.length)) }

// ---------- viết số kiểu Việt Nam: 1.000.000 và 2,5 ----------
const nhom3 = (s) => s.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
function huuHan(d) { while (d % 2n === 0n) d /= 2n; while (d % 5n === 0n) d /= 5n; return d === 1n }
function thapPhan(a, chuSo = 3) {
  const am = a.n < 0n, n = am ? -a.n : a.n
  const k = 10n ** BigInt(chuSo); const t = (n * k + a.d / 2n) / a.d
  let nguyen = String(t / k), le = String(t % k).padStart(chuSo, '0').replace(/0+$/, '')
  return (am ? '−' : '') + nhom3(nguyen) + (le ? ',' + le : '')
}
// Ghi một số: nguyên → 105; hữu hạn → 2,5; còn lại → 5/6 (≈ 0,833). phanSo: người hỏi dùng phân số thì giữ phân số.
export function ghiSo(a, phanSo = false) {
  if (laNguyen(a)) return (a.n < 0n ? '−' : '') + nhom3(String(a.n < 0n ? -a.n : a.n))
  if (phanSo) return `${a.n}/${a.d}`
  if (huuHan(a.d) && String(a.d).length <= 7) return thapPhan(a, String(a.d).length + 1)
  return `${a.n}/${a.d} (≈ ${thapPhan(a)})`
}

// ---------- số bằng chữ: "mười lăm" → 15, "hai triệu ba trăm nghìn" → 2300000 ----------
const CHU_SO = { 'không': 0, 'một': 1, 'mốt': 1, 'hai': 2, 'ba': 3, 'bốn': 4, 'tư': 4, 'năm': 5, 'lăm': 5, 'nhăm': 5, 'sáu': 6, 'bảy': 7, 'bẩy': 7, 'tám': 8, 'chín': 9 }
const HANG = { 'nghìn': 1000, 'ngàn': 1000, 'triệu': 1e6, 'tỷ': 1e9, 'tỉ': 1e9 }
const TU_SO = new Set([...Object.keys(CHU_SO), ...Object.keys(HANG), 'mười', 'mươi', 'trăm', 'lẻ', 'linh'])
function docChuSo(ds) {
  let tong = 0, hang = 0, cho = null, sauChuc = false
  for (const w of ds) {
    if (w in CHU_SO) { const d = CHU_SO[w]; if (sauChuc) { hang += d; sauChuc = false } else cho = d }
    else if (w === 'mười') { hang += 10; sauChuc = true }
    else if (w === 'mươi') { hang += (cho ?? 0) * 10; cho = null; sauChuc = true }
    else if (w === 'trăm') { hang += (cho ?? 1) * 100; cho = null; sauChuc = false }
    else if (w === 'lẻ' || w === 'linh') sauChuc = true
    else if (w in HANG) { tong += (hang + (cho ?? 0) || 1) * HANG[w]; hang = 0; cho = null; sauChuc = false }
  }
  return tong + hang + (cho ?? 0)
}
// Đổi các cụm số bằng chữ trong câu thành chữ số. "lẻ/linh/mươi/trăm" đứng một mình không phải số.
export function chuThanhSo(s) {
  const w = s.split(' '), ra = []
  for (let i = 0; i < w.length;) {
    if (TU_SO.has(w[i]) && !['lẻ', 'linh', 'mươi'].includes(w[i])) {
      let j = i; while (j < w.length && TU_SO.has(w[j])) j++
      ra.push(String(docChuSo(w.slice(i, j)))); i = j
    } else ra.push(w[i++])
  }
  return ra.join(' ')
}

// "10 con bò" / "hai con mèo" → { n: 10, x: 'bò' }; không có số đếm ở đầu thì null.
export function soLuong(s) {
  const t = chuThanhSo(String(s || '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim())
  const m = t.match(/^(\d+)\s+(?:(con|cái|chiếc|quả|trái|người|bạn|cây|bông|chú|cô|anh|chị|em)\s+)?(\S.*)$/)
  return m && Number(m[1]) <= 1e9 ? { n: Number(m[1]), lop: m[2] || '', x: m[3] } : null
}

// ---------- chuẩn hóa câu ----------
const BO_DAU_CAU = [
  /^(?:nova|bạn|em|cậu)\s+ơi\s*,?\s*/, /^(?:cho\s+(?:mình|tôi|em|tớ)\s+hỏi|hỏi\s+chút)\s*,?\s*/, /^(?:hãy\s+|làm ơn\s+)?(?:tính\s+(?:giúp|hộ|cho)\s+(?:mình|tôi|em|tớ)|tính\s+giùm|tính\s+thử|tính\s+nhẩm|tính)\s*:?\s*/,
  /^(?:kết quả|giá trị)\s+(?:của\s+)?(?:phép tính\s+)?/, /^phép tính\s+/,
]
function chuanHoa(cau) {
  let s = String(cau || '').normalize('NFC').toLowerCase().replace(/[“”"]/g, '').replace(/\s+/g, ' ').trim()
  for (const m of BO_DAU_CAU) s = s.replace(m, '')
  s = s.replace(/\s*(?:ạ|nhé|nha|nhỉ|vậy|thế|hả|đi)?\s*[?.!]*\s*$/, '').trim()
  return s
}
// Đuôi hỏi kết quả: "bằng mấy", "= ?", "là bao nhiêu"…
const DUOI = /\s*(?:=|bằng|là|được|ra)?\s*(?:mấy|bao nhiêu|bao nhiu|kết quả|\?)?\s*$/
function boDuoi(s) { let t = s, cu; do { cu = t; t = t.replace(/\s*(?:=\s*\??|bằng\s+(?:mấy|bao nhiêu|bao nhiu)|là\s+(?:mấy|bao nhiêu)|được\s+(?:mấy|bao nhiêu)|ra\s+(?:mấy|bao nhiêu)|kết quả là|bằng|\?)\s*$/, '').trim() } while (t !== cu); return t }

// ---------- tách và đọc biểu thức ----------
function tachTu(s) {
  let t = ' ' + chuThanhSo(s) + ' '
  const thay = [
    [/căn bậc hai của|căn bậc hai|căn bậc 2 của|căn bậc 2|căn của|căn|√/g, ' √ '],
    [/bình phương/g, ' ^ 2 '], [/lập phương/g, ' ^ 3 '],
    [/lũy thừa|luỹ thừa|mũ|\*\*/g, ' ^ '],
    [/phần trăm của|% của/g, ' % * '], [/phần trăm|%/g, ' % '],
    [/nhân với|nhân cho|nhân|×|\*/g, ' * '],
    [/([\d)%]) x (?=[\d(√])/g, '$1 * '], [/(\d)x(?=\d)/g, '$1 * '],
    [/chia cho|chia|÷/g, ' : '],
    [/cộng với|cộng thêm|cộng|\+/g, ' + '],
    [/trừ đi|trừ cho|trừ|−|–/g, ' - '],
    [/của/g, ' * '],
    [/[\[{]/g, ' ( '], [/[\]}]/g, ' ) '], [/\(/g, ' ( '], [/\)/g, ' ) '],
  ]
  for (const [m, r] of thay) t = t.replace(m, r)
  // "-" và ":" giữa hai số (không lẫn với số âm / giờ:phút): đã tách bằng khoảng trắng.
  t = t.replace(/[:\/-]/g, ' $& ')
  const ra = []
  for (const w of t.trim().split(/\s+/)) {
    if (!w) continue
    if (/^\d{1,3}(\.\d{3})+$/.test(w)) ra.push({ so: Q(BigInt(w.replace(/\./g, ''))) })
    else if (/^\d+([.,]\d+)?$/.test(w)) { const [a, b = ''] = w.split(/[.,]/); ra.push({ so: Q(BigInt(a + b), 10n ** BigInt(b.length)), thap: !!b }) }
    else if (['+', '-', '*', ':', '/', '^', '√', '%', '(', ')'].includes(w)) ra.push({ op: w })
    else return null // có chữ lạ: không phải phép tính
  }
  // "3/4" giữa hai số nguyên là một phân số (không phải phép chia cần ghi bước).
  for (let i = 0; i + 2 < ra.length; i++) if (ra[i].so && !ra[i].thap && laNguyen(ra[i].so) && ra[i + 1].op === '/' && ra[i + 2].so && !ra[i + 2].thap && laNguyen(ra[i + 2].so) && ra[i - 1]?.op !== '^' && ra[i + 3]?.op !== '^') {
    ra.splice(i, 3, { so: chia(ra[i].so, ra[i + 2].so), phan: true })
  }
  return ra.length ? ra : null
}

const KY = { '+': '+', '-': '−', '*': '×', ':': ':', '/': '/', '^': '^' }
// Đọc biểu thức (đệ quy xuống): cộng trừ < nhân chia < lũy thừa < một ngôi. Ghi lại từng bước tính.
function docBieuThuc(tu) {
  let i = 0
  const xem = () => tu[i], an = () => tu[i++]
  const coNgoac = tu.some((t) => t.op === '('), coPhanSo = tu.some((t) => t.op === '/' || t.phan)
  // Chỉ xét phép tính ngoài ngoặc: "(3 + 5) × 2" không cần nhắc "nhân chia trước".
  let sau = 0; const ngoai = tu.filter((t) => { if (t.op === '(') sau++; else if (t.op === ')') sau--; else return sau === 0; return false })
  const coCongTru = ngoai.some((t, k) => (t.op === '+' || t.op === '-') && k > 0 && !ngoai[k - 1].op?.match(/[-+*:/^(]/)), coNhanChia = ngoai.some((t) => t.op === '*' || t.op === ':' || t.op === '/')
  const buoc = []
  const nut = (v, chu) => ({ v, chu })
  function goc() {
    const t = an(); if (!t) throw new LoiTinh('thiếu')
    if (t.so) { let v = nut(t.so, ghiSo(t.so, t.phan)); if (xem()?.op === '%') { an(); const r = chia(t.so, Q(100n)); v = nut(r, ghiSo(t.so) + '%'); buoc.push(`${ghiSo(t.so)}% = ${ghiSo(t.so)} : 100 = ${ghiSo(r, coPhanSo)}`) } return v }
    if (t.op === '(') { const n0 = buoc.length, v = cong_(); if (an()?.op !== ')') throw new LoiTinh('thiếu ngoặc'); return buoc.length > n0 && v.v.n >= 0n ? nut(v.v, ghiSo(v.v, coPhanSo)) : nut(v.v, '(' + v.chu + ')') }
    if (t.op === '-') { const v = motNgoi(); return nut(Q(-v.v.n, v.v.d), '−' + v.chu) }
    if (t.op === '√') {
      const v = motNgoi(); const r = can(v.v)
      buoc.push(r.dung ? `√${v.chu} = ${ghiSo(r.v, coPhanSo)} (vì ${ghiSo(r.v, coPhanSo)} × ${ghiSo(r.v, coPhanSo)} = ${ghiSo(v.v, coPhanSo)})` : `√${v.chu} ≈ ${ghiSo(r.v)} (không phải số chính phương, lấy gần đúng)`)
      return nut(r.v, '√' + v.chu)
    }
    throw new LoiTinh('lạ')
  }
  function motNgoi() { return goc() }
  function luyThua() {
    const a = motNgoi()
    if (xem()?.op === '^') { an(); const b = luyThua(); const r = mu(a.v, b.v); buoc.push(`${a.chu}^${b.chu} = ${ghiSo(r, coPhanSo)}${laNguyen(b.v) && b.v.n > 1n && b.v.n <= 6n ? ` (${Array(Number(b.v.n)).fill(a.chu).join(' × ')})` : ''}`); return nut(r, `${a.chu}^${b.chu}`) }
    return a
  }
  function nhan_() {
    let a = luyThua()
    while (['*', ':', '/'].includes(xem()?.op)) {
      const op = an().op, b = luyThua()
      const r = op === '*' ? nhan(a.v, b.v) : chia(a.v, b.v)
      buoc.push(`${a.chu} ${KY[op]} ${b.chu} = ${ghiSo(r, coPhanSo)}`)
      a = nut(r, ghiSo(r, coPhanSo))
    }
    return a
  }
  function cong_() {
    let a = nhan_()
    while (['+', '-'].includes(xem()?.op)) {
      const op = an().op, b = nhan_()
      const r = op === '+' ? cong(a.v, b.v) : tru(a.v, b.v)
      if (coPhanSo && !laNguyen(a.v) && !laNguyen(b.v) && a.v.d !== b.v.d) {
        const m = a.v.d * b.v.d / gcd(a.v.d, b.v.d)
        const x = a.v.n * (m / a.v.d), y = b.v.n * (m / b.v.d)
        buoc.push(`Quy đồng mẫu số: ${ghiSo(a.v, true)} = ${x}/${m}, ${ghiSo(b.v, true)} = ${y}/${m}`)
        const tu_ = op === '+' ? x + y : x - y
        buoc.push(`${x}/${m} ${KY[op]} ${y}/${m} = ${tu_}/${m}${Q(tu_, m).d !== m ? ' = ' + ghiSo(r, true) + ' (rút gọn)' : ''}`)
      } else buoc.push(`${a.chu} ${KY[op]} ${b.chu} = ${ghiSo(r, coPhanSo)}`)
      a = nut(r, ghiSo(r, coPhanSo))
    }
    return a
  }
  const v = cong_()
  if (i < tu.length) throw new LoiTinh('thừa')
  const loiDan = []
  if (coNgoac && buoc.length > 1) loiDan.push('Làm trong ngoặc trước.')
  if (coCongTru && coNhanChia && buoc.length > 1) loiDan.push('Nhân, chia trước; cộng, trừ sau.')
  return { v: v.v, buoc: [...loiDan, ...buoc], phanSo: coPhanSo }
}
const ghiBieuThuc = (tu) => tu.map((t, k) => (t.so ? ghiSo(t.so, t.phan) : t.op === '*' ? '×' : t.op === '-' ? (k === 0 || (tu[k - 1].op && tu[k - 1].op !== ')' && tu[k - 1].op !== '%') ? '−\u0001' : '−') : t.op)).join(' ').replace(/\u0001 /g, '').replace(/\( /g, '(').replace(/ \)/g, ')').replace(/ %/g, '%').replace(/√ /g, '√').replace(/ \^ /g, '^').replace(/(\d) \/ (\d)/g, '$1/$2')

// ---------- đơn vị đo ----------
const DV = {}
const them = (loai, ds) => { for (const [ten, he, ...khac] of ds) for (const t of [ten, ...khac]) DV[t] = { loai, he: typeof he === 'bigint' ? Q(he) : he, ten } }
them('dài', [['mm', Q(1n, 1000n), 'mi-li-mét', 'milimét', 'milimet'], ['cm', Q(1n, 100n), 'xăng-ti-mét', 'xentimét', 'centimet', 'phân'], ['dm', Q(1n, 10n), 'đề-xi-mét', 'đềximét'], ['m', 1n, 'mét', 'met'], ['dam', 10n, 'đề-ca-mét'], ['hm', 100n, 'héc-tô-mét'], ['km', 1000n, 'ki-lô-mét', 'kilômét', 'kilomet', 'cây số']])
them('nặng', [['g', 1n, 'gam', 'gram', 'gờ-ram'], ['dag', 10n, 'đề-ca-gam'], ['hg', 100n, 'héc-tô-gam', 'lạng'], ['kg', 1000n, 'ki-lô-gam', 'kilôgam', 'kilogam', 'ký', 'cân', 'kí'], ['yến', 10000n], ['tạ', 100000n], ['tấn', 1000000n]])
them('thời gian', [['giây', 1n], ['phút', 60n], ['giờ', 3600n, 'tiếng', 'h'], ['ngày', 86400n], ['tuần', 604800n]])
them('thể tích', [['ml', Q(1n, 1000n), 'mi-li-lít', 'mililít'], ['l', 1n, 'lít', 'lit']])
const TEN_DV = Object.keys(DV).sort((a, b) => b.length - a.length).map((t) => t.replace(/[-]/g, '\\-')).join('|')
const MAU_DV = new RegExp(`^(.+?)\\s*(?:bằng|=|là|đổi ra|đổi sang|ra|được|có)\\s*(?:bao nhiêu|bao nhiu|mấy)?\\s*(${TEN_DV})$`)
function doiDonVi(s) {
  const m = s.match(MAU_DV); if (!m) return null
  const dich = DV[m[2]]
  // Vế trái: một hay nhiều cặp "số đơn vị" ("2 giờ 30 phút", "1,5 km"), có thể kèm "rưỡi".
  const trai = chuThanhSo(m[1]).replace(/rưỡi/g, ' rưỡi ').trim()
  const cap = [...trai.matchAll(new RegExp(`(\\d+(?:[.,]\\d+)?)\\s*(${TEN_DV})(\\s+rưỡi)?`, 'g'))]
  if (!cap.length || cap.map((c) => c[0]).join('').replace(/\s/g, '') !== trai.replace(/\s/g, '')) return null
  let tong = Q(0n); const buoc = []
  for (const c of cap) {
    const d = DV[c[2]]; if (d.loai !== dich.loai) throw new LoiTinh(`Không đổi được ${d.ten} sang ${dich.ten} (khác loại đo).`)
    const [a, b = ''] = c[1].split(/[.,]/); let so = Q(BigInt(a + b), 10n ** BigInt(b.length)); if (c[3]) so = cong(so, Q(1n, 2n))
    const ra = chia(nhan(so, d.he), dich.he); tong = cong(tong, ra)
    const ten = c[2]
    if (d.ten === dich.ten) { buoc.push(`${ghiSo(so)} ${dich.ten}`); continue }
    const ti = chia(d.he, dich.he), mot = so.n === so.d
    buoc.push(soSanh(ti, Q(1n)) >= 0 ? `1 ${ten} = ${ghiSo(ti)} ${dich.ten}` + (mot ? '' : `, nên ${ghiSo(so)} ${ten} = ${ghiSo(so)} × ${ghiSo(ti)} = ${ghiSo(ra)} ${dich.ten}`) : `${ghiSo(chia(Q(1n), ti))} ${ten} = 1 ${dich.ten}` + (mot ? `, nên 1 ${ten} = 1 : ${ghiSo(chia(Q(1n), ti))} = ${ghiSo(ra)} ${dich.ten}` : `, nên ${ghiSo(so)} ${ten} = ${ghiSo(so)} : ${ghiSo(chia(Q(1n), ti))} = ${ghiSo(ra)} ${dich.ten}`))
  }
  if (cap.length > 1) buoc.push(`Cộng lại: ${ghiSo(tong)} ${dich.ten}`)
  return { chu: `${m[1].trim()} = ${ghiSo(tong)} ${dich.ten}.`, buoc }
}

// ---------- chẵn / lẻ, nguyên tố, so sánh ----------
function soNguyen(s) { const tu = tachTu(s); if (!tu) return null; const r = docBieuThuc(tu); return r }
function chanLe(s) {
  const m = s.match(/^(?:số\s+)?(.+?)\s+(?:có phải là|có phải|là|có là)?\s*(?:một\s+)?(?:số\s+)?(chẵn|lẻ)(?:\s+hay\s+(?:lẻ|chẵn))?(?:\s+(?:không|hông|ko|phải không))?$/)
  if (!m) return null
  const r = soNguyen(m[1]); if (!r) return null
  if (!laNguyen(r.v)) return { chu: `${ghiSo(r.v)} không phải số tự nhiên nên không xét chẵn, lẻ.`, buoc: [] }
  const chan = r.v.n % 2n === 0n, tan = String(r.v.n < 0n ? -r.v.n : r.v.n).slice(-1)
  const hoi = !/\bhay\b/.test(s)
  const dap = `${ghiSo(r.v)} là số ${chan ? 'chẵn' : 'lẻ'}`
  return { chu: hoi ? `${(m[2] === 'chẵn') === chan ? 'Có' : 'Không'}. ${dap}.` : dap + '.', buoc: [...r.buoc, `Chữ số tận cùng là ${tan}: ${chan ? 'chia hết cho 2 (0, 2, 4, 6, 8) nên là số chẵn' : 'không chia hết cho 2 nên là số lẻ'}.`] }
}
function nguyenTo(s) {
  const m = s.match(/^(?:số\s+)?(.+?)\s+(?:có phải là|có phải|là|có là)\s*(?:một\s+)?số nguyên tố(?:\s+(?:không|hông|ko|hay không))?$/); if (!m) return null
  const r = soNguyen(m[1]); if (!r || !laNguyen(r.v)) return null
  const n = r.v.n; if (n > 10n ** 12n) throw new LoiTinh('Số lớn quá, mình không xét nguyên tố.')
  if (n < 2n) return { chu: `Không. ${n} không phải số nguyên tố (số nguyên tố phải lớn hơn 1).`, buoc: [] }
  for (let d = 2n; d * d <= n; d++) if (n % d === 0n) return { chu: `Không. ${ghiSo(r.v)} không phải số nguyên tố.`, buoc: [`${ghiSo(r.v)} chia hết cho ${d} (${ghiSo(r.v)} = ${d} × ${ghiSo(Q(n / d))}).`] }
  return { chu: `Có. ${ghiSo(r.v)} là số nguyên tố.`, buoc: [`${ghiSo(r.v)} chỉ chia hết cho 1 và chính nó.`] }
}
const SS = { 'lớn hơn': 1, 'nhiều hơn': 1, '>': 1, 'nhỏ hơn': -1, 'bé hơn': -1, 'ít hơn': -1, '<': -1, 'bằng': 0, '=': 0 }
function soSanhHoi(s) {
  let m = s.match(/^(.+?)\s+và\s+(.+?)\s*,?\s*số nào\s+(lớn hơn|nhỏ hơn|bé hơn|lớn|nhỏ|bé)(?:\s+hơn)?$/)
  if (m) {
    const a = soNguyen(m[1]), b = soNguyen(m[2]); if (!a || !b) return null
    const c = soSanh(a.v, b.v), lon = /lớn/.test(m[3])
    const ghi = (r, t) => ghiSo(r.v, a.phanSo || b.phanSo)
    if (!c) return { chu: `Hai số bằng nhau: ${ghi(a)} = ${ghi(b)}.`, buoc: [...a.buoc, ...b.buoc] }
    const thang = (c > 0) === lon ? m[1] : m[2]
    return { chu: `${thang.trim()} ${lon ? 'lớn' : 'nhỏ'} hơn.`, buoc: [...a.buoc, ...b.buoc, `${ghi(a)} ${c > 0 ? '>' : '<'} ${ghi(b)}`, ...quyDong(a.v, b.v)] }
  }
  m = s.match(/^(.+?)\s+(?:có\s+)?(lớn hơn|nhiều hơn|nhỏ hơn|bé hơn|ít hơn|bằng|>|<|=)\s+(.+?)(?:\s+(?:không|hông|ko|hay không|phải không))$/) || s.match(/^(.+?)\s*(>|<)\s*(.+?)$/)
  if (!m) return null
  const a = soNguyen(m[1]), b = soNguyen(m[3]); if (!a || !b) return null
  const c = soSanh(a.v, b.v), muon = SS[m[2]], ps = a.phanSo || b.phanSo
  return { chu: `${c === muon ? 'Có' : 'Không'}. ${ghiSo(a.v, ps)} ${c > 0 ? '>' : c < 0 ? '<' : '='} ${ghiSo(b.v, ps)}.`, buoc: [...a.buoc, ...b.buoc, ...quyDong(a.v, b.v)] }
}
// Nhiều số: "Số nào lớn hơn, 7 hay 12?", "Số lớn nhất trong 3, 9, 5", "Sắp xếp 5, 2, 9 từ bé đến lớn", "So sánh 15 và 51".
function dsSo(t) {
  const phan = String(t).replace(/^(?:trong|giữa)\s+/, '').replace(/^(?:các|những|dãy)\s+số\s*:?\s*|^số\s*:?\s*/, '').replace(/^:\s*/, '').split(/\s*[;,]\s+|\s*;\s*|\s+(?:và|với|hay|hoặc)\s+/).map((x) => x.trim()).filter(Boolean)
  if (phan.length < 2 || phan.length > 30) return null
  const ds = []
  for (const p of phan) { const r = soNguyen(p); if (!r || r.buoc.length) return null; ds.push(r) }
  return ds
}
function soSanhNhieu(s) {
  const ghiDs = (ds) => ds.map((r) => ghiSo(r.v, r.phanSo))
  let m = s.match(/^so sánh\s+(.+)$/)
  if (m) {
    const ds = dsSo(m[1]); if (!ds) return null
    if (ds.length === 2) {
      const [a, b] = ds, c = soSanh(a.v, b.v), [x, y] = ghiDs(ds)
      return { chu: c ? `${x} ${c > 0 ? '>' : '<'} ${y} (${c > 0 ? x : y} lớn hơn).` : `${x} = ${y} (hai số bằng nhau).`, buoc: a.phanSo && b.phanSo ? quyDong(a.v, b.v) : [] }
    }
    const xep = [...ds].sort((a, b) => soSanh(a.v, b.v))
    return { chu: ghiDs(xep).join(' < ').replace(/(\S+) < (?=\1(?:\s|$))/g, '$1 = ') + '.', buoc: [] }
  }
  m = s.match(/^sắp xếp\s+(?:lại\s+)?(?:các số\s+|dãy số\s+|những số\s+)?(.+?)\s*,?\s+(?:theo thứ tự\s+)?(?:từ\s+)?(bé|nhỏ|lớn)\s+(?:đến|tới|sang)\s+(lớn|bé|nhỏ)$/) ||
    s.match(/^sắp xếp\s+(?:theo thứ tự\s+)?(?:từ\s+)?(bé|nhỏ|lớn)\s+(?:đến|tới|sang)\s+(lớn|bé|nhỏ)\s*:?\s*(?:các số\s+|dãy số\s+)?(.+)$/)
  if (m) {
    const [ds0, dau] = /^(bé|nhỏ|lớn)$/.test(m[1]) ? [m[3], m[1]] : [m[1], m[2]]
    const ds = dsSo(ds0); if (!ds) return null
    const tang = dau !== 'lớn', xep = [...ds].sort((a, b) => tang ? soSanh(a.v, b.v) : soSanh(b.v, a.v))
    return { chu: `Từ ${tang ? 'bé đến lớn' : 'lớn đến bé'}: ${ghiDs(xep).join(', ')}.`, buoc: [`So sánh từng cặp rồi xếp: ${ghiDs(xep).join(tang ? ' ≤ ' : ' ≥ ')}.`] }
  }
  m = s.match(/^số nào\s+(lớn|nhỏ|bé)\s*(hơn|nhất)?\s*(?:trong|giữa)?\s*:?\s*,?\s*(.+)$/) || s.match(/^(.+?)\s*,?\s*số nào\s+(lớn|nhỏ|bé)\s*(nhất)$/)
  let lon, ds
  if (m) { const dau = /^(lớn|nhỏ|bé)$/.test(m[1]); lon = (dau ? m[1] : m[2]) === 'lớn'; ds = dsSo(dau ? m[3] : m[1]) }
  else {
    m = s.match(/^(?:số|giá trị)\s+(lớn|nhỏ|bé)\s+nhất\s*(?:trong|của|giữa)?\s*(?:các số|dãy số|những số|dãy)?\s*:?\s*(.+?)(?:\s*,?\s*là\s*(?:số nào|số mấy|bao nhiêu|gì|số gì)?)?$/) ||
      s.match(/^(?:trong|giữa)\s+(?:các số|dãy số|những số)?\s*:?\s*(.+?)\s*,?\s*số\s+(?:nào\s+)?(lớn|nhỏ|bé)\s+nhất(?:\s+là\s*(?:số nào|số mấy|gì)?)?$/)
    if (!m) return null
    const dau = /^(lớn|nhỏ|bé)$/.test(m[1]); lon = (dau ? m[1] : m[2]) === 'lớn'; ds = dsSo(dau ? m[2] : m[1])
  }
  if (!ds) return null
  const xep = [...ds].sort((a, b) => soSanh(a.v, b.v)), chon = lon ? xep[xep.length - 1] : xep[0]
  const g = ghiSo(chon.v, chon.phanSo), muc = ds.length === 2 ? 'hơn' : 'nhất'
  if (ds.every((r) => !soSanh(r.v, chon.v))) return { chu: `Các số bằng nhau: ${ghiDs(ds).join(' = ')}.`, buoc: [] }
  return { chu: `${g} ${lon ? 'lớn' : 'nhỏ'} ${muc}.`.replace(/^./, (c) => c.toUpperCase()), buoc: [`Xếp từ bé đến lớn: ${ghiDs(xep).join(' ≤ ')}.`, `Số ${lon ? 'lớn' : 'nhỏ'} ${muc} là ${g}.`] }
}
function quyDong(a, b) {
  if (laNguyen(a) && laNguyen(b)) return []
  const m = a.d * b.d / gcd(a.d, b.d)
  return [`Quy đồng mẫu số để so sánh: ${a.n}/${a.d} = ${a.n * (m / a.d)}/${m}, ${b.n}/${b.d} = ${b.n * (m / b.d)}/${m}.`]
}
// Chia có dư: "17 chia 5" (hai số tự nhiên, phép chia không hết).
function chiaDu(tu) {
  if (tu.length !== 3 || tu[1].op !== ':' || !tu[0].so || !tu[2].so || !laNguyen(tu[0].so) || !laNguyen(tu[2].so) || tu[0].so.n < 0n || tu[2].so.n <= 0n) return null
  const a = tu[0].so.n, b = tu[2].so.n; if (a % b === 0n || a < b) return null
  const thuong = a / b, du = a % b
  return { chu: `${ghiSo(tu[0].so)} : ${ghiSo(tu[2].so)} = ${ghiSo(Q(thuong))} (dư ${ghiSo(Q(du))}). Nếu chia tiếp ra số thập phân: ${ghiSo(Q(a, b))}.`, buoc: [`${ghiSo(Q(thuong))} × ${ghiSo(tu[2].so)} = ${ghiSo(Q(thuong * b))}`, `${ghiSo(tu[0].so)} − ${ghiSo(Q(thuong * b))} = ${ghiSo(Q(du))} (số dư nhỏ hơn số chia ${ghiSo(tu[2].so)})`] }
}

// ---------- vào ----------
const NGUON = ['Nguồn:', '• bộ tính toán của NOVA: tính chính xác, không cần học']
// Trả về { chu, ly_do, tt: 'tinh' } nếu câu là phép tính, không thì null.
export function tinhToan(cau) {
  const s = chuanHoa(cau)
  if (!s || !/[\d√%]|(?:^|\s)(?:không|một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười|mươi|trăm|nghìn|ngàn|triệu|tỷ|căn)(?:\s|$)/.test(s)) return null
  try {
    // Chẵn lẻ, nguyên tố, so sánh chỉ khi là câu HỎI ("Số 2 là số chẵn." là câu dạy, để động cơ học).
    const laHoi = /\?\s*$/.test(String(cau).trim()) || /(?:\bhay\b|có phải|có là|số nào|(?:không|hông|ko)$)/.test(s)
    let r = doiDonVi(boDuoi(s)) || doiDonVi(s) || soSanhNhieu(s) || (laHoi && (chanLe(s) || nguyenTo(s) || soSanhHoi(s))) || null
    if (!r) {
      const bt = boDuoi(s)
      const tu = tachTu(bt); if (!tu) return null
      // Phải có ít nhất một phép tính (không bắt câu chỉ có một con số như "Năm 1945").
      if (!tu.some((t) => t.op && t.op !== '(' && t.op !== ')')) return null
      r = chiaDu(tu)
      if (!r) {
        const k = docBieuThuc(tu)
        r = { chu: `${ghiBieuThuc(tu)} ${k.buoc.some((b) => b.includes('gần đúng')) ? '≈' : '='} ${ghiSo(k.v, k.phanSo)}.`, buoc: k.buoc.length > 1 || /Quy đồng|√|%/.test(k.buoc.join(' ')) ? k.buoc : [] }
        if (!k.buoc.length) r.buoc = []
      }
    }
    return { chu: r.chu, ly_do: r.buoc.length ? [...r.buoc, ...NGUON] : null, tt: 'tinh' }
  } catch (e) {
    if (e instanceof LoiTinh) return /^(thiếu|thừa|lạ|thiếu ngoặc)$/.test(e.message) ? null : { chu: e.message, tt: 'tinh' }
    throw e
  }
}
