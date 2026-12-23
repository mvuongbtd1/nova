// NOVA – tai nơ-ron chạy TRONG TRÌNH DUYỆT (chủ 20/12, "nơ-ron trên trình duyệt web, trình duyệt xử lý luôn").
// Hai mạng nơ-ron nhỏ (mỗi mạng 1 lớp ẩn), tự học ngay trên máy, không cần mạng, không gửi câu đi đâu:
//   • mạng gắn nhãn: mỗi chữ trong câu là X (vật được hỏi), Y (điều được hỏi) hay không;
//   • mạng chọn mẫu: câu (đã thay X, Y bằng chỗ trống) thuộc mẫu hỏi nào trong các mẫu NOVA hiểu, hay "không phải câu hỏi".
// Dữ liệu học: cách nói mẫu có sẵn (KHUON_HAT) + khuôn hỏi thầy dạy (kh:) + cách nói chủ đã xác nhận (dy:),
// điền tên khái niệm NOVA biết (và tên lạ) vào chỗ trống. Trọng số lưu trong trình duyệt (IndexedDB).
// Tai nơ-ron KHÔNG tạo ra điều NOVA biết: nó chỉ viết lại câu theo mẫu, câu đó phải qua taiHopLe (không thêm chữ nào mới).
import { MAU_DICH, chuanKhuon } from './cach-noi.js'
import { VI_DU } from './giao-tiep.js'
import { QH_CHUAN, cauCua } from './ngon-ngu.js'

// Hai mẫu hỏi chung (chủ 22/12, "cho NOVA lai mạnh hơn"): mọi quan hệ NOVA đã học đều hỏi được, chỗ trống Y lấy từ chính kho:
//   hoi_gi "{X} {Y} gì"  ("Sấu có vị gì?", "Cái chổi dùng để gì?") – Y là phần đầu của điều đã biết;
//   gi_co  "cái gì {Y}"  ("Quả gì có vị chua?", "Con gì có vây?") – Y là cả vị ngữ; chữ loại (con / quả / cây…) lấy từ câu gốc.
export const LOP = [...MAU_DICH.map((m) => ({ loai: m.loai, y: m.y })), { loai: 'hoi_gi', y: '{X} {Y} gì' }, { loai: 'gi_co', y: 'cái gì {Y}' }, { loai: 'dem', y: '{X} có mấy {Y}' }, { loai: 'khac', y: null }]
const SO_LOP = LOP.length, NHAN = ['O', 'X', 'Y']
// Cách nói mẫu cho từng loại (chủ / thầy dạy thêm thì học thêm). {X}, {Y} là chỗ trống.
export const KHUON_HAT = {
  co_khong: ['{X} có {Y} không', '{X} có {Y} hông', '{X} có {Y} ko', '{X} có {Y} hem', '{X} có {Y} hay không', '{X} có {Y} chứ', '{X} {Y} được không', '{X} có {Y} được không',
    '{X} biết {Y} không', '{X} có biết {Y} hông', 'con {X} có {Y} không', 'liệu {X} có {Y} không', 'có phải {X} có {Y} không', '{X} thì có {Y} không', '{X} có cái {Y} không', '{X} {Y} hông', '{X} {Y} không', 'không biết {X} có {Y} không', '{X} {Y} được hông', '{X} có {Y} được hông', '{X} có biết {Y} không', '{X} biết {Y} hông', '{X} {Y} được ko'],
  phai_la: ['{X} có phải là {Y} không', '{X} là {Y} phải không', '{X} là {Y} à', '{X} là {Y} hả', '{X} là {Y} đúng không', '{X} có phải {Y} không', '{X} có là {Y} không', '{X} thuộc loài {Y} không',
    '{X} là loài {Y} phải không', 'có phải {X} là {Y} không', '{X} là một loại {Y} à', '{X} là {Y} hông', '{X} là {Y} không'],
  la_gi: ['{X} là gì', '{X} là con gì', '{X} là cái gì', '{X} là thứ gì', '{X} nghĩa là gì', '{X} là gì vậy', 'giải thích {X}', 'cho mình biết {X} là gì', '{X} là sao', 'kể về {X}', 'nói về {X} đi',
    'bạn biết gì về {X}', '{X} là loài gì', '{X} là vật gì', '{X} là ai', 'mình muốn biết {X} là gì', 'thế nào là {X}', 'kể cho mình nghe về {X}', 'kể về {X} đi', 'nói cho mình biết về {X}'],
  o_dau: ['{X} ở đâu', '{X} nằm ở đâu', '{X} sống ở đâu', '{X} ở chỗ nào', '{X} nằm chỗ nào', '{X} ở nơi nào', '{X} thuộc nước nào', '{X} ở vùng nào', 'tìm {X} ở đâu', '{X} có ở đâu', 'chỗ của {X} là ở đâu', '{X} ở phương nào', '{X} sống chỗ nào', '{X} sống nơi nào', '{X} sinh sống ở đâu', '{X} hay ở đâu'],
  thuoc_tinh: ['{Y} của {X} là gì', '{Y} của {X} là ở đâu', '{Y} của {X} tên gì', '{X} có {Y} là gì', '{Y} {X} là gì', '{Y} nước {X} là gì', '{Y} của {X} là cái gì', 'cho hỏi {Y} của {X}', '{X} có {Y} tên là gì', '{Y} của {X} là bao nhiêu'],
  vi_sao: ['vì sao {X}', 'tại sao {X}', 'sao {X}', 'do đâu {X}', 'lý do {X}', 'vì đâu {X}', 'tại làm sao {X}', 'vì cái gì mà {X}', 'giải thích vì sao {X}', 'tại sao lại {X}'],
  neu: ['nếu {X} thì sao', 'nếu {X} thì thế nào', 'nếu {X} thì chuyện gì xảy ra', 'giả sử {X} thì sao', 'nếu như {X} thì sao', 'lỡ {X} thì sao', 'khi {X} thì sao', 'nếu {X} thì ra sao'],
  cach: ['cách {Y} {X} là gì', 'làm sao để {Y} {X}', '{Y} {X} như thế nào', 'muốn {Y} {X} thì làm gì', '{Y} {X} ra sao', 'làm thế nào để {Y} {X}', 'hướng dẫn {Y} {X}', 'chỉ mình cách {Y} {X}', '{Y} {X} thế nào'],
  hoi_gi: ['{X} {Y} gì', '{X} {Y} gì vậy', '{X} {Y} gì thế', '{X} {Y} gì ta', '{X} {Y} gì nhỉ', '{X} {Y} gì vậy ta', '{X} {Y} gì hả', 'quả {X} {Y} gì', 'trái {X} {Y} gì', 'con {X} {Y} gì',
    'cây {X} {Y} gì', 'cái {X} {Y} gì', '{X} thì {Y} gì', 'cho hỏi {X} {Y} gì', 'cho mình hỏi {X} {Y} gì', '{X} {Y} cái gì', 'bạn biết {X} {Y} gì không', '{X} nó {Y} gì', '{X} {Y} những gì',
    '{X} {Y} gì vậy bạn', 'không biết {X} {Y} gì', 'trái {X} {Y} gì vậy', 'con {X} nó {Y} gì vậy', '{X} {Y} gì đó', 'mình hỏi {X} {Y} gì', '{X} {Y} làm gì', '{X} {Y} để làm gì',
    'trái {X} ăn {Y} gì', 'quả {X} ăn {Y} gì', '{X} ăn {Y} gì vậy'],
  gi_co: ['cái gì {Y}', 'con gì {Y}', 'quả gì {Y}', 'trái gì {Y}', 'cây gì {Y}', 'hoa gì {Y}', 'thứ gì {Y}', 'con nào {Y}', 'quả nào {Y}', 'trái nào {Y}', 'cây nào {Y}', 'loài nào {Y}',
    'loài gì {Y}', 'những con gì {Y}', 'những gì {Y}', 'có con gì {Y} không', 'có quả nào {Y} không', 'có cây nào {Y} không', 'con gì {Y} vậy', 'quả gì {Y} vậy ta', 'con vật nào {Y}',
    'loại quả nào {Y}', 'loại cây nào {Y}', 'kể tên con vật {Y}', 'kể tên quả {Y}', 'cái gì mà {Y}', 'con gì mà {Y} vậy', 'trái nào {Y} vậy ta', 'vật gì {Y}', 'con nào {Y} vậy', 'những quả nào {Y}'],
  dem: ['{X} có mấy {Y}', '{X} có bao nhiêu {Y}', '{X} mấy {Y}', 'số {Y} của {X} là bao nhiêu', '{X} có tất cả mấy {Y}', '{X} có bao nhiêu cái {Y}', 'con {X} có mấy {Y}', 'đếm {Y} của {X}', '{X} được mấy {Y}'],
  khac: ['{X} là {Y}', '{X} có {Y}', '{X} ở {Y}', '{X} không có {Y}', '{X} không là {Y}', '{X} lớn hơn {Y}', '{X} giống {Y}', 'nếu {X} thì {Y}', 'tôi thích {X}', 'hôm nay {X}', '{X} và {Y}',
    'cảm ơn', 'ok', 'hay quá', 'tạm biệt', 'haha', 'ừ', 'được rồi', 'không sao'],
}
const DEM_NGHE = new Set('nó ạ à ơi nhé nha nhá nè nhỉ đó đấy vậy thế chứ mà thì ta hả hở bạn mình tớ em cho hỏi biết con cái chiếc được cả các những ơ ủa ừ'.split(' '))
const TEN_LA = ['bơ ra', 'ka la', 'mô tô', 'li na', 'cà rô', 'tô mi', 'quả bơ', 'xe lu', 'núi đá', 'sông mê', 'bé na', 'cây sim', 'con nai', 'hòn bi', 'mi mô', 'lá me']

// ---------- số học nhỏ ----------
function rngTu(hat) { let a = hat >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
function bam(s, H) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return (h >>> 0) % H }
const tach = (s) => chuanKhuon(s).split(' ').filter(Boolean)

// Mạng 1 lớp ẩn trên đặc trưng thưa (bảng nhúng cộng dồn → tanh → softmax).
class Mang {
  constructor(H, A, C, rng) {
    this.H = H; this.A = A; this.C = C
    this.W1 = new Float32Array(H * A).map(() => (rng() - 0.5) * 0.2); this.b1 = new Float32Array(A)
    this.W2 = new Float32Array(A * C).map(() => (rng() - 0.5) * 0.2); this.b2 = new Float32Array(C)
  }
  truoc(f) {
    const { A, C } = this, h = new Float32Array(A)
    for (let j = 0; j < A; j++) h[j] = this.b1[j]
    for (const i of f) { const o = i * A; for (let j = 0; j < A; j++) h[j] += this.W1[o + j] }
    for (let j = 0; j < A; j++) h[j] = Math.tanh(h[j])
    const z = new Float32Array(C); let m = -Infinity
    for (let c = 0; c < C; c++) { let s = this.b2[c]; for (let j = 0; j < A; j++) s += this.W2[j * C + c] * h[j]; z[c] = s; if (s > m) m = s }
    let t = 0; for (let c = 0; c < C; c++) { z[c] = Math.exp(z[c] - m); t += z[c] }
    for (let c = 0; c < C; c++) z[c] /= t
    return { h, p: z }
  }
  hoc(f, y, lr) {
    const { A, C } = this, { h, p } = this.truoc(f)
    const g = new Float32Array(C); for (let c = 0; c < C; c++) g[c] = p[c] - (c === y ? 1 : 0)
    const gh = new Float32Array(A)
    for (let j = 0; j < A; j++) { let s = 0; for (let c = 0; c < C; c++) { s += this.W2[j * C + c] * g[c]; this.W2[j * C + c] -= lr * g[c] * h[j] } gh[j] = s * (1 - h[j] * h[j]) }
    for (let c = 0; c < C; c++) this.b2[c] -= lr * g[c]
    for (let j = 0; j < A; j++) this.b1[j] -= lr * gh[j]
    const k = lr / Math.sqrt(f.length)
    for (const i of f) { const o = i * A; for (let j = 0; j < A; j++) this.W1[o + j] -= k * gh[j] }
    return -Math.log(Math.max(p[y], 1e-9))
  }
  xuat() { return { W1: this.W1, b1: this.b1, W2: this.W2, b2: this.b2 } }
  nap(o) { for (const k of ['W1', 'b1', 'W2', 'b2']) if (o[k] && o[k].length === this[k].length) this[k] = Float32Array.from(o[k]); else throw new Error('trọng số sai cỡ') }
}

// Chữ khung câu / chữ đệm không bao giờ tính là tên (kho có thể lỡ có khái niệm "gì", "con").
let DUNG_TEN = null
const laChuKhung = (x) => (DUNG_TEN ||= new Set([...DEM_NGHE, ...Object.values(KHUON_HAT).flatMap((ds) => ds.flatMap((k) => tach(k.replace(/\{[XY]\}/g, ' '))))])).has(x)
// Đánh dấu chữ thuộc tên khái niệm đã biết (B: đầu tên, I: trong tên), tìm tên dài nhất trước.
function danhDauBiet(w, biet) {
  const d = w.map(() => 'O')
  for (let i = 0; i < w.length; i++) {
    for (let n = Math.min(4, w.length - i); n >= 1; n--) {
      if (!w.slice(i, i + n).every(laChuKhung) && biet(w.slice(i, i + n).join(' '))) { d[i] = 'B'; for (let k = 1; k < n; k++) d[i + k] = 'I'; i += n - 1; break }
    }
  }
  return d
}
function dacTrungChu(w, i, kb, H) {
  const g = (k) => (k < 0 ? '<s>' : k >= w.length ? '</s>' : w[k])
  const f = ['b', 'w=' + w[i], 'p=' + g(i - 1), 'n=' + g(i + 1), 'pp=' + g(i - 2), 'nn=' + g(i + 2), 'pw=' + g(i - 1) + '|' + w[i], 'wn=' + w[i] + '|' + g(i + 1),
    'pn=' + g(i - 1) + '|' + g(i + 1), 'vt=' + (i === 0 ? 'dau' : i === w.length - 1 ? 'cuoi' : 'giua'), 'kb=' + kb[i], 'kbp=' + (kb[i - 1] || '<s>') + kb[i], 'kbn=' + kb[i] + (kb[i + 1] || '</s>')]
  return f.map((s) => bam('t:' + s, H))
}
function dacTrungCau(w, H) {
  const f = ['b', 'n=' + Math.min(w.length, 9)]
  for (let i = 0; i < w.length; i++) { f.push('w=' + w[i]); f.push('bg=' + (w[i - 1] || '<s>') + '|' + w[i]) }
  f.push('bg=' + w[w.length - 1] + '|</s>')
  if (w.length) f.push('dau=' + w[0], 'cuoi=' + w[w.length - 1])
  return f.map((s) => bam('c:' + s, H))
}
// Thay chuỗi chữ X / Y bằng chỗ trống @x / @y (mỗi đoạn liền một chỗ trống).
function thayCho(w, nhan) {
  const r = []
  for (let i = 0; i < w.length; i++) {
    if (nhan[i] === 'O') r.push(w[i])
    else if (i === 0 || nhan[i - 1] !== nhan[i]) r.push(nhan[i] === 'X' ? '@x' : '@y')
  }
  return r
}

// Điền một khuôn → { w: chữ, nhan: O/X/Y từng chữ, lop }.
function dienMau(khuon, lop, X, Y) {
  const w = [], nhan = []
  for (const phan of chuanKhuon(khuon.replace(/\{([XY])\}/g, ' @$1@ ')).split(' ').filter(Boolean)) {
    const m = phan.match(/^@([xy])@$/)
    if (m) { const ten = tach(m[1] === 'x' ? X : Y); for (const t of ten) { w.push(t); nhan.push(m[1].toUpperCase()) } }
    else { w.push(phan); nhan.push('O') }
  }
  return { w, nhan, lop }
}

export class TaiNoRon {
  constructor({ H = 4096, A = 48, hat = 7 } = {}) {
    this.H = H; this.A = A; this.hat = hat
    const rng = rngTu(hat)
    this.gan = new Mang(H, A, NHAN.length, rng)
    this.chon = new Mang(H, A, SO_LOP, rng)
    this.san = false; this.dau = ''; this.mau = []; this.thu = []; this.vong = 0; this.i = 0; this.tong = 0; this.dung = null; this.luc = null; this.so_mau = 0
  }
  // Dấu của dữ liệu học: đổi khi có khuôn / cách nói mới hoặc kho thêm nhiều khái niệm → học lại.
  static dauDuLieu(kho) {
    const n = (t) => kho.nhom.get(t)?.size || 0
    return `v2:${n('kh:')}:${n('dy:')}:${n('ts:')}:${Math.floor(n('kn:') / 200)}`
  }
  // Chuẩn bị dữ liệu học (chưa học). tenBiet: tên khái niệm NOVA biết.
  chuanBi(kho) {
    const rng = rngTu(this.hat + 1)
    const chon1 = (ds) => ds[Math.floor(rng() * ds.length)]
    const gon = (t) => t && t.length < 30 && tach(t).length <= 4 && !/\d/.test(t)
    const ten = kho.khaiNiem().map((k) => k.ten || k.k).filter(gon)
    const md = kho.menhDe().filter((p) => !p.dk?.length && p.tt !== 'bi_bac_bo')
    const T = (k) => kho.ten(k)
    const bo = (ds, du) => { const r = [...new Set(ds.filter(gon))]; return r.length ? r : du }
    const vế = (v) => { try { return cauCua(v, T).toLowerCase() } catch (e) { return '' } }
    const menh = kho.menhDe().filter((p) => p.tt !== 'bi_bac_bo').flatMap((p) => [...(p.dk || []), p].map(vế))
      .filter((c) => c && !/[,:]/.test(c) && c.split(' ').length <= 6)
    // Quan hệ để hỏi "X … gì" (hoi_gi) và vị ngữ để hỏi "cái gì …" (gi_co), lấy từ điều đã biết. Quan hệ phải có ≥ 3 điều.
    const demRel = new Map(), pred = [], coY = []
    for (const p of md) {
      const dt = T(p.dt); if (!dt || /\d/.test(dt) || dt.length > 28) continue
      const d = dt.split(' ')
      if (p.qh === 'có') {
        coY.push(dt); pred.push(dt)
        if (d.length >= 2 && d.length <= 4) { const r = 'có ' + d.slice(0, -1).join(' '); demRel.set(r, (demRel.get(r) || 0) + 1) }
      } else if (['dùng để', 'gây ra', 'màu', 'giống'].includes(p.qh)) { pred.push(p.qh + ' ' + dt); demRel.set(p.qh, (demRel.get(p.qh) || 0) + 1) }
      else if (p.qh === 'ở') pred.push('ở ' + dt)
    }
    const rel = []
    for (const [r, n] of demRel) if (n >= 3 && !r.split(' ').some((x) => /^(?:không|là|của|thì)$/.test(x))) rel.push(r)
    this.rel = [...new Set(rel)]
    // Chữ "có" luôn là chữ khung (nhãn O), không nằm trong chỗ Y: học "{X} có {Y} gì" và "{X} {Y} gì" với Y = "vị", "vỏ màu"…
    const relTrong = this.rel.map((r) => r.replace(/^có\s+/, ''))
    const kho1 = {
      X: bo(md.map((p) => T(p.ct)), ten.length ? ten : ['chim sẻ', 'cá voi', 'Huế']),
      co: bo(coY, ['cánh', 'bay', 'vây']),
      la: bo(md.filter((p) => p.qh === 'là' || p.qh === 'là một').map((p) => T(p.dt)), ['chim', 'thú', 'cá']),
      qh: bo(md.filter((p) => !QH_CHUAN.has(p.qh) && !/^cách /.test(p.qh)).map((p) => p.qh), ['thủ đô', 'màu']),
      viec: bo(md.filter((p) => /^cách /.test(p.qh)).map((p) => p.qh.slice(5)).concat(['nuôi', 'trồng', 'chăm sóc', 'làm']), ['chăm sóc']),
      menh: bo(menh, ['chim bay', 'đường ướt']),
      rel: bo(relTrong, ['vị', 'dùng để', 'màu']),
      pred: bo(pred, ['cánh', 'vị chua', 'ở dưới nước']),
      dem: ['chân', 'cánh', 'mắt', 'tai', 'cạnh', 'góc', 'ngày', 'sừng', 'bánh xe', 'ngón tay'],
    }
    const CHO = { co_khong: ['X', 'co'], phai_la: ['X', 'la'], la_gi: ['X'], o_dau: ['X'], thuoc_tinh: ['X', 'qh'], vi_sao: ['menh'], neu: ['menh'], cach: ['X', 'viec'], hoi_gi: ['X', 'rel'], gi_co: ['pred', 'pred'], dem: ['X', 'dem'], khac: ['X', 'X'] }
    const khuon = []
    for (const [loai, ds] of Object.entries(KHUON_HAT)) for (const k of ds) {
      const lop = LOP.findIndex((l) => l.loai === loai)
      khuon.push({ k, lop })
      if (loai === 'hoi_gi' || loai === 'gi_co') khuon.push({ k: k.replace('{Y}', 'có {Y}'), lop })
    }
    for (const kh of kho.tatCa('kh:').filter(Boolean)) { const lop = LOP.findIndex((l) => l.y === kh.y); if (lop >= 0) khuon.push({ k: kh.noi, lop }) }
    for (const ds of Object.values(VI_DU)) for (const c of ds) khuon.push({ k: c, lop: SO_LOP - 1 })
    this.khung = {}
    for (const { k, lop } of khuon) { const kk = (this.khung[LOP[lop].loai] ||= new Set()); for (const x of tach(k.replace(/\{[XY]\}/g, ' '))) kk.add(x) }
    const mau = []
    for (const { k, lop } of khuon) {
      const [cx, cy] = CHO[LOP[lop].loai] || ['X', 'X']
      const lan = /\{[XY]\}/.test(k) ? 20 : 3
      for (let n = 0; n < lan; n++) {
        const X = cx === 'X' && rng() < 0.2 ? chon1(TEN_LA) : chon1(kho1[cx])
        let Y = chon1(kho1[cy || 'X']), thu = 0; while (Y === X && thu++ < 5) Y = chon1(kho1[cy || 'X'])
        mau.push(dienMau(k, lop, X, Y))
      }
    }
    // Cách nói chủ đã xác nhận: tìm đúng chỗ X, Y trong câu gốc.
    // Mẫu "cái gì {Y}" nhận mọi chữ loại (con / quả / cây…); "có" đầu chỗ Y là chữ khung (như dữ liệu tự sinh).
    const reMau = (y) => new RegExp('^' + y.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/^cái gì /, '(?:cái|con|quả|trái|cây|hoa|loài|vật) gì (?:có )?').replace(/\{X\} \{Y\} gì$/, '{X} (?:có )?{Y} gì')
      .replace(/\{X\}/, '(?<X>.+?)').replace(/\{Y\}/, '(?<Y>.+)') + '$')
    for (const d of kho.tatCa('dy:').filter(Boolean)) {
      const lop = LOP.findIndex((l) => l.y && reMau(l.y).test(chuanKhuon(d.cau)))
      if (lop < 0) continue
      const m = chuanKhuon(d.cau).match(reMau(LOP[lop].y))
      const w = tach(d.noi), nhan = w.map(() => 'O')
      for (const [cho, gt] of Object.entries(m.groups || {})) {
        const t = tach(gt); const i = w.findIndex((_, j) => t.every((x, k) => w[j + k] === x))
        if (i >= 0) for (let k = 0; k < t.length; k++) nhan[i + k] = cho
      }
      for (let n = 0; n < 8; n++) mau.push({ w, nhan, lop })
    }
    // Câu chủ bấm "Sai": tai phải học rằng đó không phải câu hỏi theo mẫu (lớp "khác").
    for (const d of kho.tatCa('ts:').filter(Boolean)) { const w = tach(d.noi); for (let n = 0; n < 8; n++) mau.push({ w, nhan: w.map(() => 'O'), lop: SO_LOP - 1 }) }
    // Trộn rồi để riêng 1/10 để kiểm tra độ đúng.
    for (let i = mau.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [mau[i], mau[j]] = [mau[j], mau[i]] }
    const bietT = new Set(ten.map((t) => chuanKhuon(t)))
    const biet = (s) => bietT.has(s)
    for (const m of mau) m.kb = danhDauBiet(m.w, biet)
    const cat = Math.max(1, Math.floor(mau.length / 10))
    this.thu = mau.slice(0, cat); this.mau = mau.slice(cat); this.so_mau = mau.length
    this.vong = 0; this.i = 0; this.san = false; this.dau = TaiNoRon.dauDuLieu(kho)
    return this.mau.length
  }
  // Học một lát (≤ ms mili giây). Trả về true khi đã học xong (đủ số vòng).
  hocLat(ms = 25, soVong = 8) {
    if (this.san) return true
    const het = (typeof performance !== 'undefined' ? performance.now() : Date.now()) + ms
    const bay = () => (typeof performance !== 'undefined' ? performance.now() : Date.now())
    while (bay() < het) {
      if (this.i >= this.mau.length) { this.i = 0; this.vong++; if (this.vong >= soVong) { this.xong(); return true } }
      const m = this.mau[this.i++], lr = 0.08 / (1 + this.vong * 0.5)
      for (let k = 0; k < m.w.length; k++) this.gan.hoc(dacTrungChu(m.w, k, m.kb, this.H), NHAN.indexOf(m.nhan[k]), lr)
      this.chon.hoc(dacTrungCau(thayCho(m.w, m.nhan), this.H), m.lop, lr)
    }
    return false
  }
  hocHet(soVong = 8) { while (!this.hocLat(1000, soVong)); return this }
  xong() {
    let dung = 0
    for (const m of this.thu) {
      const r = this.doc(m.w, m.kb)
      if (r.lop === m.lop && r.nhan.join() === m.nhan.join()) dung++
    }
    this.dung = this.thu.length ? dung / this.thu.length : null
    this.san = true; this.luc = Date.now(); this.mau = []; this.thu = []
  }
  doc(w, kb) {
    const nhan = [], tin = []
    for (let k = 0; k < w.length; k++) { const { p } = this.gan.truoc(dacTrungChu(w, k, kb, this.H)); let b = 0; for (let c = 1; c < p.length; c++) if (p[c] > p[b]) b = c; nhan.push(NHAN[b]); tin.push(p[b]) }
    const { p } = this.chon.truoc(dacTrungCau(thayCho(w, nhan), this.H))
    let lop = 0; for (let c = 1; c < p.length; c++) if (p[c] > p[lop]) lop = c
    return { nhan, tin, lop, p: p[lop] }
  }
  // Nghe một câu → { cau: câu theo mẫu, tin, loai } hoặc null. biet(ten) cho biết tên đã là khái niệm.
  // this.vi: vì sao lần nghe vừa rồi bị bỏ (r1…r8, để dò lỗi).
  nghe(cau, biet = () => false, nguong = 0.7, soDieu = null) {
    if (!this.san) return (this.vi = 'r1', null)
    const w = tach(cau); if (!w.length || w.length > 20) return (this.vi = 'r2', null)
    const kb = danhDauBiet(w, (s) => biet(s))
    const r = this.doc(w, kb)
    const l = LOP[r.lop]; if (!l.y) return (this.vi = 'r3', null)
    const doan = { X: [], Y: [] }, tinCho = []
    for (const c of ['X', 'Y']) {
      let tot = [], cur = []
      for (let k = 0; k <= w.length; k++) { if (k < w.length && r.nhan[k] === c) cur.push(k); else { if (cur.length > tot.length) tot = cur; cur = [] } }
      doan[c] = tot.map((k) => w[k]); for (const k of tot) tinCho.push(r.tin[k])
    }
    // Mỗi chỗ trống phải là MỘT đoạn liền: có chữ gắn nhãn X / Y nằm rời ra ngoài thì không chắc, thôi.
    if (r.nhan.filter((x) => x !== 'O').length !== doan.X.length + doan.Y.length && l.loai !== 'vi_sao' && l.loai !== 'neu') return (this.vi = 'r4', null)
    // Câu "vì sao / nếu": chỗ trống là cả một vế câu → nới ra tới chữ khung câu gần nhất.
    if (l.loai === 'vi_sao' || l.loai === 'neu') {
      const khung = this.khungCua(l.loai), co = w.map((_, k) => r.nhan[k] !== 'O')
      let a = co.indexOf(true), b = co.lastIndexOf(true)
      if (a < 0) { a = b = w.findIndex((x) => !khung.has(x)) }
      if (a >= 0) {
        while (a > 0 && !khung.has(w[a - 1])) a--
        while (b < w.length - 1 && !khung.has(w[b + 1])) b++
        doan.X = w.slice(a, b + 1); doan.Y = []; tinCho.length = 0; for (let k = 0; k < w.length; k++) r.nhan[k] = k >= a && k <= b ? 'X' : 'O'
        // Chấm lại mẫu câu với vế đã nới (tin của từng chữ không còn dùng).
        const { p } = this.chon.truoc(dacTrungCau(thayCho(w, r.nhan), this.H)); r.p = p[r.lop]
      }
    }
    // Bỏ chữ đệm ở hai đầu chỗ trống ("con cá mập" → "cá mập", "bay được" → "bay").
    const DEM2 = /^(?:con|cái|chiếc|được|cả|tất|các|những)$/
    for (const c of ['X', 'Y']) { while (doan[c].length > 1 && DEM2.test(doan[c][0])) doan[c].shift(); while (doan[c].length > 1 && DEM2.test(doan[c].at(-1))) doan[c].pop() }
    const can = [...l.y.matchAll(/\{([XY])\}/g)].map((m) => m[1])
    if (can.some((c) => !doan[c].length) || (!can.includes('Y') && doan.Y.length) || (!can.includes('X') && doan.X.length)) return (this.vi = 'r5', null)
    const tin = r.p * Math.min(1, ...tinCho)
    if (tin < nguong) return (this.vi = 'r6', null)
    // Chỗ trống (trừ câu "vì sao / nếu") không được chứa chữ khung câu; tên đã biết không được bị bỏ rơi.
    const KHUNG = /^(?:là|có|không|ở|của|thì|gì|đâu|mấy|sao|hả|à|nào|hông|ko|phải)$/
    // Mẫu hỏi chung: chỗ Y là quan hệ / vị ngữ đã biết, được có "có", "ở" ("có vị", "ở dưới nước").
    const choY = ['hoi_gi', 'gi_co', 'co_khong'].includes(l.loai) ? doan.Y.filter((x) => !/^(?:có|ở)$/.test(x)) : doan.Y
    if (!['vi_sao', 'neu'].includes(l.loai) && [...doan.X, ...choY].some((x) => KHUNG.test(x))) return (this.vi = 'r7', null)
    // Chữ ngoài chỗ trống phải là chữ khung của mẫu đó hoặc chữ đệm; có chữ lạ (tên, việc…) bị bỏ rơi thì thôi.
    const khung = this.khungCua(l.loai)
    if (w.some((x, k) => r.nhan[k] === 'O' && !khung.has(x) && !DEM_NGHE.has(x))) return (this.vi = 'r8', null)
    let Y = doan.Y.join(' '), y = l.y
    // "trái sấu" / "quả mít" / "con mèo": kho biết tên nào thì dùng tên đó (quả sấu, mít, mèo).
    // Có soDieu (số điều kho biết về tên đó): chọn tên kho biết nhiều nhất.
    {
      const goc = doan.X.join(' '), tran = /^(?:quả|trái|con|cây|cái|chiếc|hoa)\s/.test(goc) ? doan.X.slice(1).join(' ') : goc
      const thu = [...new Set([goc, tran, 'quả ' + tran, 'cây ' + tran, 'hoa ' + tran, 'con ' + tran])]
      const diem = (x) => (soDieu ? soDieu(x) : biet(x) ? 1 : 0)
      const tot = thu.reduce((a, b) => (diem(b) > diem(a) ? b : a), goc)
      if (tot !== goc && diem(tot) > diem(goc)) doan.X = tot.split(' ')
    }
    const QH1 = /^(?:có|ở|là|dùng|gây|giống|màu)(?:\s|$)/
    if (l.loai === 'co_khong') Y = Y.replace(/^có\s+/, '')
    // "sấu vị gì" → "Sấu có vị gì?"; "quả nào có gai" → "Quả gì có gai?" (chữ loại lấy từ câu gốc).
    if (l.loai === 'hoi_gi' && !QH1.test(Y) && (this.rel || []).includes('có ' + Y)) Y = 'có ' + Y
    if (l.loai === 'gi_co') {
      if (!QH1.test(Y)) Y = 'có ' + Y
      const LOAI = { con: 'con', quả: 'quả', trái: 'quả', cây: 'cây', hoa: 'hoa', loài: 'loài', vật: 'vật', thứ: 'cái' }
      const t = w.find((x, k) => r.nhan[k] === 'O' && LOAI[x])
      y = (t ? LOAI[t] : 'cái') + ' gì {Y}'
    }
    const ra = y.replace('{X}', doan.X.join(' ')).replace('{Y}', Y)
    return { cau: ra[0].toUpperCase() + ra.slice(1) + '?', tin, loai: l.loai }
  }
  xuat() { return { H: this.H, A: this.A, rel: this.rel || [], dau: this.dau, dung: this.dung, luc: this.luc, so_mau: this.so_mau, khung: Object.fromEntries(Object.entries(this.khung || {}).map(([k, v]) => [k, [...v]])), gan: this.gan.xuat(), chon: this.chon.xuat() } }
  static nap(o) {
    const t = new TaiNoRon({ H: o.H, A: o.A })
    t.gan.nap(o.gan); t.chon.nap(o.chon)
    Object.assign(t, { rel: o.rel || [], dau: o.dau, dung: o.dung, luc: o.luc, so_mau: o.so_mau, khung: o.khung || {}, san: true })
    return t
  }
  khungCua(loai) {
    if (!this.khung) this.khung = {}
    if (!this.khung[loai]) this.khung[loai] = new Set((KHUON_HAT[loai] || []).flatMap((k) => tach(k.replace(/\{[XY]\}/g, ' '))))
    if (Array.isArray(this.khung[loai])) this.khung[loai] = new Set(this.khung[loai])
    return this.khung[loai]
  }
  get tien() { return this.san ? 1 : Math.min(0.99, (this.vong * this.mau.length + this.i) / Math.max(1, 8 * this.mau.length)) }
  get coKB() { return Math.round((this.gan.W1.length + this.chon.W1.length + this.gan.W2.length + this.chon.W2.length) * 4 / 1024) }
}
