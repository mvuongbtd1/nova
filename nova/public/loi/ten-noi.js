// NOVA – tên nơi chốn đi kèm chữ dẫn đầu (chủ 24/12: "núi Con Voi mới đúng, quận Cái Răng"; "viết hoa viết thường là thua rồi").
// "núi Con Voi", "quận Cái Răng" là MỘT tên trọn vẹn, gõ hoa hay thường như nhau; "con voi" luôn là con vật.
// Câu thiếu chữ dẫn đầu mà tên trùng thứ đã biết ("Cái Răng là quận" – răng là bộ phận cơ thể) → tự thêm: "Quận Cái Răng là quận".
// Không phụ thuộc chữ hoa. Dùng chung cho NOVA và bộ lọc thầy (không import kho).

// [loại nơi trong câu "X là …", chữ dẫn đầu]
export const DAN = [['dãy núi', 'núi'], ['ngọn núi', 'núi'], ['núi', 'núi'], ['con sông', 'sông'], ['dòng sông', 'sông'], ['sông', 'sông'], ['hồ', 'hồ'],
  ['quần đảo', 'quần đảo'], ['hòn đảo', 'đảo'], ['đảo', 'đảo'], ['vịnh', 'vịnh'], ['quận', 'quận'], ['huyện', 'huyện'], ['tỉnh', 'tỉnh'],
  ['thành phố', 'thành phố'], ['thị xã', 'thị xã'], ['thị trấn', 'thị trấn'], ['xã', 'xã'], ['phường', 'phường'], ['chợ', 'chợ'], ['ngôi chùa', 'chùa'],
  ['chùa', 'chùa'], ['ngôi đền', 'đền'], ['đền', 'đền'], ['bãi biển', 'bãi biển'], ['đèo', 'đèo'], ['thác', 'thác'], ['thác nước', 'thác'], ['làng', 'làng'], ['cửa biển', 'cửa biển'],
  ['quốc gia', 'nước'], ['đất nước', 'nước'], ['vương quốc', 'nước']]
export const LEAD = [...new Set(DAN.map((d) => d[1]))].sort((a, b) => b.length - a.length)
export const DAN_RE = new RegExp('^(?:' + LEAD.join('|') + ') \\S', 'i')
// Tên bắt đầu bằng từ chỉ loại của vật ("Con Voi", "Cái Răng", "Cái Bè", "Con Cuông") mà lại là nơi → chắc chắn thiếu chữ dẫn đầu.
const LOAI = /^(?:con|cái|cây|quả|trái|chiếc|bông|tờ|cuốn|quyển|tấm|bức) \S/i
const nho = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim()

// "dãy núi" / "một quận" / "quận của Cần Thơ" / "huyện ở Nghệ An" → chữ dẫn đầu; không phải loại nơi → null. So KHỚP CẢ CỤM ("động vật", "cầu thủ" không phải nơi).
export function danCua(dt) {
  const d = nho(dt).replace(/^(?:một|là) /, '').replace(/ (?:của|ở|thuộc|tại|nằm ở|lớn nhất|nổi tiếng|cao nhất|dài nhất)(?: .*)?$/, '')
  const x = DAN.find((p) => p[0] === d) || DAN.find((p) => p[0].includes(' ') && d.startsWith(p[0] + ' '))
  return x ? x[1] : null
}
// ct = tên trong câu, dt = vị ngữ của câu "là". trung(ct) = tên đó đã chỉ thứ khác (NOVA truyền vào; bộ lọc thầy để trống).
// Trả về tên mới ("quận Cái Răng") hoặc null.
export function themDan(ct, dt, trung) {
  const c = String(ct || '').trim()
  if (!c || DAN_RE.test(c)) return null
  const lead = danCua(dt); if (!lead) return null
  const sau = c.replace(/^\S+ /, '')
  if (LOAI.test(c) && !DAN_RE.test(sau)) return lead + ' ' + c
  if (trung && trung(c)) return lead + ' ' + c
  return null
}
// Viết lại đầu câu: "Cái Răng ở Cần Thơ." + "quận Cái Răng" → "Quận Cái Răng ở Cần Thơ.". Câu không bắt đầu bằng tên đó → null.
export function doiDauCau(cau, ct, ten) {
  const s = String(cau || '')
  if (nho(s.slice(0, ct.length)) !== nho(ct)) return null
  return ten.charAt(0).toUpperCase() + ten.slice(1) + s.slice(ct.length)
}
