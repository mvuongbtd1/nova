// NOVA – cách nói học từ thầy AI (chủ 20/12: "nhiều câu hỏi 1 ý nghĩa, nhiều cách trả lời cho 1 câu hỏi").
// • Khuôn hỏi (kho 'kh:'): cách nói tự nhiên có chỗ trống → mẫu câu NOVA hiểu. "{X} {Y} được hông" → "{X} có {Y} không".
//   Học MỘT khuôn là hiểu mọi câu cùng kiểu, với mọi vật.
// • Khuôn đáp (kho 'kd:'): nhiều cách nói cùng một câu trả lời, GIỮ đúng mức chắc chắn. Nội dung vẫn do NOVA suy luận.
// • Cách nói trò chuyện (kho 'gv:'): câu nói khác của một ý trò chuyện ("bạn rành tiếng Việt hông" = tieng_viet).
// • Mạch chuyện: "nó", "con đó", "còn X thì sao?" hiểu theo câu hỏi vừa rồi.
// Tệp này dùng chung cho điện thoại (dong-co.js) và thầy AI (nova-thay), để hai bên kiểm tra khuôn y hệt nhau.
import { chuan, thieuDau } from './ngon-ngu.js'

// Mẫu câu hỏi đích (NOVA đã hiểu). vd: giá trị thử để kiểm tra khuôn.
export const MAU_DICH = [
  { loai: 'co_khong', y: '{X} có {Y} không', vd: { X: 'chim sẻ', Y: 'bay' } },
  { loai: 'phai_la', y: '{X} có phải là {Y} không', vd: { X: 'cá voi', Y: 'cá' } },
  { loai: 'la_gi', y: '{X} là gì', vd: { X: 'cá voi' } },
  { loai: 'o_dau', y: '{X} ở đâu', vd: { X: 'Huế' } },
  { loai: 'thuoc_tinh', y: '{Y} của {X} là gì', vd: { X: 'Pháp', Y: 'thủ đô' } },
  { loai: 'vi_sao', y: 'vì sao {X}', vd: { X: 'đường ướt' } },
  { loai: 'neu', y: 'nếu {X} thì sao', vd: { X: 'cây thiếu nước' } },
  { loai: 'cach', y: 'cách {Y} {X} là gì', vd: { X: 'cây xoài', Y: 'chăm sóc' } },
]
// Mẫu đích mới (bộ máy quan hệ / hồ sơ, chủ 23/12). Để RIÊNG: tai nơ-ron lấy MAU_DICH làm lớp đầu ra, đổi MAU_DICH
// thì mô hình tai đã học trên máy hỏng. Thầy soạn khuôn và tai AI viết lại câu được dùng cả hai danh sách.
export const MAU_DICH_MOI = [
  { loai: 'an_gi', y: '{X} ăn gì', vd: { X: 'mèo' } },
  { loai: 'bi_an', y: 'con gì ăn {X}', vd: { X: 'chuột' } },
  { loai: 'gay_ra', y: '{X} gây ra gì', vd: { X: 'bão' } },
  { loai: 'do_dau', y: '{X} do đâu', vd: { X: 'lũ' } },
  { loai: 'bo_phan', y: '{X} có những bộ phận gì', vd: { X: 'xe đạp' } },
  { loai: 'can_gi', y: '{X} cần gì', vd: { X: 'lúa' } },
  { loai: 'lien_quan', y: '{X} và {Y} liên quan thế nào', vd: { X: 'hổ', Y: 'mèo' } },
  { loai: 'ke_ve', y: 'kể về {X}', vd: { X: 'mèo' } },
  { loai: 'dung_de', y: '{X} dùng để làm gì', vd: { X: 'cái kéo' } },
  { loai: 'liet_ke', y: 'có những loại {X} nào', vd: { X: 'chó' } },
  { loai: 'khac_nhau', y: '{X} và {Y} khác nhau thế nào', vd: { X: 'hổ', Y: 'sư tử' } },
]
export const MAU_DICH_HET = [...MAU_DICH, ...MAU_DICH_MOI]
// Loại câu trả lời có khuôn. {cau} = mệnh đề trả lời NOVA đã suy ra. rao: phải / không được có từ rào đón.
export const RAO = /(?:^|\s)(?:có lẽ|chắc là|chắc(?!\s+chắn)|hình như|có thể|đoán|dường như|chắc có lẽ)(?=\s|$|[,.:!])/i
export const CHAC = /(?:^|\s)(?:chắc chắn|đúng vậy|đúng rồi|tất nhiên|dĩ nhiên|nhất định|rõ ràng|chính xác|hẳn nhiên)(?=\s|$|[,.:!])/i
export const LOAI_DAP = {
  co: { vd: 'Có. Sẻ bay.', cau: 'sẻ bay', mo: 'trả lời CÓ, chắc chắn (đã xác minh)', rao: false },
  khong: { vd: 'Không. Chim cánh cụt không bay.', cau: 'chim cánh cụt không bay', mo: 'trả lời KHÔNG, chắc chắn (đã xác minh)', rao: false },
  co_le: { vd: 'Có lẽ có: sẻ bay', cau: 'sẻ bay', mo: 'trả lời CÓ nhưng CHƯA CHẮC (phải có từ như "có lẽ", "chắc là", "hình như")', rao: true },
  co_le_khong: { vd: 'Có lẽ không: cá không bay', cau: 'cá không bay', mo: 'trả lời KHÔNG nhưng CHƯA CHẮC (phải có từ như "có lẽ", "chắc là", "hình như")', rao: true },
  chua_biet: { vd: 'Mình chưa biết cá voi có hát hay không.', cau: 'cá voi có hát', mo: 'nói thật là CHƯA BIẾT (chưa ai dạy)', rao: false, phai: /chưa biết|không biết|chưa rõ|chịu|chưa được dạy|chưa học/ },
}

// Chuẩn hóa để so khuôn: chữ thường, bỏ dấu câu, bỏ lời gọi đầu câu và từ đệm cuối câu.
export function chuanKhuon(s) {
  let t = chuan(s).toLowerCase().replace(/[“”"'‘’.,!?…:;()]+/g, ' ').replace(/\s+/g, ' ').trim()
  t = t.replace(/^(?:(?:nova|bạn|em|cậu) ơi|cho (?:mình|tôi|em|tớ) hỏi|hỏi chút)\s+/, '')
  let cu
  do { cu = t; t = t.replace(/\s+(?:ạ|nhé|nha|nhá|nhỉ|vậy|thế|hả|hở|ta|nhở|đó|đấy|ha)$/, '') } while (t !== cu)
  return t.trim()
}
const ONHO = /\{([XY])\}/g
const dsCho = (k) => [...k.matchAll(ONHO)].map((m) => m[1])
const thoat = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Biên dịch khuôn thành biểu thức. Nhớ đệm theo chữ của khuôn.
const DEM = new Map()
function bienDich(noi) {
  let r = DEM.get(noi)
  if (r) return r
  const k = chuanKhuon(noi.replace(/\{([XY])\}/g, ' @$1@ ')).replace(/@([xy])@/g, (_, c) => '{' + c.toUpperCase() + '}')
  const phan = k.split(/(\{[XY]\})/).filter((x) => x !== '')
  const re = new RegExp('^' + phan.map((p) => (/^\{[XY]\}$/.test(p) ? `(?<${p[1]}>.+?)` : thoat(p))).join('') + '$')
  r = { re, ke: /\{X\} \{Y\}/.test(k) ? 'XY' : /\{Y\} \{X\}/.test(k) ? 'YX' : '' }
  if (DEM.size > 5000) DEM.clear()
  DEM.set(noi, r)
  return r
}
// Hai chỗ trống liền nhau ("{X} {Y}"): tách sao cho X là tên NOVA đã biết, dài nhất.
function tachKe(a, b, biet, xTruoc) {
  const w = (a + ' ' + b).split(' ')
  let tot = null
  for (let i = 1; i < w.length; i++) {
    const x = xTruoc ? w.slice(0, i).join(' ') : w.slice(i).join(' ')
    if (biet(x)) tot = i
    if (!xTruoc && tot) break // YX: X ở sau, lấy X dài nhất = chỗ tách sớm nhất
  }
  if (!tot) return [a, b]
  return xTruoc ? [w.slice(0, tot).join(' '), w.slice(tot).join(' ')] : [w.slice(tot).join(' '), w.slice(0, tot).join(' ')]
}
const dien = (k, v) => k.replace(/\{X\}/g, v.X ?? '').replace(/\{Y\}/g, v.Y ?? '')
const hoaDau = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s)

// Áp các khuôn hỏi vào câu. Trả về danh sách câu mẫu đích (đã viết hoa, có dấu hỏi), tối đa 5.
export function apKhuon(dsKhuon, cau, biet = () => false) {
  const s = chuanKhuon(cau)
  if (!s) return []
  const ra = []
  for (const kh of dsKhuon) {
    const { re, ke } = bienDich(kh.noi)
    const m = s.match(re)
    if (!m) continue
    const v = { X: m.groups.X?.trim(), Y: m.groups.Y?.trim() }
    if (ke === 'XY') [v.X, v.Y] = tachKe(v.X, v.Y, biet, true)
    if (ke === 'YX') [v.X, v.Y] = tachKe(v.Y, v.X, biet, false)
    if (!v.X || (dsCho(kh.y).includes('Y') && !v.Y)) continue
    const c = hoaDau(dien(kh.y, v)) + '?'
    if (!ra.includes(c)) ra.push(c)
    if (ra.length >= 5) break
  }
  return ra
}

// Kiểm tra khuôn hỏi thầy soạn: đích là mẫu NOVA hiểu, cùng chỗ trống, có chữ cố định, áp thử ra đúng.
export function khuonHoiHopLe(noi, y) {
  noi = chuan(noi).replace(/[?.!]+$/, '').trim(); y = chuanKhuon(String(y || '').replace(/\{([XY])\}/g, ' @$1@ ')).replace(/@([xy])@/g, (_, c) => '{' + c.toUpperCase() + '}')
  const dich = MAU_DICH_HET.find((m) => m.y === y)
  if (!dich || !noi) return null
  const a = dsCho(noi), b = dsCho(y)
  if (a.length !== b.length || [...new Set(a)].length !== a.length || [...a].sort().join() !== [...b].sort().join()) return null
  const chu = noi.replace(ONHO, ' ').replace(/\s+/g, ' ').trim()
  if (chu.length < 3 || chu.split(' ').length > 10 || thieuDau(chu)) return null
  if (chuanKhuon(noi.replace(ONHO, 'Z')) === chuanKhuon(y.replace(ONHO, 'Z'))) return null // trùng mẫu gốc
  const thu = dien(noi, dich.vd)
  const ra = apKhuon([{ noi, y }], thu, (t) => Object.values(dich.vd).includes(t))
  if (ra[0] !== hoaDau(dien(y, dich.vd)) + '?') return null
  return { noi, y, loai: dich.loai, thu, dich: hoaDau(dien(y, dich.vd)) + '?' }
}

// Kiểm tra khuôn đáp: đúng một {cau}, giữ mức chắc chắn (chắc thì không rào đón, chưa chắc thì phải rào đón).
export function khuonDapHopLe(loai, khuon) {
  const L = LOAI_DAP[loai]
  khuon = chuan(khuon)
  if (!L || (khuon.match(/\{cau\}/g) || []).length !== 1) return null
  const chu = khuon.replace('{cau}', ' ').replace(/\s+/g, ' ').trim()
  if (chu.length < 2 || khuon.split(' ').length > 16 || thieuDau(chu) || /[{}]/.test(chu)) return null
  if (L.rao !== RAO.test(chu)) return null
  if (L.rao && CHAC.test(chu)) return null // chưa chắc thì không được nói “chắc chắn”, “đúng vậy”
  if (L.phai && !L.phai.test(chu)) return null
  if ((loai === 'co' || loai === 'co_le') && /(?:^|\s)(?:không|chẳng|chưa)(?=\s|$|[,.:!])/i.test(chu)) return null
  if (loai !== 'chua_biet' && /chưa biết|không biết/.test(chu)) return null
  return { loai, khuon, thu: dienDap(khuon, L.cau) }
}
// Câu chèn giữa khuôn ("Thực tế là {cau}"): viết thường chữ đầu, trừ tên riêng nhiều chữ hoa (Hà Nội) (chủ 24/12).
const thuongGiua = (khuon, cau) => (/^\s*\{cau\}/.test(khuon) || /^\p{Lu}\S*\s\p{Lu}/u.test(cau) ? cau : String(cau).replace(/^(\p{Lu})(?=\p{Ll})/u, (c) => c.toLowerCase()))
export const dienDap = (khuon, cau) => hoaDau(khuon.replace('{cau}', thuongGiua(khuon, cau)).replace(/\s+/g, ' ').trim()).replace(/([^.!?…:])$/, '$1.').replace(/([.!?]\s+)(\p{Ll})/gu, (m, a, b) => a + b.toUpperCase())

// Nói câu trả lời: chọn ngẫu nhiên giữa câu mặc định và các khuôn đã học cùng loại.
export function noiDap(D, loai, cau, macDinh) {
  const ds = D && typeof D.tatCa === 'function' ? D.tatCa('kd:').filter((x) => x && x.loai === loai) : []
  if (!ds.length) return macDinh
  const i = Math.floor(Math.random() * (ds.length + 1))
  return i === ds.length ? macDinh : dienDap(ds[i].khuon, cau)
}

// ---------- mạch chuyện ----------
// Chỉ đại từ ĐỨNG ĐẦU câu (làm chủ ngữ): "con mèo nó có râu không" thì "nó" là con mèo, không thay.
const DAI_TU = /^((?:thế|vậy|còn|vậy thì|thế thì)\s+)?(nó|chúng nó|con đó|con này|con ấy|cái đó|cái này|cái ấy|thứ đó|chỗ đó|nơi đó|ông ấy|bà ấy|anh ấy|chị ấy|cô ấy)(?=\s|$|[?.,!])/i
// mach: { ct, cau } của câu hỏi vừa trả lời. Trả về câu đã thay, hoặc câu cũ nếu không có gì để thay.
export function dungMach(cau, mach) {
  if (!mach || !mach.ct) return cau
  const s = chuan(cau)
  let m = s.match(/^(?:còn|thế còn|vậy còn|với lại)\s+(.+?)(?:\s+thì sao|\s+thì thế nào|\s+thì|\s+nữa)?\s*\??$/i)
  if (m && mach.cau && !/\s(?:có|là|ở)\s/.test(' ' + m[1] + ' ')) {
    const x = m[1].trim()
    const i = mach.cau.toLowerCase().indexOf(mach.ct.toLowerCase())
    if (i >= 0 && x.toLowerCase() !== mach.ct.toLowerCase()) return hoaDau(mach.cau.slice(0, i) + x + mach.cau.slice(i + mach.ct.length))
  }
  if (DAI_TU.test(s)) return hoaDau(s.replace(DAI_TU, (_, a) => mach.ct))
  return cau
}
