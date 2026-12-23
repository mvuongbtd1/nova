// NOVA – tự học cách hiểu câu hỏi (chủ 23/12: "cho nova học cách hiểu câu hỏi như vậy", "cách hiểu cũ vẫn giữ lại và thêm cách mới").
// Cách cũ (luật viết tay, khuôn thầy dạy, tai nơ-ron, tai AI, so chữ) giữ nguyên và chạy TRƯỚC. Tệp này chỉ thêm:
//   1. rutKhuon: mỗi lần một câu được hiểu đúng (chủ bấm Đúng, tai AI nghe ra câu trả lời được) thì rút ra KHUÔN:
//      "chuột sợ con gì" = "con gì ăn chuột" → "{X} sợ con gì" = "con gì ăn {X}". Lần sau "ếch sợ con gì" hiểu luôn.
//      Khuôn lưu như khuôn thầy dạy (kho 'kh:', tu 'tu_hoc'), nên hoàn tác / xem được như mọi điều khác.
//   2. khuonGan: gom cụm câu cùng ý. Câu lạ giống một khuôn đã học (cùng chữ cố định ≥ 60%) thì hiểu theo khuôn đó.
//   3. doanQuanHe: chữ lạ ("sợ", "xơi", "trú") → đoán đang hỏi quan hệ nào nhờ bảng chữ gần nghĩa + những gì đã học
//      ('lt:' chữ → mẫu, tăng mỗi lần chủ bấm Đúng), rồi chỉ chọn cách hiểu mà NOVA TRẢ LỜI ĐƯỢC. Luôn hỏi lại "Ý bạn là…".
import { chuanKhuon, apKhuon } from './cach-noi.js'

// Chữ khung: không bao giờ là tên vật.
const KHUNG = new Set(['con', 'cái', 'gì', 'nào', 'ai', 'đâu', 'có', 'là', 'không', 'những', 'các', 'mấy', 'bao', 'nhiêu', 'thì', 'mà', 'và', 'với', 'của',
  'được', 'bị', 'hay', 'thế', 'sao', 'vì', 'tại', 'do', 'ở', 'loài', 'vật', 'thứ', 'nhé', 'ạ', 'vậy', 'nữa', 'rồi', 'chưa', 'nó', 'mình', 'bạn'])
const tach = (s) => String(s).split(' ').filter(Boolean)

// Tên vật đã biết trong câu đã chuẩn hóa: đoạn liên tiếp dài nhất (≤ 4 chữ), không chồng nhau, theo thứ tự trong câu.
export function timVat(s, biet) {
  const w = tach(s), ra = []
  for (let i = 0; i < w.length;) {
    let n = 0
    for (let m = Math.min(4, w.length - i); m >= 1; m--) {
      const t = w.slice(i, i + m).join(' ')
      if (m === 1 && KHUNG.has(t)) continue
      if (biet(t)) { n = m; break }
    }
    if (n) { ra.push({ t: w.slice(i, i + n).join(' '), i, n }); i += n } else i++
  }
  return ra
}
const coCum = (s, t) => (' ' + s + ' ').includes(' ' + t + ' ')
const thayCum = (s, t, o) => (' ' + s + ' ').replace(' ' + t + ' ', ' ' + o + ' ').trim()
const dien = (k, v) => k.replace(/\{X\}/g, v.X ?? '').replace(/\{Y\}/g, v.Y ?? '')
const hoaDau = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s)
const giongCau = (a, b) => chuanKhuon(a) === chuanKhuon(b)

// ---------- 1. rút khuôn từ một cặp (câu gốc → câu NOVA hiểu) ----------
export function rutKhuon(goc, cau, biet) {
  const g = chuanKhuon(goc), c = chuanKhuon(cau)
  if (!g || !c || g === c) return null
  const vat = timVat(g, biet).filter((v) => coCum(c, v.t)).slice(0, 2)
  if (!vat.length) return null
  let noi = g, y = c
  vat.forEach((v, j) => { const o = j ? '{Y}' : '{X}'; noi = thayCum(noi, v.t, o); y = thayCum(y, v.t, o) })
  const coDinh = noi.replace(/\{[XY]\}/g, ' ').trim()
  if (!coDinh || noi === y || tach(coDinh).length > 10) return null
  // Áp thử khuôn vào câu gốc phải ra đúng câu đích.
  const thu = apKhuon([{ noi, y }], goc, biet)
  if (!thu.length || !giongCau(thu[0], cau)) return null
  return { noi, y, khoa: chuanKhuon(noi.replace(/\{([XY])\}/g, '@$1')) }
}
// Chữ trong câu gốc không có ở câu đích (chữ lạ đã được hiểu): để học liên tưởng chữ → mẫu ("sợ" → "con gì ăn {X}").
export function chuLa(kh) {
  const a = tach(kh.noi.replace(/\{[XY]\}/g, ' ')), b = new Set(tach(kh.y.replace(/\{[XY]\}/g, ' ')))
  return a.filter((w) => !b.has(w) && !KHUNG.has(w))
}

// ---------- 2. khuôn gần (gom cụm câu cùng ý) ----------
const boKhuon = (s) => new Set(tach(s.replace(/\{[XY]\}/g, ' ')))
function giong(a, b) {
  if (!a.size || !b.size) return 0
  let c = 0; for (const x of a) if (b.has(x)) c++
  return c / (a.size + b.size - c)
}
// Câu lạ → [{ cau, diem, kh }] theo khuôn đã học có cùng số chỗ trống, giống nhất trước (≥ 0.6).
export function khuonGan(dsKhuon, cau, biet) {
  const s = chuanKhuon(cau)
  const vat = timVat(s, biet).slice(0, 2)
  if (!vat.length) return []
  let t = s
  vat.forEach((v, j) => { t = thayCum(t, v.t, j ? '{Y}' : '{X}') })
  const bt = boKhuon(t), so = vat.length, ra = []
  for (const kh of dsKhuon) {
    const cho = (kh.y.match(/\{[XY]\}/g) || []).length
    if (new Set(kh.y.match(/\{[XY]\}/g)).size !== so && !(so === 2 && cho === 1)) continue
    const d = giong(bt, boKhuon(kh.noi))
    if (d < 0.6) continue
    const c = hoaDau(dien(kh.y, { X: vat[0].t, Y: vat[1]?.t })) + '?'
    if (!ra.some((x) => x.cau === c)) ra.push({ cau: c, diem: d, kh })
  }
  return ra.sort((a, b) => b.diem - a.diem).slice(0, 3)
}

// ---------- 3. đoán quan hệ từ chữ lạ ----------
// Mẫu đích (câu NOVA hiểu) + chữ hay đi cùng. Bảng khởi đầu; NOVA học thêm vào 'lt:' mỗi lần chủ bấm Đúng.
export const MAU_HOI = [
  { y: 'con gì ăn {X}', tu: ['sợ', 'né', 'tránh', 'kẻ thù', 'thiên địch', 'săn', 'bắt', 'xơi', 'nuốt', 'giết'] },
  { y: '{X} ăn gì', tu: ['ăn', 'xơi', 'chén', 'món', 'mồi', 'thích', 'kiếm', 'săn', 'bắt', 'nuốt', 'đớp', 'uống'] },
  { y: '{X} ở đâu', tu: ['sống', 'ở', 'trú', 'cư', 'nhà', 'tổ', 'hang', 'chỗ', 'nơi', 'quê', 'gặp', 'thấy', 'tìm', 'mọc'] },
  { y: '{X} có những bộ phận gì', tu: ['bộ', 'phận', 'phần', 'gồm', 'cấu', 'tạo', 'linh', 'kiện'] },
  { y: '{X} gây ra gì', tu: ['gây', 'hậu', 'quả', 'tác', 'hại', 'dẫn', 'làm', 'ảnh', 'hưởng'] },
  { y: '{X} do đâu', tu: ['nguyên', 'nhân', 'từ', 'đâu', 'sinh', 'ra', 'bởi'] },
  { y: '{X} cần gì', tu: ['cần', 'thiếu', 'phải', 'muốn', 'nhu', 'cầu', 'đòi'] },
  { y: '{X} là gì', tu: ['nghĩa', 'định', 'giải', 'thích', 'gọi', 'tên'] },
  { y: '{X} thuộc họ gì', tu: ['họ', 'thuộc', 'loài', 'nhóm', 'loại'] },
  { y: '{X} màu gì', tu: ['màu', 'sắc', 'trông'] },
  { y: '{X} có mấy chân', tu: ['chân', 'cẳng', 'giò'] },
  { y: '{X} nặng bao nhiêu kg', tu: ['nặng', 'cân', 'ký', 'kg', 'ki', 'lô'] },
  { y: '{X} dùng để làm gì', tu: ['dùng', 'công', 'dụng', 'tác', 'để', 'làm', 'xài'] },
]
// hoc: Map chữ → Map(y → số lần) đã học. Trả về [{ cau, diem, chu }] (chưa kiểm trả lời được).
export function doanQuanHe(cau, biet, hoc) {
  const s = chuanKhuon(cau)
  const vat = timVat(s, biet)
  // Vật được hỏi: tên đứng đầu câu (bỏ "con / cái" đầu câu); các tên khác ("hậu quả", "chết") coi như chữ thường.
  if (!vat.length || vat[0].i > 1) return []
  const X = vat[0].t
  const con = tach(thayCum(s, X, ' ')).filter((w) => !KHUNG.has(w) || w === 'đâu' || w === 'do')
  if (!con.length) return []
  const ra = []
  for (const m of MAU_HOI) {
    let d = 0, chu = []
    for (const w of con) {
      if (m.tu.includes(w)) { d += 1; chu.push(w) }
      const h = hoc?.get(w)?.get(m.y)
      if (h) { d += Math.min(3, h); chu.push(w) }
    }
    if (d > 0) ra.push({ cau: hoaDau(dien(m.y, { X })) + '?', y: m.y, diem: d, chu: [...new Set(chu)] })
  }
  return ra.sort((a, b) => b.diem - a.diem).slice(0, 4)
}
