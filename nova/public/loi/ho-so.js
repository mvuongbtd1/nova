// NOVA – hồ sơ một vật (chủ 23/12: "nói về 1 thứ là tất tần tật về nó"; "lưu theo cột: tính chất, mùi vị, công dụng…").
// Không phải kho mới: mọi điều vẫn là câu ba phần trong Kho (độ chắc, nguồn, hoàn tác như cũ). Ở đây chỉ XẾP LẠI thành cột
// (cotCua) rồi trả lời các kiểu hỏi theo cột:
//   - "Kể hết về hổ" → hồ sơ đầy đủ theo mục; "Hổ là gì?" vẫn trả lời ngắn như cũ.
//   - Số đo: "hổ nặng bao nhiêu kg", "nó sống được bao lâu", "voi nặng mấy tấn" (đổi đơn vị) → cột khối lượng / tuổi thọ…
//     Chưa biết thì gửi thầy ("Khối lượng của hổ là gì?"); thầy còn tự điền số đo cho các loài mỗi ngày.
//   - Họ: "loài nào thuộc họ mèo", "có bao nhiêu loài họ mèo", "hổ thuộc họ gì".
//   - Nhiều điều kiện: "quả nào vừa chua vừa có múi", "con gì có cánh mà biết bơi"; phủ định: "hoa nào không thơm".
import { tv, nhe } from './kho.js'
import { hoiKhung } from './suy-luan.js'
import { chuanHoi } from './hoi-tu-nhien.js'

const dung = (p) => tv(p).f > 0.5
const LA = new Set(['là', 'là một'])
const hoa = (s) => String(s || '').replace(/^\p{Ll}/u, (c) => c.toUpperCase())
const ten = (D, k) => (D.ten ? D.ten(k) : D.lay('kn:' + k)?.ten) || k

// ---------- cột ----------
export const COT = {
  loai: 'Là', ho: 'Họ', mau: 'Màu', vi: 'Vị', mui: 'Mùi', hinh: 'Hình dạng', so: 'Số lượng', bo_phan: 'Có', tap_tinh: 'Biết / tập tính',
  noi_song: 'Sống ở / ở', thuc_an: 'Ăn', cong_dung: 'Dùng để', chat_lieu: 'Làm bằng', gay_ra: 'Gây ra', giong: 'Giống',
  mua: 'Mùa', tieng_keu: 'Tiếng kêu', nhu_cau: 'Cần', cung_cap: 'Cung cấp', khoi_luong: 'Khối lượng', chieu_dai: 'Chiều dài', chieu_cao: 'Chiều cao', tuoi_tho: 'Tuổi thọ', toc_do: 'Tốc độ', khac: 'Khác',
}
const QH_COT = { 'họ': 'ho', 'màu': 'mau', 'ở': 'noi_song', 'dùng để': 'cong_dung', 'thức ăn': 'thuc_an', 'làm bằng': 'chat_lieu', 'làm từ': 'chat_lieu',
  'gây ra': 'gay_ra', 'giống': 'giong', 'khối lượng': 'khoi_luong', 'cân nặng': 'khoi_luong', 'chiều dài': 'chieu_dai', 'chiều cao': 'chieu_cao',
  'tuổi thọ': 'tuoi_tho', 'tốc độ': 'toc_do', 'hình dạng': 'hinh', 'số chân': 'so', 'có bộ phận': 'bo_phan',
  'chất liệu': 'chat_lieu', 'mùa hoa': 'mua', 'mùa quả': 'mua', 'mùa': 'mua', 'tiếng kêu': 'tieng_keu' }
const TAP_TINH = /^(?:biết )?(?:bay|bơi|bò|nhảy|chạy|leo(?: trèo| cây)?|lặn|đẻ trứng|đẻ con|gầm|sủa|hót|gáy|kêu.*|ngủ đông|di cư|nhai lại|săn mồi|ăn thịt|ăn cỏ|ăn tạp|ăn sâu bọ|ăn quả|ăn hạt|ấp trứng|cho con bú|thở bằng .+|sống .+)$/
const BO_PHAN_MAU = /^(?:(.+?) )?màu (.+)$/
// Một mệnh đề → các ô { cot, gt, bp? } (bp: bộ phận mang màu: "vỏ", "lông"…).
export function cotCua(p) {
  const qh = p.qh, dt = String(p.dt || '')
  if (LA.has(qh)) {
    const m = dt.match(/^(.+?)\s+(?:thuộc\s+)?họ\s+(.+)$/)
    return m ? [{ cot: 'loai', gt: m[1] }, { cot: 'ho', gt: m[2] }] : [{ cot: 'loai', gt: dt }]
  }
  if (qh === 'họ') return [{ cot: 'ho', gt: dt.replace(/^họ\s+/, '') }]
  if (QH_COT[qh]) return [{ cot: QH_COT[qh], gt: dt }]
  if (qh === 'có') {
    let m
    if ((m = dt.match(/^cần (.+)$/))) return [{ cot: 'nhu_cau', gt: m[1] }]
    if ((m = dt.match(/^cung cấp (.+)$/))) return [{ cot: 'cung_cap', gt: m[1] }]
    if ((m = dt.match(/^thuộc (?:họ|loài họ) (.+)$/))) return [{ cot: 'ho', gt: m[1].replace(/^họ\s+/, '') }]
    if ((m = dt.match(/^vị (.+)$/))) return [{ cot: 'vi', gt: m[1] }]
    if ((m = dt.match(/^mùi (.+)$/))) return [{ cot: 'mui', gt: m[1] }]
    if ((m = dt.match(/^(?:(hoa|lá|quả|thân|rễ|vỏ) )?(?:hương )?(thơm|thơm ngát|thơm nhẹ|hắc|nồng|hôi)$/))) return [{ cot: 'mui', gt: m[2] + (m[1] ? ` (${m[1]})` : '') }]
    if ((m = dt.match(/^hình (.+)$/))) return [{ cot: 'hinh', gt: m[1] }]
    if ((m = dt.match(BO_PHAN_MAU)) && !/\s/.test(m[2].replace(/ (?:và|xen|có) .+$/, '').trim()) || m && m[2].split(' ').length <= 3) return [{ cot: 'mau', gt: m[2], bp: m[1] || '' }]
    if ((m = dt.match(/^ăn (.+)$/)) && !TAP_TINH.test(dt)) return [{ cot: 'thuc_an', gt: m[1] }]
    if (/^\d+\s/.test(dt)) return [{ cot: 'so', gt: dt }]
    if (TAP_TINH.test(dt)) return [{ cot: 'tap_tinh', gt: dt }]
    return [{ cot: 'bo_phan', gt: dt }]
  }
  return [{ cot: 'khac', gt: qh + ' ' + dt }]
}

// Các loại cha (theo "là"), gần trước.
export function chaCua(D, k, sau = 4) {
  const ra = [], thay = new Set([k])
  let tang = [k]
  for (let i = 0; i < sau && tang.length; i++) {
    const moi = []
    for (const x of tang) for (const p of D.cua(x)) if (LA.has(p.qh) && dung(p) && !nhe(p) && !p.dk?.length && !thay.has(p.dt)) { thay.add(p.dt); moi.push(p.dt) }
    ra.push(...moi); tang = moi
  }
  return ra
}
// Mọi loài con (theo "là"): "hổ Đông Dương là hổ" → hổ Đông Dương thuộc hổ.
export function conCua(D, k, sau = 4, toiDa = 2000) {
  const ra = [], thay = new Set([k])
  let tang = [k]
  for (let i = 0; i < sau && tang.length && ra.length < toiDa; i++) {
    const moi = []
    for (const x of tang) for (const p of D.toi(x)) if (LA.has(p.qh) && dung(p) && !p.dk?.length && !thay.has(p.ct)) { thay.add(p.ct); moi.push(p.ct) }
    ra.push(...moi); tang = moi
  }
  return ra
}

const DONG_VAT = ['động vật', 'thú', 'chim', 'cá', 'bò sát', 'lưỡng cư', 'côn trùng', 'gia súc', 'gia cầm']
// Khung hồ sơ theo loại: mục cần có (để biết mình còn thiếu gì).
const KHUNG = {
  'động vật': ['loai', 'ho', 'mau', 'bo_phan', 'so', 'noi_song', 'thuc_an', 'tap_tinh', 'tieng_keu', 'khoi_luong', 'chieu_dai', 'tuoi_tho'],
  'thực vật': ['loai', 'ho', 'mau', 'vi', 'mui', 'mua', 'noi_song', 'cong_dung'],
  'đồ vật': ['loai', 'cong_dung', 'chat_lieu', 'bo_phan', 'noi_song'],
  chung: ['loai', 'bo_phan', 'noi_song', 'cong_dung'],
}
export function nhomCua(D, k) {
  const cha = chaCua(D, k).map((x) => String(ten(D, x)).toLowerCase())
  if (cha.some((c) => DONG_VAT.includes(c))) return 'động vật'
  if (cha.some((c) => /^(?:thực vật|cây|hoa|trái cây|rau|cây ăn quả|cây cảnh)$/.test(c))) return 'thực vật'
  if (cha.some((c) => /^(?:đồ dùng|dụng cụ|đồ vật|vật dụng|đồ dùng học tập|máy|phương tiện)/.test(c))) return 'đồ vật'
  return 'chung'
}

// Hồ sơ: { ten, nhom, o: Map cột → [{gt, bp, suy, p}], thieu: [cột] }.
export function hoSo(D, tenGo) {
  const k = D.khoaCua ? D.khoaCua(tenGo) : tenGo
  const cua = D.cua(k).filter((p) => !p.dk?.length && p.loai !== 'quy_luat')
  if (!cua.length) return null
  const o = new Map(), phu = new Set(cua.filter((p) => !dung(p)).map((p) => p.qh + '|' + p.dt))
  const them = (p, suy) => {
    if (!dung(p)) return
    for (const c of cotCua(p)) {
      const ds = o.get(c.cot) || []
      if (ds.some((x) => x.gt === c.gt && x.bp === c.bp)) continue
      ds.push({ ...c, suy, p }); o.set(c.cot, ds)
    }
  }
  for (const p of cua) them(p, null)
  // Kế thừa từ loại cha (gần nhất trước): bộ phận, số lượng, tập tính, nơi sống, thức ăn; trừ điều chính nó phủ định.
  // Chỉ lấy từ 2 tầng gần nhất, bỏ loại quá chung (động vật, sinh vật…) để hồ sơ gọn.
  for (const c of chaCua(D, k, 2).filter((c) => !/^(?:động vật|sinh vật|vật|thực vật|vật thể|đồ vật)$/i.test(String(ten(D, c))))) {
    for (const p of D.cua(c)) {
      if (p.dk?.length || LA.has(p.qh) || phu.has(p.qh + '|' + p.dt)) continue
      const cot = cotCua(p)[0].cot
      if (!['bo_phan', 'so', 'tap_tinh', 'noi_song', 'thuc_an'].includes(cot)) continue
      if (cot === 'so' && (o.get('so') || []).some((x) => x.gt.split(' ').slice(1).join(' ') === String(p.dt).split(' ').slice(1).join(' '))) continue
      them(p, ten(D, c))
    }
  }
  const nhom = nhomCua(D, k)
  const thieu = KHUNG[nhom].filter((c) => !o.has(c))
  return { k, ten: ten(D, k), nhom, o, thieu }
}
const gtChu = (x) => (x.bp ? `${x.bp} màu ${x.gt}` : x.cot === 'mua' && /^mùa (?:hoa|quả)$/.test(x.p?.qh) ? `${x.p.qh.slice(4)}: ${x.gt}` : x.gt) 
export function hoSoChu(hs) {
  const dong = []
  for (const cot of Object.keys(COT)) {
    const ds = hs.o.get(cot)
    if (!ds) continue
    dong.push(`• ${COT[cot]}: ${ds.slice(0, 12).map(gtChu).join(', ')}${ds.length > 12 ? '…' : ''}`)
  }
  const tong = KHUNG[hs.nhom].length, co = tong - hs.thieu.length
  // Điều lấy từ loại cha không ghi "(vì là thú)" trong câu (chủ 23/12: "bỏ vì là thú"); chạm vào khung mới thấy.
  const ke = new Map()
  for (const ds of hs.o.values()) for (const x of ds) if (x.suy) ke.set(x.suy, [...(ke.get(x.suy) || []), gtChu(x)])
  const lyKe = [...ke].map(([cha, ds]) => `Vì ${hs.ten} là ${cha} nên mình nghĩ ${hs.ten} cũng: ${ds.join(', ')}. Sai thì bấm ✏️ Sửa.`)
  return { chu: `Tất cả điều mình biết về ${hs.ten}:\n` + dong.join('\n'), ly_do: [...lyKe, `Mình biết ${co}/${tong} mục chính về ${hs.ten}.` + (hs.thieu.length ? ` Còn thiếu: ${hs.thieu.map((c) => COT[c].toLowerCase()).join(', ')}.` : '')] }
}

// ---------- số đo ----------
const DV = {
  g: ['khoi_luong', 0.001], gam: ['khoi_luong', 0.001], 'gờ-ram': ['khoi_luong', 0.001], lạng: ['khoi_luong', 0.1], kg: ['khoi_luong', 1], ký: ['khoi_luong', 1], 'ki-lô-gam': ['khoi_luong', 1], kí: ['khoi_luong', 1], cân: ['khoi_luong', 1],
  yến: ['khoi_luong', 10], tạ: ['khoi_luong', 100], tấn: ['khoi_luong', 1000],
  mm: ['dai', 0.001], cm: ['dai', 0.01], 'xăng-ti-mét': ['dai', 0.01], dm: ['dai', 0.1], m: ['dai', 1], mét: ['dai', 1], km: ['dai', 1000], 'ki-lô-mét': ['dai', 1000],
  ngày: ['tg', 1 / 365], tuần: ['tg', 7 / 365], tháng: ['tg', 1 / 12], năm: ['tg', 1], tuổi: ['tg', 1],
  'km/h': ['td', 1], 'km/giờ': ['td', 1], 'm/s': ['td', 3.6], 'mét/giây': ['td', 3.6],
}
const SO_DO = [
  { cot: 'khoi_luong', qh: ['khối lượng', 'cân nặng'], dong: 'nặng', hoiQh: 'Khối lượng', re: /(?:^|\s)(?:cân nặng|khối lượng|nặng)(?:\s|$)|(?:bao nhiêu|mấy) (?:kg|ký|kí|ki-lô-gam|tấn|tạ|yến|gam|lạng)(?:\s|$|\?)/ },
  { cot: 'tuoi_tho', qh: ['tuổi thọ'], dong: 'sống được', hoiQh: 'Tuổi thọ', re: /(?:^|\s)(?:tuổi thọ|sống (?:được )?(?:bao lâu|bao nhiêu năm|mấy năm|bao nhiêu tuổi|mấy tuổi|tới bao nhiêu tuổi|lâu không))(?:\s|$|\?)/ },
  { cot: 'chieu_dai', qh: ['chiều dài', 'độ dài'], dong: 'dài', hoiQh: 'Chiều dài', re: /(?:^|\s)(?:chiều dài|độ dài|dài (?:bao nhiêu|mấy|cỡ|khoảng|chừng))(?:\s|$|\?)/ },
  { cot: 'chieu_cao', qh: ['chiều cao'], dong: 'cao', hoiQh: 'Chiều cao', re: /(?:^|\s)(?:chiều cao|cao (?:bao nhiêu|mấy|cỡ|khoảng|chừng))(?:\s|$|\?)/ },
  { cot: 'toc_do', qh: ['tốc độ'], dong: 'đạt tốc độ', hoiQh: 'Tốc độ', re: /(?:^|\s)(?:tốc độ|(?:chạy|bay|bơi|đi) (?:nhanh )?(?:bao nhiêu|cỡ nào|mấy km|nhanh cỡ nào|nhanh không))(?:\s|$|\?)/ },
]
const DUOI_HOI = /\s*(?:(?:là|được|khoảng|chừng|cỡ|tầm|độ)\s+)*(?:bao nhiêu|bao nhiu|mấy|gì|cỡ nào|bao lâu|nhiêu)?(?:\s+\S+)?\s*(?:vậy|thế|nhỉ|hả|ạ|không|nha)?\s*$/
const DAU_THUA = /^(?:(?:vậy|thế|ủa|còn|cho (?:mình|tôi|em) hỏi|bạn (?:có )?biết)\s+)+/
const BO_LOAI = /^(?:con|cái|quả|trái|cây|chiếc|loài)\s+/
function soCua(s) { return Number(String(s).replace(/\./g, '').replace(',', '.')) }
function ghi(n) {
  if (!isFinite(n)) return String(n)
  const r = n >= 100 ? Math.round(n) : n >= 1 ? Math.round(n * 10) / 10 : Math.round(n * 1000) / 1000
  const [a, b] = String(r).split('.')
  return a.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (b ? ',' + b : '')
}
// "100–300 kg" / "từ 100 đến 300 kg" / "200 kg" → { a, b, dv }
export function docSoDo(s) {
  const m = String(s).replace(/^từ\s+/, '').match(/^(?:khoảng\s+)?([\d.,]+)\s*(?:–|-|—|đến|tới)?\s*([\d.,]+)?\s*(.*)$/)
  if (!m) return null
  const dv = m[3].trim()
  return { a: soCua(m[1]), b: m[2] ? soCua(m[2]) : null, dv }
}
function doiDv(sd, dich) {
  const u = DV[sd.dv.toLowerCase()], v = DV[dich]
  if (!u || !v || u[0] !== v[0] || sd.dv.toLowerCase() === dich) return null
  const f = u[1] / v[1]
  return `${ghi(sd.a * f)}${sd.b != null ? '–' + ghi(sd.b * f) : ''} ${dich}`
}
const chuSo = (sd) => `${ghi(sd.a)}${sd.b != null ? '–' + ghi(sd.b) : ''}${sd.dv ? ' ' + sd.dv : ''}`

// Tìm tên vật trong câu hỏi số đo. Trả về { x, loai, dvHoi } hoặc null.
const LA_HOI_SO = /(?:^|\s)(?:bao nhiêu|bao nhiu|mấy|bao lâu|cỡ nào|gì|không|nhiêu)(?:\s|$|\?)|\?\s*$/
export function tachSoDo(D, cau) {
  if (!LA_HOI_SO.test(String(cau))) return null
  const s = String(cau).toLowerCase().replace(/[?!.]+\s*$/, '').replace(DAU_THUA, '').trim()
  for (const L of SO_DO) {
    if (!L.re.test(s)) continue
    let x = null
    const m1 = s.match(/^(?:cân nặng|khối lượng|tuổi thọ|chiều dài|độ dài|chiều cao|tốc độ)\s+(?:của\s+)?(.+?)(?:\s+(?:là|được|khoảng|chừng|cỡ|tầm))?(?:\s+(?:bao nhiêu|bao nhiu|mấy|gì|bao lâu))?(?:\s+\S+)?$/)
    if (m1) x = m1[1]
    else {
      const i = s.search(/\s(?:cân nặng|khối lượng|nặng|tuổi thọ|sống|chiều dài|độ dài|dài|chiều cao|cao|tốc độ|chạy|bay|bơi|đi)(?:\s|$)|\s(?:khoảng|chừng|cỡ|tầm)\s|\s(?:bao nhiêu|mấy)\s/)
      if (i > 0) x = s.slice(0, i)
    }
    if (!x) continue
    x = x.replace(/\s+(?:nó|thì|có|là)$/, '').replace(/\s+(?:khoảng|chừng|cỡ|tầm)$/, '').trim()
    const cands = [x, x.replace(BO_LOAI, '')]
    const goc = cands.find((c) => c && !/^(?:nó|chúng|chúng nó|họ|bạn|mình|tôi|em)$/.test(c) && D.biet(c))
    if (!goc) continue
    const dm = s.match(/(?:bao nhiêu|mấy)\s+(kg|ký|kí|ki-lô-gam|tấn|tạ|yến|gam|g|lạng|m|mét|cm|mm|km|năm|tháng|ngày|tuổi|km\/h|m\/s)(?:\s|$)/)
    return { x: goc, L, dvHoi: dm ? dm[1].replace(/^(?:ký|kí|ki-lô-gam)$/, 'kg').replace(/^mét$/, 'm') : null }
  }
  return null
}
// Trả lời câu hỏi số đo; { chua_biet, hoiThay } khi chưa biết (dong-co gửi thầy).
export function traSoDo(D, cau) {
  const t = tachSoDo(D, cau)
  if (!t) return null
  const k = D.khoaCua ? D.khoaCua(t.x) : t.x, X = /^\p{Lu}\p{Ll}*$/u.test(String(ten(D, k))) ? t.x : ten(D, k)
  const tim = (c) => D.cua(c).find((p) => t.L.qh.includes(p.qh) && dung(p) && !p.dk?.length)
  let p = tim(k), suy = null
  if (!p) for (const c of chaCua(D, k, 2)) { p = tim(c); if (p) { suy = ten(D, c); break } }
  if (!p) {
    const hoiThay = `${t.L.hoiQh} của ${X} là gì?`
    return { chua_biet: true, hoiThay, chu: `Mình chưa biết ${X} ${t.L.dong === 'đạt tốc độ' ? 'đạt tốc độ' : t.L.dong} ${t.L.cot === 'tuoi_tho' ? 'bao lâu' : 'bao nhiêu'}.`, tt: 'chua_biet' }
  }
  const sd = docSoDo(p.dt)
  let gt = sd ? chuSo(sd) : p.dt
  if (sd && t.dvHoi) { const d = doiDv(sd, t.dvHoi); if (d) gt = `${d} (${chuSo(sd)})` }
  const chu = suy ? `Có lẽ ${X} ${t.L.dong} khoảng ${gt} (như ${suy}).` : `${hoa(X)} ${t.L.dong} khoảng ${gt}.`
  return { chu, tt: suy ? 'chua_chac' : p.tt, ly_do: [`• ${hoa(ten(D, p.ct))}: ${p.qh} ${p.dt}` + (suy ? ` (vì ${X} là ${suy})` : '')] }
}

// Câu dạy số đo nói tự nhiên → câu chuẩn: "Hổ nặng khoảng 200 kg." → "Khối lượng của hổ là 200 kg." (chủ 23/12).
export function chuanSoDo(cau) {
  const s = String(cau).trim()
  if (LA_HOI_SO.test(s)) return null
  const m = s.match(/^(.+?)\s+(nặng|sống được|sống|dài|cao)\s+(?:khoảng|chừng|cỡ|tầm|độ)?\s*((?:từ\s+)?[\d.,]+(?:\s*(?:–|-|đến|tới)\s*[\d.,]+)?\s*[^\s.!]+)\s*[.!]?$/)
  if (!m || /\s(?:là|có|ở)$/.test(m[1])) return null
  const qh = { 'nặng': 'Khối lượng', 'sống được': 'Tuổi thọ', 'sống': 'Tuổi thọ', 'dài': 'Chiều dài', 'cao': 'Chiều cao' }[m[2]]
  const dv = m[3].split(/\s+/).pop().toLowerCase()
  if (!DV[dv] || (qh === 'Tuổi thọ' && DV[dv][0] !== 'tg') || (qh === 'Khối lượng' && DV[dv][0] !== 'khoi_luong') || (/Chiều/.test(qh) && DV[dv][0] !== 'dai')) return null
  return `${qh} của ${m[1].replace(/^\p{Lu}(?=\p{Ll})/u, (c) => c.toLowerCase())} là ${m[3].replace(/\s*-\s*/, '–')}.`
}

// ---------- họ ----------
// Thành viên họ X: có ô "họ" = X, hoặc "là … họ X", hoặc chính X ("cùng họ với mèo"), cùng mọi loài con của chúng.
export function thanhVienHo(D, ho) {
  const H = String(ho).toLowerCase().replace(/^họ\s+/, '').trim()
  const kh = D.khoaCua ? D.khoaCua(H) : H
  const goc = new Set()
  for (const ten2 of [H, 'họ ' + H]) {
    const kk = D.khoaCua ? D.khoaCua(ten2) : ten2
    for (const p of D.toi(kk)) if ((p.qh === 'họ' || LA.has(p.qh)) && dung(p)) goc.add(p.ct)
  }
  if (D.menhDe) for (const p of D.menhDe()) {
    if (!p || p.tt === 'bi_bac_bo' || !LA.has(p.qh) || !dung(p)) continue
    const m = String(p.dt).match(/\shọ\s+(.+)$/); if (m && m[1].toLowerCase() === H) goc.add(p.ct)
  }
  if (goc.size && D.cua(kh).some((p) => LA.has(p.qh) && dung(p))) goc.add(kh)
  const tat = new Set(goc)
  for (const g of goc) for (const c of conCua(D, g, 3)) tat.add(c)
  return [...tat]
}

// ---------- hỏi theo cột ----------
const LOAI_TU = { con: 'động vật', 'loài': 'động vật', quả: 'trái cây', trái: 'trái cây', hoa: 'hoa', cây: 'cây', rau: 'rau', cái: null, vật: null, món: null }
const keTen = (ds, n = 15) => ds.slice(0, n).join(', ') + (ds.length > n ? ` và ${ds.length - n} loài khác` : '')
function dsKhung(D, loai, dk) {
  // "biết bơi" = "bơi" = "có bơi"; tính từ một chữ ("thơm", "ngọt", "đỏ") = "có mùi / vị / hoa / màu …": gộp mọi cách,
  // chỉ giữ tên vật đã biết (bỏ mảnh câu kiểu "rau húng có mùi") và đúng loại được hỏi.
  const b = dk.replace(/^biết\s+/, '')
  const cach = [dk, b, 'có ' + b]
  if (/^\S+$/.test(b)) cach.push('có mùi ' + b, 'có vị ' + b, 'có màu ' + b, 'có hoa ' + b, 'có hoa màu ' + b, 'có vỏ màu ' + b, 'có lông màu ' + b)
  const khoa = (t) => (D.khoaCua ? D.khoaCua(t) : t)
  const L = LOAI_TU[loai], trong = L ? new Set(conCua(D, khoa(L), 5, 10000)) : null
  const ra = new Map()
  for (const d of [...new Set(cach)]) {
    const c = chuanHoi(`${loai} gì ${d}?`) || `${loai} gì ${d}?`
    const r = hoiKhung(D, c)
    if (!r || r.chua_biet || !r.ds?.length) continue
    // Đúng loại: thuộc loại đó, hoặc cùng nhóm lớn ("huệ" chưa ghi là hoa nhưng là thực vật).
    const dungLoai = (k) => !trong || trong.has(k) || nhomCua(D, k) === (L === 'động vật' ? 'động vật' : 'thực vật')
    for (const t of r.ds) { const k = khoa(t); if (D.biet(t) && dungLoai(k) && !ra.has(k)) ra.set(k, t) }
  }
  return [...ra.values()]
}
export function hoiCot(D, cau) {
  const s = String(cau).trim().replace(/[?!.]+\s*$/, '').replace(DAU_THUA, '').replace(/^(?:nova|bạn) ơi,?\s+/i, '').toLowerCase().trim()
  let m
  // Kể hết về X / tất tần tật về X.
  if ((m = s.match(/^(?:(?:hãy |bạn )?(?:kể|nói|cho (?:mình|tôi|em) biết|liệt kê)\s+)?(?:hết|tất cả|tất tần tật|mọi thứ|mọi điều|toàn bộ)(?:\s+(?:những\s+)?(?:điều|gì|thông tin))?(?:\s+(?:bạn|mình|nova)\s+biết)?\s+về\s+(.+)$/)) ||
      (m = s.match(/^(?:kể|nói)\s+(?:về\s+)?(.+?)\s+(?:đi|cho (?:mình|tôi|em) nghe)$/)) || (m = s.match(/^(.+?)\s+là\s+(?:con\s+|cái\s+)?gì,?\s+(?:nói|kể)\s+(?:hết|rõ|tất cả)(?:\s+đi)?$/))) {
    const x = m[1].replace(/^(?:con|cái|loài)\s+(?=\S)/, (w) => (D.biet(m[1]) ? w : ''))
    const hs = hoSo(D, D.biet(m[1]) ? m[1] : x)
    if (hs) { const r = hoSoChu(hs); return { ...r, tt: 'tra_cuu', ho_so: hs.ten, thieu: hs.thieu, nhom: hs.nhom } }
    return null
  }
  // "Mèo ăn gì?" → cột thức ăn (kể cả "Thức ăn của mèo là thịt" từ điển, chủ 23/12). Không có thì để đường cũ.
  if ((m = s.match(/^(.+?)\s+(?:thường\s+)?ăn\s+(?:những\s+)?(?:gì|món gì|thức ăn gì|cái gì|con gì)$/))) {
    const x = D.biet(m[1]) ? m[1] : m[1].replace(BO_LOAI, '')
    const hs = D.biet(x) && hoSo(D, x), ta = hs && hs.o.get('thuc_an')
    if (ta?.length) return { chu: `${hoa(x)} ăn ${ta.map((o) => o.gt).join(', ')}${ta.some((o) => o.suy) ? ' (có lẽ)' : ''}.`, tt: ta.some((o) => o.suy) ? 'chua_chac' : 'tra_cuu', ly_do: ta.map((o) => `• ${hoa(ten(D, o.p.ct))}: ${o.p.qh} ${o.p.dt}` + (o.suy ? ` (vì là ${o.suy})` : '')) }
  }
  // "Hổ thuộc họ gì?", "họ của hổ là gì?"
  if ((m = s.match(/^(.+?)\s+(?:thuộc|là|ở|trong)\s+họ\s+(?:gì|nào)(?:\s+vậy)?$/)) || (m = s.match(/^họ\s+của\s+(.+?)\s+là\s+(?:gì|họ gì|họ nào)$/))) {
    const x = D.biet(m[1]) ? m[1] : m[1].replace(BO_LOAI, '')
    if (!D.biet(x)) return null
    const hs = hoSo(D, x), ho = hs?.o.get('ho')
    if (ho) return { chu: `${hoa(hs.ten)} thuộc họ ${ho.map((o) => o.gt).join(', ')}.`, tt: 'tra_cuu', ly_do: ho.map((o) => `• ${hoa(ten(D, o.p.ct))} ${o.p.qh} ${o.p.dt}`) }
    return { chua_biet: true, hoiThay: `Họ của ${ten(D, D.khoaCua(x))} là gì?`, chu: `Mình chưa biết ${ten(D, D.khoaCua(x))} thuộc họ gì.`, tt: 'chua_biet' }
  }
  // "Loài nào thuộc họ mèo", "những con gì cùng họ với mèo", "họ mèo gồm những con gì", "có bao nhiêu loài họ mèo".
  const dem = /^(?:có\s+)?bao nhiêu\s+/.test(s)
  if ((m = s.match(/^(?:(?:có\s+)?bao nhiêu|kể tên|liệt kê|những|các)?\s*(?:con|loài|cây|quả|vật|loại|con vật)?\s*(?:gì|nào)?\s*(?:thuộc|cùng|trong|là)?\s*họ\s+(?:với\s+)?(.+?)(?:\s+(?:gồm|có)\s+(?:những\s+)?(?:con|loài|cây)?\s*(?:gì|nào))?$/)) && /họ/.test(s) &&
      (/(?:^|\s)(?:gì|nào|bao nhiêu|kể tên|liệt kê|gồm)(?:\s|$)/.test(s))) {
    const H = m[1].replace(/\s+(?:gồm|có)\b.*$/, '').trim()
    const ds = thanhVienHo(D, H).map((k) => ten(D, k))
    if (!ds.length) return { chua_biet: true, chu: `Mình chưa biết loài nào thuộc họ ${H}.`, tt: 'chua_biet', hoiThay: `Những con gì thuộc họ ${H}?` }
    return { chu: dem ? `Mình biết ${ds.length} loài thuộc họ ${H}: ${keTen(ds)}.` : `Họ ${H}: ${keTen(ds, dem ? 15 : 40)}.`, tt: 'tra_cuu', ds, ly_do: [`Mình tìm trong cột “họ” và các câu “… là … họ ${H}”, gồm cả loài con của chúng.`] }
  }
  // "Có bao nhiêu loài chim", "kể hết các loài cá": loài con của một loại.
  if ((m = s.match(/^(?:có\s+)?(?:bao nhiêu|kể hết|kể tên|liệt kê(?: hết)?)\s+(?:các\s+|những\s+)?(?:loài|loại|con|giống)\s+(.+?)(?:\s+(?:mà\s+)?(?:bạn|nova|mình)\s+biết)?$/)) && D.biet(m[1])) {
    const ds = conCua(D, D.khoaCua(m[1])).map((k) => ten(D, k))
    if (!ds.length) return null
    return { chu: dem ? `Mình biết ${ds.length} loài ${m[1]}: ${keTen(ds)}.` : `${hoa(m[1])}: ${keTen(ds, 60)}.`, tt: 'tra_cuu', ds }
  }
  // Nhiều điều kiện / phủ định: "quả nào vừa chua vừa có múi", "con gì có cánh mà biết bơi", "hoa nào không thơm".
  if ((m = s.match(/^(con|loài|quả|trái|hoa|cây|rau|cái|vật|món)\s+(?:gì|nào)\s+(.+)$/))) {
    const loai = m[1] === 'trái' ? 'quả' : m[1] === 'loài' ? 'con' : m[1], than = m[2]
    let dk = null
    const v = than.match(/^vừa\s+(.+?)\s+(?:lại\s+)?vừa\s+(.+)$/)
    if (v) dk = [v[1], v[2]]
    else if (/\s(?:mà|và|lại|nhưng)\s+(?:lại\s+|còn\s+|cũng\s+)?(?:có|là|ở|sống|biết|ăn|dùng|màu|vị|không)\s/.test(than)) dk = than.split(/\s+(?:mà|và|lại|nhưng)\s+(?:lại\s+|còn\s+|cũng\s+)?/)
    if (dk && dk.length >= 2) {
      const khoa = (t) => (D.khoaCua ? D.khoaCua(t) : t)
      let con = null
      const ly = []
      for (const d of dk) {
        const am = d.match(/^(?:không|chẳng|không có)\s+(.+)$/)
        let ds
        if (am) {
          const bo = new Set(dsKhung(D, loai, am[1].startsWith('có ') || /^(?:có|là|ở)\s/.test(am[1]) ? am[1] : (d.startsWith('không có') ? 'có ' + am[1] : am[1])).map(khoa))
          ds = (con || thanhVienLoai(D, loai)).filter((x) => !bo.has(khoa(x)))
        } else ds = dsKhung(D, loai, d)
        ly.push(`• ${loai} ${d}: ${ds.length ? keTen(ds, 8) : 'chưa biết'}`)
        const S = new Set(ds.map(khoa))
        con = con ? con.filter((x) => S.has(khoa(x))) : ds
      }
      if (!con || !con.length) return { chu: `Mình chưa biết ${loai} nào ${than}.`, tt: 'chua_biet', ly_do: ly }
      return { chu: `${hoa(keTen(con))} ${than}.`, tt: 'tra_cuu', ds: con, ly_do: ly }
    }
    const am = than.match(/^(?:không|chẳng)\s+(?!có\s+(?:phải|được))(.+)$/)
    if (am && LOAI_TU[loai]) {
      const tat = thanhVienLoai(D, loai)
      if (!tat.length) return null
      const khoa = (t) => (D.khoaCua ? D.khoaCua(t) : t)
      const coDs = dsKhung(D, loai, am[1]), coDk = new Set(coDs.map(khoa))
      // "có 4 chân", "có hai cánh" cũng là "có chân", "có cánh" (chủ 24/12: "con gì không có chân" kể cả mèo, thỏ).
      const mc = am[1].match(/^có\s+(.+)$/)
      if (mc) {
        const reSo = new RegExp('^(?:[1-9]\\d*|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười|nhiều|vài|một đôi|đôi|cặp)\\s+' + mc[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$')
        const reDu = new RegExp('^' + mc[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$')
        // Kể cả điều thừa hưởng từ loài cha ("chim có 2 chân" → chim sẻ có chân).
        const coKhong = (k) => [k, ...chaCua(D, k, 2)].some((c) => D.cua(c).some((p) => p.qh === 'có' && dung(p) && (reSo.test(String(ten(D, p.dt))) || reDu.test(String(ten(D, p.dt))))))
        for (const x of tat) if (!coDk.has(khoa(x)) && coKhong(khoa(x))) { coDk.add(khoa(x)); coDs.push(x) }
      }
      if (!coDk.size) return null
      // Chưa biết ≠ không (chủ 23/12): chỉ kể vật ĐÃ BIẾT cột đó (cột lấy theo điều của những vật "có"), vd biết mùi mà không thơm.
      const tu = am[1].split(' ').pop(), demCot = new Map(), dau = new Set()
      for (const x of coDs) for (const p of D.cua(khoa(x))) if (dung(p) && String(p.dt).includes(tu)) { const c = cotCua(p)[0].cot; demCot.set(c, (demCot.get(c) || 0) + 1); dau.add(String(p.dt).split(' ')[0]) }
      const cot = [...demCot].sort((a, b) => b[1] - a[1])[0]?.[0]
      const rong = !cot || cot === 'bo_phan' || cot === 'tap_tinh' // cột chung: so theo chữ đầu ("mùi …", "bay") kể cả điều phủ định ("không bay")
      const daBiet = (x) => D.cua(khoa(x)).some((p) => (rong ? dau.has(String(p.dt).split(' ')[0]) : cotCua(p).some((c) => c.cot === cot)))
      const ds = tat.filter((x) => !coDk.has(khoa(x)) && daBiet(x))
      const chuaRo = tat.filter((x) => !coDk.has(khoa(x)) && !daBiet(x)).length
      const ve = rong ? 'rõ điều này' : COT[cot].toLowerCase()
      const them = chuaRo ? ` Còn ${chuaRo} ${loai} mình chưa biết ${ve} nên không kể.` : ''
      if (!ds.length) return { chu: `Mình chưa biết ${loai} nào không ${am[1]}.${them}`, tt: 'chua_biet', ly_do: [`Những ${loai} ${am[1]}: ${keTen(coDs, 10)}.`] }
      return { chu: `${hoa(keTen(ds))} không ${am[1]}.${them}`, tt: 'chua_chac', ds, ly_do: [`Mình lấy những ${loai} đã biết ${ve}, bỏ những ${loai} ${am[1]}.`] }
    }
  }
  return null
}
function thanhVienLoai(D, loai) {
  const L = LOAI_TU[loai]
  if (!L) return []
  const kL = D.khoaCua ? D.khoaCua(L) : L
  // Chỉ loài lá (không có loài con), và không lẫn nhóm khác ("chim hồng hạc" bị ghi là hoa hồng hạc).
  return conCua(D, kL).filter((k) => !D.toi(k).some((p) => LA.has(p.qh) && dung(p)) && (L === 'động vật' || nhomCua(D, k) !== 'động vật')).map((k) => ten(D, k))
}

// ---------- so số đo: "con nào nặng hơn, hổ hay báo", "hổ nặng hơn báo không", "con gì nặng nhất" ----------
const TINH = { 'nặng': ['khoi_luong', 1], 'nhẹ': ['khoi_luong', -1], 'dài': ['chieu_dai', 1], 'ngắn': ['chieu_dai', -1], 'cao': ['chieu_cao', 1], 'thấp': ['chieu_cao', -1],
  'sống lâu': ['tuoi_tho', 1], 'thọ': ['tuoi_tho', 1], 'nhanh': ['toc_do', 1], 'chậm': ['toc_do', -1],
  // "con nào to hơn" = so khối lượng (chỉ dạng hỏi "con nào … hơn", không đổi "X lớn hơn Y" đã học) (chủ 24/12).
  'to': ['khoi_luong', 1], 'lớn': ['khoi_luong', 1], 'bự': ['khoi_luong', 1], 'nhỏ': ['khoi_luong', -1], 'bé': ['khoi_luong', -1] }
const RE_TINH2 = '(nặng|nhẹ|dài|ngắn|cao|thấp|sống lâu|thọ|nhanh|chậm|to|lớn|bự|nhỏ|bé)'
const RE_TINH = '(nặng|nhẹ|dài|ngắn|cao|thấp|sống lâu|thọ|nhanh|chậm)'
function giaTri(D, k, cot) {
  const L = SO_DO.find((x) => x.cot === cot)
  const p = D.cua(k).find((q) => L.qh.includes(q.qh) && dung(q) && !q.dk?.length)
  const sd = p && docSoDo(p.dt), u = sd && DV[sd.dv.toLowerCase()]
  if (!u) return null
  return { v: (sd.b != null ? (sd.a + sd.b) / 2 : sd.a) * u[1], chu: chuSo(sd), p }
}
function soSanhSoDo(D, s) {
  let m, a, b, tinh
  if ((m = s.match(new RegExp(`^(?:con|cái|loài|vật|quả|cây)?\\s*(?:nào|gì|ai)\\s+${RE_TINH2}\\s+hơn,?\\s+(.+?)\\s+(?:hay|hoặc|với|và)\\s+(.+)$`)))) [, tinh, a, b] = m
  else if ((m = s.match(new RegExp(`^(.+?),?\\s+(?:con|cái)?\\s*(?:nào|ai)\\s+${RE_TINH2}\\s+hơn$`)))) { const ab = m[1].split(/\s+(?:hay|hoặc|với|và)\s+/); if (ab.length !== 2) return null; [a, b] = ab; tinh = m[2] }
  else if ((m = s.match(new RegExp(`^(.+?)\\s+(?:có\\s+)?${RE_TINH}\\s+hơn\\s+(.+?)(?:\\s+(?:không|hông|ko|chứ|phải không))?$`)))) [, a, tinh, b] = m
  else if ((m = s.match(new RegExp(`^(con|loài|vật|cái|cây)\\s+(?:gì|nào)\\s+${RE_TINH}\\s+nhất$`)))) {
    const [cot, dau] = TINH[m[2]], L = SO_DO.find((x) => x.cot === cot), ds = []
    for (const p of D.menhDe ? D.menhDe() : []) {
      if (!p || p.tt === 'bi_bac_bo' || !L.qh.includes(p.qh) || !dung(p)) continue
      const g = giaTri(D, p.ct, cot); if (g) ds.push({ k: p.ct, ...g })
    }
    if (!ds.length) return { chua_biet: true, chu: `Mình chưa biết số đo ${L.hoiQh.toLowerCase()} của ${m[1]} nào.`, tt: 'chua_biet' }
    ds.sort((x, y) => dau * (y.v - x.v))
    const t = ds[0]
    return { chu: `Trong những ${m[1]} mình biết số đo, ${ten(D, t.k)} ${m[2]} nhất (${L.hoiQh.toLowerCase()} ${t.chu}).`, tt: 'chua_chac', ly_do: [`Mình chỉ so ${ds.length} ${m[1]} đã biết ${L.hoiQh.toLowerCase()}.`, ...ds.slice(0, 5).map((o) => `• ${ten(D, o.k)}: ${o.chu}`)] }
  } else return null
  const ra = (x) => x.replace(BO_LOAI, '').trim(), ka = D.khoaCua(ra(a)), kb = D.khoaCua(ra(b))
  if (!D.biet(ra(a)) || !D.biet(ra(b))) return null
  const [cot, dau] = TINH[tinh], L = SO_DO.find((x) => x.cot === cot)
  const ga = giaTri(D, ka, cot), gb = giaTri(D, kb, cot)
  const A = ten(D, ka), B = ten(D, kb)
  if (!ga || !gb) {
    const thieu = !ga ? A : B
    return { chua_biet: true, hoiThay: `${L.hoiQh} của ${thieu} là gì?`, chu: `Mình chưa biết ${L.hoiQh.toLowerCase()} của ${thieu} nên chưa so được.`, tt: 'chua_biet' }
  }
  const hon = dau * (ga.v - gb.v) >= 0 ? [A, B] : [B, A]
  return { chu: `${hoa(hon[0])} ${tinh} hơn ${hon[1]}.`, tt: 'tra_cuu', ly_do: [`• ${A}: ${L.hoiQh.toLowerCase()} ${ga.chu}`, `• ${B}: ${L.hoiQh.toLowerCase()} ${gb.chu}`] }
}

// Một cửa cho dong-co: số đo, hồ sơ, họ, nhiều điều kiện.
export function traHoSo(D, cau) {
  const s = String(cau).trim().replace(/[?!.]+\s*$/, '').replace(DAU_THUA, '').toLowerCase().trim()
  return soSanhSoDo(D, s) || traSoDo(D, cau) || hoiCot(D, cau)
}
