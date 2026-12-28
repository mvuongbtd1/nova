// Lọc câu thầy viết: phải đúng tiếng Việt có kiểm soát của NOVA (dùng chính bộ hiểu câu của NOVA).
import { phanTich, chuan, khoa } from '../../nova/public/loi/ngon-ngu.js'

const DO_DAI = (s) => String(s || '').trim().split(/\s+/).length
// Từ rào đón: câu kiểu "thường / có thể / một số" không phải sự thật chung, NOVA sẽ hiểu sai.
const RAO = /(^|\s)(có thể|thường|đôi khi|một số|nhiều|ít khi|hầu hết|phần lớn|rất|khá|hơi|có lẽ|khoảng|chừng)(\s|$)/i
const DONG_TU_CT = /(^|\s)(sống|thở|ăn|uống|bơi|chạy|mọc|di cư|làm|được|đã|đang|sẽ)$/i

export function sua(c) {
  return chuan(c).replace(/^[-•*\d.)\s]+/, '').replace(/ sống ở /gi, ' ở ').replace(/ nằm ở /gi, ' ở ').replace(/ là một (?:loài|loại|giống|con) /i, ' là ').replace(/ là một (động vật|thực vật|sinh vật|vật)(?=[.]?$)/i, ' là $1').replace(/[.。]*$/, '.')
}
function veHop(v) {
  if (!v || !v.ct || !v.dt) return false
  // Câu lý do "X V … để Y" (trả lời "vì sao", chủ 28/12) được dài hơn.
  if (DO_DAI(v.ct) > (v.qh === 'gây ra' ? 7 : 4) || DO_DAI(v.dt) > (/\s(?:để|nhằm)\s/.test(' ' + v.dt + ' ') ? 9 : 5)) return false
  // Chủ ngữ là chính động từ một chữ ("Chạy là di chuyển nhanh", "Ăn trái với nhịn") thì được; "Cá sống", "Chim bay" thì không.
  if (v.qh !== 'gây ra' && DO_DAI(v.ct) > 1 && DONG_TU_CT.test(v.ct)) return false
  // "Bò sát bò.": tính chất chỉ là chữ lặp trong tên.
  if (v.xp && v.ct.toLowerCase().split(' ').includes(v.dt.toLowerCase())) return false
  if (/[,;:"“”()]/.test(v.ct + v.dt) && !v.qh.startsWith('cách ')) return false
  return true
}
// Trả về câu đã sửa nếu hợp lệ, null nếu bỏ.
export function hopLe(c) {
  const s = sua(c)
  if (s.length < 6 || s.length > 120 || /\?/.test(s) || RAO.test(s)) return null
  const pt = phanTich(s, () => false)
  // Bỏ: tên cụt một chữ ("Anh trai còn gọi là anh"), tên có ngoặc kép / dấu phẩy / "Từ …" (từ ngữ pháp, để cho từ đồng nghĩa): làm mất chữ phân biệt, gộp nhầm (nước Anh → anh trai).
  if (pt.kieu === 'ten_khac') return DO_DAI(pt.chinh) <= 6 && DO_DAI(pt.phu) <= 6 && khoa(pt.chinh) !== khoa(pt.phu) && !(DO_DAI(pt.phu) === 1 && khoa(pt.chinh).startsWith(khoa(pt.phu) + ' ')) && !/["“”,]/.test(pt.chinh + pt.phu) && !/^từ\s/i.test(pt.chinh) ? s : null
  if (pt.kieu !== 'day' || pt.loai === 'phuong_phap') return null
  if (!veHop(pt.ve) || !(pt.dk || []).every(veHop) || !(pt.them || []).every(veHop)) return null
  return s
}
export const maCau = (s) => { const t = khoa(s).replace(/[.!]+$/, ''); let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0 } return h.toString(36) }

// Câu trả lời có khớp câu hỏi không (theo nghĩa: cùng chủ thể, đúng điều được hỏi).
export function traLoiCho(hoi, cau) {
  const q = phanTich(hoi, () => false), a = phanTich(cau, () => false)
  if (a.kieu !== 'day' || a.dk) return false
  const v = a.ve, K = (x) => khoa(x || '')
  // "Vì sao X V?": đáp "Y gây ra X V" (viết "X V vì Y") hoặc "X V … để Y".
  if (q.kieu === 'vi_sao' && q.ve) {
    const g = (x) => K(x).split(' ').filter((w) => w && !['vào', 'hay', 'lại', 'thường', 'được', 'con', 'cái'].includes(w)).join(' ')
    const viec = g(`${q.ve.ct} ${q.ve.xp ? q.ve.dt : q.ve.qh + ' ' + q.ve.dt}`)
    if (v.qh === 'gây ra') return !!viec && (g(v.dt).startsWith(viec) || viec.startsWith(g(v.dt)))
    return K(v.ct) === K(q.ve.ct) && /\s(?:để|nhằm)\s/.test(' ' + v.dt + ' ') && g(`${v.ct} ${v.dt}`).startsWith(viec)
  }
  const ct = q.ve ? q.ve.ct : q.ct
  if (!ct || K(v.ct) !== K(ct)) return false
  if (q.kieu === 'co_khong') return K(v.dt) === K(q.ve.dt) || (q.ve.qh === 'là' && v.qh.startsWith('là'))
  if (q.kieu === 'thuoc_tinh') return v.qh === q.qh
  if (q.kieu === 'o_dau') return v.qh === 'ở'
  if (q.kieu === 'la_gi') return v.qh === 'là' || v.qh === 'là một'
  return false
}
