// NOVA – con vật (chủ 23/12: "dạy nó hổ là con hổ, tất cả các loài vật").
// "hổ" = "con hổ"; "con vật / loài vật" = động vật. Áp dụng cho MỌI loài: loài trong kho (là … → động vật) và loài chỉ có trong từ điển.
import { khoa } from './ngon-ngu.js'
import { tv, TU_GHEP } from './kho.js'

const LA = new Set(['là', 'là một'])
const NGHIA_VAT = /^(?:là\s+)?(?:(?:một\s+)?(?:loài|loại|giống|con)\s+)?(?:động vật|thú|chim|cá|sâu bọ|côn trùng|bọ|bò sát|lưỡng cư|nhuyễn thể|giáp xác|nhện|rắn|khỉ|rùa|cua|tôm|ốc|ếch|ong|bướm|kiến|muỗi|ruồi)(?=[\s,.;]|$)(?!\s+(?:nhân|thể|tính|biệt|cược|vui|hộp|ướp|đóng))(?!.*(?:tưởng tượng|truyền thuyết))/i
// Từ ghép (con người, con số…) không phải "con" + tên loài.
const boCon = (x) => { const t = String(x).trim(); return TU_GHEP.has(t.toLowerCase()) ? t : t.replace(/^(?:con|loài)\s+(?!vật$)/i, '') }

// Kho biết X là động vật (đi theo "là" lên các loài cha, tối đa 8 bậc).
export function khoBietConVat(kho, x) {
  const dich = kho.khoaCua('động vật'); let lop = [kho.khoaCua(x)]; const qua = new Set(lop)
  for (let i = 0; i < 8 && lop.length; i++) {
    if (lop.includes(dich)) return true
    const sau = []
    for (const k of lop) for (const p of kho.cua(k)) if (LA.has(p.qh) && !p.dk?.length && tv(p).f > 0.5 && !qua.has(p.dt)) { qua.add(p.dt); sau.push(p.dt) }
    lop = sau
  }
  return false
}
// → { ten, tu: 'kho' | 'tu_dien', nghia } hoặc null. Từ điển: chỉ khi nghĩa danh từ đầu tiên tả một con vật.
export function conVat(kho, td, x) {
  const ten = boCon(x)
  if (!ten || /^(?:động vật|con vật|loài vật|vật)$/i.test(ten)) return null
  if (kho.biet(ten) && khoBietConVat(kho, ten)) return { ten, tu: 'kho' }
  const v = td?.[ten.toLowerCase()], d = v?.find(([l]) => l === 'N')?.[1]
  return d && NGHIA_VAT.test(d) ? { ten, tu: 'tu_dien', nghia: d } : null
}
const hoa1 = (s) => s.replace(/^\p{Ll}/u, (c) => c.toUpperCase())

// "Hổ là con hổ", "hổ có phải là con hổ không?", "hổ là con vật (phải không)?". Không phải điều mới nên không ghi vào kho.
export function traLoiConVat(kho, td, cau) {
  const s = String(cau).trim().replace(/[?.!]+$/, '').replace(/[,\s]+(?:(?:có\s+)?(?:đúng|phải)\s+(?:không|hông|ko|chứ)|đúng\s+rồi|à|hả|nhỉ|nhé|nha)$/i, '').trim()
  const m = s.match(/^(?:có\s+phải\s+)?(.+?)\s+(?:có\s+phải\s+)?(?:là|=|nghĩa\s+là|cũng\s+là)\s+(?:một\s+)?((?:con|loài)\s+.+?|động\s+vật)(?:\s+(?:không|hông|ko))?$/i)
  if (!m || /(?:^|\s)(?:không|chẳng|gì|nào|nếu|vì sao|tại sao)(?:\s|$)/i.test(m[1]) || /(?:^|\s)(?:gì|nào)(?:\s|$)/i.test(m[2])) return null
  const cv = conVat(kho, td, m[1]); if (!cv) return null
  const ly = [cv.tu === 'kho' ? `Mình đã học ${cv.ten} là động vật.` : `Theo từ điển, ${cv.ten}: ${cv.nghia}`]
  if (/^(?:con vật|loài vật|động vật)$/i.test(m[2])) return { chu: `Đúng. ${hoa1(cv.ten)} là con vật.`, tt: cv.tu === 'kho' ? 'tra_cuu' : 'tu_dien', ly_do: ly }
  const y = boCon(m[2])
  if (khoa(y) !== khoa(cv.ten) && kho.khoaCua(y) !== kho.khoaCua(cv.ten)) return null
  const chu = khoa(y) === khoa(cv.ten) ? `Đúng. ${hoa1(cv.ten)} chính là con ${cv.ten}.` : `Đúng. ${hoa1(cv.ten)} còn gọi là con ${y}.`
  return { chu, tt: cv.tu === 'kho' ? 'tra_cuu' : 'tu_dien', ly_do: [...ly, 'Với loài vật, gọi có chữ “con” hay không đều là một.'] }
}
