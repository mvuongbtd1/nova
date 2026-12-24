// NOVA – danh sách động từ để tìm chỗ tách câu "chủ ngữ + động từ + phần sau" (chủ 24/12: dạy cấu trúc câu).
// Từ loại trong từ điển mở không đủ tin ("hút", "gáy" ghi là danh từ) nên dùng danh sách tay, hai bậc:
//   MANH: gần như luôn là động từ khi đứng sau chủ ngữ ("Nam châm HÚT sắt", "Con bò ĂN cỏ").
//   YEU: cũng hay nằm trong tên ("nam CHÂM", "con BÒ", "đi VỀ") – chỉ dùng khi câu không có động từ mạnh.
// Hay đứng trong tên ghép (máy TÍNH, học SINH, đồ CHƠI, bài HÁT, buổi SÁNG…): không dùng làm chỗ tách.
const BO = new Set('sôi đông lớn kết đá chín thức tính in ghi cân đo chiếu lọc bơm giặt rửa may quay phát sáng cười hát vẽ học sinh chơi xây nấu đánh cắt mua bán nói đọc viết xem nghe sống chết'.split(' '))
export const MANH = new Set(`ăn uống hút bắt săn vồ gặm nhai nuốt mổ rỉa liếm cắn đốt chích húc đá cào
bay bơi chạy nhảy lặn leo trèo lội phi lướt trượt
gáy sủa hót kêu rống gầm hú rít vo ve rên khóc cười hát nói la hét gọi thì_thầm
ngủ thức nghỉ chơi học đọc viết vẽ xem nghe nhìn ngửi nếm sờ thấy biết hiểu nhớ quên nghĩ
sống chết sinh đẻ ấp nở lớn mọc rụng héo nảy ra_hoa kết trổ chín thối
làm xây dựng sửa chữa nấu rửa giặt quét lau tưới trồng gieo gặt cấy bón hái nhổ
mua bán trả vay cho tặng gửi nhận lấy mang đem kéo đẩy ném bắn đánh đập cắt chặt
thở hít tiêu_hóa bơm lọc chảy tan đông sôi bốc cháy nổ phát chiếu sáng tỏa
dẫn truyền giữ chứa đựng che phủ bảo_vệ chống ngăn giúp cung_cấp tạo sản_xuất
thích yêu ghét sợ muốn cần tìm đợi chờ gặp thăm mời đón đưa chở
quay xoay lăn rơi trôi thổi thấm hấp_thụ phản_chiếu tiết thải
dệt may đan đúc rèn nặn khắc in chụp quay_phim ghi đếm đo cân tính
đuổi rượt dọa giẫm dẫm phá hại nuôi chăm dạy cứu bảo kiếm canh trông gác nhặt ôm bế cõng hôn vuốt gãi tha cắp ăn_trộm sinh_ra đóng_băng di_cư ngủ_đông lột thay_lông đổi_màu ẩn_nấp ngụy_trang săn_mồi kiếm_ăn làm_tổ`.split(/\s+/).map((w) => w.replace(/_/g, ' ')).filter((w) => w && !BO.has(w)))
export const YEU = new Set(['bò', 'đi', 'về', 'đến', 'tới', 'lên', 'xuống', 'ra', 'vào', 'qua', 'châm', 'đứng', 'nằm', 'ngồi', 'cày', 'ở lại', 'quét', 'đóng', 'mở'])
// Trạng từ được đứng giữa chủ ngữ và động từ ("Mèo THƯỜNG bắt chuột", "Chim ĐANG hót").
export const TRUOC_DT = new Set(['thường', 'hay', 'đang', 'đã', 'sẽ', 'luôn', 'vẫn', 'cũng', 'chỉ', 'biết', 'rất', 'hay'])
// Chữ đầu của danh từ ghép "lực HÚT", "sự CHÁY", "khí THẢI", "tầm NHÌN", "tốc độ RƠI": chữ sau không phải động từ.
export const DAU_DANH = new Set(['lực', 'sự', 'khí', 'tầm', 'dây', 'máy', 'nồi', 'bàn', 'đồ', 'việc', 'cuộc', 'nơi', 'chỗ', 'phòng', 'độ', 'tế', 'nhà', 'người', 'chim', 'cá', 'xe', 'tàu', 'gây', 'tạo', 'xảy', 'trả'])
