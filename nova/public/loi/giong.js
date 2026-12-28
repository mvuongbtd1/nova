// NOVA – phân biệt các giống / loại trong một loài (chủ 28/12: "dạy nova phân biệt các loại gà, trâu, chó, mèo…").
// "Gà nào có chân to?", "Giống chó nào có xoáy lưng?" → các con thuộc loài đó (2 bậc) có điều khớp.
// "Con gà có da đen và xương đen là gà gì?" → con khớp nhiều điều nhất (khớp một phần thì nói "có thể").
import { tv } from './kho.js'

const QH = '(có|ở|sống ở|dùng để|được dùng để|được nuôi để|nuôi để|ăn|biết)'
export const NAO_RE = new RegExp(`^(?:con |giống |loại |loài |những con |những giống )?(.+?) nào (?:thì )?${QH} (.+)$`, 'i')
export const GI_RE = new RegExp(`^(?:một |cái )?(?:con |giống )?(.+?) (?:mà )?${QH} (.+?) (?:thì )?là (?:con |giống |loại |loài )?(?:(.+?) )?(?:gì|nào)(?: vậy| thế| nhỉ| ạ)?$`, 'i')
const dung = (p) => p && p.tt !== 'bi_bac_bo' && tv(p).f > 0.5 && !p.dk?.length
const LA = new Set(['là', 'là một'])
const thuong = (x) => String(x).toLowerCase().normalize('NFC').replace(/\s+/g, ' ').trim()
const hoa = (s) => s.replace(/^\p{Ll}/u, (c) => c.toUpperCase())

function conCua(kho, K, bac = 2) {
  const ra = new Set(), hang = [[K, 0]]
  while (hang.length) {
    const [x, b] = hang.shift()
    if (b >= bac) continue
    for (const p of kho.toi(x)) if (LA.has(p.qh) && dung(p) && !ra.has(p.ct) && p.ct !== K) { ra.add(p.ct); hang.push([p.ct, b + 1]) }
  }
  return [...ra]
}
const chuQh = (q) => (/dùng để|nuôi để/.test(q) ? 'dùng để' : q === 'sống ở' ? 'ở' : q === 'biết' ? 'có' : q)
// Một điều của con c có khớp đặc điểm {qh, chu} không.
function khop(kho, c, d) {
  for (const p of kho.cua(c)) {
    if (!dung(p)) continue
    const q = p.qh === 'thức ăn' ? 'ăn' : p.qh
    if (q !== d.qh && !(d.qh === 'có' && q === 'có bộ phận')) continue
    const t = thuong(kho.ten(p.dt))
    if (t === d.chu || t.includes(d.chu) || (d.chu.includes(t) && t.length >= 3)) return `${p.qh === 'thức ăn' ? 'ăn' : p.qh} ${kho.ten(p.dt)}`
  }
  return null
}
function tach(qh, chu) {
  const q = chuQh(thuong(qh))
  return thuong(chu).split(/\s*(?:,|\svà\s|\svới\s|\scòn\s)\s*/).map((x) => x.replace(/^(?:có|lại có|thì có)\s+/, '').trim()).filter(Boolean).map((x) => ({ qh: q, chu: x }))
}

export function timTheoDacDiem(kho, cau) {
  const s = thuong(String(cau || '').replace(/[?!.]+\s*$/, ''))
  let loai, ds, hoiGi = false, m
  if ((m = s.match(GI_RE)) && (!m[4] || thuong(m[4]) === thuong(m[1]) || m[1].endsWith(' ' + thuong(m[4])) || m[1] === thuong(m[4]))) { loai = m[1]; ds = tach(m[2], m[3]); hoiGi = true }
  else if ((m = s.match(NAO_RE))) { loai = m[1]; ds = tach(m[2], m[3]) }
  else return null
  if (/^(?:con|cái|loài|thứ|vật|ai|cây|quả|người)$/.test(loai) || /\d/.test(s) || /\smấy\s|bao nhiêu|nhất$|hơn$/.test(s)) return null
  if (!kho.biet(loai) || !ds.length || ds.length > 5) return null
  const K = kho.khoaCua(loai), con = conCua(kho, K)
  if (!con.length) return null
  const diem = con.map((c) => { const k = ds.map((d) => khop(kho, c, d)); return { c, n: k.filter(Boolean).length, k: k.filter(Boolean) } }).filter((x) => x.n).sort((a, b) => b.n - a.n)
  const L = kho.ten(K), dtx = ds.map((d) => `${d.qh} ${d.chu}`).join(', ')
  if (!diem.length) return { chu: `Mình chưa biết ${L} nào ${dtx}. Mình biết ${con.length} loại ${L}: ${con.slice(0, 8).map((c) => kho.ten(c)).join(', ')}${con.length > 8 ? '…' : ''}.`, tt: 'chua_biet', ly_do: [] }
  const top = diem.filter((x) => x.n === diem[0].n), du = diem[0].n === ds.length
  const ten = (x) => kho.ten(x.c)
  if (hoiGi) {
    const dau = du ? (top.length === 1 ? `Đó là ${ten(top[0])}` : `Có thể là ${top.slice(0, 4).map(ten).join(' hoặc ')}`) : `Có thể là ${top.slice(0, 3).map(ten).join(' hoặc ')} (mới khớp ${diem[0].n}/${ds.length} điều)`
    return { chu: `${dau}: ${top.slice(0, 3).map((x) => `${ten(x)} ${x.k.join(', ')}`).join('; ')}.`, tt: 'tra_cuu', ly_do: top.slice(0, 3).flatMap((x) => x.k.map((y) => `${ten(x)} ${y}`)) }
  }
  const ok = diem.filter((x) => x.n === ds.length)
  if (!ok.length) return { chu: `Chưa có ${L} nào ${dtx} cùng lúc. Gần nhất: ${top.slice(0, 3).map((x) => `${ten(x)} (${x.k.join(', ')})`).join('; ')}.`, tt: 'tra_cuu', ly_do: [] }
  return { chu: `${hoa(L)} ${dtx}: ${ok.slice(0, 8).map(ten).join(', ')}${ok.length > 8 ? ` và ${ok.length - 8} loại khác` : ''}.`, tt: 'tra_cuu', ly_do: ok.slice(0, 6).flatMap((x) => x.k.map((y) => `${ten(x)} ${y}`)) }
}
