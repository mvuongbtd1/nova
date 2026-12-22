// NOVA – suy luận theo GIẢ THIẾT (chủ 22/12: "Nếu một chiếc xe có 6 bánh, vậy 4 chiếc xe có mấy bánh?",
// "Nếu A lớn hơn B và B lớn hơn C thì A có lớn hơn C không?" – làm hết 5 hướng).
//  (1) "Nếu / giả sử P (và Q…) thì / vậy … ?": P, Q là điều TẠM TIN (lớp tạm), trả lời xong là quên, không ghi vào kho.
//  (2) Tên tạm A, B, C, X, Tom… chỉ sống trong câu hỏi đó.
//  (3) Bắc cầu so sánh (lớn / nhỏ, cao / thấp, nặng / nhẹ…), tam đoạn luận ("mọi chim đều có cánh, X là chim"), phủ định
//      ("không con cá nào có chân"), xếp thứ tự ("ai cao nhất"), đếm theo giả thiết.
//  (4) Không suy ra được thì nói "chưa biết được", không đoán.
//  (5) Giả thiết trái điều NOVA biết → vẫn trả lời theo giả thiết, kèm một dòng "thật ra…".
import { LopTam, hoi, demCua, NGAN_SACH } from './suy-luan.js'
import { phanTich, tenFn, hoa, docDem } from './ngon-ngu.js'
import { chuanHoi } from './hoi-tu-nhien.js'
import { suyDem } from './suy-dem.js'

// Tính từ so sánh: chữ → [chiều, tên gốc]. Cặp trái nghĩa cùng một trục (A cao hơn B = B thấp hơn A).
const TRUC = [['lớn', 'nhỏ'], ['to', 'bé'], ['cao', 'thấp'], ['nặng', 'nhẹ'], ['già', 'trẻ'], ['lớn tuổi', 'nhỏ tuổi'], ['nhanh', 'chậm'], ['dài', 'ngắn'],
  ['nhiều', 'ít'], ['giàu', 'nghèo'], ['mạnh', 'yếu'], ['xa', 'gần'], ['rộng', 'hẹp'], ['dày', 'mỏng'], ['nóng', 'lạnh'], ['đắt', 'rẻ'], ['giỏi', 'kém'], ['sớm', 'muộn'], ['xinh', 'xấu'], ['khỏe', 'yếu ớt']]
const TU = new Map()
TRUC.forEach(([a, b], i) => { TU.set(a, { i, d: 1 }); TU.set(b, { i, d: -1 }) })
const TINH = [...TU.keys()].sort((a, b) => b.length - a.length).map((x) => x.replace(/ /g, '\\s+')).join('|')
const ns = () => ({ ...NGAN_SACH, con: NGAN_SACH.buoc, het: Date.now() + NGAN_SACH.ms, can: false })
const gon = (x) => String(x).trim().replace(/^(?:con|cái|chiếc|bạn|anh|chị|em|bé|ông|bà)\s+(?=\S)/i, '').trim()

// "A lớn hơn B", "A cao hơn B": cạnh so sánh.
function docSoSanh(c) {
  const m = c.match(new RegExp(`^(.+?)\\s+(?:thì\\s+)?(${TINH})\\s+hơn\\s+(.+)$`, 'iu'))
  if (!m) return null
  const t = TU.get(m[2].toLowerCase().replace(/\s+/g, ' ')), a = gon(m[1]), b = gon(m[3])
  return t && a && b && !/\s(?:có|là)$/i.test(a) ? (t.d > 0 ? { i: t.i, lon: a, be: b } : { i: t.i, lon: b, be: a }) : null
}
// Một vế giả thiết → điều để thêm vào lớp tạm.
function docVe(c0, biet) {
  let c = c0.trim().replace(/^(?:rằng|là)\s+/i, '').replace(/[.]+$/, '')
  const ss = docSoSanh(c)
  if (ss) return { ss, chu: c }
  // "một chiếc xe có 6 bánh", "mỗi con nhện có 8 chân" → "xe có 6 bánh".
  c = c.replace(/^(?:mỗi|1|một)\s+(?:(?:con|cái|chiếc|quả|người|bạn)\s+)?(?=\S)/i, '')
  // "mọi chim đều có cánh", "tất cả các loài chim đều…", "chim nào cũng có cánh".
  c = c.replace(/^(?:mọi|tất\s+cả|hết\s+thảy)\s+(?:các\s+|những\s+)?(?:(?:con|loài|cái|người)\s+)?/i, '').replace(/\s+(?:đều|cũng)\s+/i, ' ')
    .replace(/^(.+?)\s+nào\s+cũng\s+/i, '$1 ')
  // "không con cá nào có chân", "không có con cá nào biết bay" → "cá không có chân".
  const k = c.match(/^không\s+(?:có\s+)?(?:(?:con|cái|loài|người|ai)\s+)?(.+?)\s+nào\s+(.+)$/i)
  if (k) c = /^(?:có|là)\s/i.test(k[2]) ? `${k[1]} không ${k[2]}` : `${k[1]} không ${k[2]}`
  const p = phanTich(c.replace(/^\p{Ll}/u, (x) => x.toUpperCase()) + '.', biet)
  return p.kieu === 'day' && p.ve && !p.dk?.length ? { ve: p.ve, chu: c } : null
}
function tachVe(s, biet) {
  // Tách theo dấu phẩy / chấm phẩy / "và"; vế không đọc được thì ghép lại với vế sau ("A và B là bạn").
  const tho = s.split(/\s*[,;]\s*|\s+và\s+/i).map((x) => x.trim()).filter(Boolean)
  const ra = []
  for (let i = 0; i < tho.length; i++) {
    let v = docVe(tho[i], biet), ghep = tho[i]
    for (let j = i + 1; !v && j < tho.length; j++) { ghep += ' và ' + tho[j]; v = docVe(ghep, biet); if (v) i = j }
    if (!v) return null
    ra.push(v)
  }
  return ra
}

// So sánh: đồ thị lớn → bé theo từng trục.
function soSanh(ds, q) {
  const doThi = new Map()
  for (const { ss } of ds) if (ss) { const g = doThi.get(ss.i) || new Map(); if (!g.has(ss.lon)) g.set(ss.lon, new Set()); g.get(ss.lon).add(ss.be); if (!g.has(ss.be)) g.set(ss.be, new Set()); doThi.set(ss.i, g) }
  if (!doThi.size) return null
  const K = (x) => x.toLowerCase()
  const toi = (g, a, b) => { // đường a > … > b
    const hang = [[a]], thay = new Set([K(a)])
    while (hang.length) { const d = hang.shift(), u = d.at(-1); for (const v of g.get(u) || []) { if (K(v) === K(b)) return [...d, v]; if (!thay.has(K(v))) { thay.add(K(v)); hang.push([...d, v]) } } }
    return null
  }
  const tim = (g, x) => [...g.keys()].find((k) => K(k) === K(gon(x)))
  const s = q.replace(/[?.!]+$/, '').trim()
  // "A có lớn hơn C không", "A lớn hơn C không / phải không / đúng không", "có phải A lớn hơn C không".
  let m = s.match(new RegExp(`^(?:có\\s+phải\\s+(?:là\\s+)?)?(.+?)\\s+(?:có\\s+)?(${TINH})\\s+hơn\\s+(.+?)(?:\\s+(?:không|chăng|phải\\s+không|đúng\\s+không|hông|ko))?$`, 'iu'))
  if (m) {
    const t = TU.get(m[2].toLowerCase().replace(/\s+/g, ' ')), g = doThi.get(t.i)
    if (!g) return null
    const a = tim(g, m[1]), b = tim(g, m[3]), tu = m[2].toLowerCase()
    if (!a || !b) return { chu: `Chưa biết được: giả thiết không nói gì về ${!a ? gon(m[1]) : gon(m[3])}.`, tt: 'chua_biet', ly_do: [] }
    const [lon, be] = t.d > 0 ? [a, b] : [b, a]
    const xuoi = toi(g, lon, be), nguoc = toi(g, be, lon)
    const trai = TRUC[t.i][t.d > 0 ? 0 : 1]
    const noi = (d) => d.map((x, i) => (i ? ` ${TRUC[t.i][0]} hơn ${x}` : x)).join(',').replace(/,/g, ',')
    if (xuoi && !nguoc) return { chu: `Có. ${hoa(a)} ${tu} hơn ${b}.\n• Vì ${chuoi(xuoi, TRUC[t.i][0])}${xuoi.length > 2 ? ` (bắc cầu)` : ''}.`, tt: 'da_xac_minh', ly_do: [`Theo giả thiết: ${chuoi(xuoi, TRUC[t.i][0])}.`] }
    if (nguoc && !xuoi) return { chu: `Không. ${hoa(a)} không ${tu} hơn ${b}, mà ngược lại.\n• Vì ${chuoi(nguoc, TRUC[t.i][0])}.`, tt: 'da_xac_minh', ly_do: [] }
    if (xuoi && nguoc) return { chu: `Giả thiết tự mâu thuẫn: vừa ${chuoi(xuoi, TRUC[t.i][0])}, vừa ${chuoi(nguoc, TRUC[t.i][0])}.`, tt: 'chua_chac', ly_do: [] }
    void trai; void noi
    return { chu: `Chưa biết được. Giả thiết không đủ để so ${a} với ${b}: không có chuỗi so sánh nào nối hai bên.`, tt: 'chua_biet', ly_do: ['Biết lúc nào không suy ra được cũng là suy luận: mình không đoán.'] }
  }
  // "ai cao nhất", "con nào nhỏ nhất", "cái gì nặng nhất", "trong A, B, C ai lớn nhất".
  m = s.match(new RegExp(`^(?:trong\\s+.+?\\s*,?\\s+)?(?:ai|người\\s+nào|con\\s+nào|con\\s+gì|cái\\s+nào|cái\\s+gì|vật\\s+nào|bạn\\s+nào|bé\\s+nào|chữ\\s+nào|số\\s+nào)\\s+(?:là\\s+)?(?:người\\s+)?(${TINH})\\s+nhất$`, 'iu'))
  if (m) {
    const t = TU.get(m[1].toLowerCase().replace(/\s+/g, ' ')), g = doThi.get(t?.i)
    if (!g) return null
    const nut = [...g.keys()]
    const dau = nut.filter((x) => nut.every((y) => y === x || (t.d > 0 ? toi(g, x, y) : toi(g, y, x))))
    if (dau.length === 1) {
      const thuTu = [...nut].sort((x, y) => (toi(g, x, y) ? -1 : toi(g, y, x) ? 1 : 0))
      const du = thuTu.every((x, i) => i === 0 || toi(g, thuTu[i - 1], x))
      return { chu: `${hoa(dau[0])} ${m[1]} nhất.${du ? `\n• Thứ tự từ ${TRUC[t.i][0]} đến ${TRUC[t.i][1]}: ${thuTu.join(' > ')}.` : ''}`, tt: 'da_xac_minh', ly_do: [] }
    }
    return { chu: `Chưa biết được ai ${m[1]} nhất: giả thiết chưa so đủ mọi người với nhau.`, tt: 'chua_biet', ly_do: [] }
  }
  return null
}
const chuoi = (d, tu) => d.map((x, i) => (i ? `${d[i - 1]} ${tu} hơn ${x}` : '')).filter(Boolean).join(', ')

export function giaThiet(kho, cau) {
  const s0 = String(cau || '').normalize('NFC').replace(/\s+/g, ' ').trim()
  const m = s0.match(/^(?:(?:nova|bạn)\s+ơi,?\s+)?(?:cho\s+(?:mình|tôi|em)\s+hỏi,?\s+)?(?:nếu\s+như|nếu|giả\s+sử|giả\s+dụ|cho\s+rằng|biết\s+rằng|cho\s+biết)\s+(.+?)\s*[,.;]?\s+(?:thì|vậy\s+thì|vậy|hỏi|khi\s+đó|lúc\s+đó|thế\s+thì)\s+(.+)$/i)
  if (!m) return null
  const biet = (t) => kho.biet(t)
  const ve = tachVe(m[1], biet)
  if (!ve || !ve.length) return null
  let q = m[2].trim().replace(/^(?:liệu|thử\s+hỏi)\s+/i, '')
  if (!/[?]$/.test(q) && !/(?:không|chưa|mấy|bao\s+nhiêu|gì|nào|ai|đâu|nhất)$/i.test(q.replace(/[.!]+$/, ''))) q += '?'
  const tien = `(Theo giả thiết: ${ve.map((v) => v.chu).join('; ')})\n`
  // So sánh / xếp thứ tự.
  const ss = soSanh(ve, q)
  if (ss) return { ...ss, chu: tien + ss.chu }
  // Điều khác: thêm vào lớp tạm rồi hỏi.
  const L = new LopTam(kho), K = (x) => kho.khoaCua(x), tenTam = new Map()
  L.ten = (k) => tenTam.get(k) || kho.ten(k)
  const tam = new Set()
  for (const v of ve) {
    if (!v.ve) continue
    const t = { ct: K(v.ve.ct), qh: v.ve.qh, dt: K(v.ve.dt) }
    for (const [k, x] of [[t.ct, v.ve.ct], [t.dt, v.ve.dt]]) if (!kho.biet(x)) { let n = String(x).trim(); if (x === v.ve.ct && /^\p{Ll}/u.test(v.chu)) n = n.replace(/^\p{Lu}/u, (c) => c.toLowerCase()); tenTam.set(k, n); tam.add(k) }
    // Giả thiết thay điều cũ cùng loại: "xe có 6 bánh" tắt "xe có 4 bánh" đã biết.
    const d = docDem(String(v.ve.dt))
    if (d?.n != null) for (const p of kho.cua(t.ct)) { const e = docDem(String(p.dt)); if (p.qh === 'có' && e && e.dv === d.dv) L.tat.add(p.id) }
    const md = L.themMd(t, v.ve.phu ? { d: 0, t: 9 } : { d: 9, t: 9 }, [{ k: 'gia_thiet' }]); md.tt = 'da_xac_minh'
  }
  const q2 = chuanHoi(q)
  let r = suyDem(L, q2)
  if (!r) {
    const p = phanTich(q2, (t) => L.cua(K(t)).length > 0 || kho.biet(t))
    if (['co_khong', 'dem', 'la_gi', 'o_dau', 'so_dem', 'tim_dem', 'co_biet'].includes(p.kieu)) r = hoi(L, p)
  }
  if (!r || r.tt === 'chua_hieu') return { chu: tien + 'Mình hiểu giả thiết nhưng chưa hiểu câu hỏi phía sau. Bạn hỏi gọn hơn giúp mình nhé.', tt: 'chua_hieu', ly_do: [] }
  let chu = r.chu
  // Suy từ giả thiết về vật tạm (X, Tom…): suy diễn chắc chắn, không "có lẽ".
  const pq = phanTich(q2, () => false), ctQ = K(String(pq.ve?.ct || pq.ct || '').replace(/\s+có$/, ''))
  if (tam.has(ctQ)) chu = chu.replace(/^(?:Có lẽ|Mình đoán) (có|không)[:.,]\s*/i, (x, a) => hoa(a) + '. ').replace(/^Có lẽ\s+/i, '').replace(/\s*\((?:rất chắc|khá chắc|chưa chắc|yếu)[^)]*\)/g, '').replace(/^\p{Ll}/u, (x) => x.toUpperCase())
  if (r.tt === 'chua_biet' || r.chua_biet) chu = `Chưa biết được: giả thiết và những gì mình biết chưa đủ để kết luận.\n(${r.chu})`
  // (5) Giả thiết trái điều đã biết.
  const that = []
  for (const v of ve) {
    if (!v.ve) continue
    const d = docDem(String(v.ve.dt))
    if (d?.n != null) { const k = demCua(kho, K(v.ve.ct), d.dv, ns()); if (k && k.n !== d.n) that.push(`${hoa(tenFn(kho)(K(v.ve.ct)))} có ${k.n} ${d.dv}`) }
  }
  if (that.length) chu += `\n(Đây là theo giả thiết của bạn. Thật ra theo những gì mình biết: ${that.join('; ')}.)`
  return { ...r, chu: tien + chu, ly_do: [...(r.ly_do || []), 'Giả thiết chỉ dùng cho câu hỏi này, mình không ghi nhớ.'] }
}
