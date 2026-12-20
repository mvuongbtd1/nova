// NOVA – giải bài toán cộng, trừ có lời văn (chủ 20/12). Không dùng AI, không đoán: đọc từng vế của đề,
// theo dõi mỗi người / mỗi chỗ đang có bao nhiêu (thêm, bớt, cho, nhiều hơn, ít hơn), rồi trả lời câu hỏi.
// Đọc không hết các con số trong đề thì trả null (để bộ phận khác thử), không trả lời bừa.
import { chuThanhSo } from './tinh-toan.js'

const DEM = /^(?:năm_\S+|thì|và|nhưng|mà|sau đó|rồi|lúc sau|một lúc sau|hôm sau|ngày hôm sau|buổi sáng|buổi chiều|buổi tối|sáng nay|chiều nay|hôm nay|hôm qua|tiếp theo|tiếp đó|sau|đó)\s+/
const DAI_TU = /^(?:năm_\S+|bạn ấy|cô ấy|anh ấy|chị ấy|em ấy|cậu ấy|bà ấy|ông ấy|nó|bạn|em|cô|anh|chị|cậu|mình)$/
const LOP = '(?:con|cái|chiếc|quả|trái|bông|cây|viên|quyển|cuốn|tờ|cái|bạn|người|học sinh|bạn nam|bạn nữ|chú|lít|kg|ki-lô-gam|m|mét|cm|đồng|gói|hộp|túi|bao|lọ|chai|cốc|ly|bát|đĩa|xe|ô tô|tấm|que|hòn|cục|miếng|lá|chậu|hàng|bức)'
// Động từ thêm / bớt (thứ tự quan trọng: cụm dài trước).
const THEM = '(?:mua thêm|mua được|mua|nhặt thêm|nhặt được|nhặt|hái thêm|hái được|hái|nhận thêm|nhận được|nhận|được cho thêm|được cho|được tặng thêm|được tặng|được thưởng|được biếu|được thêm|được|có thêm|bay đến|bay tới|bay về|chạy đến|chạy tới|đi đến|đi tới|bơi đến|đến thêm|đến|tới|về thêm|đẻ thêm|đẻ|nở thêm|nở|gấp thêm|gấp được|làm thêm|làm được|xin thêm|xin được|câu được|bắt được|bắt thêm|trồng thêm|trồng được|nuôi thêm|lên xe|lên thuyền|đổ thêm|rót thêm|góp thêm|góp|kiếm được|thêm)'
const BOT = '(?:rời bến|rời đi|rời khỏi|rời|cho đi|tặng đi|biếu đi|bán đi|bán|ăn hết|ăn mất|ăn|làm rơi|đánh rơi|rơi mất|rơi|làm mất|đánh mất|bị mất|mất|làm vỡ|bị vỡ|vỡ|dùng hết|dùng|tiêu hết|tiêu|bớt đi|bớt|lấy đi|lấy ra|lấy|bị hỏng|hỏng|rụng|héo|bị chết|chết|bay đi|bay mất|chạy đi|chạy mất|bơi đi|đi ra|ra về|về nhà|xuống xe|xuống thuyền|đi mất|cắt đi|cắt|xé|uống|trả lại|đem đi|mang đi|chuyển đi|gửi đi|đi)'
const HON = { 'nhiều hơn': 1, 'hơn': 1, 'cao hơn': 1, 'nặng hơn': 1, 'lớn hơn': 1, 'dài hơn': 1, 'già hơn': 1, 'ít hơn': -1, 'kém': -1, 'thấp hơn': -1, 'nhẹ hơn': -1, 'nhỏ hơn': -1, 'ngắn hơn': -1, 'trẻ hơn': -1 }
const RE_HON = Object.keys(HON).sort((a, b) => b.length - a.length).join('|')

function chuanBi(cau) {
  let t = String(cau || '').normalize('NFC').toLowerCase().replace(/[“”"]/g, '')
  t = t.replace(/(?:^|\s)(?:một số lượng|một số|một ít|một vài|một lượng|một số ít)(?=\s|$|[,.;!?])/g, ' § ')
  t = t.replace(/(?:^|\s)năm (nay|ngoái|sau|trước|học|tới)(?=\s|$|[,.;!?])/g, ' năm_$1')
  t = t.replace(/(^|[.!?]\s+)một\s+(?=\D)/g, '$1')
  t = t.replace(/([,.;!?:])/g, ' $1 ').replace(/\s+/g, ' ').trim()
  t = chuThanhSo(t)
  return t.replace(/\s+([,.;!?:])/g, '$1').replace(/\s+/g, ' ').trim()
}
const RE_SO = /(?<![\p{L}\d])(?:\d+|§)(?![\p{L}\d])/gu
const demSo = (v) => (v.match(RE_SO) || []).length
const so = (x) => Number.isInteger(x) ? x.toLocaleString('vi-VN') : String(x).replace('.', ',')
const bt = (c, ops) => [String(c), ...ops.map((o) => `${o.n > 0 ? '+' : '−'} ${Math.abs(o.n)}`)].join(' ')

export function giaiLoiVan(cau) {
  const goc = String(cau || '').normalize('NFC').replace(/\s+/g, ' ').trim()
  if (!/(?:^|\s)(?:mấy|bao nhiêu|bao nhiu|hỏi)(?:\s|$|[?,.])/i.test(goc)) return null
  const t = chuanBi(goc)
  if (demSo(t) < 2 && !/§/.test(t)) return null
  const ve = t.split(/\s*[.;!?:]\s*|\s*,\s*|\s+(?:rồi|sau đó|sau đấy|tiếp theo|một lúc sau|lúc sau|thì)\s+/).map((x) => x.trim()).filter(Boolean)
  const iq = ve.map((v, i) => [v, i]).filter(([v]) => /(?:^|\s)(?:mấy|bao nhiêu|bao nhiu)(?:\s|$)|^hỏi\s/.test(v)).map(([, i]) => i).pop()
  if (iq == null || iq === 0) return null
  // Câu hỏi có thể bị cắt ở dấu phẩy ("Hỏi, cả hai bạn có ...") → ghép phần sau.
  let q = ve.slice(iq).join(' ').replace(/^hỏi\s+/, '').trim()
  const de = ve.slice(0, iq)
  if (demSo(q.replace(/cả \d+(?=\s)/g, '').replace(/(?:nhiều hơn|ít hơn|hơn|kém).*/, ''))) return null

  const chuaLam = (q.match(/chưa\s+(đọc|làm|viết|tô màu|tô|giải|ăn|bán|dùng|tiêu|trồng|gấp|học|xem|đi|chạy|uống)\b/) || [])[1] || null
  const H = new Map() // tên → { c (số lúc đầu hoặc null nếu chưa biết), ops: [{n, ly}], don, phan }
  let cuoi = null, chinh = null, chuaBiet = null, don = ''
  const tenGoc = (k) => { const i = goc.toLowerCase().indexOf(k); return i >= 0 ? goc.slice(i, i + k.length) : k }
  const tim = (s, nhan = false) => {
    s = String(s || '').replace(/^(?:số \S+(?: \S+)? của|của)\s+/, '').trim()
    if (!s || DAI_TU.test(s)) return nhan ? null : cuoi
    if (H.has(s)) return s
    for (const k of H.keys()) if (s.endsWith(' ' + k) || s.startsWith(k + ' ') || k.endsWith(' ' + s)) return k
    return null
  }
  const gt = (h) => { const o = H.get(h); return o.c == null ? null : o.c + o.ops.reduce((a, x) => a + x.n, 0) }
  const them = (h, n, ly) => { H.get(h).ops.push({ n, ly }); cuoi = h }
  const lamTen = (s) => String(s).replace(DEM, '').replace(/^(?:trong|trên|ở|dưới)\s+/, (m) => m).trim()
  let ketQua = null // { h, n }: "thì còn 5 cái" (tìm số lúc đầu)

  for (let v of de) {
    let cu; do { cu = v; v = v.replace(DEM, '') } while (v !== cu)
    const soTrong = demSo(v)
    if (!soTrong) continue
    let m
    // "thì còn (lại) 5 cái", "còn 5 cái" (khi đầu bài chưa biết số lúc đầu)
    if (chuaBiet && (m = v.match(/^(.*?)\s*(?:thì\s+)?(?:còn lại|còn|có tất cả|được tất cả|có)\s+(\d+)(?:\s+(.+))?$/)) && soTrong === 1 && (tim(m[1]) || !m[1])) {
      ketQua = { h: tim(m[1]) || chuaBiet, n: +m[2] }; continue
    }
    // So sánh: "Bình có nhiều hơn An 3 viên", "Bình hơn An 3 viên", "Hoa kém Lan 2 tuổi"
    if ((m = v.match(new RegExp(`^(.+?)\\s+(?:có\\s+|được\\s+)?(?:số \\S+ )?(${RE_HON})\\s+(.+?)\\s+(\\d+)(?:\\s+(.+))?$`))) && soTrong === 1) {
      const a = tim(m[3]); if (!a) return null
      const b = lamTen(m[1]); if (H.has(b) && b !== a) return null
      const ga = H.get(a)
      H.set(b, { c: ga.c, ops: [...ga.ops, { n: HON[m[2]] * +m[4], ly: `${m[2]} ${tenGoc(a)}`, so_sanh: true }], don: ga.don, tu: a, phan: null })
      cuoi = b; continue
    }
    if ((m = v.match(/^(.+?)\s+(?:năm_\S+\s+)?(\d+)\s+tuổi$/)) && soTrong === 1) v = `${m[1]} có ${m[2]} tuổi`
    // Có: "Lan có 5 quả táo", "Lớp có 20 bạn nam và 15 bạn nữ", "Trên cây có 12 con chim", "Mai có một số kẹo"
    if ((m = v.match(/^(.*?)\s*(?:có|đang có|nuôi|trồng|hái được|mua được|gấp được|đọc được|làm được)\s+(\d+|§)\s+(.+)$/)) && !/\bthêm\b/.test(v)) {
      const h = lamTen(m[1]) || chinh || cuoi; if (!h) return null
      const phan = [...(m[2] + ' ' + m[3]).matchAll(/(\d+|§)\s+([^\d,§]+?)(?=\s+(?:và|với)\s+(?:\d|§)|\s*,\s*(?:\d|§)|$)/g)]
      if (phan.length !== soTrong) return null
      if (H.has(h) && tim(h) === h && gt(h) != null) {
        // nhắc lại người đã có (vd "Bình có 5 viên" sau khi "Bình hơn An …") → mâu thuẫn, không giải
        return null
      }
      if (phan.some((p) => p[1] === '§')) {
        if (phan.length > 1 || chuaBiet) return null
        H.set(h, { c: null, ops: [], don: phan[0][2].trim(), phan: null }); chuaBiet = h
      } else {
        const ds = phan.map((p) => ({ n: +p[1], don: p[2].trim() }))
        H.set(h, { c: ds.reduce((a, x) => a + x.n, 0), ops: [], don: ds[0].don, phan: ds.length > 1 ? ds : null })
      }
      chinh ||= h; cuoi = h; don ||= H.get(h).don; continue
    }
    if (soTrong !== 1) return null
    const n = +(v.match(RE_SO) || [])[0]; if (!n && n !== 0) return null
    // Cho có người nhận: "Lan cho bạn 4 cái kẹo", "Mẹ cho Lan 3 quả", "An tặng Bình 2 viên"
    if ((m = v.match(/^(.*?)\s*(?:cho|tặng|biếu|đưa|bán cho|chia cho|trả)\s+(?!thêm\b|đi\b)(.+?)\s+(\d+)(?:\s+(.+))?$/))) {
      const a = tim(lamTen(m[1])), b = tim(lamTen(m[2]), true)
      if (a && b && a !== b) { them(a, -n, `cho ${tenGoc(b)}`); them(b, n, `${tenGoc(a)} cho`); continue }
      if (b && !a) { them(b, n, `được ${tenGoc(lamTen(m[1])) || ''} cho`.replace('  ', ' ')); continue }
      if (a && !b) { them(a, -n, `cho ${tenGoc(m[2])}`); continue }
      if (!m[1] && cuoi) { them(cuoi, -n, `cho ${tenGoc(m[2])}`); continue }
      return null
    }
    if (chuaLam && (m = v.match(new RegExp(`^(.*?)\\s*(?:đã\\s+)?${chuaLam}(?:\\s+(?:được|xong|hết))?\\s+(\\d+)(?:\\s+(.+))?$`)))) {
      const h = tim(lamTen(m[1])) || cuoi; if (!h) return null
      them(h, -n, 'đã ' + chuaLam); continue
    }
    // Bớt: "Lan ăn 2 quả", "5 con bay đi", "Mẹ dùng 3 quả trứng"
    if ((m = v.match(new RegExp(`^(.*?)\\s*${BOT}(?:\\s+(?:mất|hết|đi))?\\s+(\\d+)(?:\\s+(.+))?$`))) || (m = v.match(new RegExp(`^(\\d+)\\s+(?:${LOP}\\s+)?(?:\\S+\\s+)?${BOT}(?:\\s|$)`)))) {
      const chu = /^\d+$/.test(m[1]) ? '' : lamTen(m[1])
      const h = tim(chu) || cuoi; if (!h) return null
      them(h, -n, (v.match(new RegExp(BOT)) || [''])[0]); continue
    }
    // Thêm: "Mẹ cho thêm 3 quả", "Lan mua thêm 4 quyển", "3 con bay đến"
    if ((m = v.match(new RegExp(`^(.*?)\\s*(?:cho|tặng|biếu)?\\s*${THEM}\\s+(?:thêm\\s+)?(\\d+)(?:\\s+(.+))?$`))) || (m = v.match(new RegExp(`^(\\d+)\\s+(?:${LOP}\\s+)?(?:\\S+\\s+)?${THEM}(?:\\s|$)`)))) {
      const chu = /^\d+$/.test(m[1]) ? '' : lamTen(m[1])
      const h = tim(chu) || cuoi; if (!h) return null
      them(h, n, (v.match(new RegExp(THEM)) || [''])[0]); continue
    }
    return null
  }
  if (!H.size) return null

  // Tìm số lúc đầu (nếu đề có "một số").
  const buoc = []
  if (chuaBiet) {
    if (!ketQua) return null
    const o = H.get(ketQua.h === chuaBiet ? chuaBiet : chuaBiet)
    const tong = o.ops.reduce((a, x) => a + x.n, 0)
    const x = ketQua.n - tong
    if (x < 0) return { chu: 'Đề bài chưa hợp lý: số lúc đầu ra số âm.', tt: 'tinh' }
    buoc.push(`Số lúc đầu: ${bt(ketQua.n, o.ops.slice().reverse().map((p) => ({ n: -p.n })))} = ${so(x)} (${o.don})`)
    o.c = x
  }
  for (const [h, o] of H) {
    if (o.c == null && o.tu) o.c = H.get(o.tu).c
    const v = gt(h)
    if (v != null && v < 0) return { chu: 'Đề bài chưa hợp lý: bớt đi nhiều hơn số đang có.', tt: 'tinh' }
  }

  // ---------- câu hỏi ----------
  q = q.replace(/^(?:vậy|thế|hỏi)\s+/, '').trim()
  const donQ = ((q.match(/(?:mấy|bao nhiêu|bao nhiu)\s+(.+?)$/) || [])[1] || '').replace(/\s+(?:nữa|vậy|thế|nhỉ|ạ|tất cả|cả thảy)$/, '').trim()
  const donVi = donQ || H.get(chinh)?.don || don
  const T = (h) => { const s = tenGoc(h); return s }
  const viet = (h) => { const o = H.get(h); return o.ops.length ? `${bt(o.phan ? o.phan.map((p) => p.n).join(' + ') : o.c, o.ops)} = ${so(gt(h))}` : o.phan ? `${o.phan.map((p) => p.n).join(' + ')} = ${so(o.c)}` : '' }
  const hoaDau = (s) => s.charAt(0).toUpperCase() + s.slice(1)
  let m
  if (/lúc đầu|ban đầu|lúc trước|trước đó|ban nãy|có bao nhiêu .* lúc đầu/.test(q)) {
    const h = chuaBiet || chinh; const v = H.get(h).c
    return dap(`Lúc đầu ${T(h)} có ${so(v)} ${donVi}`, buoc, v, donVi)
  }
  // Hơn kém: "An nhiều hơn Bình mấy viên?", "Ai nhiều hơn và nhiều hơn mấy viên?", "hơn kém nhau bao nhiêu"
  if ((m = q.match(new RegExp(`^(.+?)\\s+(?:có\\s+)?(?:số \\S+ )?(${RE_HON})\\s+(.+?)\\s+(?:mấy|bao nhiêu|bao nhiu)`))) || (m = q.match(/^(.+?)\s+và\s+(.+?)\s+(?:hơn kém nhau|chênh nhau|hơn nhau|cách nhau)\s+(?:mấy|bao nhiêu)/))) {
    const a = tim(lamTen(m[1])), b = tim(lamTen(m[3] || m[2]))
    if (!a || !b || gt(a) == null || gt(b) == null) return null
    const va = gt(a), vb = gt(b), lon = va >= vb ? a : b, nho = lon === a ? b : a
    const hieu = Math.abs(va - vb)
    buoc.push(...[a, b].filter((h) => viet(h)).map((h) => `${hoaDau(T(h))}: ${viet(h)} (${donVi})`))
    buoc.push(`${so(Math.max(va, vb))} − ${so(Math.min(va, vb))} = ${so(hieu)} (${donVi})`)
    const dung = m[2] && HON[m[2]] ? (HON[m[2]] > 0 ? va >= vb : va <= vb) : true
    return dap(hieu === 0 ? `Hai bên bằng nhau (${so(va)} ${donVi})` : `${hoaDau(T(lon))} nhiều hơn ${T(nho)} ${so(hieu)} ${donVi}${dung ? '' : ` (${T(a)} không ${m[2]} ${T(b)})`}`, buoc, hieu, donVi)
  }
  // Tất cả: "cả hai bạn có bao nhiêu", "có tất cả bao nhiêu", "cả A và B"
  if (/tất cả|cả hai|cả ba|cả \d+ |tổng cộng|tổng số|cả thảy|cả lớp|cả nhà|cả đàn|gộp lại|cộng lại|\bcả\s+.+\s+và\s+/.test(q)) {
    let ds = [...H.keys()]
    const ca = q.match(/cả\s+(.+?)\s+và\s+(.+?)(?:\s+(?:có|được|còn|hái|mua|cùng)|$)/)
    if (ca) { const a = tim(lamTen(ca[1])), b = tim(lamTen(ca[2])); if (a && b) ds = [a, b] }
    if (ds.length === 1) {
      const h = ds[0], v = gt(h); buoc.push(`${viet(h) || so(v)} (${donVi})`)
      return dap(`${hoaDau(T(h))} có tất cả ${so(v)} ${donVi}`, buoc, v, donVi)
    }
    if (ds.some((h) => gt(h) == null)) return null
    for (const h of ds) if (viet(h)) buoc.push(`${hoaDau(T(h))}: ${viet(h)} (${donVi})`)
    const tong = ds.reduce((a, h) => a + gt(h), 0)
    buoc.push(`${ds.map((h) => so(gt(h))).join(' + ')} = ${so(tong)} (${donVi})`)
    return dap(`${hoaDau(ds.map(T).join(' và '))} có tất cả ${so(tong)} ${donVi}`, buoc, tong, donVi)
  }
  // Một người / một chỗ: "Lan còn mấy quả?", "Trên cây còn lại bao nhiêu con chim?"
  const truoc = q.replace(/\s+(?:còn lại|còn|có|được|hái được|mua được)\s+(?:tất cả\s+)?(?:mấy|bao nhiêu|bao nhiu).*$/, '').replace(/\s+(?:mấy|bao nhiêu|bao nhiu).*$/, '')
  const h = tim(lamTen(truoc)) || (H.size === 1 ? [...H.keys()][0] : cuoi)
  if (!h || gt(h) == null) return null
  const con = /(?:^|\s)còn(?:\s|$)/.test(q) ? (/còn lại/.test(q) ? 'còn lại' : 'còn') : 'có'
  const tenQ = lamTen(truoc).replace(/^(?:vậy|thế)\s+/, '')
  const hien = tim(tenQ) || !tenQ || DAI_TU.test(tenQ) || /\d/.test(tenQ) ? T(h) : tenGoc(tenQ)
  buoc.push(`${viet(h) || so(gt(h))} (${donVi})`)
  if (donVi === 'tuổi') return dap(`${/năm_nay/.test(q) ? 'Năm nay ' + hien : hoaDau(hien)} ${so(gt(h))} tuổi`, buoc, gt(h), donVi)
  return dap(`${hoaDau(hien)} ${con} ${so(gt(h))} ${donVi}`, buoc, gt(h), donVi)
}

function dap(cau, buoc, v, donVi) {
  const pt = buoc.at(-1) ? buoc.at(-1).replace(/\s*\([^)]*\)$/, '').replace(/^[^:]*:\s*/, '') : ''
  return {
    chu: `${cau}${pt && /[+−]/.test(pt) ? ` (${pt})` : ''}.`,
    ly_do: ['Bài giải:', ...buoc, `Đáp số: ${so(v)} ${donVi}.`, 'Nguồn:', '• bộ giải toán có lời văn của NOVA: đọc đề, cộng / trừ chính xác, không cần học'],
    tt: 'tinh',
  }
}
