// NOVA – LƯỚI TỪ (chủ 29/12: "nạp thêm từ điển và tạo mối liên hệ giữa các từ").
// Dữ liệu: /luoi-tu.json, dựng bằng cong-cu/luoi-tu.py từ Wiktionary tiếng Việt (+ ConceptNet), CC BY-SA 4.0.
// { từ: { l: [thuộc loại], c: [loại con], d: [đồng nghĩa], t: [trái nghĩa], g: [liên quan], n: [chữ trong nghĩa] } }
// Lưới từ KHÔNG phải điều NOVA biết: chỉ dùng để hiểu từ lạ (mượn loại / từ đồng nghĩa đã biết) và để xem; luôn ghi "theo lưới từ".
let LT = null, dangTai = null
export async function taiLuoi() {
  if (LT) return LT
  if (!dangTai) dangTai = (async () => {
    try { const r = await fetch(new URL('../luoi-tu.json', import.meta.url)); if (r.ok) LT = await r.json() } catch (e) { /* mất mạng, chưa có bản giữ */ }
    dangTai = null
    return LT
  })()
  return dangTai
}
export function datLuoi(o) { LT = o }
export const TEN_MOI = { l: 'Thuộc loại', c: 'Loại con', d: 'Đồng nghĩa', t: 'Trái nghĩa', g: 'Liên quan', n: 'Trong nghĩa có' }
const DAU = /^(?:con|cái|chiếc|cây|quả|trái|hoa|loài|loại|giống|chú|bé)\s+/i
// Mục của một từ (thử bỏ chữ đầu "con / cái / cây…").
export function mucCua(lt, tu) {
  if (!lt) return null
  const x = String(tu || '').toLowerCase().replace(/\s+/g, ' ').trim()
  if (lt[x]) return { tu: x, o: lt[x] }
  const y = x.replace(DAU, '')
  return y !== x && lt[y] ? { tu: y, o: lt[y] } : null
}
// Tìm từ NOVA đã biết đứng thay cho từ lạ: đồng nghĩa (đúng một từ đã biết) trước, rồi leo loại tối đa 3 bậc.
export function thayBang(lt, tu, biet) {
  const m = mucCua(lt, tu)
  if (!m) return null
  const dn = (m.o.d || []).filter((w) => biet(w))
  if (dn.length === 1) return { thay: dn[0], cach: 'dong', chuoi: [m.tu, dn[0]] }
  let tang = [[m.tu]]
  const da = new Set([m.tu])
  for (let b = 0; b < 3; b++) {
    const sau = []
    for (const ch of tang) for (const l of (lt[ch[ch.length - 1]]?.l || [])) {
      if (da.has(l)) continue
      da.add(l)
      if (biet(l)) return { thay: l, cach: 'loai', chuoi: [...ch, l] }
      sau.push([...ch, l])
    }
    tang = sau
  }
  return null
}
// Câu nói về lưới của một từ. chi: chỉ vài nhóm (vd ['d'] khi hỏi đồng nghĩa).
export function noiLuoi(lt, tu, chi) {
  const m = mucCua(lt, tu)
  if (!m) return null
  const nhom = (chi || ['l', 'c', 'd', 't', 'g', 'n']).filter((k) => m.o[k] && m.o[k].length)
  if (!nhom.length) return null
  return {
    chu: `Lưới từ của “${m.tu}” (rút từ từ điển, chưa kiểm chứng):\n` + nhom.map((k) => `• ${TEN_MOI[k]}: ${m.o[k].slice(0, 10).join(', ')}`).join('\n'),
    luoi: { tu: m.tu, nhom: Object.fromEntries(nhom.map((k) => [k, m.o[k].slice(0, 10)])) },
  }
}
