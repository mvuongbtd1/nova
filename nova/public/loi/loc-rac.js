// NOVA – chặn rác (chủ 24/12 "làm sao cho nova không lưu tin rác"). Tầng 2: kiểm tra loại trước khi nhớ.
// Một thứ đã là động vật thì không thể là dãy núi / đồ vật; đã là nơi chốn thì không thể là đồ vật… ("Con Voi là dãy núi" từng làm voi thành dãy núi).
// Chủ dạy câu xung loại → hỏi lại, bấm Đúng mới nhớ. Thầy dạy thì vẫn nhớ (từ nhiều nghĩa: sáo, Áo) và để bộ quét (cong-cu/quet-rac.mjs) báo. Thêm loại vào NHOM là chặn thêm.
import { chaCua } from './ho-so.js'

export const NHOM = {
  'động vật': /^(?:động vật|thú|chim|cá|côn trùng|bò sát|lưỡng cư|con vật|động vật có vú|động vật có xương sống|động vật không xương sống|gia cầm|gia súc|thú nuôi|loài chim|loài cá)$/i,
  'nơi chốn': /^(?:dãy núi|núi|ngọn núi|sông|con sông|hồ|đảo|hòn đảo|quần đảo|bán đảo|tỉnh|thành phố|quốc gia|đất nước|quận|huyện|xã|phường|thị xã|thị trấn|vịnh|đại dương|châu lục|địa danh|thủ đô|làng|vùng|thắng cảnh|di tích|danh lam thắng cảnh)$/i,
  'thực vật': /^(?:thực vật|cây|loài cây|hoa|loài hoa|rau|cỏ|cây ăn quả|cây gỗ|cây cảnh|cây thuốc|trái cây|loại quả|quả)$/i,
  'đồ vật': /^(?:đồ vật|dụng cụ|đồ dùng|máy|máy móc|phương tiện|thiết bị|công cụ|vũ khí|nhạc cụ|đồ chơi|đồ gia dụng|quần áo|trang phục|vật dụng|đồ vật dụng|đồ dùng học tập|đồ trang sức)$/i,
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
export function ghiTenNoi(kho, ct, ten) { if (!kho.lay('dd:' + khoa(ct))) kho.dat('dd:' + khoa(ct), { ten }, 'tên nơi', `${ct} → ${ten}`); ghiNghia(kho, ct, ten, 'nơi chốn') }

// ---------- Từ nhiều nghĩa (chủ 25/12) ----------
// Mỗi nghĩa là MỘT tên có chữ dẫn đầu: "áo" (cái áo) / "nước Áo"; "sáo" (con chim) / "cây sáo" (nhạc cụ); "cái bè" / "huyện Cái Bè".
// Dấu 'ng:<khóa tên trơn>' = { ds: [{ ten, nhom }] } các nghĩa khác. Thầy dạy câu xung loại → tách nghĩa (tachNghia); câu sau của thầy về
// tên đó đi theo nghĩa hợp với vị ngữ (theoNghia). Hỏi "X là gì" → kể thêm nghĩa khác; hỏi không ra → thử nghĩa khác (dong-co).
const DAN_NHOM = { 'động vật': 'con', 'đồ vật': 'cái', 'thực vật': 'cây' }
export function ghiNghia(kho, ct, ten, nhom) {
  const key = 'ng:' + khoa(ct), cu = kho.lay(key)?.ds || []
  if (cu.some((x) => khoa(x.ten) === khoa(ten))) return
  kho.dat(key, { ds: [...cu, { ten, nhom }] }, 'nghĩa khác', `${ct} → ${ten}`)
}
export const nghiaCua = (kho, ten) => kho.lay('ng:' + khoa(ten))?.ds || []
// Vị ngữ này hợp nhóm nào ("thủ đô Viên" → nơi chốn; "dùng để thổi" → đồ vật; "ăn sâu", "có lông" → động vật). Không rõ → null.
export function nhomVi(qh, dt) {
  const d = String(dt || '').toLowerCase()
  if (/^(?:thủ đô|dân số|diện tích|quốc kỳ|ngôn ngữ|tiền tệ|quốc hoa|tổng thống|vua)$/.test(qh) || (qh === 'ở' && /^(?:châu|miền|vùng|phía|bắc|nam|đông|tây)\b/.test(d))) return 'nơi chốn'
  if (/^(?:dùng để|chất liệu|làm bằng|công dụng)$/.test(qh) || /^(?:làm bằng|dùng để|có lỗ|có dây)\b/.test(d)) return 'đồ vật'
  if (qh === 'thức ăn' || /^(?:ăn|đẻ|bay|hót|bơi|kêu|gầm|ấp|có lông|có cánh|có mỏ|có vây|có mào|có móng|có chân|có đuôi|có sừng|có vảy)\b/.test(d)) return 'động vật'
  if (/^(?:có hoa|có quả|có rễ|có lá|ra hoa|có thân)\b/.test(d)) return 'thực vật'
  return null
}
// Thầy dạy "X là Y" xung loại (không phải tên nơi – đã do suaTenNoi lo). Trả câu viết lại (nghĩa mới có tên riêng) hoặc null.
// Nghĩa cũ là nơi chốn có chữ dẫn đầu (Áo là quốc gia → nước Áo): dời cả nghĩa cũ sang "nước Áo", tên trơn để cho nghĩa mới (cái áo).
export function tachNghia(kho, cau) {
  const pt = phanTich(cau, (t) => kho.biet(t))
  if (pt.kieu !== 'day' || !pt.ve || pt.ve.phu) return null
  const xl = xungLoai(kho, pt.ve); if (!xl) return null
  const k = kho.khoaCua(pt.ve.ct), ten0 = kho.ten(k)
  if (khoa(ten0) !== khoa(pt.ve.ct)) return null
  if (xl.cu === 'nơi chốn') {
    const lead = kho.cua(k).map((p) => (p.qh === 'là' || p.qh === 'là một') && p.tt !== 'bi_bac_bo' ? danCua(kho.ten(p.dt)) : null).find(Boolean)
    if (!lead) return null
    const tenMoi = lead + ' ' + ten0.charAt(0).toUpperCase() + ten0.slice(1)
    kho.giaoDich('tách nghĩa: ' + tenMoi, () => {
      // Tạo thẳng khái niệm "nước Áo" (khaiNiemCua sẽ quy "nước Áo" về Áo vì Áo đang là quốc gia).
      const km = khoa(tenMoi)
      if (!kho.S.has('kn:' + km)) kho.dat('kn:' + km, { k: km, ten: tenMoi, tenKhac: [], tuDau: false, viNgu: false, tao: kho.gio() }, 'tạo khái niệm', tenMoi)
      for (const p of kho.menhDe()) if (p.ct === k || p.dt === k) kho.dat('md:' + p.id, { ...structuredClone(p), ct: p.ct === k ? km : p.ct, dt: p.dt === k ? km : p.dt }, 'tách nghĩa', tenMoi)
      ghiNghia(kho, ten0, tenMoi, 'nơi chốn')
    })
    return null
  }
  const dan = /nhạc cụ/i.test(pt.ve.dt) ? 'cây' : /trái cây|quả/i.test(pt.ve.dt) ? 'quả' : DAN_NHOM[xl.moi]
  if (!dan) return null
  const tenMoi = dan + ' ' + ten0
  ghiNghia(kho, pt.ve.ct, tenMoi, xl.moi)
  return doiDauCau(cau, pt.ve.ct, tenMoi)
}
// Câu thầy về tên có nhiều nghĩa: vị ngữ hợp nghĩa nào thì viết lại theo tên nghĩa đó.
export function theoNghia(kho, cau) {
  const pt = phanTich(cau, (t) => kho.biet(t))
  if (pt.kieu !== 'day' || !pt.ve) return null
  const ds = nghiaCua(kho, pt.ve.ct); if (!ds.length) return null
  const n = nhomVi(pt.ve.qh, pt.ve.dt); if (!n) return null
  const x = ds.find((d) => d.nhom === n); if (!x) return null
  return doiDauCau(cau, pt.ve.ct, x.ten)
}
