// NOVA – Huấn luyện bằng giáo án (chủ 20/12): chủ chép yêu cầu cho AI bên ngoài soạn câu theo mẫu,
// dán kết quả vào (bao nhiêu cũng được), NOVA lọc trên máy (không tốn lượt) → gửi vào HÀNG CHỜ của thầy AI →
// mỗi 15 phút thầy chấm ~200 câu (gemma) → câu đạt vào não chung, mọi máy học dần.
import { phanTich, chuVoNghia } from './ngon-ngu.js'
import { tv } from './kho.js'

export const GOI_MOI_LAN = 2000 // câu mỗi lần gửi lên hàng chờ (gửi nhiều lần nếu dài hơn)

// Đoạn yêu cầu chép sang ChatGPT / Gemini / Claude…
// Chủ đề từ ngữ (chủ 22/12: chọn "từ gần nghĩa" thì AI ngoài viết "Đẹp là tính từ.", "Đẹp có nét chung."):
// mỗi chủ đề từ ngữ chỉ dùng ĐÚNG một mẫu câu NOVA hiểu.
const MAU_TU_NGU = [
  [/gần nghĩa|đồng nghĩa|cùng nghĩa/i, 'X giống Y.', 'hai từ gần nghĩa, cùng loại từ', ['Đẹp giống xinh.', 'Vui giống mừng.', 'To giống lớn.', 'Nhanh giống mau.']],
  [/trái nghĩa/i, 'X trái với Y.', 'hai từ nghĩa trái ngược nhau', ['Nóng trái với lạnh.', 'Cao trái với thấp.', 'Ngày trái với đêm.']],
  [/tên gọi khác|còn gọi là/i, 'X còn gọi là Y.', 'hai tên của cùng một vật, một nơi', ['Lợn còn gọi là heo.', 'Thành phố Hồ Chí Minh còn gọi là Sài Gòn.']],
]
export function yeuCauSoan(chuDe = '', so = 200) {
  chuDe = String(chuDe || '').trim() || 'kiến thức phổ thông tiểu học (con vật, cây cối, đồ vật, địa lý Việt Nam, cơ thể người, thời tiết)'
  so = Math.max(10, Math.min(5000, Number(so) || 200))
  const tn = MAU_TU_NGU.find(([re]) => re.test(chuDe))
  if (tn) return `Hãy soạn giáo án cho NOVA, một trí tuệ nhân tạo chỉ hiểu tiếng Việt viết theo mẫu câu cố định.
Chủ đề: ${chuDe}.
Viết ${so} câu, MỌI câu theo ĐÚNG một mẫu: ${tn[1]} (${tn[2]}), có dấu đầy đủ, kết thúc bằng dấu chấm. Ví dụ:
${tn[3].join('\n')}
Luật:
- X, Y là từ ngắn 1–3 chữ, viết đủ chữ, không dấu phẩy.
- KHÔNG viết câu nói về loại từ hay giải thích ("Đẹp là tính từ.", "Đẹp có nét chung.", "Hai từ này giống nhau.").
- Chỉ viết cặp CHẮC CHẮN đúng, không lặp cặp.
Chỉ trả về các câu, MỖI DÒNG MỘT CÂU, không đánh số, không tiêu đề, không giải thích.`
  return `Hãy soạn giáo án cho NOVA, một trí tuệ nhân tạo chỉ hiểu tiếng Việt viết theo mẫu câu cố định.
Chủ đề: ${chuDe}.
Viết ${so} câu, mỗi câu theo ĐÚNG một trong các mẫu sau, có dấu đầy đủ, kết thúc bằng dấu chấm:
- X là Y. (X thuộc loại Y: "Chim sẻ là chim.", "Cá voi là thú.")
- X là một Y. (cá thể / nơi chốn cụ thể: "Hà Nội là một thành phố.")
- X có Y. ("Chim có cánh.") · X không có Y. · X không là Y.
- X có N Y. (đếm, viết số bằng chữ số: "Chim có 2 chân.", "Côn trùng có 6 chân.", "Hình tam giác có 3 cạnh.")
- X ở Y. ("Huế ở Việt Nam.", "Cá mập ở biển.") — viết "ở", không viết "sống ở", "nằm ở".
- Q của X là Y. ("Thủ đô của Pháp là Pa-ri.", "Màu của lá cây là màu xanh.")
- Nếu A thì B. ("Nếu trời mưa thì đường ướt.")
- A gây ra B. · X giống Y. · X trái với Y. · X lớn hơn Y. · X nhỏ hơn Y. · X dùng để Y.
- Năm N, X P. ("Năm 1945, Việt Nam độc lập.")
- X P. với P là MỘT từ chỉ việc làm hoặc tính chất ("Chim bay.", "Băng lạnh.")
- X còn gọi là Y. (tên khác của cùng một vật)
Luật:
- X, Y là danh từ ngắn 1–4 từ, viết đủ chữ. Một vật luôn dùng đúng một tên. Không dấu phẩy trong tên.
- Tên nước ngoài viết theo kiểu sách giáo khoa Việt Nam (Tô-ky-ô, Pa-ri, Luân Đôn, Oa-sinh-tơn).
- Chỉ viết điều CHẮC CHẮN đúng với mọi trường hợp. Không dùng "thường", "có thể", "một số", "nhiều", "rất". Không ý kiến.
- Đa dạng mẫu câu, không lặp ý.
Chỉ trả về các câu, MỖI DÒNG MỘT CÂU, không đánh số, không tiêu đề, không giải thích.`
}

// Tách văn bản dán vào thành từng câu (bỏ gạch đầu dòng, số thứ tự, dòng trống).
export function tachDong(chu) {
  const ra = []
  for (let d of String(chu || '').split(/\r?\n/)) {
    d = d.replace(/^[\s\-•*–+>]+|^\s*\d+[.)]\s*/g, '').replace(/\*\*/g, '').trim()
    if (!d || /:\s*$/.test(d)) continue // dòng trống, dòng tiêu đề ("Giáo án về gia cầm:")
    for (const c of d.match(/[^.!?]+[.!?]?/g) || []) { const s = c.trim(); if (s.length > 2) ra.push(/[.!?]$/.test(s) ? s : s + '.') }
  }
  return ra
}

// Lọc trên máy: câu dạy hợp lệ, có nghĩa, chưa biết. Trả về { moi, da_biet, sai }.
export function locGiaoAn(kho, chu) {
  const moi = [], sai = [], thay = new Set()
  let daBiet = 0
  const biet = (t) => kho.biet(t)
  for (const c of tachDong(chu)) {
    const k = c.toLowerCase()
    if (thay.has(k)) continue
    thay.add(k)
    const pt = phanTich(c, biet)
    if ((pt.kieu !== 'day' && pt.kieu !== 'ten_khac') || /\?/.test(c) || chuVoNghia(pt, biet)) { sai.push(c); continue }
    // Câu mơ hồ, không nói được điều gì ("Đẹp có nét chung.", "Hai từ có điểm giống nhau.").
    if (/(?:^|\s)(?:nét chung|điểm chung|đặc điểm chung|điểm giống|nét giống|giống nhau|nghĩa giống|ý nghĩa|nhiều nghĩa)\s*[.!]?$/i.test(c)) { sai.push(c); continue }
    if (pt.kieu === 'day' && !(pt.dk || []).length && biet(pt.ve.ct) && biet(pt.ve.dt)) {
      const ct = kho.khoaCua(pt.ve.ct), dt = kho.khoaCua(pt.ve.dt)
      if (kho.cua(ct).some((p) => p.qh === pt.ve.qh && p.dt === dt && !p.dk.length && (tv(p).f <= 0.5) === !!pt.ve.phu)) { daBiet++; continue }
    }
    if (pt.kieu === 'ten_khac' && kho.khoaCua(pt.chinh) === kho.khoaCua(pt.phu)) { daBiet++; continue }
    moi.push(c)
  }
  return { moi, da_biet: daBiet, sai }
}
