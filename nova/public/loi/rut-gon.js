// NOVA – rút gọn câu hỏi (chủ 22/12): bỏ chữ không đổi nghĩa câu hỏi, gom chữ cùng nghĩa, để so với kho.
// "bạn biết xe ô tô chứ?", "bạn có biết xe ô tô?", "bạn biết xe ô tô không?" → cùng lõi "biết xe ô tô".
// Luật là dữ liệu: thêm chữ vào các bảng dưới là NOVA hiểu thêm cách nói.
import { chuan } from './ngon-ngu.js'

// Chữ viết tắt / nói tắt khi gõ điện thoại → chữ đầy đủ.
export const VIET_TAT = [
  ['không', ['ko', 'k', 'kg', 'kh', 'khg', 'hông', 'hong', 'hôn', 'hem', 'khum', 'hok', 'hk', 'hăm']],
  ['gì', ['j', 'ji', 'zì', 'dì']], ['được', ['dc', 'đc', 'dk', 'đk']], ['như thế nào', ['ntn']],
  ['vậy', ['z', 'dị', 'zậy', 'dậy', 'vại']], ['biết', ['bít', 'bik', 'bjk']], ['mình', ['mk', 'mik']], ['bạn', ['bn', 'b']],
]
// Lời gọi, lời mở đầu: bỏ đi không đổi nghĩa.
const DAU = /^(?:(?:bạn|nova|cậu|em|anh|chị|bé) ơi|ê|này|nè|cho (?:mình|tôi|em|tớ|tui) hỏi(?: (?:chút|tí|xíu|nhé|nha))?(?: là)?|(?:mình|tôi|em|tớ|tui) (?:muốn|hỏi) (?:hỏi|bạn|chút|tí)?(?: là)?|hỏi (?:chút|tí|xíu)(?: là)?)[,\s]+/i
// Chữ đệm cuối câu (và lời gọi cuối câu): bỏ đi không đổi nghĩa.
const CUOI = /[,\s]+(?:vậy|thế|nhé|nha|nhá|ạ|á|ấy|ta|trời|đó|đấy|nè|hen|ha|hở|vậy ta|thế nhỉ|bạn|nova|cậu|em|bạn ơi|nova ơi)$/i
// Chữ hỏi cuối câu: bỏ đi, nhớ là câu hỏi có / không.
export const DUOI_HOI = ['không', 'chưa', 'chứ', 'hả', 'à', 'nhỉ', 'nhể', 'chăng', 'sao', 'ư']
// "biết" và các chữ cùng nghĩa khi hỏi NOVA: "có biết", "rành", "hiểu", "từng nghe về", "biết gì về" … = "biết".
const BIET = /^(?:(?:bạn|nova|cậu|em|mày)\s+)?(?:có\s+)?(?:biết|rành|hiểu|nghe nói về|nghe nói|từng nghe về|từng nghe nói về|từng nghe|có nghe về|nghe về|có nghe nói về)(?:\s+(?:gì|chút gì|những gì|nhiều|được gì|tí gì))?(?:\s+(?:về|là|chuyện))?\s+(.+)$/i
const TU_HOI = /(?:^|\s)(?:gì|mấy|bao nhiêu|bao nhiu|ở đâu|đâu|thế nào|như thế nào|như nào|ra sao|tại sao|vì sao|là ai|khi nào|lúc nào|con nào|cái nào|nào)(?:\s|$)|^(?:ai|có phải|liệu)\s/i

const ESC = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const RE_TAT = VIET_TAT.map(([day, ds]) => [new RegExp(`(^|\\s)(?:${ds.map(ESC).join('|')})(?=\\s|$|[,?!.])`, 'giu'), `$1${day}`])
const RE_DUOI = new RegExp(`[,\\s]+(${DUOI_HOI.join('|')})$`, 'i')

// Trả về { gon: câu viết lại theo mẫu NOVA hiểu, loi: lõi (chữ thường, không chữ thừa), hoi, duoi, biet }.
export function rutGon(cau) {
  let s = chuan(cau)
  const dauHoi = /\?\s*$/.test(s)
  s = s.replace(/[?!.…]+\s*$/, '').trim()
  // "300 kg", "5 k" là đơn vị, không phải "không" viết tắt (chủ 23/12: "Hổ nặng 100–300 kg").
  s = s.replace(/(\d)\s*(kg|k)(?=\s|$|[,?!.])/giu, '$1 \u0001$2')
  for (const [re, thay] of RE_TAT) s = s.replace(re, thay)
  s = s.replace(/\u0001/g, '')
  // "chi" = "gì" chỉ khi đứng sau chữ khác ("làm chi"); "chi là gì" là hỏi chữ "chi" (chủ 23/12).
  s = s.replace(/(\S)\s+chi(?=\s|$|[,?!.])/giu, '$1 gì')
  for (let i = 0; i < 3; i++) { const t = s.replace(DAU, ''); if (t === s) break; s = t }
  for (let i = 0; i < 4; i++) { const t = s.replace(CUOI, ''); if (t === s) break; s = t }
  let duoi = ''
  for (let i = 0; i < 2; i++) { const m = s.match(RE_DUOI); if (!m) break; duoi ||= m[1].toLowerCase(); s = s.slice(0, m.index).trim(); for (let j = 0; j < 3; j++) { const t = s.replace(CUOI, ''); if (t === s) break; s = t } }
  s = s.replace(/(^|\s)(?:sống|nằm) ở(?=\s)/gi, '$1ở').replace(/\s+/g, ' ').trim()
  s = s.replace(/\slà (?:cái|con|thứ|loài|loại|cái thứ) gì$/i, ' là gì')
  // "gà mấy chân" = "gà có mấy chân" (nói tắt bỏ "có").
  s = s.replace(/^(?!.*\scó\s)(.+?)\s+(mấy|bao nhiêu|bao nhiu)\s+(\S+(?:\s\S+){0,2})$/i, '$1 có $2 $3')
  // "…, đúng / phải" còn lại sau khi bỏ "không / chứ": hỏi xác nhận.
  let xn = false
  const mx = s.match(/[,\s]+(?:có )?(?:đúng|phải)$/i)
  if (mx && duoi) { xn = true; s = s.slice(0, mx.index).trim() }
  const mb = s.match(BIET) || s.match(/^(.+?),?\s+(?:bạn|nova|cậu|em|mày)\s+(?:có\s+)?(?:biết|rành|hiểu|từng nghe|nghe nói)(?:\s+(?:gì|chút gì))?$/i)
  const biet = mb && !/^(?:bạn|nova|cậu|em|mày)$/i.test(mb[1]) && !/(?:^|\s)(?:đúng|phải)$/i.test(mb[1]) ? mb[1].trim() : null
  const hoi = dauHoi || !!duoi || !!biet || TU_HOI.test(s)
  const Hoa = (x) => x.replace(/^\p{Ll}/u, (c) => c.toUpperCase())
  let gon
  if (biet && hoi) gon = `Bạn có biết ${biet} không?`
  else if (xn) gon = `${Hoa(s)}, đúng không?`
  else if (duoi && duoi !== 'sao' && !TU_HOI.test(s)) gon = `${Hoa(s)} không?`
  else if (hoi) gon = `${Hoa(s)}${duoi === 'sao' ? (/\sthì$/i.test(s) ? ' sao' : ' thì sao') : ''}?`
  else gon = `${Hoa(s)}.`
  const loi = (biet ? 'biết ' + biet : s).toLowerCase().replace(/[,;:]/g, ' ').replace(/(^|\s)(?:có|cái|chiếc|con|những|các|một)(?=\s)/g, '$1').replace(/\s+/g, ' ').trim()
  return { gon, loi, hoi, duoi, biet, xn }
}
