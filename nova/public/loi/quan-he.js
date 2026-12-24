// NOVA – bộ máy quan hệ tri thức (chủ 23/12: "Knowledge Relationship Engine", "6 phần luôn").
// Không phải kho mới: mọi điều vẫn là câu ba phần trong Kho. Ở đây là:
//   1. BANG_QH: bảng tính chất của từng quan hệ (bắc cầu, đối xứng, nghịch đảo, kế thừa, cách nói hai chiều).
//      Thêm quan hệ mới chỉ cần thêm một dòng.
//   2. Hỏi ngược: "chuột bị con gì bắt?", "bánh xe là bộ phận của cái gì?", "Pa-ri là thủ đô của nước nào?".
//   3. Đường nối hai thứ: "hổ và mèo liên quan thế nào?", "mưa với lũ có quan hệ gì?".
//   4. Chuỗi nhân quả nhiều bước: "bão dẫn đến gì?", "nguyên nhân gây ra lũ?", "vì sao mưa lớn gây ngập?".
//   5. Bộ phận – tổng thể hai chiều: "xe đạp có những bộ phận gì?", "bàn đạp là bộ phận của cái gì?".
//   6. mangLuoi: các nút nối với một vật, cho trang xem mạng lưới (app.js, thẻ Kho).
import { tv } from './kho.js'
import { hoSo, chaCua, cotCua } from './ho-so.js'

const dung = (p) => tv(p).f > 0.5
const hoa = (s) => String(s || '').replace(/^\p{Ll}/u, (c) => c.toUpperCase())
const ten = (D, k) => (D.ten ? D.ten(k) : D.lay('kn:' + k)?.ten) || k
const khoa = (D, t) => (D.khoaCua ? D.khoaCua(t) : t)

// ---------- 1. bảng tính chất quan hệ ----------
// bac_cau: A r B, B r C → A r C. doi_xung: A r B → B r A. nghich: tên quan hệ chiều ngược (B nghich A).
// xuoi / nguoc: cách nói ("{a}", "{b}"). ke_thua: loại con nhận theo loại cha. bo_phan: quan hệ bộ phận – tổng thể.
export const BANG_QH = {
  'là':          { bac_cau: true, nghich: 'gồm', xuoi: '{a} là {b}', nguoc: '{b} gồm {a}' },
  'là một':      { bac_cau: true, nghich: 'gồm', xuoi: '{a} là {b}', nguoc: '{b} gồm {a}' },
  'ở':           { bac_cau: true, nghich: 'có', xuoi: '{a} ở {b}', nguoc: '{b} có {a}' },
  'một số không': { xuoi: 'không phải {a} nào cũng {b}', nguoc: 'không phải {a} nào cũng {b}' },
  'lớn hơn':     { bac_cau: true, nghich: 'nhỏ hơn', xuoi: '{a} lớn hơn {b}', nguoc: '{b} nhỏ hơn {a}' },
  'nhỏ hơn':     { bac_cau: true, nghich: 'lớn hơn', xuoi: '{a} nhỏ hơn {b}', nguoc: '{b} lớn hơn {a}' },
  'trước':       { bac_cau: true, nghich: 'sau', xuoi: '{a} trước {b}', nguoc: '{b} sau {a}' },
  'sau':         { bac_cau: true, nghich: 'trước', xuoi: '{a} sau {b}', nguoc: '{b} trước {a}' },
  'gây ra':      { bac_cau: true, nhan_qua: true, nghich: 'do', xuoi: '{a} gây ra {b}', nguoc: '{b} do {a} gây ra' },
  'giống':       { doi_xung: true, xuoi: '{a} giống {b}', nguoc: '{b} giống {a}' },
  'trái với':    { doi_xung: true, xuoi: '{a} trái với {b}', nguoc: '{b} trái với {a}' },
  'có bộ phận':  { ke_thua: true, bo_phan: true, nghich: 'là bộ phận của', xuoi: '{a} có {b}', nguoc: '{b} là bộ phận của {a}' },
  'thủ đô':      { nghich: 'là thủ đô của', xuoi: 'thủ đô của {a} là {b}', nguoc: '{b} là thủ đô của {a}' },
  'họ':          { nghich: 'gồm', xuoi: '{a} thuộc họ {b}', nguoc: 'họ {b} gồm {a}' },
  'thức ăn':     { nghich: 'bị ăn bởi', an: true, xuoi: '{a} ăn {b}', nguoc: '{b} bị {a} ăn' },
  'dùng để':     { nghich: 'được làm bằng', xuoi: '{a} dùng để {b}', nguoc: 'muốn {b} thì dùng {a}' },
  'làm bằng':    { nghich: 'dùng làm', xuoi: '{a} làm bằng {b}', nguoc: '{b} dùng làm {a}' },
  'chất liệu':   { nghich: 'dùng làm', xuoi: '{a} làm bằng {b}', nguoc: '{b} dùng làm {a}' },
  'màu':         { xuoi: '{a} màu {b}', nguoc: '{a} màu {b}' },
  'cần':         { nghich: 'cần cho', xuoi: '{a} cần {b}', nguoc: '{b} cần cho {a}' },
  'cung cấp':    { nghich: 'lấy từ', xuoi: '{a} cung cấp {b}', nguoc: '{b} lấy từ {a}' },
  'có':          { ke_thua: true, xuoi: '{a} có {b}', nguoc: '{b} có ở {a}' },
  'nên':         { xuoi: 'khi {a} thì nên {b}', nguoc: 'nên {b} khi {a}' },
}
// Động từ ăn / bắt / săn đứng sau "có" ("Mèo có bắt chuột", "Bò có ăn cỏ") → quan hệ ăn – bị ăn.
const DT_AN = /^(?:biết |hay |thường )?(ăn|bắt|săn|vồ|rỉa|mổ|gặm|hút máu)\s+(.+)$/
// "Lúa có cần nước", "Mưa có cung cấp nước" → quan hệ cần / cung cấp tới nút "nước" (nối được mưa – lúa).
const DT_DONG = /^(cần|cung cấp)\s+(.+)$/
export function tinhChat(qh) { return BANG_QH[qh] || {} }
const noi = (D, qh, a, b, chieu = 'xuoi') => {
  const m = tinhChat(qh)[chieu] || `{a} ${qh} {b}`
  return m.replace('{a}', ten(D, a)).replace('{b}', ten(D, b)).replace(/\bhọ họ /g, 'họ ')
}

// Mọi cạnh của một nút, cả hai chiều. { qh, toi, chieu, p, cau, dt? } – cau là câu nói đúng chiều.
export function canh(D, k) {
  const ra = []
  for (const p of D.cua(k)) {
    if (!dung(p) || p.dk?.length || p.loai === 'quy_luat') continue
    const m = String(ten(D, p.dt)).match(DT_AN)
    if (p.qh === 'có' && m && D.biet(m[2])) { ra.push({ qh: 'ăn', toi: khoa(D, m[2]), chieu: 'xuoi', p, cau: `${ten(D, k)} ${m[1]} ${m[2]}` }); continue }
    const md = p.qh === 'có' && String(ten(D, p.dt)).match(DT_DONG)
    if (md && D.biet(md[2])) { ra.push({ qh: md[1], toi: khoa(D, md[2]), chieu: 'xuoi', p, cau: `${ten(D, k)} ${md[1]} ${md[2]}` }); continue }
    ra.push({ qh: p.qh, toi: p.dt, chieu: 'xuoi', p, cau: noi(D, p.qh, k, p.dt, 'xuoi') })
  }
  for (const p of D.toi(k)) {
    if (!dung(p) || p.dk?.length || p.loai === 'quy_luat') continue
    ra.push({ qh: p.qh, toi: p.ct, chieu: 'nguoc', p, cau: noi(D, p.qh, p.ct, k, 'xuoi') })
  }
  // "X có ăn/bắt <k>": cạnh ngược của quan hệ ăn (đây là cạnh tới một nút tên ghép, không nằm trong D.toi(k)).
  for (const p of anCua(D, k)) ra.push({ qh: 'ăn', toi: p.ct, chieu: 'nguoc', p, cau: `${ten(D, p.ct)} ${p.dong} ${ten(D, k)}` })
  for (const dg of ['cần', 'cung cấp']) for (const p of D.toi(khoa(D, `${dg} ${String(ten(D, k)).toLowerCase()}`))) if (p.qh === 'có' && dung(p) && !p.dk?.length) ra.push({ qh: dg, toi: p.ct, chieu: 'nguoc', p, cau: `${ten(D, p.ct)} ${dg} ${ten(D, k)}` })
  return ra
}
// Những điều "X có <động từ ăn> k" và "Thức ăn của X là k".
function anCua(D, k) {
  const t = String(ten(D, k)).toLowerCase(), ra = []
  for (const dt of ['ăn', 'bắt', 'săn', 'vồ', 'rỉa', 'mổ', 'gặm']) {
    for (const tien of ['', 'biết ', 'hay ', 'thường ']) {
      const kk = khoa(D, `${tien}${dt} ${t}`)
      for (const p of D.toi(kk)) if (p.qh === 'có' && dung(p) && !p.dk?.length) ra.push({ ...p, dong: dt })
    }
  }
  for (const p of D.toi(k)) if (p.qh === 'thức ăn' && dung(p)) ra.push({ ...p, dong: 'ăn' })
  return ra
}

// ---------- tìm tên trong câu ----------
const BO_LOAI = /^(?:con|cái|quả|trái|cây|chiếc|loài|những|các)\s+/
function tenVat(D, s) {
  let x = String(s || '').trim().replace(/[?.!,]+$/, '').toLowerCase()
  if (!x) return null
  if (D.biet(x)) return x
  const y = x.replace(BO_LOAI, '')
  if (y !== x && D.biet(y)) return y
  return null
}
// Tên gần đúng cho nhân quả: "ngập" ~ "ngập lụt" ~ "ngập úng", "lũ" ~ "lũ lụt".
function nutGan(D, s) {
  const x = String(s || '').trim().replace(/[?.!,]+$/, '').toLowerCase()
  const ra = new Set()
  if (D.biet(x)) ra.add(khoa(D, x))
  const dau = x.split(' ')[0]
  if (x.length >= 2) for (const c of D.khaiNiem()) {
    const t = String(c.ten || '').toLowerCase()
    if (t === x || t.startsWith(x + ' ') || (x.startsWith(t + ' ') && t.length > 1) || (dau.length > 2 && t === dau)) ra.add(c.k)
    if (ra.size > 12) break
  }
  return [...ra]
}

// ---------- 4. nhân quả ----------
// Cạnh nhân quả của một nút: gây ra (xuôi) và đi qua "là" (A là B, B gây ra C → A gây ra C).
// Bỏ nút rác / quá cụ thể trong chuỗi nhân quả: "hạn hán không", "lũ lụt ở Philippines".
const nutXau = (D, k) => /\s(?:không|chẳng)$|\sở\s\p{Lu}/u.test(String(ten(D, k)))
function quaXuoi(D, k) {
  const ra = []
  for (const p of D.cua(k)) if (tinhChat(p.qh).nhan_qua && dung(p) && !p.dk?.length) ra.push({ toi: p.dt, cau: noi(D, p.qh, k, p.dt) })
  for (const c of chaCua(D, k, 1)) for (const p of D.cua(c)) if (tinhChat(p.qh).nhan_qua && dung(p) && !p.dk?.length) ra.push({ toi: p.dt, cau: `${ten(D, k)} là ${ten(D, c)}, ${noi(D, p.qh, c, p.dt)}` })
  return ra
}
function quaNguoc(D, k) {
  const ra = []
  for (const p of D.toi(k)) if (tinhChat(p.qh).nhan_qua && dung(p) && !p.dk?.length) ra.push({ toi: p.ct, cau: noi(D, p.qh, p.ct, k) })
  return ra
}
// Lan theo chuỗi nhân quả tới `sau` bước. → [{ k, buoc, duong: [cau…] }]
function lanQua(D, goc, sau = 3, nguoc = false) {
  const thay = new Set(goc), ra = []
  let tang = goc.map((k) => ({ k, duong: [] }))
  for (let b = 1; b <= sau && tang.length; b++) {
    const moi = []
    for (const n of tang) for (const e of (nguoc ? quaNguoc : quaXuoi)(D, n.k)) {
      if (thay.has(e.toi) || nutXau(D, e.toi)) continue
      thay.add(e.toi)
      const x = { k: e.toi, buoc: b, duong: [...n.duong, e.cau] }
      moi.push(x); ra.push(x)
    }
    tang = moi.slice(0, 60)
  }
  return ra
}
function chuoiNhanQua(D, a, c, sau = 4) {
  const dich = new Set(c)
  const thay = new Set(a)
  let tang = a.map((k) => ({ k, duong: [] }))
  for (let b = 1; b <= sau && tang.length; b++) {
    const moi = []
    for (const n of tang) for (const e of quaXuoi(D, n.k)) {
      const d = [...n.duong, e.cau]
      if (dich.has(e.toi)) return d
      if (thay.has(e.toi)) continue
      thay.add(e.toi); moi.push({ k: e.toi, duong: d })
    }
    tang = moi.slice(0, 80)
  }
  return null
}

// ---------- 3. đường nối hai thứ ----------
export const NUT_CHUNG = /^(?:động vật|sinh vật|vật|thực vật|vật thể|đồ vật|đồ dùng|dụng cụ|thú|chim|cá|người|nơi|việt nam|thế giới|trái đất|nước|thành phố|tỉnh|loài|con|cây)$/
function duongNoi(D, a, b, sau = 3) {
  if (a === b) return null
  const truoc = new Map([[a, null]])
  let tang = [a]
  for (let i = 0; i < sau && tang.length; i++) {
    const moi = []
    for (const x of tang) {
      for (const e of canh(D, x)) {
        if (truoc.has(e.toi)) continue
        truoc.set(e.toi, { tu: x, e })
        if (e.toi === b) {
          const ds = []
          for (let n = b; truoc.get(n); n = truoc.get(n).tu) ds.unshift(truoc.get(n).e.cau)
          return ds
        }
        // Không đi xuyên qua nút quá chung (mọi thứ đều nối qua "động vật", "Việt Nam" → đường vô nghĩa).
        // ("nước" qua "cần / cung cấp" thì đi được: mưa cung cấp nước, lúa cần nước.)
        if (!NUT_CHUNG.test(String(ten(D, e.toi)).toLowerCase()) || ['cần', 'cung cấp', 'ăn'].includes(e.qh)) moi.push(e.toi)
      }
    }
    tang = moi.slice(0, 400)
  }
  return null
}
export function lienQuan(D, ta, tb) {
  const a = khoa(D, ta), b = khoa(D, tb), A = ten(D, a), B = /^\p{Lu}/u.test(ten(D, b)) && !/^\p{Lu}/u.test(String(tb)) ? String(tb) : ten(D, b)
  const ly = [], y = []
  // Nối thẳng (cả hai chiều).
  const thang = canh(D, a).filter((e) => e.toi === b)
  for (const e of thang) y.push(e.cau)
  // Cùng loại gần nhất.
  const ca = chaCua(D, a, 4), cb = new Set(chaCua(D, b, 4))
  const chung = ca.filter((c) => cb.has(c))
  if (chaCua(D, a, 4).includes(b)) y.push(`${A} là một loại ${B}`)
  else if (chaCua(D, b, 4).includes(a)) y.push(`${B} là một loại ${A}`)
  else if (chung.length) y.push(`cả hai đều là ${ten(D, chung[0])}`)
  // Cùng ô hồ sơ (họ, thức ăn, nơi sống, bộ phận, số lượng, tập tính…).
  const ha = hoSo(D, A), hb = hoSo(D, B)
  if (ha && hb) {
    const giong = []
    for (const cot of ['ho', 'noi_song', 'thuc_an', 'tap_tinh', 'so', 'bo_phan', 'mau', 'vi', 'mui', 'cong_dung', 'chat_lieu']) {
      const gb = new Set((hb.o.get(cot) || []).map((x) => x.gt))
      for (const x of ha.o.get(cot) || []) if (gb.has(x.gt)) giong.push(cot === 'ho' ? `cùng họ ${x.gt}` : cot === 'noi_song' ? `đều ở ${x.gt}` : cot === 'thuc_an' ? `đều ăn ${x.gt}` : cot === 'mau' ? `đều màu ${x.gt}` : cot === 'cong_dung' ? `đều dùng để ${x.gt}` : cot === 'chat_lieu' ? `đều làm bằng ${x.gt}` : `đều ${cot === 'vi' ? 'có vị ' : cot === 'mui' ? 'có mùi ' : cot === 'tap_tinh' || /^(?:nuôi|đẻ|sống|thở|biết|ăn|bay|bơi)\s/.test(x.gt) ? '' : 'có '}${x.gt}`)
    }
    if (giong.length) y.push(giong.slice(0, 6).join(', '))
  }
  // Không có gì gần: tìm đường nối qua những thứ khác (≤ 3 bước).
  let duong = null
  if (!thang.length && !y.length) duong = duongNoi(D, a, b, 3)
  if (!y.length && !duong) return { chu: `Mình chưa thấy ${A} và ${B} liên quan gì với nhau.`, tt: 'chua_biet', chua_biet: true, ly_do: ['Mình đã dò mọi điều đã biết của hai bên, đi qua tối đa 3 bước, mà chưa thấy đường nối.'] }
  let chu = y.length ? `${hoa(A)} và ${B}: ${y.join('; ')}.` : ''
  if (duong && duong.length) {
    chu += (chu ? '\n' : '') + `Đường nối: ${duong.map(hoa).join(' → ')}.`
    ly.push(...duong.map((c, i) => `${i + 1}. ${hoa(c)}.`))
  }
  return { chu, tt: 'tra_cuu', ly_do: ly.length ? ly : ['Mình so loại, họ và các ô hồ sơ của hai bên.'], ho_so: A }
}

// ---------- 5. bộ phận ----------
function boPhanCua(D, x) {
  const hs = hoSo(D, x)
  return hs ? (hs.o.get('bo_phan') || []) : []
}
function laBoPhanCua(D, k) {
  const ra = []
  const t = String(ten(D, k)).toLowerCase()
  for (const p of D.toi(k)) if (dung(p) && !p.dk?.length && (p.qh === 'có bộ phận' || (p.qh === 'có' && cotCua(p)[0].cot === 'bo_phan'))) ra.push(p.ct)
  // "Xe có bánh xe" mà bánh xe được nói kèm số ("2 bánh xe") → cũng tính.
  for (const c of D.khaiNiem()) {
    const n = String(c.ten || '').toLowerCase()
    if (/^\d+ /.test(n) && n.replace(/^\d+ /, '') === t) for (const p of D.toi(c.k)) if (p.qh === 'có' && dung(p)) ra.push(p.ct)
  }
  return [...new Set(ra)]
}

// ---------- câu hỏi ----------
const HOI_AI = '(?:con gì|con nào|những con gì|những con nào|loài gì|loài nào|những loài nào|ai|cái gì|gì|vật gì|thứ gì|đâu|nước nào|những gì|những cái gì)'
const DT = '(ăn|bắt|săn|vồ|rỉa|mổ|gặm)'
export function traQuanHe(D, cauGo) {
  const s = String(cauGo || '').trim().replace(/[?!.]+$/, '').replace(/\s+/g, ' ').toLowerCase()
  let m
  // 2. Ăn – bị ăn: "chuột bị con gì bắt", "chuột là thức ăn của con gì", "con gì bắt chuột".
  if ((m = s.match(new RegExp(`^(.+?) (?:bị|thường bị|hay bị) ${HOI_AI} ${DT}(?: thịt)?$`))) || (m = s.match(new RegExp(`^(.+?) là (?:thức ăn|con mồi|mồi) của ${HOI_AI}$`))) || (m = s.match(new RegExp(`^${HOI_AI} (?:hay |thường |biết )?${DT} (.+)$`)))) {
    const goTen = m[0].startsWith(m[1]) && !new RegExp(`^${HOI_AI}`).test(m[1]) ? m[1] : m[m.length - 1]
    const x = tenVat(D, goTen)
    if (!x) return null
    const k = khoa(D, x)
    const ds = anCua(D, k)
    if (!ds.length) return null
    const ai = [...new Set(ds.map((p) => ten(D, p.ct)))]
    if (new RegExp(`^${HOI_AI} `).test(s)) return { chu: `${hoa(ai.join(', '))} ${ds[0].dong} ${x}.`, tt: 'tra_cuu', ly_do: ds.map((p) => `• ${hoa(ten(D, p.ct))} ${p.dong} ${x}.`), ho_so: x }
    return { chu: `${hoa(x)} bị ${ai.join(', ')} ${ds[0].dong} (${ds.length > 1 ? 'theo các điều mình biết' : 'mình biết'}).`, tt: 'tra_cuu', ly_do: ds.map((p) => `• ${hoa(ten(D, p.ct))} ${p.dong} ${x} → ${x} bị ${ten(D, p.ct)} ${p.dong} (quan hệ ngược).`), ho_so: x }
  }
  // 5. Bộ phận: "xe đạp có những bộ phận gì", "các bộ phận của xe đạp", "xe đạp gồm những phần nào".
  if ((m = s.match(/^(.+?) (?:có|gồm) (?:những |các )?(?:bộ phận|phần) (?:gì|nào)$/)) || (m = s.match(/^(?:các|những) (?:bộ phận|phần) của (.+?)(?: là gì| gồm những gì| có những gì)?$/))) {
    const x = tenVat(D, m[1]); if (!x) return null
    const bp = boPhanCua(D, x)
    if (!bp.length) return { chu: `Mình chưa biết ${x} có những bộ phận gì.`, tt: 'chua_biet', chua_biet: true, hoiThay: `${hoa(x)} có những bộ phận gì?`, ly_do: [] }
    return { chu: `${hoa(x)} có: ${bp.map((o) => o.gt + (o.suy ? ` (vì là ${o.suy})` : '')).join(', ')}.`, tt: 'tra_cuu', ly_do: bp.map((o) => `• ${hoa(ten(D, o.p.ct))} ${o.p.qh} ${ten(D, o.p.dt)}`), ho_so: x }
  }
  if ((m = s.match(new RegExp(`^(.+?) là (?:một )?(?:bộ phận|phần) của ${HOI_AI}$`))) || (m = s.match(/^(.+?) thuộc (?:về )?(?:cái gì|vật gì|bộ phận nào)$/))) {
    const x = tenVat(D, m[1]); if (!x) return null
    const ds = laBoPhanCua(D, khoa(D, x))
    if (!ds.length) return null
    return { chu: `${hoa(x)} là bộ phận của ${ds.map((k) => ten(D, k)).join(', ')}.`, tt: 'tra_cuu', ly_do: ds.map((k) => `• ${hoa(ten(D, k))} có ${x} → ${x} là bộ phận của ${ten(D, k)} (quan hệ ngược).`), ho_so: x }
  }
  // 2. Ngược chung theo bảng: "Pa-ri là thủ đô của nước nào", "X là họ của con gì".
  if ((m = s.match(new RegExp(`^(.+?) là (thủ đô|họ|thức ăn|chất liệu) của ${HOI_AI}$`)))) {
    const x = tenVat(D, m[1]); if (!x) return null
    const ds = D.toi(khoa(D, x)).filter((p) => p.qh === m[2] && dung(p))
    if (!ds.length) return null
    return { chu: `${hoa(x)} là ${m[2]} của ${[...new Set(ds.map((p) => ten(D, p.ct)))].join(', ')}.`, tt: 'tra_cuu', ly_do: ds.map((p) => `• ${hoa(noi(D, p.qh, p.ct, p.dt))} → ${noi(D, p.qh, p.ct, p.dt, 'nguoc')} (quan hệ ngược).`) }
  }
  // 4. Nhân quả. "Vì sao A gây ra C", "tại sao A dẫn đến C", "A có gây ra C không".
  if ((m = s.match(/^(?:vì sao|tại sao|sao) (.+?) (?:lại )?(?:gây ra|gây|dẫn đến|dẫn tới|làm|gây nên|sinh ra)(?: ra)? (.+)$/)) || (m = s.match(/^(.+?) có (?:gây ra|gây|dẫn đến|dẫn tới|làm) (.+?) không$/))) {
    const a = nutGan(D, m[1]), c = nutGan(D, m[2])
    if (!a.length || !c.length) return null
    const d = chuoiNhanQua(D, a, c, 4)
    if (!d) return /^(?:vì sao|tại sao|sao) /.test(s) ? { chu: `Mình chưa tìm được chuỗi nhân quả từ ${m[1]} tới ${m[2]}.`, tt: 'chua_biet', chua_biet: true, hoiThay: `Vì sao ${m[1]} gây ra ${m[2]}?`, ly_do: ['Mình đã lần theo các điều "gây ra" tối đa 4 bước.'] } : null
    const co = /không$/.test(s)
    return { chu: `${co ? 'Có. ' : ''}${d.map(hoa).join(' → ')}.` + (d.length > 1 ? ` (chuỗi ${d.length} bước)` : ''), tt: d.length > 1 ? 'suy_ra' : 'tra_cuu', ly_do: d.map((x, i) => `${i + 1}. ${hoa(x)}.`) }
  }
  // Hậu quả: "bão dẫn đến gì", "hậu quả của bão", "bão gây ra những gì" (lần nhiều bước).
  if ((m = s.match(/^(.+?) (?:dẫn đến|dẫn tới|gây ra|gây nên|sinh ra|làm) (?:những )?(?:gì|hậu quả gì|điều gì|những gì)$/)) || (m = s.match(/^(?:hậu quả|tác hại|kết quả) của (.+?)(?: là gì| là những gì| gồm những gì)?$/))) {
    const a = nutGan(D, m[1]); if (!a.length) return null
    const ds = lanQua(D, a, 3)
    if (!ds.length) return null
    const b1 = ds.filter((x) => x.buoc === 1), xa = ds.filter((x) => x.buoc > 1)
    let chu = `${hoa(m[1])} gây ra ${b1.map((x) => ten(D, x.k)).join(', ') || '…'}.`
    if (xa.length) chu += ` Kéo theo: ${xa.slice(0, 8).map((x) => ten(D, x.k)).join(', ')}.`
    return { chu, tt: xa.length ? 'suy_ra' : 'tra_cuu', ly_do: ds.slice(0, 12).map((x) => `• ${x.duong.map(hoa).join(' → ')}.`) }
  }
  // Nguyên nhân: "nguyên nhân gây ra lũ", "lũ do đâu", "cái gì gây ra lũ".
  if ((m = s.match(/^(?:nguyên nhân|lý do)(?: nào)? (?:gây ra|của|dẫn đến|làm) (.+?)(?: là gì| là những gì)?$/)) || (m = s.match(/^(.+?) (?:do|bởi) (?:đâu|gì|cái gì|những gì)(?: gây ra| mà ra| mà có)?$/)) || (m = s.match(/^(?:cái gì|điều gì|những gì|gì) (?:gây ra|dẫn đến|làm ra|sinh ra) (.+)$/))) {
    const c = nutGan(D, m[1]); if (!c.length) return null
    const ds = lanQua(D, c, 3, true)
    if (!ds.length) return null
    const b1 = ds.filter((x) => x.buoc === 1), xa = ds.filter((x) => x.buoc > 1)
    let chu = `${hoa(m[1])} do ${b1.map((x) => ten(D, x.k)).join(', ')} gây ra.`
    if (xa.length) chu += ` Sâu xa hơn: ${xa.slice(0, 8).map((x) => ten(D, x.k)).join(', ')}.`
    return { chu, tt: xa.length ? 'suy_ra' : 'tra_cuu', ly_do: ds.slice(0, 12).map((x) => `• ${[...x.duong].reverse().map(hoa).join(' → ')}.`) }
  }
  // 3. Liên quan: "hổ và mèo liên quan thế nào", "mối quan hệ giữa A và B", "A liên quan gì đến B".
  if ((m = s.match(/^(?:mối )?(?:quan hệ|liên quan|liên hệ) (?:giữa )?(.+?) (?:và|với) (.+?)(?: là gì| thế nào| ra sao)?$/)) || (m = s.match(/^(.+?) (?:và|với) (.+?) (?:có )?(?:liên quan|quan hệ|liên hệ|dính dáng)(?: gì| gì với nhau| với nhau| thế nào| như thế nào| ra sao| gì không)?(?: với nhau)?$/)) || (m = s.match(/^(.+?) (?:có )?(?:liên quan|quan hệ) (?:gì )?(?:đến|tới|với) (.+?)(?: không| thế nào| ra sao)?$/))) {
    const a = tenVat(D, m[1]), b = tenVat(D, m[2])
    if (!a || !b) return null
    return lienQuan(D, a, b)
  }
  return null
}

// ---------- 6. mạng lưới ----------
// Các nút nối với một vật (cho trang xem): { tam, nut: [{ k, ten, qh, chieu, cau }], cha, thieu }.
export function mangLuoi(D, tenGo, toiDa = 30) {
  const x = tenVat(D, tenGo) || (D.biet(String(tenGo || '').trim()) ? String(tenGo).trim() : null)
  if (!x) return null
  const k = khoa(D, x)
  const ds = canh(D, k)
  const thay = new Set(), nut = []
  // Ưu tiên: là / họ / ở / ăn / bộ phận / gây ra / so sánh, rồi phần còn lại; chiều xuôi trước.
  const hang = (e) => ({ 'là': 0, 'là một': 0, 'họ': 1, 'ăn': 2, 'thức ăn': 2, 'ở': 3, 'có bộ phận': 4, 'gây ra': 5, 'có': 6, 'giống': 7, 'lớn hơn': 8, 'nhỏ hơn': 8 }[e.qh] ?? 9) + (e.chieu === 'nguoc' ? 0.5 : 0)
  for (const e of ds.sort((a, b) => hang(a) - hang(b))) {
    const kk = e.toi + '|' + e.qh
    if (thay.has(kk) || e.toi === k) continue
    thay.add(kk)
    nut.push({ k: e.toi, ten: ten(D, e.toi), qh: e.qh, chieu: e.chieu, cau: hoa(e.cau), biet: D.cua(e.toi).length + D.toi(e.toi).length })
    if (nut.length >= toiDa) break
  }
  const hs = hoSo(D, x)
  return { tam: ten(D, k), k, nut, tong: ds.length, thieu: hs ? hs.thieu : [] }
}
