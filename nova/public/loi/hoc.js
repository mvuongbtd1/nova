// NOVA – học một câu đã phân tích (dùng chung cho động cơ, gói gốc, thầy AI).
// Câu dạy → kho.day; "X còn gọi là Y" → kho.tenKhac.
export function hocCau(kho, pt, nguon) {
  if (pt.kieu === 'ten_khac') return kho.tenKhac(pt.chinh, pt.phu)
  if (pt.kieu !== 'day') return null
  // Chặn rác (chủ 24/12): câu tự chỉ mình ("Bánh mì là bánh mì", "Nam Phi ở Nam Phi", "lợn là heo" khi heo = lợn) không thêm gì.
  if (/^(?:là|là một|giống|ở|giống như)$/.test(pt.ve?.qh) && kho.biet(pt.ve.ct) && kho.khoaCua(pt.ve.ct) === kho.khoaCua(pt.ve.dt)) return { ket: 'tu_chi_minh' }
  const tt = { cau: pt.cau, dk: pt.dk, tg: pt.tg, loai: pt.loai, tin: pt.tin }
  // Câu ghép (chủ 24/12): "Sư tử và hổ là thú." → học cả các vế sau (pt.them), chung một lần hoàn tác.
  if (!pt.them?.length) return kho.day(pt.ve, nguon, tt)
  return kho.giaoDich('dạy: ' + pt.cau, () => { const r = kho.day(pt.ve, nguon, tt); for (const v of pt.them) kho.day(v, nguon, tt); return r })
  return null
}
