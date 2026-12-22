// NOVA – thêm dấu cho câu gõ không dấu (chủ 22/12: "thiết kế cho nova hiểu được từ không dấu").
// "con ga co may chan" → "Con gà có mấy chân". Không cần mạng, không tốn hạn mức thầy.
// Bảng chữ lấy từ: tên trong kho (ưu tiên nhất, giữ chữ hoa), từ điển mở (từ nhiều chữ: "ca voi" → "cá voi"),
// câu trong kho và các cụm hỏi thường gặp (đếm chữ hay đi liền nhau: "mấy chân" hơn "máy chăn").
// Tìm câu điểm cao nhất bằng tìm kiếm chùm (beam). Trả về { cau, ds, chac, cach_biet }.

const bd = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
const CO_DAU = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i
// Câu gõ không dấu: ít nhất 2 chữ, không chữ nào có dấu.
export function khongDau(cau) {
  const s = String(cau || '').trim()
  const w = s.match(/\p{L}+/gu) || []
  return w.length >= 2 && !CO_DAU.test(s)
}
// Cụm hỏi / nói thường gặp với NOVA (đếm nặng, vì câu trong từ điển ít câu hỏi).
const CUM = `có mấy chân. có mấy cánh. là gì. là con gì. là cái gì. ở đâu. ở đâu vậy. có không. có phải không. đúng không. phải không.
bao nhiêu. bằng bao nhiêu. bằng mấy. nhân. chia. cộng. trừ. bạn có biết không. bạn biết gì về. con gì. cái gì. làm gì. ăn gì. dùng để làm gì.
tại sao. vì sao. như thế nào. mấy giờ. ai. của ai. thủ đô của. là một. không có. có thể. con vật. con gà. con chó. con mèo. con cá.
mình. bạn. tôi. em. nova ơi. chào bạn. cảm ơn. bạn khỏe không. bạn tên gì. bạn mấy tuổi. được không. hay không. chưa. rồi.
cá voi là thú. chim có cánh. gà có hai chân. chó có bốn chân. côn trùng có sáu chân. mèo bắt chuột. trời mưa. nước. đất. lửa.`
const TU_HOI = new Set(['mấy', 'gì', 'đâu', 'không', 'là', 'có', 'ở', 'bao', 'nhiêu', 'của', 'bằng', 'ai', 'nào', 'sao', 'biết', 'bạn', 'được', 'chưa', 'phải', 'đúng'])

let IDX = null, IDX_LUC = 0, IDX_KHO = -1
function tach(s) { return (String(s).toLowerCase().match(/\p{L}+/gu) || []) }
function demCau(idx, s, w) {
  const t = tach(s)
  if (t.length) { const a = t[t.length - 1], b = t[0]; idx.cuoi.set(a, (idx.cuoi.get(a) || 0) + w); idx.dau.set(b, (idx.dau.get(b) || 0) + w) }
  for (let i = 0; i < t.length; i++) {
    const a = t[i]
    idx.uni.set(a, (idx.uni.get(a) || 0) + w)
    const p = bd(a); if (!idx.map.has(p)) idx.map.set(p, new Set()); idx.map.get(p).add(a)
    if (i) { const k = t[i - 1] + ' ' + a; idx.bi.set(k, (idx.bi.get(k) || 0) + w) }
  }
}
// Lập bảng (một lần; lập lại khi kho đổi nhiều hoặc sau 10 phút).
export function lapBang(td, kho) {
  const nKho = kho ? kho.tatCa('md:').length : 0
  if (IDX && Math.abs(nKho - IDX_KHO) < 50 && Date.now() - IDX_LUC < 600000 && IDX.td === td) return IDX
  const idx = { uni: new Map(), map: new Map(), bi: new Map(), cum: new Map(), cuoi: new Map(), dau: new Map(), hoa: new Map(), ten: new Map(), td }
  const themCum = (w, diem) => {
    const t = tach(w); if (t.length < 2 || t.length > 4) return
    const k = t.map(bd).join(' '), c = idx.cum.get(k)
    if (!c || c.diem < diem) idx.cum.set(k, { w: String(w).trim(), diem })
  }
  // Định nghĩa từ điển chỉ cho vốn chữ (đếm nhẹ); câu trong kho và cụm hỏi mới quyết định chữ hay dùng.
  if (td) for (const [w, v] of Object.entries(td)) { demCau(idx, w, 0.5); themCum(w, 2); for (const [, d] of v) demCau(idx, d.split(/[.;]/)[0], 0.15) }
  for (const dong of CUM.split(/[.\n]/)) demCau(idx, dong, 30)
  if (kho) {
    for (const p of kho.tatCa('md:')) if (p && p.cau) demCau(idx, p.cau, 5)
    for (const c of kho.khaiNiem()) { const ten = kho.ten(c.k); if (!ten) continue; { const kt = bd(ten); if (!idx.ten.has(kt)) idx.ten.set(kt, new Set()); idx.ten.get(kt).add(ten) } demCau(idx, ten, 8); themCum(ten, 4); for (const w of ten.split(/\s+/)) if (/^\p{Lu}/u.test(w)) idx.hoa.set(w.toLowerCase(), w) }
  }
  IDX = idx; IDX_LUC = Date.now(); IDX_KHO = nKho
  return idx
}

const ln = Math.log
// Thêm dấu. Trả về null nếu không có chữ nào thêm được dấu.
export function themDauVoi(td, kho, cau, beam = 40) {
  const idx = lapBang(td, kho)
  const goc = String(cau || '').trim()
  const cuoi = (goc.match(/[?.!]+$/) || [''])[0]
  const tk = goc.replace(/[?.!]+$/, '').split(/\s+/).filter(Boolean)
  const N = tk.length
  const tron = tk.map((t) => /^\p{L}+$/u.test(t) ? t.toLowerCase() : null) // null: số, ký hiệu → giữ nguyên
  // Ứng viên một chữ: các cách viết có dấu, điểm theo tần suất trong cùng chữ không dấu.
  const ungVien = tron.map((t) => {
    if (!t) return null
    const set = idx.map.get(t); if (!set || !set.size) return [{ w: t, s: -1 }]
    const ds = [...set].map((w) => ({ w, n: idx.uni.get(w) || 0 }))
    const tong = ds.reduce((a, x) => a + x.n, 0) + 1
    return ds.map((x) => ({ w: x.w, s: ln((x.n + 0.5) / tong) + (TU_HOI.has(x.w) ? 0.3 : 0) })).sort((a, b) => b.s - a.s).slice(0, 6)
  })
  const bi = (a, b) => (a && b ? ln(1 + (idx.bi.get(a + ' ' + b) || 0)) * 0.9 : 0)
  let chum = [[{ s: 0, prev: '', out: [], doi: 0 }]]
  for (let i = 0; i <= N; i++) chum[i] = chum[i] || []
  for (let i = 0; i < N; i++) {
    const ds = chum[i].sort((a, b) => b.s - a.s).slice(0, beam)
    for (const st of ds) {
      if (!tron[i]) { const nx = { s: st.s, prev: '', out: [...st.out, tk[i]], doi: st.doi };(chum[i + 1]).push(nx); continue }
      // Cụm nhiều chữ (tên trong kho, từ trong từ điển).
      for (let n = Math.min(4, N - i); n >= 2; n--) {
        if (tron.slice(i, i + n).some((x) => !x)) continue
        const c = idx.cum.get(tron.slice(i, i + n).join(' '))
        if (!c) continue
        const t = tach(c.w)
        let noi = 0; for (let j = 1; j < t.length; j++) noi += bi(t[j - 1], t[j])
        chum[i + n].push({ s: st.s + c.diem * n * 0.6 + bi(st.prev, t[0]) + noi * 0.3, prev: t[t.length - 1], out: [...st.out, c.w], doi: st.doi + 1 })
      }
      for (const u of ungVien[i]) chum[i + 1].push({ s: st.s + u.s + bi(st.prev, u.w), prev: u.w, out: [...st.out, u.w], doi: st.doi + (u.w !== tron[i] ? 1 : 0) })
    }
  }
  // Chữ đầu câu và chữ cuối câu ("… ở đâu", "… bằng mấy", "chó có …").
  const daucuoi = (st) => { const t = tach(st.out.join(' ')); return t.length ? ln(1 + (idx.dau.get(t[0]) || 0)) * 0.5 + ln(1 + (idx.cuoi.get(t[t.length - 1]) || 0)) * 0.7 : 0 }
  for (const st of chum[N]) st.s += daucuoi(st)
  const het = chum[N].sort((a, b) => b.s - a.s)
  if (!het.length || !het[0].doi) return null
  const viet = (st) => { const s = st.out.map((w) => idx.hoa.get(w) || w).join(' ').replace(/\s+/g, ' ').trim(); return s.replace(/^\p{Ll}/u, (c) => c.toUpperCase()) + cuoi }
  const ds = []
  for (const st of het) { const v = viet(st); if (!ds.some((x) => x.cau.toLowerCase() === v.toLowerCase())) ds.push({ cau: v, s: st.s }); if (ds.length >= 3) break }
  const cach = ds.length > 1 ? ds[0].s - ds[1].s : 99
  return { cau: ds[0].cau, ds: ds.map((x) => x.cau), cach_biet: cach }
}

// Bảng tên nhẹ (chỉ tên trong kho, không cần từ điển): lập lại khi số khái niệm đổi.
let BT = null, BT_N = -1
function bangTen(kho) {
  const ds = kho.khaiNiem()
  if (BT && BT_N === ds.length) return BT
  const ten = new Map(), uni = new Map()
  for (const c of ds) { const t = kho.ten(c.k); if (!t) continue; const k = bd(t); if (!ten.has(k)) ten.set(k, new Set()); ten.get(k).add(t); for (const w of tach(t)) uni.set(w, 1) }
  for (const w of tach(CUM)) uni.set(w, 1)
  BT = { ten, uni }; BT_N = ds.length
  return BT
}
// Câu nửa có dấu ("soc trang ở đâu"): chỉ thêm dấu cho cụm chữ không dấu khớp ĐÚNG MỘT tên NOVA đã biết (chủ 22/12).
// Giữ nguyên chữ đã có dấu. Chữ đơn chỉ đổi khi chính nó không phải chữ có nghĩa. Trả về câu mới hoặc null.
export function themDauTen(td, kho, cau) {
  const s = String(cau || '')
  if (!CO_DAU.test(s) || !kho) return null
  const idx = bangTen(kho)
  const tk = s.split(/(\s+)/) // giữ khoảng trắng
  const chu = [] // vị trí các chữ
  for (let i = 0; i < tk.length; i++) if (!/^\s+$/.test(tk[i]) && tk[i]) chu.push(i)
  const tron = (t) => t.replace(/[?.!,;:]+$/, '')
  let doi = false
  for (let a = 0; a < chu.length; a++) {
    for (let n = Math.min(4, chu.length - a); n >= 1; n--) {
      const vt = chu.slice(a, a + n), ws = vt.map((i) => tron(tk[i]))
      if (ws.some((w) => !/^\p{L}+$/u.test(w) || CO_DAU.test(w))) continue
      const goc = ws.join(' ')
      if (kho.biet(goc)) break
      const set = idx.ten.get(bd(goc)); if (!set || set.size !== 1) continue
      const ten = [...set][0]
      if (ten.toLowerCase() === goc.toLowerCase()) break
      if (n === 1 && (idx.uni.get(goc.toLowerCase()) || 0) > 0) continue
      const tt = ten.split(' ')
      vt.forEach((i, j) => { tk[i] = tt[j] + tk[i].slice(ws[j].length) })
      doi = true; a += n - 1; break
    }
  }
  return doi ? tk.join('') : null
}
