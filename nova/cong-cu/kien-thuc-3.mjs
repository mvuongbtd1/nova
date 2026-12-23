// Kiến thức nạp đợt 3: TỪ VỰNG THƯỜNG NGÀY (chủ 23/12: "nova còn yếu từ vựng lắm").
// Đếm não lúc đó: 7.361 từ, chỉ ~1.000 từ có từ 3 điều trở lên; thiếu hẳn cơm, đẹp, ngủ…; động từ / tính từ gần như trống.
// Đợt này: ăn uống, nhà cửa, quần áo, trường học, giao thông, nơi chốn, thời gian, thiên nhiên, hình – màu,
// cảm xúc, tính từ và động từ trái nghĩa, động từ thường ngày, cơ thể – sức khỏe, con người.
// Câu viết đúng khuôn NOVA đọc được (là / là một / có / không có / ở / dùng để / gây ra / trái với / màu của / chất liệu của / thức ăn của).
//   node cong-cu/kien-thuc-3.mjs [thư-mục-ra]   → mỗi chủ đề một tệp JSON cho POST /nap-thang
const hoa = (x) => x.replace(/^./, (c) => c.toUpperCase())
const hang = (ds, mau) => ds.map((x) => mau.replace('{x}', mau.startsWith('{x}') ? hoa(x) : x))
// {a} chỉ viết hoa khi đứng đầu câu: chữ hoa giữa câu NOVA hiểu là tên riêng.
const cap = (ds, mau) => ds.map(([a, b]) => mau.replace('{a}', mau.startsWith('{a}') ? hoa(a) : a).replace('{b}', b))
// "a: b1, b2" → nhiều câu cùng khuôn
const nhieu = (o, mau) => Object.entries(o).flatMap(([a, ds]) => ds.split(/,\s*/).map((b) => mau.replace('{a}', mau.startsWith('{a}') ? hoa(a) : a).replace('{b}', b)))
// Cặp trái nghĩa: ghi cả hai chiều.
const trai = (ds) => ds.flatMap(([a, b]) => [`${hoa(a)} trái với ${b}.`, `${hoa(b)} trái với ${a}.`])

export const BAI = {
  'Ăn uống': [
    ...hang(['cơm', 'phở', 'bún', 'bánh mì', 'xôi', 'cháo', 'canh', 'bánh chưng', 'bánh cuốn', 'bánh xèo', 'chả giò', 'nem rán', 'bún chả', 'bún bò', 'hủ tiếu', 'mì', 'miến',
      'cơm tấm', 'gỏi cuốn', 'bánh bao', 'bánh tét', 'thịt kho', 'cá kho', 'rau luộc', 'trứng rán', 'đậu phụ', 'giò lụa', 'lẩu', 'súp', 'bánh ngọt', 'kem', 'kẹo', 'bánh quy', 'sữa chua', 'chè'], '{x} là một món ăn.'),
    ...hang(['nước', 'sữa', 'trà', 'cà phê', 'nước cam', 'nước chanh', 'nước dừa', 'nước mía', 'sinh tố', 'nước ngọt', 'sữa đậu nành', 'trà sữa'], '{x} là đồ uống.'),
    ...hang(['muối', 'đường', 'nước mắm', 'hạt tiêu', 'tỏi', 'hành', 'gừng', 'sả', 'xì dầu', 'giấm', 'bột ngọt', 'nghệ', 'mắm tôm', 'tương ớt'], '{x} là gia vị.'),
    ...cap([['cơm', 'gạo'], ['phở', 'bột gạo'], ['bún', 'bột gạo'], ['bánh mì', 'bột mì'], ['xôi', 'gạo nếp'], ['cháo', 'gạo'], ['bánh chưng', 'gạo nếp'], ['đậu phụ', 'đậu nành'],
      ['sữa đậu nành', 'đậu nành'], ['nước mắm', 'cá'], ['giò lụa', 'thịt lợn'], ['bánh quy', 'bột mì'], ['mì', 'bột mì'], ['sữa chua', 'sữa'], ['kẹo', 'đường'], ['rượu', 'gạo'],
      ['nước cam', 'quả cam'], ['nước chanh', 'quả chanh'], ['nước mía', 'cây mía'], ['bơ', 'sữa'], ['phô mai', 'sữa'], ['bánh tét', 'gạo nếp'], ['miến', 'bột dong']], 'Chất liệu của {a} là {b}.'),
    'Muối có vị mặn.', 'Đường có vị ngọt.', 'Chanh có vị chua.', 'Ớt có vị cay.', 'Cà phê có vị đắng.', 'Mướp đắng có vị đắng.', 'Giấm có vị chua.', 'Nước mắm có vị mặn.', 'Mật ong có vị ngọt.',
    'Gừng có vị cay.', 'Hạt tiêu có vị cay.', 'Kẹo có vị ngọt.', 'Me có vị chua.', 'Hồng xanh có vị chát.',
    ...cap([['bát', 'đựng cơm'], ['đũa', 'gắp thức ăn'], ['thìa', 'xúc thức ăn'], ['dĩa', 'xiên thức ăn'], ['đĩa', 'đựng thức ăn'], ['cốc', 'đựng nước uống'], ['nồi', 'nấu ăn'],
      ['chảo', 'rán thức ăn'], ['dao', 'cắt'], ['thớt', 'kê khi thái'], ['ấm', 'đun nước'], ['nồi cơm điện', 'nấu cơm'], ['bếp', 'đun nấu'], ['tủ lạnh', 'giữ lạnh thức ăn'],
      ['muôi', 'múc canh'], ['rổ', 'đựng rau'], ['bình nước', 'đựng nước'], ['lò vi sóng', 'hâm nóng thức ăn'], ['ống hút', 'hút nước uống'], ['khăn ăn', 'lau miệng']], '{a} dùng để {b}.'),
    'Một ngày có 3 bữa ăn.', 'Bữa sáng là một bữa ăn.', 'Bữa trưa là một bữa ăn.', 'Bữa tối là một bữa ăn.',
    'Ăn sáng là ăn bữa sáng.', 'Nấu ăn là làm chín thức ăn.', 'Người cần ăn.', 'Người cần uống nước.',
    'Ăn quá no gây ra đau bụng.', 'Ăn nhiều đồ ngọt gây ra sâu răng.', 'Ăn rau gây ra khỏe mạnh.', 'Uống đủ nước gây ra khỏe mạnh.', 'Nhịn ăn gây ra đói.', 'Đói gây ra mệt.',
    'Gạo là lương thực.', 'Ngô là lương thực.', 'Khoai lang là lương thực.', 'Sắn là lương thực.', 'Lúa mì là lương thực.',
    'Thịt lợn là thịt.', 'Thịt bò là thịt.', 'Thịt gà là thịt.', 'Thịt vịt là thịt.', 'Thịt có chất đạm.', 'Trứng có chất đạm.', 'Sữa có canxi.', 'Rau có vitamin.', 'Trái cây có vitamin.', 'Cơm có tinh bột.',
    'Đói trái với no.', 'No trái với đói.', 'Ngọt trái với đắng.', 'Đắng trái với ngọt.', 'Mặn trái với nhạt.', 'Nhạt trái với mặn.',
  ],
  'Nhà cửa': [
    ...hang(['phòng khách', 'phòng ngủ', 'nhà bếp', 'nhà tắm', 'nhà vệ sinh', 'phòng ăn', 'ban công', 'sân', 'cầu thang', 'mái nhà', 'cửa sổ', 'cửa ra vào', 'tường', 'sàn nhà', 'trần nhà', 'gác xép'], 'Nhà có {x}.'),
    ...cap([['phòng khách', 'tiếp khách'], ['phòng ngủ', 'ngủ'], ['nhà bếp', 'nấu ăn'], ['nhà tắm', 'tắm rửa'], ['phòng ăn', 'ăn cơm'], ['cửa sổ', 'đón ánh sáng'], ['cửa ra vào', 'đi ra đi vào'],
      ['mái nhà', 'che mưa nắng'], ['cầu thang', 'lên xuống tầng'], ['hàng rào', 'bảo vệ nhà'], ['ổ khóa', 'khóa cửa'], ['chuông cửa', 'báo có khách']], '{a} dùng để {b}.'),
    ...cap([['giường', 'nằm ngủ'], ['gối', 'kê đầu'], ['chăn', 'đắp cho ấm'], ['màn', 'chống muỗi'], ['đệm', 'nằm cho êm'], ['tủ quần áo', 'cất quần áo'], ['bàn', 'đặt đồ vật'], ['ghế', 'ngồi'],
      ['ghế sofa', 'ngồi nghỉ'], ['quạt', 'làm mát'], ['điều hòa', 'làm mát phòng'], ['đèn', 'chiếu sáng'], ['ti vi', 'xem phim'], ['máy giặt', 'giặt quần áo'], ['bàn là', 'là quần áo'],
      ['gương', 'soi mặt'], ['lược', 'chải tóc'], ['bàn chải đánh răng', 'đánh răng'], ['kem đánh răng', 'đánh răng'], ['xà phòng', 'rửa tay'], ['dầu gội', 'gội đầu'], ['khăn tắm', 'lau người'],
      ['chổi', 'quét nhà'], ['cây lau nhà', 'lau nhà'], ['thùng rác', 'đựng rác'], ['ổ cắm điện', 'cắm điện'], ['rèm cửa', 'che nắng'], ['đồng hồ', 'xem giờ'], ['báo thức', 'đánh thức'],
      ['thảm', 'trải sàn'], ['kệ sách', 'để sách'], ['bình hoa', 'cắm hoa'], ['máy hút bụi', 'hút bụi'], ['bình nóng lạnh', 'đun nước tắm'], ['vòi nước', 'lấy nước'], ['bồn rửa', 'rửa bát']], '{a} dùng để {b}.'),
    'Giường ở phòng ngủ.', 'Gối ở phòng ngủ.', 'Tủ quần áo ở phòng ngủ.', 'Bếp ở nhà bếp.', 'Tủ lạnh ở nhà bếp.', 'Ghế sofa ở phòng khách.', 'Ti vi ở phòng khách.', 'Bồn tắm ở nhà tắm.',
    'Vòi sen ở nhà tắm.', 'Bàn chải đánh răng ở nhà tắm.', 'Bồn rửa ở nhà bếp.', 'Bàn ăn ở phòng ăn.',
    'Nhà là nơi ở.', 'Nhà sàn là một loại nhà.', 'Chung cư là một loại nhà.', 'Biệt thự là một loại nhà.', 'Nhà tranh là một loại nhà.', 'Nhà sàn ở miền núi.',
    'Bàn có 4 chân.', 'Ghế có 4 chân.', 'Ghế có lưng tựa.', 'Giường có chân.', 'Quạt có cánh quạt.', 'Quạt cần điện.', 'Ti vi cần điện.', 'Tủ lạnh cần điện.', 'Đèn cần điện.', 'Máy giặt cần nước.',
    ...cap([['bàn', 'gỗ'], ['ghế', 'gỗ'], ['tủ', 'gỗ'], ['cửa sổ', 'kính'], ['gương', 'kính'], ['mái nhà', 'ngói'], ['tường', 'gạch'], ['chăn', 'bông'], ['gối', 'bông'], ['nhà tranh', 'rơm'], ['chổi', 'rơm']], 'Chất liệu của {a} là {b}.'),
    'Dọn dẹp nhà cửa gây ra sạch sẽ.', 'Mở cửa sổ gây ra thoáng mát.', 'Quên tắt bếp gây ra cháy nhà.', 'Chập điện gây ra cháy nhà.',
  ],
  'Quần áo': [
    ...hang(['áo', 'quần', 'váy', 'áo sơ mi', 'áo phông', 'áo khoác', 'áo len', 'áo dài', 'quần đùi', 'quần bò', 'áo mưa', 'áo ấm', 'đồ ngủ', 'đồng phục', 'áo bà ba', 'yếm'], '{x} là quần áo.'),
    ...hang(['mũ', 'nón lá', 'giày', 'dép', 'tất', 'găng tay', 'khăn quàng', 'thắt lưng', 'cà vạt', 'kính râm', 'đồng hồ đeo tay', 'nhẫn', 'vòng cổ', 'khẩu trang', 'ủng', 'guốc'], '{x} là phụ kiện.'),
    ...cap([['áo mưa', 'che mưa'], ['áo khoác', 'giữ ấm'], ['áo len', 'giữ ấm'], ['mũ', 'che nắng'], ['nón lá', 'che mưa nắng'], ['giày', 'bảo vệ chân'], ['dép', 'đi trong nhà'], ['tất', 'giữ ấm chân'],
      ['găng tay', 'giữ ấm tay'], ['khăn quàng', 'giữ ấm cổ'], ['thắt lưng', 'giữ quần'], ['kính râm', 'che nắng cho mắt'], ['khẩu trang', 'che miệng và mũi'], ['ủng', 'lội nước'], ['mũ bảo hiểm', 'bảo vệ đầu'],
      ['túi xách', 'đựng đồ'], ['ví', 'đựng tiền'], ['ô', 'che mưa'], ['cúc áo', 'cài áo'], ['khóa kéo', 'đóng áo']], '{a} dùng để {b}.'),
    ...cap([['áo len', 'len'], ['áo phông', 'vải'], ['quần bò', 'vải bò'], ['áo lụa', 'lụa'], ['nón lá', 'lá cọ'], ['giày da', 'da'], ['áo mưa', 'ni lông'], ['dép tổ ong', 'nhựa'], ['áo bông', 'bông'], ['guốc', 'gỗ']], 'Chất liệu của {a} là {b}.'),
    'Áo dài là trang phục truyền thống của Việt Nam.', 'Áo có tay áo.', 'Áo có cổ áo.', 'Áo sơ mi có cúc áo.', 'Quần có ống quần.', 'Giày có đế giày.', 'Nón lá có hình nón.',
    'Mùa đông cần áo ấm.', 'Trời mưa cần áo mưa.', 'Đi xe máy cần mũ bảo hiểm.',
    'Thợ may may quần áo.', 'Máy may dùng để may quần áo.', 'Kim dùng để khâu.', 'Chỉ dùng để khâu.', 'Kéo dùng để cắt vải.',
    'Mặc trái với cởi.', 'Cởi trái với mặc.', 'Rộng trái với chật.', 'Chật trái với rộng.',
  ],
  'Trường học': [
    ...hang(['lớp học', 'sân trường', 'thư viện', 'phòng thí nghiệm', 'nhà vệ sinh', 'phòng hiệu trưởng', 'phòng giáo viên', 'cổng trường', 'nhà thể chất', 'căng tin'], 'Trường học có {x}.'),
    ...hang(['bảng', 'phấn', 'bàn học', 'ghế', 'quạt', 'đèn', 'tranh ảnh'], 'Lớp học có {x}.'),
    ...hang(['học sinh', 'giáo viên', 'hiệu trưởng', 'bảo vệ', 'lao công', 'thủ thư'], 'Trường học có {x}.'),
    ...cap([['bút', 'viết'], ['bút chì', 'viết và vẽ'], ['bút mực', 'viết'], ['vở', 'ghi bài'], ['sách giáo khoa', 'học bài'], ['cặp sách', 'đựng sách vở'], ['thước kẻ', 'kẻ đường thẳng'],
      ['tẩy', 'xóa vết bút chì'], ['bảng', 'viết bài'], ['phấn', 'viết bảng'], ['khăn lau bảng', 'lau bảng'], ['com pa', 'vẽ hình tròn'], ['ê ke', 'vẽ góc vuông'],
      ['hộp bút', 'đựng bút'], ['bút màu', 'tô màu'], ['máy tính bỏ túi', 'làm tính'], ['từ điển', 'tra nghĩa của từ'], ['quả địa cầu', 'xem bản đồ thế giới'], ['trống trường', 'báo giờ học'],
      ['keo dán', 'dán giấy'], ['giấy', 'viết và vẽ'], ['bút xóa', 'xóa chữ viết sai'], ['bảng con', 'tập viết']], '{a} dùng để {b}.'),
    ...hang(['toán', 'tiếng Việt', 'tiếng Anh', 'khoa học', 'lịch sử', 'địa lý', 'âm nhạc', 'mĩ thuật', 'thể dục', 'tin học', 'đạo đức', 'vật lý', 'hóa học', 'sinh học', 'ngữ văn', 'công nghệ'], '{x} là một môn học.'),
    'Công việc của học sinh là học bài.', 'Công việc của giáo viên là dạy học.', 'Công việc của hiệu trưởng là quản lý trường học.', 'Công việc của thủ thư là trông thư viện.',
    'Nơi làm việc của hiệu trưởng là trường học.', 'Nơi làm việc của thủ thư là thư viện.',
    'Trường mầm non là trường học.', 'Trường tiểu học là trường học.', 'Trường trung học cơ sở là trường học.', 'Trường trung học phổ thông là trường học.', 'Trường đại học là trường học.',
    'Tiểu học có 5 lớp.', 'Một năm học có 2 học kỳ.', 'Học sinh mặc đồng phục.', 'Học sinh đeo khăn quàng đỏ.',
    'Chăm học gây ra học giỏi.', 'Lười học gây ra học kém.', 'Đọc sách gây ra hiểu biết.', 'Đi học muộn gây ra bị phạt.',
    'Học là tiếp thu kiến thức.', 'Dạy là truyền kiến thức.', 'Đọc là nhìn chữ và hiểu.', 'Viết là ghi chữ ra giấy.', 'Đếm là nói số theo thứ tự.',
    'Học trái với chơi.', 'Giỏi trái với kém.', 'Kém trái với giỏi.', 'Chăm chỉ trái với lười biếng.', 'Lười biếng trái với chăm chỉ.', 'Đúng trái với sai.', 'Sai trái với đúng.', 'Dễ trái với khó.', 'Khó trái với dễ.',
    'Hỏi trái với đáp.', 'Đáp trái với hỏi.',
  ],
  'Giao thông': [
    ...hang(['xe đạp', 'xe máy', 'ô tô', 'xe buýt', 'xe tải', 'xe khách', 'tàu hỏa', 'máy bay', 'tàu thủy', 'thuyền', 'ca nô', 'xích lô', 'xe cứu thương', 'xe cứu hỏa', 'tàu điện ngầm', 'trực thăng', 'xe ba gác', 'phà'], '{x} là phương tiện giao thông.'),
    'Xe đạp có 2 bánh.', 'Xe máy có 2 bánh.', 'Ô tô có 4 bánh.', 'Xích lô có 3 bánh.', 'Xe đạp có bàn đạp.', 'Xe đạp có yên xe.', 'Xe đạp có tay lái.', 'Xe đạp có phanh.', 'Xe máy có động cơ.', 'Ô tô có động cơ.',
    'Ô tô có vô lăng.', 'Máy bay có cánh.', 'Máy bay có động cơ.', 'Thuyền có mái chèo.', 'Thuyền buồm có buồm.', 'Tàu hỏa có toa tàu.', 'Tàu hỏa có đầu máy.',
    'Xe máy cần xăng.', 'Ô tô cần xăng.', 'Máy bay cần nhiên liệu.', 'Xe đạp không cần xăng.', 'Xe điện cần điện.',
    'Ô tô ở đường bộ.', 'Xe máy ở đường bộ.', 'Tàu hỏa ở đường sắt.', 'Máy bay ở trên trời.', 'Tàu thủy ở biển.', 'Thuyền ở sông.', 'Phà ở sông.', 'Ca nô ở sông.',
    'Máy bay ở sân bay.', 'Tàu hỏa ở nhà ga.', 'Xe buýt ở bến xe.', 'Tàu thủy ở bến cảng.',
    ...cap([['xe cứu thương', 'chở người bệnh'], ['xe cứu hỏa', 'chữa cháy'], ['xe tải', 'chở hàng'], ['xe buýt', 'chở khách'], ['xe khách', 'chở khách đi xa'], ['phà', 'chở người qua sông'],
      ['cầu', 'đi qua sông'], ['đèn giao thông', 'điều khiển xe cộ'], ['vạch kẻ đường', 'cho người đi bộ qua đường'], ['vỉa hè', 'cho người đi bộ'], ['biển báo', 'báo cho người đi đường'],
      ['còi xe', 'báo hiệu'], ['đèn pha', 'chiếu sáng đường'], ['gương chiếu hậu', 'nhìn phía sau'], ['dây an toàn', 'giữ người khi xe phanh gấp'], ['bản đồ', 'tìm đường'], ['vé tàu', 'đi tàu']], '{a} dùng để {b}.'),
    'Đèn giao thông có 3 màu.', 'Đèn đỏ báo hiệu dừng lại.', 'Đèn xanh báo hiệu được đi.', 'Đèn vàng báo hiệu đi chậm lại.',
    'Công việc của tài xế là lái xe.', 'Công việc của phi công là lái máy bay.', 'Công việc của cảnh sát giao thông là giữ trật tự giao thông.', 'Công việc của lái tàu là lái tàu hỏa.',
    'Phóng nhanh gây ra tai nạn.', 'Say rượu lái xe gây ra tai nạn.', 'Vượt đèn đỏ gây ra tai nạn.', 'Tắc đường gây ra đi muộn.', 'Khói xe gây ra ô nhiễm không khí.',
    'Đi trái với đứng.', 'Nhanh trái với chậm.', 'Chậm trái với nhanh.', 'Xa trái với gần.', 'Gần trái với xa.', 'Đến trái với đi.', 'Lên trái với xuống.', 'Xuống trái với lên.',
  ],
  'Nơi chốn': [
    ...cap([['chợ', 'nơi mua bán'], ['siêu thị', 'nơi mua bán'], ['bệnh viện', 'nơi chữa bệnh'], ['trường học', 'nơi học tập'], ['thư viện', 'nơi đọc sách'], ['bưu điện', 'nơi gửi thư'],
      ['ngân hàng', 'nơi gửi tiền'], ['công viên', 'nơi vui chơi'], ['nhà hàng', 'nơi ăn uống'], ['sân bay', 'nơi máy bay cất cánh'], ['nhà ga', 'nơi đón tàu'], ['bến xe', 'nơi đón xe'],
      ['chùa', 'nơi thờ Phật'], ['sở thú', 'nơi nuôi thú'], ['rạp chiếu phim', 'nơi xem phim'], ['bảo tàng', 'nơi trưng bày hiện vật'], ['sân vận động', 'nơi thi đấu thể thao'],
      ['nhà máy', 'nơi sản xuất'], ['hiệu thuốc', 'nơi bán thuốc'], ['trạm xăng', 'nơi bán xăng'], ['khách sạn', 'nơi nghỉ trọ'], ['đồn công an', 'nơi giữ gìn trật tự'], ['ủy ban', 'nơi làm giấy tờ'],
      ['nhà văn hóa', 'nơi sinh hoạt cộng đồng'], ['hồ bơi', 'nơi bơi lội'], ['tiệm cắt tóc', 'nơi cắt tóc'], ['quán cà phê', 'nơi uống cà phê'], ['cánh đồng', 'nơi trồng lúa'], ['nghĩa trang', 'nơi chôn người chết'],
      ['cửa hàng', 'nơi bán hàng'], ['chợ nổi', 'nơi mua bán trên sông'], ['phòng khám', 'nơi khám bệnh'], ['nhà trẻ', 'nơi trông trẻ em']], '{a} là {b}.'),
    'Chợ có người bán.', 'Chợ có người mua.', 'Bệnh viện có bác sĩ.', 'Bệnh viện có y tá.', 'Bệnh viện có giường bệnh.', 'Thư viện có sách.', 'Sở thú có voi.', 'Sở thú có hổ.', 'Công viên có cây xanh.', 'Công viên có ghế đá.',
    'Bưu điện có tem thư.', 'Nhà ga có tàu hỏa.', 'Sân bay có máy bay.', 'Bảo tàng có hiện vật.', 'Siêu thị có xe đẩy.', 'Nhà hàng có đầu bếp.', 'Nhà hàng có bồi bàn.',
    'Nông thôn có cánh đồng.', 'Nông thôn có lũy tre.', 'Thành phố có nhà cao tầng.', 'Thành phố có nhiều xe cộ.', 'Làng có giếng nước.', 'Làng có đình làng.', 'Làng có cây đa.',
    'Thành phố trái với nông thôn.', 'Nông thôn trái với thành phố.', 'Ồn ào trái với yên tĩnh.', 'Yên tĩnh trái với ồn ào.', 'Đông đúc trái với vắng vẻ.', 'Vắng vẻ trái với đông đúc.',
    'Mua trái với bán.', 'Bán trái với mua.', 'Đắt trái với rẻ.', 'Rẻ trái với đắt.', 'Tiền dùng để mua hàng.', 'Đồng là tiền của Việt Nam.',
  ],
  'Thời gian': [
    ...hang(['thứ hai', 'thứ ba', 'thứ tư', 'thứ năm', 'thứ sáu', 'thứ bảy', 'chủ nhật'], '{x} là một ngày trong tuần.'),
    ...hang(['buổi sáng', 'buổi trưa', 'buổi chiều', 'buổi tối', 'ban đêm'], '{x} là một buổi trong ngày.'),
    ...hang(['tháng một', 'tháng hai', 'tháng ba', 'tháng tư', 'tháng năm', 'tháng sáu', 'tháng bảy', 'tháng tám', 'tháng chín', 'tháng mười', 'tháng mười một', 'tháng mười hai'], '{x} là một tháng trong năm.'),
    'Thứ bảy là ngày nghỉ.', 'Chủ nhật là ngày nghỉ.', 'Hôm qua trái với ngày mai.', 'Ngày mai trái với hôm qua.',
    'Tháng hai có 28 ngày.', 'Tháng một có 31 ngày.', 'Tháng tư có 30 ngày.', 'Năm nhuận có 366 ngày.', 'Một năm có 365 ngày.', 'Một thế kỷ có 100 năm.', 'Một thập kỷ có 10 năm.', 'Một tháng có 4 tuần.',
    'Buổi sáng có mặt trời mọc.', 'Buổi tối có mặt trời lặn.', 'Ban đêm có mặt trăng.', 'Ban đêm có sao.', 'Ban ngày có mặt trời.',
    'Tết là ngày lễ.', 'Tết Trung thu là ngày lễ.', 'Quốc khánh là ngày lễ.', 'Tết có bánh chưng.', 'Tết có hoa đào.', 'Tết Trung thu có bánh trung thu.', 'Tết Trung thu có đèn ông sao.',
    'Đồng hồ có kim giờ.', 'Đồng hồ có kim phút.', 'Đồng hồ có kim giây.', 'Lịch dùng để xem ngày.',
    'Ngày trái với đêm.', 'Đêm trái với ngày.', 'Sáng trái với tối.', 'Tối trái với sáng.', 'Sớm trái với muộn.', 'Muộn trái với sớm.', 'Trước trái với sau.', 'Sau trái với trước.',
    'Quá khứ trái với tương lai.', 'Tương lai trái với quá khứ.', 'Bắt đầu trái với kết thúc.', 'Kết thúc trái với bắt đầu.', 'Mới trái với cũ.', 'Cũ trái với mới.',
  ],
  'Thiên nhiên': [
    'Trời có mây.', 'Trời có mặt trời.', 'Mặt trời là một ngôi sao.', 'Mặt trăng quay quanh Trái Đất.', 'Trái Đất quay quanh mặt trời.', 'Mặt trời cung cấp ánh sáng.', 'Mặt trời cung cấp nhiệt.',
    'Mây là hơi nước.', 'Mưa là nước rơi từ mây.', 'Gió là không khí chuyển động.', 'Sương mù là mây sát mặt đất.', 'Tuyết là nước đóng băng.', 'Băng là nước đóng băng.', 'Mưa đá là nước đóng băng.',
    'Sông có nước ngọt.', 'Biển có nước mặn.', 'Suối có nước.', 'Hồ có nước.', 'Ao có nước.', 'Biển có sóng.', 'Biển có cát.', 'Núi có đá.', 'Rừng có cây.', 'Rừng có thú.', 'Sa mạc có cát.', 'Đồng bằng có ruộng.',
    'Núi lớn hơn đồi.', 'Biển lớn hơn hồ.', 'Hồ lớn hơn ao.', 'Sông lớn hơn suối.',
    'Thác nước là nước chảy từ trên cao xuống.', 'Hang động ở núi.', 'Đảo ở biển.', 'Bãi biển ở biển.', 'San hô ở biển.',
    'Lửa nóng.', 'Băng lạnh.', 'Đá cứng.', 'Bông mềm.', 'Nước không có màu.', 'Không khí không có màu.', 'Lửa gây ra cháy.', 'Lửa cần không khí.', 'Lửa cung cấp nhiệt.',
    'Nắng gây ra khô.', 'Mưa gây ra ướt.', 'Gió gây ra mát.', 'Trời lạnh gây ra rét.', 'Sét gây ra cháy.', 'Động đất gây ra sập nhà.', 'Núi lửa gây ra cháy.', 'Sóng thần gây ra lũ lụt.',
    'Trồng cây gây ra không khí trong lành.', 'Chặt phá rừng gây ra lũ lụt.', 'Vứt rác bừa bãi gây ra ô nhiễm.',
    ...trai([['nóng', 'lạnh'], ['ấm', 'mát'], ['khô', 'ướt'], ['nắng', 'mưa'], ['trên', 'dưới'], ['cao', 'thấp'], ['sâu', 'nông'], ['trong', 'ngoài'], ['mọc', 'lặn'], ['sáng sủa', 'tối tăm']]),
  ],
  'Hình và màu': [
    ...hang(['đỏ', 'xanh', 'vàng', 'trắng', 'đen', 'tím', 'hồng', 'nâu', 'cam', 'xám', 'xanh lá cây', 'xanh dương', 'xanh da trời'], '{x} là một màu.'),
    ...hang(['hình tròn', 'hình vuông', 'hình tam giác', 'hình chữ nhật', 'hình thoi', 'hình bình hành', 'hình thang', 'hình ngôi sao', 'hình trái tim', 'hình bầu dục', 'hình lục giác', 'hình ngũ giác'], '{x} là một hình.'),
    'Hình vuông có 4 cạnh.', 'Hình vuông có 4 góc vuông.', 'Hình chữ nhật có 4 cạnh.', 'Hình chữ nhật có 4 góc vuông.', 'Hình tam giác có 3 cạnh.', 'Hình tam giác có 3 góc.', 'Hình tròn không có góc.',
    'Hình tròn không có cạnh.', 'Hình thoi có 4 cạnh.', 'Hình ngũ giác có 5 cạnh.', 'Hình lục giác có 6 cạnh.', 'Hình tròn có tâm.', 'Hình vuông là hình chữ nhật.', 'Hình lập phương có 6 mặt.',
    'Khối cầu là một khối.', 'Khối lập phương là một khối.', 'Khối trụ là một khối.', 'Khối nón là một khối.',
    ...cap([['máu', 'đỏ'], ['lá cây', 'xanh'], ['bầu trời', 'xanh'], ['mây', 'trắng'], ['tuyết', 'trắng'], ['than', 'đen'], ['sữa', 'trắng'], ['quả cam', 'cam'], ['quả chanh', 'xanh'],
      ['mặt trời', 'đỏ'], ['cỏ', 'xanh'], ['đất', 'nâu'], ['tóc', 'đen'], ['quạ', 'đen'], ['cò', 'trắng'], ['cà rốt', 'cam'], ['khói', 'xám'], ['muối', 'trắng'], ['quốc kỳ Việt Nam', 'đỏ'], ['ngôi sao trên quốc kỳ Việt Nam', 'vàng']], 'Màu của {a} là {b}.'),
    'Đỏ trộn với vàng ra màu cam.', 'Xanh dương trộn với vàng ra màu xanh lá cây.', 'Đỏ trộn với trắng ra màu hồng.', 'Đỏ trộn với xanh dương ra màu tím.',
    'Trắng trái với đen.', 'Đen trái với trắng.', 'Tròn trái với vuông.', 'Thẳng trái với cong.', 'Cong trái với thẳng.', 'Đậm trái với nhạt.',
    'Bút màu dùng để tô màu.', 'Công việc của họa sĩ là vẽ tranh.', 'Cầu vồng có màu đỏ.', 'Cầu vồng có màu tím.',
  ],
  'Cảm xúc': [
    ...hang(['vui', 'buồn', 'giận', 'sợ', 'yêu', 'ghét', 'ngạc nhiên', 'lo lắng', 'hạnh phúc', 'xấu hổ', 'tự hào', 'cô đơn', 'thương', 'nhớ', 'chán', 'bực bội', 'hồi hộp', 'ghen tị', 'biết ơn', 'thất vọng', 'hối hận', 'thích'], '{x} là một cảm xúc.'),
    'Được khen gây ra vui.', 'Được quà gây ra vui.', 'Gặp bạn bè gây ra vui.', 'Được điểm cao gây ra vui.', 'Mất đồ gây ra buồn.', 'Bị điểm kém gây ra buồn.', 'Xa nhà gây ra nhớ nhà.',
    'Bị trêu gây ra giận.', 'Bóng tối gây ra sợ.', 'Đi thi gây ra hồi hộp.', 'Làm sai gây ra xấu hổ.', 'Ở một mình gây ra cô đơn.',
    'Buồn gây ra khóc.', 'Vui gây ra cười.', 'Sợ gây ra run.', 'Giận gây ra cau mày.', 'Xấu hổ gây ra đỏ mặt.', 'Chán gây ra ngáp.',
    'Cười là biểu hiện của vui.', 'Khóc là biểu hiện của buồn.',
    ...trai([['vui', 'buồn'], ['yêu', 'ghét'], ['cười', 'khóc'], ['thích', 'ghét'], ['bình tĩnh', 'lo lắng'], ['dũng cảm', 'hèn nhát'], ['tự tin', 'rụt rè'], ['hạnh phúc', 'đau khổ'], ['khen', 'chê'], ['hiền', 'dữ'],
      ['tốt bụng', 'độc ác'], ['thật thà', 'dối trá'], ['lễ phép', 'hỗn láo'], ['hào phóng', 'keo kiệt'], ['khiêm tốn', 'kiêu ngạo'], ['siêng năng', 'lười nhác'], ['vui vẻ', 'buồn bã'], ['thân thiện', 'lạnh lùng']]),
    ...hang(['thật thà', 'dũng cảm', 'chăm chỉ', 'tốt bụng', 'lễ phép', 'khiêm tốn', 'kiên nhẫn', 'trung thực', 'hiếu thảo', 'hào phóng'], '{x} là một đức tính tốt.'),
    ...hang(['lười biếng', 'dối trá', 'ích kỷ', 'kiêu ngạo', 'hỗn láo', 'tham lam', 'độc ác', 'keo kiệt'], '{x} là một tính xấu.'),
  ],
  'Tính từ trái nghĩa': [
    ...trai([['to', 'nhỏ'], ['lớn', 'bé'], ['dài', 'ngắn'], ['rộng', 'hẹp'], ['dày', 'mỏng'], ['nặng', 'nhẹ'], ['cứng', 'mềm'], ['đầy', 'rỗng'], ['sạch', 'bẩn'], ['đẹp', 'xấu'],
      ['giàu', 'nghèo'], ['khỏe', 'yếu'], ['già', 'trẻ'], ['béo', 'gầy'], ['cao', 'lùn'], ['nhiều', 'ít'], ['thông minh', 'ngốc nghếch'], ['thật', 'giả'], ['sống', 'chết'], ['ốm', 'khỏe'],
      ['trơn', 'nhám'], ['sắc', 'cùn'], ['chặt', 'lỏng'], ['an toàn', 'nguy hiểm'], ['rõ ràng', 'mơ hồ'], ['gọn gàng', 'bừa bộn'], ['ngăn nắp', 'lộn xộn'],
      ['to lớn', 'nhỏ bé'], ['tốt', 'xấu'], ['thắng', 'thua'], ['đủ', 'thiếu'], ['thừa', 'thiếu'], ['chung', 'riêng'], ['đơn giản', 'phức tạp'], ['vững chắc', 'lung lay'],
      ['ngắn gọn', 'dài dòng'], ['tươi', 'héo'], ['bóng', 'mờ'], ['im lặng', 'ồn ào'], ['mạnh', 'yếu'], ['nhanh nhẹn', 'chậm chạp'], ['quen', 'lạ'], ['ấm áp', 'lạnh lẽo'], ['khéo léo', 'vụng về']]),
    'Nặng là có khối lượng lớn.', 'Nhẹ là có khối lượng nhỏ.', 'Nhanh là đi được nhiều trong ít thời gian.', 'Sạch là không có bụi bẩn.', 'Đầy là không còn chỗ trống.',
    'Voi lớn hơn chuột.', 'Trâu lớn hơn chó.', 'Kiến nhỏ hơn chuột.',
  ],
  'Động từ thường ngày': [
    'Chạy là di chuyển nhanh.', 'Đi là di chuyển bằng chân.', 'Nhảy là bật người lên cao.', 'Bơi là di chuyển trong nước.', 'Bay là di chuyển trên không.',
    'Ngủ là nghỉ ngơi.', 'Ăn là đưa thức ăn vào miệng.', 'Uống là đưa nước vào miệng.', 'Nhai là nghiền thức ăn bằng răng.', 'Nuốt là đưa thức ăn xuống bụng.', 'Thở là hít không khí vào phổi.',
    'Nhìn là dùng mắt để thấy.', 'Nghe là dùng tai để biết âm thanh.', 'Ngửi là dùng mũi để biết mùi.', 'Nếm là dùng lưỡi để biết vị.', 'Sờ là dùng tay để chạm.',
    'Nói là phát ra lời.', 'Hát là nói theo giai điệu.', 'Cười là nhoẻn miệng khi vui.', 'Khóc là chảy nước mắt.', 'Ho là bật hơi mạnh từ cổ họng.', 'Hắt hơi là bật hơi mạnh từ mũi.', 'Ngáp là há miệng khi buồn ngủ.',
    'Tắm là rửa sạch cơ thể.', 'Gội đầu là rửa sạch tóc.', 'Đánh răng là làm sạch răng.', 'Rửa tay là làm sạch tay.', 'Giặt là làm sạch quần áo.', 'Quét nhà là làm sạch sàn nhà.', 'Nấu là làm chín thức ăn.',
    'Mua là đưa tiền để lấy hàng.', 'Bán là đưa hàng để lấy tiền.', 'Cho là đưa cho người khác.', 'Mượn là lấy dùng rồi trả lại.', 'Trả là đưa lại cho người khác.', 'Gửi là nhờ người khác đưa tới.',
    'Chơi là làm việc cho vui.', 'Làm việc là bỏ sức để làm ra thứ có ích.', 'Nghỉ ngơi là thôi làm việc.', 'Chờ là ở lại cho tới khi có người đến.', 'Tìm là cố thấy thứ bị mất.', 'Nhớ là còn giữ trong đầu.', 'Quên là không còn nhớ.',
    'Ngồi là đặt mông xuống.', 'Đứng là giữ thân thẳng trên chân.', 'Nằm là đặt thân xuống.', 'Ném là đưa vật bay đi bằng tay.', 'Kéo là dùng sức đưa về phía mình.', 'Đẩy là dùng sức đưa ra xa mình.',
    'Leo là bám vào để lên cao.', 'Trèo là bám vào để lên cao.', 'Lăn là quay tròn mà đi.', 'Vẽ là tạo hình bằng nét.', 'Viết là ghi chữ.', 'Đọc là nhìn chữ và hiểu.', 'Đếm là nói số theo thứ tự.',
    ...trai([['ngủ', 'thức'], ['mở', 'đóng'], ['vào', 'ra'], ['cho', 'nhận'], ['mua', 'bán'], ['mượn', 'trả'], ['đẩy', 'kéo'], ['ngồi', 'đứng'], ['khóc', 'cười'], ['nhớ', 'quên'], ['đến', 'đi'],
      ['bật', 'tắt'], ['tăng', 'giảm'], ['thêm', 'bớt'], ['cộng', 'trừ'], ['hỏi', 'trả lời'], ['ăn', 'nhịn'], ['bắt đầu', 'dừng lại'], ['nói', 'im lặng'], ['nhặt', 'vứt'],
      ['xây', 'phá'], ['buộc', 'cởi'], ['gửi', 'nhận'], ['giữ', 'thả'], ['nhớ', 'quên'], ['thức dậy', 'đi ngủ'], ['sinh ra', 'mất đi'], ['thở vào', 'thở ra'], ['khen', 'chê'], ['đồng ý', 'từ chối'], ['mặc', 'cởi']]),
    'Chạy nhanh gây ra mệt.', 'Làm việc nhiều gây ra mệt.', 'Ngủ đủ gây ra khỏe mạnh.', 'Thức khuya gây ra mệt mỏi.', 'Tập thể dục gây ra khỏe mạnh.', 'Ăn no gây ra buồn ngủ.', 'Đi bộ gây ra khỏe mạnh.',
    'Chơi đùa gây ra vui.', 'Ngã gây ra đau.', 'Đứt tay gây ra chảy máu.', 'Đọc truyện gây ra vui.',
  ],
  'Cơ thể và sức khỏe': [
    ...hang(['đầu', 'cổ', 'vai', 'tay', 'chân', 'bụng', 'lưng', 'ngực', 'mông', 'đầu gối', 'khuỷu tay', 'cổ tay', 'cổ chân', 'bàn tay', 'bàn chân', 'ngón tay', 'ngón chân', 'móng tay', 'tóc', 'da'], 'Người có {x}.'),
    ...hang(['mắt', 'mũi', 'miệng', 'tai', 'má', 'trán', 'cằm', 'lông mày', 'lông mi', 'môi'], 'Mặt có {x}.'),
    'Mắt có lông mi.', 'Mắt có con ngươi.', 'Miệng có môi.', 'Tay có ngón tay.', 'Chân có ngón chân.', 'Ngón tay có móng tay.', 'Ngón chân có móng chân.', 'Bàn tay có lòng bàn tay.',
    ...cap([['vai', 'gánh'], ['ngón tay', 'cầm nắm'], ['móng tay', 'bảo vệ đầu ngón tay'], ['tóc', 'giữ ấm đầu'], ['lông mi', 'che bụi cho mắt'], ['cổ', 'xoay đầu'], ['môi', 'giữ thức ăn trong miệng'],
      ['ruột', 'tiêu hóa thức ăn'], ['gan', 'lọc chất độc'], ['máu', 'nuôi cơ thể'], ['cơ bắp', 'cử động']], '{a} dùng để {b}.'),
    ...hang(['cảm cúm', 'sốt', 'ho', 'đau đầu', 'đau bụng', 'đau răng', 'sổ mũi', 'cận thị', 'tiêu chảy', 'sốt xuất huyết', 'thủy đậu', 'sởi', 'viêm họng', 'dị ứng'], '{x} là một bệnh.'),
    'Muỗi gây ra sốt xuất huyết.', 'Muỗi gây ra sốt rét.', 'Vi khuẩn gây ra bệnh.', 'Vi rút gây ra cảm cúm.', 'Ăn bẩn gây ra đau bụng.', 'Ngồi học sai tư thế gây ra cong vẹo cột sống.', 'Xem điện thoại nhiều gây ra mỏi mắt.',
    'Thuốc dùng để chữa bệnh.', 'Nhiệt kế dùng để đo nhiệt độ cơ thể.', 'Băng gạc dùng để băng vết thương.', 'Kính cận dùng để nhìn rõ.', 'Vắc xin dùng để phòng bệnh.', 'Ống nghe dùng để nghe tim phổi.', 'Xe lăn dùng để chở người không đi được.',
    'Công việc của bác sĩ là khám bệnh.', 'Công việc của y tá là chăm sóc người bệnh.', 'Công việc của nha sĩ là chữa răng.', 'Nơi làm việc của nha sĩ là phòng khám nha khoa.',
    'Người cần ngủ.', 'Người cần không khí.', 'Người ốm cần nghỉ ngơi.', 'Rửa tay gây ra sạch vi khuẩn.', 'Đeo khẩu trang gây ra ít bị lây bệnh.',
    'Khỏe mạnh trái với ốm yếu.', 'Ốm yếu trái với khỏe mạnh.', 'Đau trái với khỏe.', 'Đói trái với no.',
  ],
  'Con người': [
    ...hang(['em bé', 'trẻ em', 'thiếu niên', 'thanh niên', 'người lớn', 'người già', 'đàn ông', 'phụ nữ', 'con trai', 'con gái'], '{x} là người.'),
    'Em bé nhỏ hơn người lớn.', 'Người già lớn tuổi hơn thanh niên.', 'Em bé uống sữa.', 'Trẻ em cần được chăm sóc.', 'Người già cần được chăm sóc.',
    ...hang(['bạn bè', 'hàng xóm', 'thầy cô', 'đồng nghiệp', 'họ hàng', 'khách'], '{x} là người quen.').filter((c) => !/^Khách/.test(c)),
    'Bạn thân là bạn bè.', 'Hàng xóm là người ở gần nhà.', 'Họ hàng là người trong gia đình lớn.', 'Khách là người đến chơi nhà.', 'Người lạ trái với người quen.',
    'Gia đình có ông.', 'Gia đình có bà.', 'Gia đình có anh chị em.', 'Con của con là cháu.', 'Ông bà là người sinh ra bố mẹ.', 'Bố mẹ là người sinh ra con.', 'Anh chị em là con cùng bố mẹ.',
    'Chào hỏi là phép lịch sự.', 'Cảm ơn là phép lịch sự.', 'Xin lỗi là phép lịch sự.', 'Giúp đỡ người khác gây ra vui.', 'Nói dối gây ra mất lòng tin.', 'Đánh nhau gây ra đau.',
    'Người có tên.', 'Người có tuổi.', 'Người là động vật có vú.',
    'Công việc của công nhân là làm việc ở nhà máy.', 'Công việc của nông dân là làm ruộng.', 'Công việc của thợ điện là sửa điện.', 'Công việc của thợ mộc là đóng đồ gỗ.', 'Công việc của người bán hàng là bán hàng.',
    'Công việc của nhà báo là viết tin tức.', 'Công việc của luật sư là bảo vệ quyền lợi.', 'Công việc của bộ đội là bảo vệ Tổ quốc.', 'Công việc của kỹ sư là thiết kế công trình.', 'Công việc của thợ sửa xe là sửa xe.',
    'Bạn trái với thù.', 'Thù trái với bạn.', 'Đàn ông trái với phụ nữ.', 'Con trai trái với con gái.', 'Người lớn trái với trẻ em.', 'Quen trái với lạ.',
  ],
}

// ---------- kiểm tra + xuất ----------
if (import.meta.url === `file://${process.argv[1]}`) {
  const fs = await import('node:fs')
  const { hopLe } = await import('../../nova-thay/src/loc.js')
  const ra = process.argv[2] || '.'
  let tong = 0
  for (const [chu_de, ds] of Object.entries(BAI)) {
    const cau = [], bo = []
    for (const c of [...new Set(ds)]) (hopLe(c) ? cau : bo).push(c)
    if (bo.length) console.log(`  ${chu_de}: NOVA chưa đọc được ${bo.length} câu: ${bo.join(' | ')}`)
    fs.writeFileSync(`${ra}/${chu_de.replace(/\s+/g, '-')}.json`, JSON.stringify({ chu_de, nguon: 'tu_dien', cau }))
    console.log(`${chu_de}: ${cau.length} câu`); tong += cau.length
  }
  console.log('Tổng', tong)
}
