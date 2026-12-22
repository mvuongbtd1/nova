// NOVA – tra từ điển mở (chủ 22/12: "lấy nguồn từ từ điển").
// Dữ liệu: /tu-dien.json, rút từ Wiktionary tiếng Việt (CC BY-SA 4.0) qua dự án minhqnd/dictionary, bằng cong-cu/tu-dien.py.
// Chỉ đọc định nghĩa để trả lời "X là gì?" khi NOVA chưa có điều nào về X; không tự thành điều NOVA biết.
export const NGUON_TU_DIEN_CHU = 'Từ điển Wiktionary tiếng Việt (giấy phép CC BY-SA 4.0).'
const LOAI_TU = { N: 'danh từ', V: 'động từ', A: 'tính từ', D: 'phó từ', P: 'đại từ', M: 'số từ', E: 'giới từ', C: 'liên từ', I: 'thán từ', R: 'phó từ', X: '', S: '', O: '', Z: '' }
let TD = null, dangTai = null
export async function taiTuDien() {
  if (TD) return TD
  if (!dangTai) dangTai = (async () => {
    try { const r = await fetch(new URL('../tu-dien.json', import.meta.url)); if (r.ok) TD = await r.json() } catch (e) { /* mất mạng, chưa có bản giữ */ }
    dangTai = null
    return TD
  })()
  return dangTai
}
export function datTuDien(o) { TD = o }
// Tra một từ (bỏ "con / cái / cây…" đầu nếu không có). Trả về { tu, nghia: [{ loai, dinh_nghia }] } hoặc null.
export async function traTu(x) { return traTuTrong(await taiTuDien(), x) }
export function traTuTrong(td, x) {
  if (!td) return null
  const w = String(x || '').toLowerCase().replace(/[.?!,]+$/, '').replace(/\s+/g, ' ').trim()
  for (const t of [w, w.replace(/^(?:con|cái|chiếc|cây|quả|trái|hoa|loài|người)\s+/, ''), w.replace(/-/g, ' ')]) {
    const v = td[t]; if (v && v.length) return { tu: t, nghia: v.map(([l, d]) => ({ loai: LOAI_TU[l] ?? '', dinh_nghia: d })) }
  }
  return null
}
// Câu trả lời ngắn: "Theo từ điển, gà (danh từ): loài chim nuôi …"
export function noiTuDien(t) {
  const n = t.nghia[0], d = n.dinh_nghia.replace(/^là\s+/i, '').replace(/^\p{Lu}/u, (c) => c.toLowerCase()).replace(/[.;]?$/, '.')
  return { chu: `Theo từ điển, “${t.tu}”${n.loai ? ` (${n.loai})` : ''}: ${d}`, tt: 'tu_dien',
    ly_do: [...t.nghia.slice(1).map((m) => `Nghĩa khác${m.loai ? ` (${m.loai})` : ''}: ${m.dinh_nghia}`), 'Nguồn: ' + NGUON_TU_DIEN_CHU, 'Đây là nghĩa của từ, chưa phải điều mình đã học. Thầy dạy thêm thì mình mới biết chắc.'] }
}
