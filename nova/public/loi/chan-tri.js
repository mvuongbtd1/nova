// NOVA – chân trị theo NARS (giai đoạn 1–3). Không mạng nơ-ron: chỉ đếm bằng chứng.
// w⁺ = bằng chứng ủng hộ, w = tổng bằng chứng, k = 1.
export const K = 1

// Bằng chứng ban đầu theo nguồn (đặc tả giai đoạn 1–2, còn là giả thuyết, chỉnh qua Lab).
// thay = mỗi AI của thầy (hai AI cùng đồng ý → 2 + 2 = 4 → c 0,8, hai nguồn → đã xác minh).
export const W_NGUON = { chu_xn: 9, chu: 4, goi: 3, thay: 2, la: 1 }

export const tuBangChung = (d, t) => ({ f: t > 0 ? d / t : 0.5, c: t / (t + K) })
export const kyVong = ({ f, c }) => c * (f - 0.5) + 0.5
export const wTuC = (c) => (c >= 1 ? 1e9 : (K * c) / (1 - c))

// Suy diễn: bắc cầu, kế thừa, theo điều kiện.
export const suyDien = (a, b) => ({ f: a.f * b.f, c: a.f * b.f * a.c * b.c })
// Tương tự: a là "X giống Y", b là "Y có P".
export const tuongTu = (a, b) => ({ f: a.f * b.f, c: a.f * a.c * b.c })
// Quy nạp và giải thích ngược: f = f2, w = f1·c1·c2.
export const quyNap = (a, b) => { const w = a.f * a.c * b.c; return { f: b.f, c: w / (w + K), w } }
export const giaiThichNguoc = quyNap
// Gộp hai nguồn độc lập: cộng bằng chứng.
export function gop(a, b) {
  const wa = wTuC(a.c), wb = wTuC(b.c), w = wa + wb
  return { f: (a.f * wa + b.f * wb) / w, c: w / (w + K) }
}

export function chuTin(c) {
  if (c >= 0.8) return 'rất chắc'
  if (c >= 0.6) return 'khá chắc'
  if (c >= 0.4) return 'chưa chắc'
  return 'yếu'
}

// Thứ bậc trạng thái: dùng để lấy mức thấp nhất khi suy luận.
export const BAC = { da_xac_minh: 3, chua_chac: 2, gia_thuyet: 1 }
export const TEN_BAC = { 3: 'da_xac_minh', 2: 'chua_chac', 1: 'gia_thuyet' }
export const TEN_TT = {
  da_xac_minh: 'đã xác minh', chua_chac: 'chưa chắc', gia_thuyet: 'giả thuyết',
  mau_thuan: 'mâu thuẫn', bi_bac_bo: 'bị bác bỏ', tinh: 'tính toán (chắc chắn)',
}
