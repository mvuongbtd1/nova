// NOVA – từ chức năng (chủ 24/12 "có phải, có lẽ, phải không, đúng không, có, không có…"): danh sách từ theo nhóm và luật đổi
// câu về dạng NOVA đã hiểu. Luật là dữ liệu: thêm chữ vào danh sách là NOVA hiểu thêm cách nói.
//  1. Hỏi có / không: "có phải / liệu / chẳng lẽ … (không)?", "… à / hả / ư / chứ?" → "…, đúng không?" hoặc "… có … không?"
//  2. Phủ định: chẳng, chả, đâu có, không hề, chưa bao giờ… → "không"; "làm gì có X nào Y" → "X không Y"
//  3. Mức chắc chắn: "hình như / có lẽ / nghe nói X" → nhớ X với độ tin thấp; "chắc chắn / tất nhiên X" → X
//  4. Số lượng: "mọi / tất cả X đều Y", "X nào cũng Y", "X đều Y" → "X Y" (luật chung, kế thừa xuống);
//     "không X nào Y" → "X không Y"; "không phải X nào cũng Y", "một số X không Y" → chỉ một số (qh 'một số không')
//  5. Tần suất, thời gian: "luôn luôn" = "luôn", "thường xuyên" = "thường" (bộ đọc câu bỏ luôn / thường / hay / đã / đang / vẫn / cũng)
//  6. "có" tồn tại: "Ở biển có cá mập" → "Cá mập ở biển"; "của" bộ phận: "Đuôi của mèo dài" → "Mèo có đuôi dài"
//  7. "chỉ X là Y" → "X là Y"
import { chuan } from './ngon-ngu.js'

const ESC = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const hop = (ds) => ds.slice().sort((a, b) => b.length - a.length).map(ESC).join('|')
const Hoa = (x) => String(x).replace(/^\p{Ll}/u, (c) => c.toUpperCase())

export const HOI_DAU = ['có phải là', 'có phải', 'phải chăng', 'chẳng phải', 'liệu có phải', 'liệu có', 'liệu', 'chẳng lẽ', 'lẽ nào', 'có thật là', 'có đúng là', 'có thật', 'thật là', 'chắc chắn là', 'có chắc là']
export const HOI_CUOI = ['phải không', 'đúng không', 'có đúng không', 'có phải không', 'phải chứ', 'đúng chứ', 'thật không', 'không', 'chăng', 'à', 'hả', 'hở', 'ư', 'sao', 'chứ', 'nhỉ']
export const PHU_DINH = ['chẳng hề', 'chả hề', 'không hề', 'không bao giờ', 'chẳng bao giờ', 'chả bao giờ', 'chưa bao giờ', 'chưa từng', 'chẳng có', 'chả có', 'đâu có', 'chẳng']
export const CHAC = {
  1: ['chắc chắn là', 'chắc chắn', 'đương nhiên là', 'đương nhiên', 'tất nhiên là', 'tất nhiên', 'dĩ nhiên là', 'dĩ nhiên', 'rõ ràng là', 'rõ ràng', 'nhất định là'],
  0.7: ['chắc là', 'hẳn là', 'gần như chắc chắn', 'chắc'],
  0.4: ['có thể là', 'có thể', 'hình như là', 'hình như', 'dường như là', 'dường như', 'có lẽ là', 'có lẽ', 'nghe nói là', 'nghe nói', 'nghe đâu', 'biết đâu', 'không chừng', 'e là', 'sợ là', 'hay là', 'có khi'],
}
export const TAT_CA = ['tất cả các', 'tất cả những', 'tất cả', 'toàn bộ', 'hết thảy', 'mọi', 'các', 'những']
export const MOT_SO = ['một số', 'một vài', 'vài', 'có những', 'có một số', 'nhiều', 'phần lớn', 'đa số', 'hầu hết']
const LOAI = '(?:(?:con|loài|loại|cái|cây|quả|giống)\\s+)?'
const NGAC = /^(?:thật|thiệt|vậy|thế|ủa|ơ|à|ừ|ờ|hả|sao|ok|đúng|phải)$/i
const TU_HOI = /(?:^|\s)(?:gì|mấy|bao nhiêu|ở đâu|đâu|thế nào|như thế nào|như nào|ra sao|tại sao|vì sao|là ai|ai|khi nào|lúc nào|nào|làm sao|bằng cách nào)(?:\s|$)/i

const RE_HOI_DAU = new RegExp(`^(?:${hop(HOI_DAU)})\\s+(.+?)(?:,?\\s+(?:${hop(HOI_CUOI)}))?$`, 'i')
const RE_DUOI = /^(.+?),?\s+(?:à|hả|hở|ư|chứ|nhỉ|chăng|sao)$/i

// 1. Câu hỏi có / không viết lại theo mẫu NOVA hiểu. Không phải thì null.
export function chuanHoiXN(cau) {
  let s = chuan(String(cau || '')).replace(/[?!.…\s]+$/, '').trim()
  if (!s || s.length > 140) return null
  let m = s.match(RE_HOI_DAU)
  if (m) {
    let body = m[1].replace(/^(?:là|rằng)\s+/i, '').trim()
    if (body.split(' ').length < 2 || TU_HOI.test(body.replace(/\snào cũng\s/, ' '))) return null
    // "Chim nào cũng biết bay" giữ nguyên để luật số lượng hỏi; "có … không" thì hỏi có / không.
    if (/(?:^|\s)có\s/.test(body) && !/(?:^|\s)không có\s/.test(body) && !/\snào cũng\s/.test(body)) return `${Hoa(body)} không?`
    return `${Hoa(body)}, đúng không?`
  }
  m = s.match(RE_DUOI)
  if (m && !/(?:thì|vì|tại|làm|thế|vậy|là)\s+sao$/i.test(s)) {
    const body = m[1].trim()
    if (body.split(' ').length < 2 || NGAC.test(body) || TU_HOI.test(body) || /^(?:bạn|nova|cậu|em|mình|tôi|tớ)\s/i.test(body)) return null
    return `${Hoa(body)}, đúng không?`
  }
  return null
}

// 2. Phủ định nói khác → "không".
const RE_PHU = new RegExp(`(\\S)\\s+(?:${hop(PHU_DINH)})(?=\\s)`, 'gi')
const RE_CHA = /(\S)\s+chả\s+(?=(?:có|phải|biết|bị|được|cần|thích|ăn|uống|bay|bơi|sống|đi|ở|leo|chạy|nói|hiểu|làm)(?:\s|$))/gi
export function chuanPhuDinh(s) {
  let t = String(s || '')
  t = t.replace(RE_PHU, (x, a) => {
    const tu = x.slice(a.length).trim().toLowerCase()
    return a + (/có$/.test(tu) ? ' không có' : ' không')
  }).replace(RE_CHA, '$1 không ')
  // "làm gì có (con) X nào Y" → "không X nào Y" (luật số lượng đọc tiếp).
  t = t.replace(/^làm gì có\s+/i, 'Không ')
  return t
}

// 3 + 4 + 6 + 7: câu dạy viết lại. Trả về { cau, tin?, mot_so? } hoặc null nếu không đổi.
const RE_CHAC = Object.entries(CHAC).map(([tin, ds]) => [Number(tin), new RegExp(`^(?:${hop(ds)}),?\\s+(.+)$`, 'i'), new RegExp(`^(\\S+(?:\\s\\S+){0,3}?)\\s+(?:${hop(ds.filter((x) => !/^(?:chắc|có khi|hay là|có thể|có thể là)$/.test(x)))})\\s+(.+)$`, 'i')])
const RE_TAT_CA = new RegExp(`^(?:${hop(TAT_CA)})\\s+${LOAI}(.+?)\\s+(?:đều|cũng)\\s+(.+)$`, 'i')
const RE_DEU = new RegExp(`^${LOAI}(\\S+(?:\\s\\S+){0,3}?)\\s+đều\\s+(.+)$`, 'i')
const RE_NAO_CUNG = new RegExp(`^${LOAI}(\\S+(?:\\s\\S+){0,3}?)\\s+nào\\s+cũng\\s+(.+)$`, 'i')
const RE_KHONG_NAO = new RegExp(`^(?:không|chẳng)\\s+(?:có\\s+)?${LOAI}(\\S+(?:\\s\\S+){0,3}?)\\s+nào\\s+(?:lại\\s+|mà\\s+)?(.+)$`, 'i')
const RE_KHONG_PHAI = new RegExp(`^(?:không phải|chẳng phải|đâu phải)\\s+(?:tất cả\\s+|mọi\\s+)?(?:các\\s+|những\\s+)?${LOAI}(\\S+(?:\\s\\S+){0,3}?)\\s+(?:nào\\s+)?(?:cũng|đều)\\s+(.+)$`, 'i')
const RE_MOT_SO = new RegExp(`^(?:${hop(MOT_SO)})\\s+${LOAI}(\\S+(?:\\s\\S+){0,3}?)\\s+(?:lại\\s+)?không\\s+(.+)$`, 'i')
const RE_O_CO = /^(?:ở|trong|trên|dưới|tại)\s+(.{2,30}?)\s+có\s+(?:rất nhiều|nhiều|các|những|cả)?\s*(.+)$/i
const RE_CUA = /^(\S+(?:\s\S+)?)\s+của\s+(\S+(?:\s\S+){0,2}?)\s+(?:thì\s+|rất\s+|khá\s+|hơi\s+)?(\S+(?:\s\S+)?)$/i
const RE_CHI = /^chỉ\s+(?:có\s+)?(.+?)\s+(?:là|mới)\s+(.+)$/i
const KHONG_TINH = /^(?:là|có|ở|được|bị|gồm|thuộc|gây|dùng|làm|không|cũng|đều|nằm|sống|ăn|nặng)$/i

export function chuanCauDay(cau, biet = () => false) {
  let s = chuanPhuDinh(chuan(String(cau || '')).replace(/[.!…\s]+$/, '').trim())
  if (!s || /\?$/.test(s)) return null
  let tin = 1, doi = s !== chuan(String(cau || '')).replace(/[.!…\s]+$/, '').trim()
  const s1 = s
  s = s.replace(/(^|\s)luôn luôn(?=\s)/gi, '$1luôn').replace(/(^|\s)thường xuyên(?=\s)/gi, '$1thường').replace(/(^|\s)lúc nào cũng(?=\s)/gi, '$1luôn')
  if (s !== s1) doi = true
  // Mức chắc chắn (đầu câu hoặc sau chủ ngữ ngắn).
  for (const [t, dau, giua] of RE_CHAC) {
    let m = s.match(dau)
    if (m && m[1].split(' ').length >= 2) { s = m[1]; tin = Math.min(tin, t); doi = true; break }
    m = s.match(giua)
    if (m && !/^(?:bạn|mình|tôi)$/i.test(m[1])) { s = `${m[1]} ${m[2]}`; tin = Math.min(tin, t); doi = true; break }
  }
  let m
  // Chỉ một số.
  if ((m = s.match(RE_KHONG_PHAI)) || (m = s.match(RE_MOT_SO))) return { cau: `Không phải ${m[1].toLowerCase()} nào cũng ${m[2].replace(/^không\s+/i, '')}.`, mot_so: { ct: m[1], dt: m[2].replace(/^không\s+/i, '') }, tin }
  if ((m = s.match(RE_KHONG_NAO))) { s = `${m[1]} không ${m[2].replace(/^(?:cũng|lại)\s+/i, '')}`; doi = true }
  else if ((m = s.match(RE_TAT_CA)) || (m = s.match(RE_NAO_CUNG)) || (m = s.match(RE_DEU))) { s = `${m[1]} ${m[2]}`; doi = true }
  // "Ở biển có cá mập (và cá voi)" → "Cá mập (và cá voi) ở biển".
  if ((m = s.match(RE_O_CO)) && m[2].split(/\s+/).length <= 9 && !/\s(?:là|có|không)\s/.test(' ' + m[2] + ' ')) { s = `${m[2]} ở ${m[1]}`; doi = true }
  // "Đuôi của mèo dài" → "Mèo có đuôi dài" (bộ phận + tính chất ngắn, không có "là").
  if ((m = s.match(RE_CUA)) && !KHONG_TINH.test(m[3].split(' ')[0]) && !/\s(?:là|có)\s/.test(' ' + s + ' ')) { s = `${m[2]} có ${m[1].toLowerCase()} ${m[3]}`; doi = true }
  if ((m = s.match(RE_CHI))) { s = `${m[1]} là ${m[2]}`; doi = true }
  if (!doi) return null
  return { cau: Hoa(s.trim()) + '.', tin }
}
