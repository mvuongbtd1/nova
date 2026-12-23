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

// SO CHỮ VỚI KHO (chủ 22/12: "có dấu hay không thì phải so với kho"; "80 khớp, 50–79 hỏi lại").
// Dùng khi câu gốc không hiểu / chưa biết. Bỏ dấu cả hai bên rồi so từng cụm 1–4 chữ với tên trong kho
// (độ giống = 1 − khoảng cách sửa chữ / độ dài). ≥ 80%: thay luôn (chac); 50–79%: đưa 2–3 cách để hỏi lại.
// Không so cụm toàn chữ thường dùng (là, có, ở, gì, con…), không so cụm đã là tên trong kho.
function lev(a, b) {
  if (a === b) return 0
  let p = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const q = [i]
    for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    p = q
  }
  return p[b.length]
}
export const SO_KHOP = 0.8, SO_HOI = 0.5
export function soKho(kho, cau) {
  const s = String(cau || '')
  if (!kho || !/\p{L}/u.test(s)) return null
  const idx = bangTen(kho)
  if (!idx.ham) idx.ham = new Set([...tach(CUM), ...TU_HOI, 'nova', 'thì', 'sao', 'vậy', 'nhỉ', 'hả', 'à', 'ạ', 'và', 'với', 'cho', 'được', 'nào'].map(bd))
  if (!idx.ds) idx.ds = [...idx.ten.entries()]
  const tk = s.split(/(\s+)/)
  const chu = []
  for (let i = 0; i < tk.length; i++) if (tk[i] && !/^\s+$/.test(tk[i])) chu.push(i)
  const tron = (t) => t.replace(/[?.!,;:]+$/, '')
  const thay = [] // { vt, ws, ung: [{ ten, d }] }
  for (let a = 0; a < chu.length; a++) {
    let tot = null
    for (let n = Math.min(4, chu.length - a); n >= 1; n--) {
      const vt = chu.slice(a, a + n), ws = vt.map((i) => tron(tk[i]))
      if (ws.some((w) => !/^\p{L}+$/u.test(w))) continue
      const goc = ws.join(' ')
      if (kho.biet(goc)) { tot = { biet: true, n }; break }
      // Cụm phải bắt đầu và kết thúc bằng chữ không phải chữ thường dùng.
      // Chữ đầu cụm không phải chữ thường dùng; chữ cuối thường dùng được nhận khi cụm có từ 2 chữ (Rạc Gi -> Rạch Giá).
      if (idx.ham.has(bd(ws[0]))) continue
      const k = bd(goc)
      if (k.length < 2) continue
      const ung = []
      for (const [kt, names] of idx.ds) {
        if (Math.abs(kt.length - k.length) > Math.max(2, k.length * 0.4)) continue
        const d = 1 - lev(k, kt) / Math.max(k.length, kt.length)
        if (d < SO_HOI) continue
        if (d < 1 && k.length < 4) continue // chữ quá ngắn chỉ nhận khi giống hẳn
        for (const t of names) ung.push({ ten: t, d })
      }
      if (!ung.length) continue
      ung.sort((x, y) => y.d - x.d)
      const g = ung.filter((u) => u.d >= ung[0].d - 0.12) // chỉ hỏi các cách gần ngang nhau
      if (!tot || ung[0].d > tot.ung[0].d) tot = { vt, ws, ung: g.slice(0, 3), n }
    }
    if (!tot) continue
    if (!tot.biet) thay.push(tot)
    a += tot.n - 1
  }
  if (!thay.length) return null
  const viet = (chon) => {
    const t2 = [...tk]
    thay.forEach((x, i) => {
      const tt = chon[i].split(' ')
      x.vt.forEach((v, j) => { t2[v] = j < tt.length ? (j === x.vt.length - 1 ? tt.slice(j).join(' ') : tt[j]) + t2[v].slice(x.ws[j].length) : t2[v].slice(x.ws[j].length) })
    })
    return t2.join('').replace(/\s+/g, ' ').trim()
  }
  const best = thay.map((x) => x.ung[0].ten)
  const diem = Math.min(...thay.map((x) => x.ung[0].d))
  // Chắc: mọi cụm ≥ 80% và cụm nào cũng chỉ có một tên ≥ 80% (khác nhau ở cách viết thì không chắc: "ca" → cá / cà).
  const chac = diem >= SO_KHOP && thay.every((x) => x.ung.filter((u) => u.d >= SO_KHOP).length === 1)
  const ds = [viet(best)]
  thay.forEach((x, i) => { for (const u of x.ung.slice(1)) { const c = [...best]; c[i] = u.ten; const v = viet(c); if (!ds.includes(v)) ds.push(v) } })
  return { cau: ds[0], ds: ds.slice(0, 3), chac, diem }
}

// KHO LÀ NGUỒN CHÍNH XÁC (chủ 22/12: "so với nguồn chính xác rồi; trong nguồn có nhiều cái như vậy mới cần dấu").
// Bỏ hết dấu cả câu gõ lẫn nguồn (tên trong kho + chữ của các mẫu câu), tìm cụm dài nhất (1–4 chữ) khớp:
// nguồn chỉ có MỘT cách viết → dùng cách viết của nguồn (bỏ qua dấu người gõ); nhiều cách viết → giữ cách người gõ
// nếu trùng một cách, còn gõ không dấu thì để mập mờ (mo). Chữ gõ CÓ dấu mà chính nó là chữ có nghĩa (từ điển) thì giữ.
// Trả về { cau, doi, mo, la } — doi: số cụm đã đổi; mo: cụm không dấu còn nhiều cách; la: chữ không dấu không có trong nguồn.
function bangNguon(kho) {
  const ds = kho.khaiNiem()
  if (bangNguon.b && bangNguon.n === ds.length) return bangNguon.b
  const m = new Map()
  const them = (t) => { const k = bd(t); if (!k) return; if (!m.has(k)) m.set(k, new Set()); m.get(k).add(t) }
  for (const w of tach(CUM)) them(w)
  for (const w of TU_HOI) them(w)
  for (const c of ds) { const t = kho.ten(c.k); if (t && t.split(/\s+/).length <= 4) them(t) }
  bangNguon.b = m; bangNguon.n = ds.length
  return m
}
export function chuanKho(kho, cau, td) {
  const s = String(cau || '')
  if (!kho || !/\p{L}/u.test(s)) return null
  const m = bangNguon(kho)
  const tk = s.split(/(\s+)/)
  const chu = []
  for (let i = 0; i < tk.length; i++) if (tk[i] && !/^\s+$/.test(tk[i])) chu.push(i)
  const tron = (t) => t.replace(/[?.!,;:]+$/, '')
  let doi = 0, mo = 0, la = 0
  const moTu = []
  for (let a = 0; a < chu.length; a++) {
    let xong = false
    for (let n = Math.min(4, chu.length - a); n >= 1 && !xong; n--) {
      const vt = chu.slice(a, a + n), ws = vt.map((i) => tron(tk[i]))
      if (ws.some((w) => !/^\p{L}+$/u.test(w))) continue
      const goc = ws.join(' '), set = m.get(bd(goc))
      if (!set) continue
      const ds = [...set], thuong = [...new Set(ds.map((x) => x.toLowerCase()))]
      let chon = null
      if (ds.some((x) => x === goc)) chon = goc
      else if (thuong.length === 1) {
        // Chữ gõ có dấu, là chữ có nghĩa khác nguồn ("bàn" khi kho chỉ có "bạn"): giữ cách người gõ.
        if (CO_DAU.test(goc) && thuong[0] !== goc.toLowerCase() && td && td[goc.toLowerCase()]) chon = goc
        // Chữ không dấu cũng là một chữ có nghĩa ("chi" = tay chân, kho chỉ có "chì" kim loại; chủ 22/12): nguồn có
        // hai chữ như vậy nên không tự đổi. Câu có dấu chỗ khác → người gõ cố ý, giữ; câu trơn không dấu → mập mờ.
        else if (n === 1 && !CO_DAU.test(goc) && td && td[goc.toLowerCase()] && thuong[0] !== goc.toLowerCase()) { chon = goc; if (!CO_DAU.test(s)) { mo++; moTu.push(goc.toLowerCase()) } }
        else chon = ds.find((x) => /^\p{Lu}/u.test(x)) || ds[0]
      } else {
        const trung = ds.find((x) => x.toLowerCase() === goc.toLowerCase())
        if (trung) chon = goc
        else { if (!CO_DAU.test(goc)) mo++; chon = goc }
      }
      // "con dơi" ≠ "con đội", "quả dứa" ≠ "quả dừa", "con cò" ≠ "Cồn Cỏ", "khỉ không" ≠ "khí khổng" (chủ 23/12): phần tên gõ đúng dấu và kho đã biết thì giữ.
      if (n > 1 && chon.toLowerCase() !== goc.toLowerCase() && ((/^(?:con|quả|trái|cái|chiếc|cây|hoa|bông|củ)$/i.test(ws[0]) && CO_DAU.test(goc) && kho.biet(ws.slice(1).join(' '))) ||
        (/^(?:không|hông)$/i.test(ws[n - 1]) && kho.biet(ws.slice(0, -1).join(' '))))) continue
      // Chữ gõ ĐỦ dấu (mỗi chữ có dấu ở nguồn cũng có dấu khi gõ): người gõ cố ý, giữ nguyên (chủ 23/12):
      // "Nóng trái với lạnh" ≠ "Nông trại", "mệt" ≠ "mét" (từ điển thiếu cả "mệt", "lạnh" nên không dựa vào từ điển).
      // "sóc trang" (chữ "trang" thiếu dấu) vẫn theo kho → Sóc Trăng.
      if (chon.toLowerCase() !== goc.toLowerCase() && CO_DAU.test(goc) && chon.split(' ').every((w, j) => !CO_DAU.test(w) || CO_DAU.test(ws[j]))) continue
      // Chữ khung câu gõ đúng dấu ("có", "là", "ở"…) không bao giờ bị nhập vào một tên: "Cá có vây" ≠ "cá cờ vây" (chủ 23/12).
      if (n > 1 && chon.toLowerCase() !== goc.toLowerCase() && ws.some((w) => /^(?:có|là|ở|của|không|và|với|gì|mấy|nào|đâu|được|thì|cũng|đều|bao|ai|sao)$/i.test(w))) continue
      if (chon !== goc) {
        // Giữ chữ hoa đầu câu như người gõ không quan trọng: dùng cách viết của nguồn.
        const tt = chon.split(' ')
        vt.forEach((v, j) => { tk[v] = tt[j] + tk[v].slice(ws[j].length) })
        if (chon.toLowerCase() !== goc.toLowerCase()) doi++ // chỉ khác chữ hoa thì không tính là sửa
      }
      a += n - 1; xong = true
    }
    if (!xong) { const w = tron(tk[chu[a]]); if (/^\p{L}+$/u.test(w) && !CO_DAU.test(w)) la++ }
  }
  return { cau: tk.join(''), doi, mo, la, moTu }
}

// ---------- khung câu hỏi không dấu (chủ 23/12: "ho may chan", "hổ may chân" bị hiểu sai / bị ghi nhớ) ----------
// Chữ khung câu hỏi gõ không dấu → chữ có dấu. Chỉ dùng SAU tên vật đứng đầu câu.
const KHUNG_TRON = { gi: 'gì', may: 'mấy', nao: 'nào', dau: 'đâu', khong: 'không', ko: 'không', k: 'không', hong: 'không', hok: 'không', co: 'có', la: 'là', o: 'ở',
  an: 'ăn', song: 'sống', bao: 'bao', nhieu: 'nhiêu', nhiu: 'nhiêu', chan: 'chân', canh: 'cánh', mau: 'màu', vi: 'vị', cua: 'của', mat: 'mắt', duoi: 'đuôi',
  long: 'lông', sung: 'sừng', bay: 'bay', boi: 'bơi', de: 'đẻ', trung: 'trứng', thit: 'thịt', nang: 'nặng', dai: 'dài', cao: 'cao', ho: 'họ', thuoc: 'thuộc',
  nhu: 'như', the: 'thế', khi: 'khi', ai: 'ai', sao: 'sao', dung: 'dùng', lam: 'làm', mui: 'mùi', chua: 'chua', ngot: 'ngọt' }
const HOI_TRON = new Set(['gi', 'may', 'nao', 'dau', 'khong', 'ko', 'k', 'hong', 'hok', 'sao', 'nhieu', 'nhiu'])
// Câu gõ có dấu nhưng sót dấu ở chữ hỏi ("hổ may chân", "hổ ăn gi") → câu có dấu đủ; không có chữ hỏi sót thì null.
export function suaChuHoi(cau) {
  const tk = String(cau).split(/(\s+)/)
  let doi = false
  for (let i = 2; i < tk.length; i += 2) {
    const t = tk[i].replace(/[?.!,]+$/, ''), duoi = tk[i].slice(t.length)
    if (t && t === t.toLowerCase() && HOI_TRON.has(t) && !/\p{M}/u.test(t.normalize('NFD'))) {
      tk[i] = KHUNG_TRON[t] + duoi; doi = true
      // "may chân" → "mấy chân"; chữ trước chữ hỏi cũng không dấu và là chữ khung ("co may") thì sửa luôn.
      const tr = tk[i - 2].replace(/[?.!,]+$/, '')
      if (KHUNG_TRON[tr] && tr === bd(tr) && i - 2 > 0) tk[i - 2] = KHUNG_TRON[tr] + tk[i - 2].slice(tr.length)
    }
  }
  return doi ? tk.join('') : null
}
// Các cách đọc câu không dấu theo khung hỏi: tên vật đã biết đứng đầu (mọi cách viết có dấu khớp, vật biết nhiều trước) + chữ khung.
export function bienTheKhung(kho, cau, dsCo = []) {
  const goc = String(cau || '').trim(), cuoi = (goc.match(/[?.!]+$/) || [''])[0]
  const tk = goc.replace(/[?.!]+$/, '').split(/\s+/).filter(Boolean)
  if (tk.length < 2) return []
  const m = bangNguon(kho), ra = new Map()
  const nen = dsCo.map((c) => c.replace(/[?.!]+$/, '').split(/\s+/)).filter((x) => x.length === tk.length)
  if (!nen.length) nen.push(tk.slice())
  // Từ chỉ loại đứng đầu ("con meo", "qua xoai") giữ làm tiền tố, tên tìm từ chữ thứ hai.
  const LOAI = { con: 'con', cai: 'cái', qua: 'quả', trai: 'trái', cay: 'cây', chiec: 'chiếc' }
  const a0 = LOAI[bd(tk[0])] && tk.length > 2 ? 1 : 0, tienTo = a0 ? LOAI[bd(tk[0])] + ' ' : ''
  for (let n = Math.min(4, tk.length - 1 - a0); n >= 1; n--) {
    const set = m.get(bd(tk.slice(a0, a0 + n).join(' ')))
    if (!set) continue
    const ten = [...set].filter((t) => kho.biet(t)).sort((a, b) => kho.cua(kho.khoaCua(b)).length - kho.cua(kho.khoaCua(a)).length).slice(0, 3)
    for (const t of ten) for (const b of nen.slice(0, 2)) {
      const sau = tk.slice(a0 + n).map((w, j) => KHUNG_TRON[bd(w)] && bd(w) === w.toLowerCase() ? KHUNG_TRON[bd(w)] : b[a0 + n + j])
      const c = tienTo + t + ' ' + sau.join(' ') + cuoi
      const c2 = c[0].toUpperCase() + c.slice(1)
      if (!ra.has(c2.toLowerCase())) ra.set(c2.toLowerCase(), c2)
    }
    if (ra.size) break
  }
  return [...ra.values()]
}
