// NOVA – suy luận đếm (chủ 22/12: "dạy nova suy luận. 3 mèo 2 con gà tổng cộng có 10 chân / 4 con bò 2 con vịt có mấy chân").
// Ghép điều đã học (mèo có 4 chân, gà có 2 chân…) với phép tính, giải thích từng bước:
//  (1) đọc danh sách không cần "và": "4 con bò 2 con vịt", "3 mèo, 2 gà";
//  (2) câu khẳng định có số → KIỂM TRA (đúng / chưa đúng, phải là…), không ghi nhớ như điều thật;
//  (3) bài toán ngược: "gà và chó có 10 con, 28 chân. Hỏi mấy gà, mấy chó?", "có 5 con gà và một số con mèo, tổng 22 chân. Hỏi mấy con mèo?";
//  (4) lời giải từng bước; (5) con chưa biết số chân → nói rõ và mời dạy.
import { demCua, NGAN_SACH } from './suy-luan.js'
import { tenFn, hoa } from './ngon-ngu.js'
import { chuThanhSo } from './tinh-toan.js'

const LOP = '(?:con|cái|chiếc|quả|trái|người|bạn|cây|bông|chú)'
const TONG = '(?:tổng\\s+cộng|tất\\s+cả|cả\\s+thảy|tổng|cộng\\s+lại|gộp\\s+lại)'
const ns = () => ({ ...NGAN_SACH, con: NGAN_SACH.buoc, het: Date.now() + NGAN_SACH.ms, can: false })
const boLop = (x) => String(x).trim().replace(new RegExp(`^${LOP}\\s+`, 'i'), '').trim()

// "4 con bò 2 con vịt", "3 mèo, 2 con gà và 1 con chó" → [{n, x}]
export function tachDs(s) {
  const t = String(s).replace(/\s*(?:,|;)\s*|\s+(?:và|với|cộng\s+với|cộng|thêm)(?=\s)/g, ' ').replace(/\s+/g, ' ').trim()
  if (!/^\d/.test(t)) return null
  const ds = []
  const re = /(\d+)\s+(.+?)(?=\s+\d+\s|$)/g
  let m, het = 0
  while ((m = re.exec(t))) { const x = boLop(m[2]); if (!x || /\d/.test(x) || x.split(' ').length > 4) return null; ds.push({ n: +m[1], x }); het = re.lastIndex }
  return ds.length && het === t.length ? ds : null
}

function demMot(D, x, dv) {
  const K = (s) => (D.khoaCua ? D.khoaCua(s) : s)
  const k = K(x)
  const d = demCua(D, k, dv, ns())
  if (!d) return null
  const thang = D.cua(k).some((p) => p.qh === 'có' && new RegExp(`^${d.n}\\s+${dv}$`, 'i').test(String(p.dt)))
  return { ...d, k, ten: tenFn(D)(k), thang }
}
const chuaBiet = (x, dv) => ({ chu: `Mình chưa biết ${x} có mấy ${dv}, nên chưa tính được. Bạn dạy mình nhé, ví dụ: “${hoa(x)} có 4 ${dv}.”`, tt: 'chua_biet', chua_biet: true, ly_do: [] })
const laChac = (ds) => ds.every((o) => o.d.r?.tt === 'da_xac_minh')
const goc = (o, dv) => `${hoa(o.d.ten)} có ${o.d.n} ${dv} (${o.d.thang ? 'đã học' : 'mình suy ra từ loài'}${o.d.r?.tt === 'da_xac_minh' ? '' : ', chưa chắc'}).`

function tinh(D, ds, dv) {
  const ra = []
  for (const it of ds) { const d = demMot(D, it.x, dv); if (!d) return { thieu: it.x }; ra.push({ ...it, d }) }
  const tong = ra.reduce((a, o) => a + o.n * o.d.n, 0)
  const buoc = [...new Map(ra.map((o) => [o.d.k, goc(o, dv)])).values(), ...ra.map((o) => `${o.n} ${o.d.ten}: ${o.n} × ${o.d.n} = ${o.n * o.d.n} ${dv}.`)]
  if (ra.length > 1) buoc.push(`Cộng lại: ${ra.map((o) => o.n * o.d.n).join(' + ')} = ${tong} ${dv}.`)
  return { ra, tong, buoc, phep: ra.map((o) => `${o.n} × ${o.d.n}`).join(' + ') + ` = ${tong}` }
}
const tenDs = (ra) => ra.map((o) => `${o.n} ${o.d.ten}`).join(', ').replace(/, ([^,]+)$/, ' và $1')

export function suyDem(D, cau) {
  let s = chuThanhSo(String(cau || '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim()).replace(/[?!.]+\s*$/, '')
  s = s.replace(/^(?:(?:nova|bạn)\s+ơi,?\s+)?(?:cho\s+(?:mình|tôi|em)\s+hỏi,?\s+)?(?:bài\s+toán:?\s+)?/, '')
  if (!/\d/.test(s)) return null

  // (3a) "gà và chó có 10 con, 28 chân. hỏi mấy gà mấy chó" (cả số con và số chân, hai loài chưa biết số lượng).
  let m = s.replace(/^(?:(?:trong|ở)\s+(?:sân|chuồng|vườn|trại|nhà|ao)(?:\s+\S+)?\s+)?(?:có\s+)?/, '')
    .match(new RegExp(`^(?:${LOP}\\s+)?(\\D+?)\\s+(?:và|với)\\s+(?:${LOP}\\s+)?(\\D+?)\\s*,?\\s+(?:có\\s+)?(?:${TONG}\\s+)?(?:có\\s+)?(\\d+)\\s+(?:con|cái|chiếc)\\s*(?:,|và)?\\s*(?:có\\s+)?(?:${TONG}\\s+)?(?:có\\s+)?(\\d+)\\s+(\\p{L}+)(?![\\p{L}]).*?(?:mấy|bao\\s+nhiêu)`, 'u'))
  if (m) {
    const [, a, b, nC, nD, dv] = m, da = demMot(D, boLop(a), dv), db = demMot(D, boLop(b), dv)
    if (!da) return chuaBiet(boLop(a), dv)
    if (!db) return chuaBiet(boLop(b), dv)
    const N = +nC, M = +nD
    if (da.n === db.n) return { chu: `${hoa(da.ten)} và ${db.ten} đều có ${da.n} ${dv}, nên không tách được mỗi loài mấy con.`, tt: 'tra_cuu', ly_do: [] }
    const y = (M - N * da.n) / (db.n - da.n), x = N - y
    const buoc = [goc({ d: da }, dv), goc({ d: db }, dv),
      `Giả sử cả ${N} con đều là ${da.ten}: có ${N} × ${da.n} = ${N * da.n} ${dv}.`,
      `Đề bài có ${M} ${dv}, ${M >= N * da.n ? 'dư' : 'thiếu'} ${Math.abs(M - N * da.n)} ${dv}.`,
      `Mỗi lần đổi một ${da.ten} thành một ${db.ten}, số ${dv} ${db.n > da.n ? 'tăng' : 'giảm'} ${Math.abs(db.n - da.n)}.`,
      `Số ${db.ten}: ${Math.abs(M - N * da.n)} : ${Math.abs(db.n - da.n)} = ${y}.`, `Số ${da.ten}: ${N} − ${y} = ${x}.`,
      `Thử lại: ${x} × ${da.n} + ${y} × ${db.n} = ${x * da.n + y * db.n} ${dv}.`]
    if (!Number.isInteger(y) || y < 0 || x < 0) return { chu: `Đề bài này không ra số con tròn: với ${N} con thì số ${dv} phải nằm giữa ${N * Math.min(da.n, db.n)} và ${N * Math.max(da.n, db.n)}, và cách nhau từng ${Math.abs(db.n - da.n)}. Bạn xem lại số giúp mình nhé.`, tt: 'tra_cuu', ly_do: buoc.slice(0, 4) }
    return { chu: `Có ${x} con ${da.ten} và ${y} con ${db.ten}.\n${buoc.map((b) => '• ' + b).join('\n')}`, tt: laChac([{ d: da }, { d: db }]) ? 'da_xac_minh' : 'chua_chac', ly_do: buoc }
  }
  // (3b) "có 5 con gà và một số con mèo, tổng cộng 22 chân. hỏi có mấy con mèo".
  m = s.match(new RegExp(`^(?:.*?\\s)?(?:có\\s+)?(\\d+)\\s+(?:${LOP}\\s+)?(\\D+?)\\s+(?:và|với)\\s+(?:(?:một|1)\\s+(?:số|vài|ít)|vài|mấy)\\s+(?:${LOP}\\s+)?(\\D+?)\\s*,?\\s+(?:có\\s+)?(?:${TONG}\\s+)?(?:có\\s+)?(\\d+)\\s+(\\p{L}+)(?![\\p{L}]).*?(?:mấy|bao\\s+nhiêu)`, 'u'))
  if (m) {
    const [, nA, a, b, nD, dv] = m, da = demMot(D, boLop(a), dv), db = demMot(D, boLop(b), dv)
    if (!da) return chuaBiet(boLop(a), dv)
    if (!db) return chuaBiet(boLop(b), dv)
    const A = +nA, M = +nD, con = M - A * da.n, y = db.n ? con / db.n : NaN
    const buoc = [goc({ d: da }, dv), goc({ d: db }, dv), `${A} ${da.ten} có ${A} × ${da.n} = ${A * da.n} ${dv}.`, `Còn lại: ${M} − ${A * da.n} = ${con} ${dv} là của ${db.ten}.`, `Số ${db.ten}: ${con} : ${db.n} = ${y}.`]
    if (!Number.isInteger(y) || y < 0) return { chu: `Đề bài này không ra số con tròn (còn ${con} ${dv}, không chia hết cho ${db.n}). Bạn xem lại số giúp mình nhé.`, tt: 'tra_cuu', ly_do: buoc }
    return { chu: `Có ${y} con ${db.ten}.\n${buoc.map((b) => '• ' + b).join('\n')}`, tt: laChac([{ d: da }, { d: db }]) ? 'da_xac_minh' : 'chua_chac', ly_do: buoc }
  }
  // (1) Hỏi: "4 con bò 2 con vịt (tổng cộng) có mấy chân".
  m = s.match(new RegExp(`^(.+?)\\s+(?:${TONG}\\s+)?(?:có\\s+)?(?:${TONG}\\s+)?(?:là\\s+)?(?:mấy|bao\\s+nhiêu)\\s+(?:cái\\s+)?(\\p{L}+)$`, 'u'))
  if (m) {
    const ds = tachDs(m[1])
    if (ds && ds.length >= 2) {
      const t = tinh(D, ds, m[2]); if (t.thieu) return chuaBiet(t.thieu, m[2])
      const chac = laChac(t.ra)
      return { chu: `${chac ? '' : 'Có lẽ '}${chac ? hoa(tenDs(t.ra)) : tenDs(t.ra)} có ${t.tong} ${m[2]} (${t.phep}).\n${t.buoc.map((b) => '• ' + b).join('\n')}`, tt: chac ? 'da_xac_minh' : 'chua_chac', ly_do: t.buoc }
    }
  }
  // (2) Khẳng định: "3 mèo 2 con gà tổng cộng có 10 chân" → kiểm tra, không ghi nhớ.
  m = s.match(new RegExp(`^(.+?)\\s+(?:${TONG}\\s+)?(?:có\\s+)?(?:${TONG}\\s+)?(?:là\\s+)?(\\d+)\\s+(?:cái\\s+)?(\\p{L}+)(?:\\s+(?:đúng|phải)\\s+(?:không|chưa|chứ|hông))?$`, 'u'))
  if (m && /\s(?:có|là|tổng|cộng)\s/.test(' ' + s + ' ')) {
    const ds = tachDs(m[1])
    if (ds && (ds.length >= 2 || ds[0].n > 1)) {
      const dv = m[3], noi = +m[2]
      const t = tinh(D, ds, dv); if (t.thieu) return chuaBiet(t.thieu, dv)
      const chac = laChac(t.ra), dung = t.tong === noi
      const dau = dung ? (chac ? 'Đúng.' : 'Có lẽ đúng.') : (chac ? 'Chưa đúng.' : 'Có lẽ chưa đúng.')
      return { chu: `${dau} ${hoa(tenDs(t.ra))} có ${t.tong} ${dv}${dung ? '' : `, không phải ${noi} ${dv}`} (${t.phep}).\n${t.buoc.map((b) => '• ' + b).join('\n')}`, tt: chac ? 'da_xac_minh' : 'chua_chac', ly_do: [...t.buoc, 'Câu đếm này mình kiểm tra bằng phép tính, không ghi nhớ như một điều mới.'] }
    }
  }
  return null
}
