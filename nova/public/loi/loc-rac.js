// NOVA – chặn rác (chủ 24/12 "làm sao cho nova không lưu tin rác"). Tầng 2: kiểm tra loại trước khi nhớ.
// Một thứ đã là động vật thì không thể là dãy núi / đồ vật; đã là nơi chốn thì không thể là đồ vật… ("Con Voi là dãy núi" từng làm voi thành dãy núi).
// Chủ dạy câu xung loại → hỏi lại, bấm Đúng mới nhớ. Thầy dạy thì vẫn nhớ (từ nhiều nghĩa: sáo, Áo) và để bộ quét (cong-cu/quet-rac.mjs) báo. Thêm loại vào NHOM là chặn thêm.
import { chaCua } from './ho-so.js'

export const NHOM = {
  'động vật': /^(?:động vật|thú|chim|cá|côn trùng|bò sát|lưỡng cư|con vật|động vật có vú|động vật có xương sống|động vật không xương sống|gia cầm|gia súc|thú nuôi|loài chim|loài cá)$/i,
  'nơi chốn': /^(?:dãy núi|núi|ngọn núi|sông|con sông|hồ|đảo|hòn đảo|quần đảo|bán đảo|tỉnh|thành phố|quốc gia|đất nước|quận|huyện|xã|phường|thị xã|thị trấn|vịnh|đại dương|châu lục|địa danh|thủ đô|làng|vùng|thắng cảnh|di tích|danh lam thắng cảnh)$/i,
  'thực vật': /^(?:thực vật|cây|loài cây|hoa|loài hoa|rau|cỏ|cây ăn quả|cây gỗ|cây cảnh|cây thuốc)$/i,
  'đồ vật': /^(?:đồ vật|dụng cụ|đồ dùng|máy|máy móc|phương tiện|thiết bị|công cụ|vũ khí|nhạc cụ|đồ chơi|đồ gia dụng)$/i,
}
const XUNG = [['động vật', 'nơi chốn'], ['động vật', 'đồ vật'], ['động vật', 'thực vật'], ['thực vật', 'nơi chốn'], ['thực vật', 'đồ vật'], ['nơi chốn', 'đồ vật']]
const LA = /^(?:là|là một)$/

function nhomTen(ten) { return Object.keys(NHOM).filter((n) => NHOM[n].test(String(ten || '').trim())) }
// Nhóm của một khái niệm: theo tên của nó và các loài cha (theo "là").
export function nhomCua(kho, k) {
  const ra = new Set(nhomTen(kho.ten ? kho.ten(k) : k))
  for (const c of chaCua(kho, k, 4)) for (const n of nhomTen(kho.ten ? kho.ten(c) : c)) ra.add(n)
  return ra
}
// ve = { ct, qh, dt }. Xung loại → { cu: nhóm đã biết của ct, moi: nhóm của dt }; không thì null.
export function xungLoai(kho, ve) {
  if (!ve || !LA.test(ve.qh) || ve.phu || !kho.biet(ve.ct)) return null
  const cu = nhomCua(kho, kho.khoaCua(ve.ct))
  if (!cu.size) return null
  const moi = new Set(nhomTen(ve.dt))
  if (kho.biet(ve.dt)) for (const n of nhomCua(kho, kho.khoaCua(ve.dt))) moi.add(n)
  for (const [a, b] of XUNG) {
    if (cu.has(a) && moi.has(b) && !cu.has(b)) return { cu: a, moi: b }
    if (cu.has(b) && moi.has(a) && !cu.has(a)) return { cu: b, moi: a }
  }
  return null
}

// Tên nơi thiếu chữ dẫn đầu (ten-noi.js, chủ 24/12): "Cái Răng là quận" → "Quận Cái Răng là quận"; nhớ dấu 'dd:' để câu sau
// "Cái Răng ở Cần Thơ" (vị ngữ là nơi chốn) cũng thành "Quận Cái Răng ở Cần Thơ". laThay: thầy dạy thì tên trùng thứ đã biết
// (xung loại) cũng tự thêm; chủ dạy thì chỉ tự thêm khi tên bắt đầu bằng con / cái…, còn lại để tầng 2 hỏi lại.
import { themDan, doiDauCau, danCua } from './ten-noi.js'
import { phanTich, khoa } from './ngon-ngu.js'
export function suaTenNoi(kho, cau, laThay = false) {
  const pt = phanTich(cau, (t) => kho.biet(t))
  if (pt.kieu !== 'day' || !pt.ve || pt.ve.phu) return null
  const { ct, qh, dt } = pt.ve
  let ten = null
  if (qh === 'là' || qh === 'là một') ten = themDan(ct, dt, laThay ? (c) => !!xungLoai(kho, { ct: c, qh: 'là', dt }) : null)
  if (!ten && /^(?:ở|là|là một|thuộc)$/.test(qh)) {
    const m = kho.lay('dd:' + khoa(ct))
    // Thầy: câu "ở" sau dấu thì nhận luôn (nơi đó có thể chưa học là tỉnh: "Cái Chiên ở Quảng Ninh"); chủ: vị ngữ phải là nơi chốn đã biết.
    if (m && ((laThay && qh === 'ở') || danCua(dt) || (kho.biet(dt) && nhomCua(kho, kho.khoaCua(dt)).has('nơi chốn')))) ten = m.ten
  }
  if (!ten) return null
  const moi = doiDauCau(cau, ct, ten)
  return moi ? { cau: moi, ct, ten } : null
}
export function ghiTenNoi(kho, ct, ten) { if (!kho.lay('dd:' + khoa(ct))) kho.dat('dd:' + khoa(ct), { ten }, 'tên nơi', `${ct} → ${ten}`) }
