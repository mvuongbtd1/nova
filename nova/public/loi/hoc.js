// NOVA – học một câu đã phân tích (dùng chung cho động cơ, gói gốc, thầy AI).
// Câu dạy → kho.day; "X còn gọi là Y" → kho.tenKhac.
export function hocCau(kho, pt, nguon) {
  if (pt.kieu === 'ten_khac') return kho.tenKhac(pt.chinh, pt.phu)
  if (pt.kieu === 'day') return kho.day(pt.ve, nguon, { cau: pt.cau, dk: pt.dk, tg: pt.tg, loai: pt.loai })
  return null
}
