// Gói kiến thức gốc THỬ của NOVA (bản 0.1). Claude soạn theo kiến thức phổ thông tiểu học, CHƯA phải
// gói 2.000 câu chép từ sách giáo khoa (việc đó làm sau). Chỉ chủ sửa gói gốc (sửa file này trong kho).
// Mỗi câu phải đúng mẫu tiếng Việt có kiểm soát; npm test kiểm tra điều đó và kiểm tra gói không tự mâu thuẫn.
export const GOI_GOC = {
  ten: 'Gói gốc thử 0.1',
  ban: 4, // tăng số này khi thêm câu: máy đã có gói sẽ nạp thêm câu mới (câu cũ không tính thêm bằng chứng)
  cau: [
    // Động vật
    'Thú là động vật.', 'Chim là động vật.', 'Cá là động vật.', 'Côn trùng là động vật.', 'Bò sát là động vật.', 'Lưỡng cư là động vật.',
    'Chó là thú.', 'Mèo là thú.', 'Bò là thú.', 'Trâu là thú.', 'Ngựa là thú.', 'Lợn là thú.', 'Dê là thú.', 'Voi là thú.',
    'Hổ là thú.', 'Khỉ là thú.', 'Thỏ là thú.', 'Chuột là thú.', 'Cá voi là thú.', 'Dơi là thú.',
    'Thú có lông mao.', 'Thú đẻ con.', 'Thú nuôi con bằng sữa.',
    'Chó có 4 chân.', 'Mèo có 4 chân.', 'Bò có 4 chân.', 'Trâu có 4 chân.', 'Ngựa có 4 chân.', 'Lợn có 4 chân.', 'Dê có 4 chân.',
    'Voi có 4 chân.', 'Chuột có 4 chân.', 'Cá voi không có 4 chân.', 'Cá voi ở biển.', 'Cá voi không là cá.',
    'Bò ăn cỏ.', 'Trâu ăn cỏ.', 'Dê ăn cỏ.', 'Ngựa ăn cỏ.', 'Hổ ăn thịt.', 'Mèo bắt chuột.', 'Mèo giống hổ.', 'Dơi bay.',
    'Voi lớn hơn ngựa.', 'Ngựa lớn hơn chó.', 'Chó lớn hơn chuột.', 'Voi có vòi.',
    'Thú có 4 chân.', 'Chim có 2 chân.', 'Cá không có chân.', 'Cá voi không có chân.', 'Dơi có 2 chân.', 'Khỉ có 4 chân.',
    'Người có 2 chân.', 'Người có 2 tay.', 'Ếch có 4 chân.', 'Rùa có 4 chân.', 'Cá sấu có 4 chân.', 'Thằn lằn có 4 chân.',
    'Cua có 8 chân.', 'Cua có 2 càng.', 'Tôm có 10 chân.', 'Giun không có chân.', 'Ốc sên không có chân.',
    'Cua là động vật.', 'Tôm là động vật.', 'Giun là động vật.', 'Ốc sên là động vật.', 'Nhện là động vật.', 'Người là động vật.',
    'Chim có cánh.', 'Chim có lông vũ.', 'Chim có mỏ.', 'Chim đẻ trứng.', 'Chim bay.',
    'Sẻ là chim.', 'Cò là chim.', 'Đại bàng là chim.', 'Gà là chim.', 'Vịt là chim.', 'Chim cánh cụt là chim.', 'Đà điểu là chim.',
    'Chim cánh cụt không bay.', 'Đà điểu không bay.', 'Chim cánh cụt ở Nam Cực.', 'Chim cánh cụt bơi giỏi.',
    'Cá có vây.', 'Cá có mang.', 'Cá sống dưới nước.', 'Cá đẻ trứng.', 'Cá chép là cá.', 'Cá rô là cá.', 'Cá mập là cá.',
    'Côn trùng có 6 chân.', 'Ong là côn trùng.', 'Kiến là côn trùng.', 'Bướm là côn trùng.', 'Muỗi là côn trùng.', 'Ong làm mật.',
    'Nhện không là côn trùng.', 'Nhện có 8 chân.',
    'Rắn là bò sát.', 'Rùa là bò sát.', 'Cá sấu là bò sát.', 'Thằn lằn là bò sát.', 'Bò sát đẻ trứng.', 'Rắn không có chân.', 'Rùa có mai.',
    'Ếch là lưỡng cư.', 'Ếch đẻ trứng.',
    // Loài quen mà từ điển nhiều nghĩa nên chưa được dạy (chủ 23/12)
    'Hổ còn gọi là cọp.', 'Hổ còn gọi là hùm.',
    'Nhuyễn thể là động vật.', 'Bạch tuộc là nhuyễn thể.', 'Ốc là nhuyễn thể.', 'Dế là côn trùng.', 'Dĩn là côn trùng.', 'Rệp là côn trùng.', 'Chấy là côn trùng.', 'Rận là côn trùng.',
    'Ruồi là côn trùng.', 'Nhặng là ruồi.', 'Đười ươi là thú.', 'Chó rừng là thú.', 'Mèo rừng là thú.', 'Chuột lang là thú.', 'Cá nhà táng là thú.',
    'Nhái là lưỡng cư.', 'Đồi mồi là rùa.', 'Cá ngựa là cá.', 'Gà trống là gà.', 'Gà mái là gà.', 'Gà rừng là gà.', 'Vịt trời là vịt.', 'Le le là vịt.', 'Yểng là chim.',
    'Vạc là chim.', 'Giun đất là giun.', 'Giun đũa là giun.', 'Giun kim là giun.', 'Cuốn chiếu là động vật.', 'Sam là động vật.', 'Sâu róm là động vật.',
    // Thực vật
    'Cây là thực vật.', 'Cây có rễ.', 'Cây có lá.', 'Cây cần nước.', 'Cây cần ánh sáng.', 'Lá cây có màu xanh.',
    'Cây lúa là cây.', 'Cây xoài là cây.', 'Cây tre là cây.', 'Cây xương rồng là cây.', 'Cây xương rồng có gai.',
    'Hoa sen là hoa.', 'Hoa hồng là hoa.', 'Hoa hồng có gai.', 'Nấm không là thực vật.', 'Rễ hút nước.',
    'Nếu cây thiếu nước thì cây héo.',
    'Cách chăm sóc cây: tưới nước, bón phân, nhổ cỏ.', 'Cách chăm sóc chó: cho ăn, tắm, dắt đi dạo.',
    // Cơ thể người
    'Người có tim.', 'Người có phổi.', 'Tim bơm máu.', 'Phổi dùng để thở.', 'Mắt dùng để nhìn.', 'Tai dùng để nghe.',
    'Mũi dùng để ngửi.', 'Răng dùng để nhai.', 'Người có bộ phận tim.', 'Người có bộ phận phổi.', 'Người có bộ phận mắt.', 'Người có bộ phận tai.', 'Người có bộ phận mũi.', 'Người có bộ phận răng.',
    // Đồ vật
    'Dao dùng để cắt.', 'Kéo dùng để cắt.', 'Bút dùng để viết.', 'Thuyền dùng để đi trên nước.', 'Xe đạp dùng để đi lại.',
    'Ô dùng để che mưa.', 'Quạt dùng để làm mát.', 'Đèn dùng để chiếu sáng.', 'Cốc dùng để đựng nước.', 'Gạo dùng để nấu cơm.',
    'Xe đạp có bộ phận bánh xe.', 'Xe đạp có bộ phận bàn đạp.', 'Thuyền có bộ phận mái chèo.', 'Ô có bộ phận cán.', 'Ô có bộ phận tán.',
    // Địa lý
    'Việt Nam là một quốc gia.', 'Việt Nam ở châu Á.', 'Hà Nội là một thành phố.', 'Hà Nội ở Việt Nam.', 'Huế là một thành phố.',
    'Huế ở Việt Nam.', 'Đà Nẵng là một thành phố.', 'Đà Nẵng ở Việt Nam.', 'Cần Thơ là một thành phố.', 'Cần Thơ ở Việt Nam.',
    'Thành phố Hồ Chí Minh ở Việt Nam.', 'Pháp là một quốc gia.', 'Pháp ở châu Âu.', 'Nhật Bản là một quốc gia.', 'Nhật Bản ở châu Á.',
    'Ai Cập ở châu Phi.', 'Úc ở châu Đại Dương.', 'Lào ở châu Á.',
    'Thủ đô của Việt Nam là Hà Nội.', 'Thủ đô của Pháp là Pa-ri.', 'Thủ đô của Nhật Bản là Tô-ky-ô.', 'Thủ đô của Úc là Can-bê-ra.',
    'Thủ đô của Lào là Viêng Chăn.', 'Thủ đô của Cam-pu-chia là Phnôm Pênh.', 'Thủ đô của Trung Quốc là Bắc Kinh.',
    'Thủ đô của Thái Lan là Băng Cốc.', 'Thủ đô của Anh là Luân Đôn.',
    'Tô-ky-ô ở Nhật Bản.', 'Thành phố Hồ Chí Minh còn gọi là Sài Gòn.',
    'Sông Hồng ở Việt Nam.', 'Phan-xi-păng là một ngọn núi.', 'Phan-xi-păng ở Việt Nam.', 'Vịnh Hạ Long ở Việt Nam.',
    // Trái Đất và bầu trời
    'Mặt Trời là một ngôi sao.', 'Trái Đất là một hành tinh.', 'Sao Hỏa là một hành tinh.', 'Sao Mộc là một hành tinh.',
    'Mặt Trăng là một vệ tinh.', 'Mặt Trời lớn hơn Trái Đất.', 'Trái Đất lớn hơn Mặt Trăng.', 'Sao Mộc lớn hơn Trái Đất.',
    // Nước, thời tiết
    'Nhiệt độ sôi của nước là 100 độ C.', 'Nhiệt độ đông đặc của nước là 0 độ C.', 'Nếu nước dưới 0 độ thì nước đóng băng.',
    'Nếu trời mưa thì đường ướt.', 'Nếu trời mưa thì đất ướt.', 'Nếu tuyết tan thì đường ướt.', 'Nếu trời nắng thì đất khô.', 'Mưa lớn gây ra lũ.', 'Khói thuốc lá gây ra bệnh phổi.',
    'Nóng trái với lạnh.', 'Sáng trái với tối.', 'Cao trái với thấp.',
    // Lịch sử
    'Năm 1945, Việt Nam độc lập.', 'Năm 1975, Việt Nam thống nhất.',
    // Toán
    'Hình vuông có 4 cạnh.', 'Hình chữ nhật có 4 cạnh.', 'Hình tam giác có 3 cạnh.', 'Hình tròn không có cạnh.',
    'Hình vuông là hình chữ nhật.', 'Hình chữ nhật có 4 góc vuông.', 'Số 2 là số chẵn.', 'Số 3 là số lẻ.', 'Số 10 lớn hơn số 9.',
    'Số phút của một giờ là 60.', 'Số giờ của một ngày là 24.', 'Số ngày của một tuần là 7.', 'Số tháng của một năm là 12.',
    // Đời sống
    'Rau xanh có nhiều vitamin.', 'Sữa có can-xi.', 'Nước sạch dùng để uống.',
  ],
}
