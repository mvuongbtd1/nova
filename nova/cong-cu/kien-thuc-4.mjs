// Kiến thức nạp đợt 4 (chủ 24/12: "nạp thêm kiến thức"): nghề nghiệp, đồ điện tử, thể thao, lễ tết, tiền bạc – mua bán,
// cảm giác, âm nhạc – nghệ thuật, vật nuôi – chăn nuôi, nông nghiệp, nấu ăn, an toàn, vũ trụ, khoa học thường thức, Việt Nam.
// Cùng khuôn với kien-thuc-3.mjs (xem SO-TAY "TỪ VỰNG THƯỜNG NGÀY": tránh "cao hơn / to hơn", từ hai nghĩa làm chủ ngữ…).
//   node cong-cu/kien-thuc-4.mjs [thư-mục-ra]
const hoa = (x) => x.replace(/^./, (c) => c.toUpperCase())
const hang = (ds, mau) => ds.map((x) => mau.replace('{x}', mau.startsWith('{x}') ? hoa(x) : x))
const cap = (ds, mau) => ds.map(([a, b]) => mau.replace('{a}', mau.startsWith('{a}') ? hoa(a) : a).replace('{b}', b))
const trai = (ds) => ds.flatMap(([a, b]) => [`${hoa(a)} trái với ${b}.`, `${hoa(b)} trái với ${a}.`])

export const BAI = {
  'Nghề nghiệp 2': [
    ...cap([['thợ điện', 'sửa điện'], ['thợ mộc', 'đóng bàn ghế'], ['thợ hàn', 'hàn sắt'], ['thợ sơn', 'sơn nhà'], ['thợ ảnh', 'chụp ảnh'], ['thợ làm bánh', 'làm bánh'],
      ['thợ kim hoàn', 'làm đồ trang sức'], ['thợ sửa điện thoại', 'sửa điện thoại'], ['lập trình viên', 'viết phần mềm'], ['kế toán', 'tính toán sổ sách'], ['thu ngân', 'thu tiền'],
      ['bảo vệ', 'trông giữ an ninh'], ['lao công', 'quét dọn'], ['người giúp việc', 'làm việc nhà'], ['diễn viên', 'đóng phim'], ['nhạc sĩ', 'sáng tác nhạc'], ['vũ công', 'nhảy múa'],
      ['nhà thơ', 'làm thơ'], ['phóng viên', 'đưa tin'], ['biên tập viên', 'sửa bài viết'], ['dẫn chương trình', 'dẫn chương trình'], ['hướng dẫn viên du lịch', 'dẫn khách tham quan'],
      ['tiếp viên hàng không', 'phục vụ hành khách trên máy bay'], ['thợ lặn', 'lặn dưới nước'], ['nhà thiên văn', 'nghiên cứu các vì sao'], ['bác sĩ thú y', 'chữa bệnh cho con vật'],
      ['kiểm lâm', 'bảo vệ rừng'], ['vận động viên', 'thi đấu thể thao'], ['huấn luyện viên', 'huấn luyện vận động viên'], ['trọng tài', 'điều khiển trận đấu'], ['thẩm phán', 'xét xử'],
      ['giám đốc', 'điều hành công ty'], ['thư ký', 'giúp việc giấy tờ'], ['nhân viên bán hàng', 'bán hàng'], ['thợ xây', 'xây nhà'], ['người chăn nuôi', 'nuôi gia súc'], ['người làm vườn', 'trồng cây']], 'Công việc của {a} là {b}.'),
    ...cap([['thợ mộc', 'xưởng gỗ'], ['kế toán', 'văn phòng'], ['thư ký', 'văn phòng'], ['thu ngân', 'siêu thị'], ['diễn viên', 'phim trường'], ['phóng viên', 'tòa soạn'],
      ['tiếp viên hàng không', 'máy bay'], ['bác sĩ thú y', 'phòng khám thú y'], ['kiểm lâm', 'rừng'], ['thẩm phán', 'tòa án'], ['giám đốc', 'công ty'], ['vận động viên', 'sân vận động'],
      ['nhân viên ngân hàng', 'ngân hàng'], ['nhân viên bưu điện', 'bưu điện'], ['người làm vườn', 'vườn'], ['thợ làm bánh', 'tiệm bánh'], ['thợ cắt tóc', 'tiệm cắt tóc']], 'Nơi làm việc của {a} là {b}.'),
    ...cap([['thợ mộc', 'cái cưa'], ['thợ xây', 'cái bay'], ['bác sĩ', 'ống nghe'], ['thợ may', 'máy may'], ['họa sĩ', 'bút vẽ'], ['nông dân', 'cái cày'], ['thợ cắt tóc', 'cái kéo'],
      ['ngư dân', 'lưới đánh cá'], ['thợ điện', 'bút thử điện'], ['thợ ảnh', 'máy ảnh'], ['nhà văn', 'cây bút'], ['lính cứu hỏa', 'vòi rồng'], ['đầu bếp', 'con dao']], 'Công cụ của {a} là {b}.'),
    ...hang(['bác sĩ', 'giáo viên', 'kỹ sư', 'công nhân', 'nông dân', 'thợ mộc', 'thợ điện', 'ca sĩ', 'diễn viên', 'phi công', 'lập trình viên', 'kế toán', 'luật sư', 'nhà báo', 'cảnh sát'], '{x} là một nghề.'),
  ],
  'Đồ điện tử': [
    ...hang(['điện thoại', 'máy tính', 'máy tính bảng', 'ti vi', 'đài', 'loa', 'tai nghe', 'máy ảnh', 'đồng hồ thông minh', 'máy chiếu', 'máy in', 'bộ phát wifi', 'sạc dự phòng', 'chuột máy tính', 'bàn phím'], '{x} là đồ điện tử.'),
    ...cap([['điện thoại', 'gọi điện'], ['máy tính', 'làm việc và học tập'], ['máy tính bảng', 'đọc và xem phim'], ['đài', 'nghe tin tức'], ['loa', 'phát âm thanh'], ['tai nghe', 'nghe nhạc'],
      ['máy ảnh', 'chụp ảnh'], ['máy chiếu', 'chiếu hình lên tường'], ['máy in', 'in giấy tờ'], ['bộ phát wifi', 'phát mạng'], ['sạc dự phòng', 'sạc pin'], ['chuột máy tính', 'điều khiển máy tính'],
      ['bàn phím', 'gõ chữ'], ['điều khiển ti vi', 'đổi kênh'], ['pin', 'cung cấp điện'], ['dây sạc', 'sạc pin'], ['micro', 'thu tiếng nói'], ['màn hình', 'hiển thị hình ảnh'], ['camera', 'quay phim'],
      ['máy sấy tóc', 'sấy khô tóc'], ['ấm siêu tốc', 'đun nước nhanh'], ['máy xay sinh tố', 'xay hoa quả'], ['nồi chiên không dầu', 'chiên thức ăn'], ['máy lọc nước', 'lọc nước'], ['máy rửa bát', 'rửa bát']], '{a} dùng để {b}.'),
    'Điện thoại có màn hình.', 'Điện thoại có pin.', 'Điện thoại có camera.', 'Máy tính có bàn phím.', 'Máy tính có màn hình.', 'Máy tính có chuột.', 'Ti vi có màn hình.', 'Ti vi có loa.',
    'Internet là mạng máy tính toàn cầu.', 'Wifi là mạng vô tuyến.', 'Tin nhắn là lời gửi qua điện thoại.', 'Email là thư điện tử.', 'Ứng dụng là phần mềm trên điện thoại.', 'Mật khẩu dùng để bảo vệ tài khoản.',
    'Xem điện thoại lâu gây ra mỏi mắt.', 'Sạc pin qua đêm gây ra chai pin.', 'Rơi điện thoại gây ra vỡ màn hình.', 'Nước vào điện thoại gây ra hỏng máy.',
    ...trai([['bật', 'tắt'], ['kết nối', 'ngắt kết nối'], ['tải lên', 'tải xuống'], ['trực tuyến', 'ngoại tuyến']]),
  ],
  'Thể thao': [
    ...hang(['bóng đá', 'bóng chuyền', 'bóng rổ', 'cầu lông', 'bóng bàn', 'quần vợt', 'bơi lội', 'điền kinh', 'võ thuật', 'cờ vua', 'cờ tướng', 'đá cầu', 'nhảy dây', 'kéo co', 'đua xe đạp', 'chạy bộ', 'thể dục dụng cụ', 'bóng chày', 'golf', 'leo núi'], '{x} là một môn thể thao.'),
    'Bóng đá có 2 đội.', 'Mỗi đội bóng đá có 11 cầu thủ.', 'Mỗi đội bóng chuyền có 6 người.', 'Mỗi đội bóng rổ có 5 người.', 'Trận bóng đá có 2 hiệp.', 'Một hiệp bóng đá có 45 phút.',
    'Sân bóng đá có 2 khung thành.', 'Bàn cờ vua có 64 ô.', 'Cờ vua có quân vua.', 'Cờ vua có quân hậu.', 'Cờ tướng có quân tướng.', 'Bóng rổ có rổ.', 'Cầu lông có quả cầu.', 'Cầu lông có vợt.', 'Bóng bàn có vợt.',
    ...cap([['vợt', 'đánh cầu'], ['quả bóng', 'chơi bóng'], ['khung thành', 'ghi bàn'], ['còi', 'bắt đầu trận đấu'], ['huy chương', 'trao cho người thắng'], ['găng tay thủ môn', 'bắt bóng'],
      ['kính bơi', 'nhìn rõ dưới nước'], ['dây nhảy', 'nhảy dây'], ['tạ', 'tập cơ bắp'], ['giày thể thao', 'chạy bộ']], '{a} dùng để {b}.'),
    'Bóng đá ở sân bóng.', 'Bơi lội ở hồ bơi.', 'Quần vợt ở sân quần vợt.', 'Leo núi ở núi.',
    'Thủ môn là cầu thủ giữ khung thành.', 'Huy chương vàng là giải nhất.', 'Huy chương bạc là giải nhì.', 'Huy chương đồng là giải ba.', 'Thế vận hội là đại hội thể thao thế giới.', 'SEA Games là đại hội thể thao Đông Nam Á.',
    'Chơi thể thao gây ra khỏe mạnh.', 'Khởi động kỹ gây ra ít bị chấn thương.', 'Không khởi động gây ra chấn thương.', 'Ghi bàn gây ra chiến thắng.',
    ...trai([['thắng', 'thua'], ['tấn công', 'phòng thủ'], ['chiến thắng', 'thất bại'], ['đồng đội', 'đối thủ'], ['ghi bàn', 'thủng lưới']]),
  ],
  'Lễ tết': [
    ...hang(['Tết Nguyên Đán', 'Tết Trung thu', 'Tết Đoan Ngọ', 'Giáng sinh', 'Tết Dương lịch', 'Ngày Quốc khánh', 'Ngày Nhà giáo Việt Nam', 'Ngày Quốc tế Phụ nữ', 'Ngày Quốc tế Thiếu nhi', 'Giỗ Tổ Hùng Vương', 'Rằm tháng Giêng', 'Lễ Vu Lan'], '{x} là ngày lễ.'),
    'Tết Nguyên Đán có bánh chưng.', 'Tết Nguyên Đán có hoa đào.', 'Tết Nguyên Đán có hoa mai.', 'Tết Nguyên Đán có lì xì.', 'Tết Nguyên Đán có pháo hoa.', 'Tết Nguyên Đán có câu đối đỏ.', 'Tết Nguyên Đán có mâm ngũ quả.',
    'Tết Trung thu có bánh trung thu.', 'Tết Trung thu có đèn lồng.', 'Tết Trung thu có múa lân.', 'Tết Trung thu có trăng tròn.', 'Giáng sinh có cây thông.', 'Giáng sinh có ông già Noel.', 'Giáng sinh có quà.',
    'Tết Đoan Ngọ có bánh tro.', 'Tết Đoan Ngọ có rượu nếp.', 'Tết Dương lịch có pháo hoa.',
    'Ngày Quốc khánh của Việt Nam là ngày 2 tháng 9.', 'Ngày Nhà giáo Việt Nam là ngày 20 tháng 11.', 'Ngày Quốc tế Phụ nữ là ngày 8 tháng 3.', 'Ngày Quốc tế Thiếu nhi là ngày 1 tháng 6.', 'Giáng sinh là ngày 25 tháng 12.',
    'Tết Dương lịch là ngày 1 tháng 1.', 'Tết Trung thu là ngày rằm tháng 8 âm lịch.', 'Tết Nguyên Đán là ngày mùng 1 tháng Giêng âm lịch.', 'Tết Đoan Ngọ là ngày mùng 5 tháng 5 âm lịch.',
    ...cap([['lì xì', 'chúc may mắn'], ['câu đối', 'trang trí ngày Tết'], ['đèn lồng', 'rước đêm Trung thu'], ['pháo hoa', 'mừng năm mới'], ['mâm ngũ quả', 'bày bàn thờ ngày Tết'], ['thiệp chúc mừng', 'gửi lời chúc']], '{a} dùng để {b}.'),
    'Lì xì là tiền mừng tuổi.', 'Bánh chưng có hình vuông.', 'Bánh tét có hình trụ.', 'Bánh trung thu có hình tròn.', 'Chúc Tết là chúc mừng năm mới.', 'Đi chùa đầu năm là phong tục ngày Tết.',
  ],
  'Tiền bạc và mua bán': [
    'Tiền dùng để mua bán.', 'Tiền dùng để trả công.', 'Ví dùng để đựng tiền.', 'Ngân hàng dùng để giữ tiền.', 'Thẻ ngân hàng dùng để rút tiền.', 'Máy rút tiền dùng để rút tiền.', 'Heo đất dùng để tiết kiệm tiền.',
    'Đồng là tiền của Việt Nam.', 'Đô la là tiền của Mỹ.', 'Yên là tiền của Nhật Bản.', 'Nhân dân tệ là tiền của Trung Quốc.', 'Euro là tiền của châu Âu.', 'Won là tiền của Hàn Quốc.', 'Bạt là tiền của Thái Lan.',
    'Tiền giấy là tiền.', 'Tiền xu là tiền.', 'Chuyển khoản là trả tiền qua ngân hàng.', 'Tiết kiệm là để dành tiền.', 'Lương là tiền công làm việc.', 'Giá là số tiền phải trả.', 'Hóa đơn là giấy ghi tiền phải trả.',
    'Tiền thừa là tiền trả lại.', 'Khuyến mãi là giảm giá.', 'Nợ là tiền phải trả lại.', 'Lãi là tiền lời.', 'Lỗ là mất tiền.',
    'Người bán có hàng.', 'Người mua có tiền.', 'Chợ có hàng hóa.', 'Siêu thị có quầy thu ngân.', 'Cửa hàng có biển hiệu.',
    'Làm việc chăm chỉ gây ra có tiền.', 'Tiêu xài hoang phí gây ra hết tiền.', 'Tiết kiệm gây ra có tiền dành dụm.', 'Giảm giá gây ra đông khách.',
    ...trai([['mua', 'bán'], ['đắt', 'rẻ'], ['lãi', 'lỗ'], ['thu', 'chi'], ['vay', 'trả'], ['giàu có', 'nghèo khó'], ['tiết kiệm', 'hoang phí'], ['tăng giá', 'giảm giá'], ['nhập hàng', 'xuất hàng']]),
  ],
  'Cảm giác': [
    ...hang(['đói', 'khát', 'mệt', 'đau', 'buồn ngủ', 'nóng bức', 'rét', 'ngứa', 'chóng mặt', 'no', 'đau bụng', 'đau đầu', 'mỏi', 'tê', 'buồn nôn', 'khỏe khoắn'], '{x} là một cảm giác.'),
    'Nhịn ăn lâu gây ra đói.', 'Trời nắng gây ra khát.', 'Chạy bộ lâu gây ra khát.', 'Làm việc lâu gây ra mệt.', 'Thức khuya gây ra buồn ngủ.', 'Muỗi đốt gây ra ngứa.', 'Ngã gây ra đau.', 'Say xe gây ra chóng mặt.',
    'Ngồi lâu gây ra tê chân.', 'Ăn đồ lạ gây ra đau bụng.', 'Ăn no gây ra no bụng.', 'Ngủ đủ gây ra khỏe khoắn.', 'Trời lạnh gây ra rét.', 'Mặc ít áo gây ra rét.',
    'Đói gây ra ăn.', 'Khát gây ra uống nước.', 'Mệt gây ra nghỉ ngơi.', 'Buồn ngủ gây ra ngáp.', 'Rét gây ra run.', 'Đau gây ra kêu.', 'Nóng bức gây ra đổ mồ hôi.',
    
    ...trai([['đói', 'no'], ['mệt', 'khỏe khoắn'], ['đau', 'dễ chịu'], ['nóng bức', 'mát mẻ'], ['rét', 'ấm áp'], ['tỉnh táo', 'buồn ngủ'], ['êm', 'xóc'], ['mịn', 'thô ráp']]),
    'Mắt dùng để nhìn.', 'Da dùng để cảm nhận nóng lạnh.', 'Lưỡi dùng để nếm vị.', 'Mũi dùng để ngửi mùi.', 'Tai dùng để nghe âm thanh.',
    'Người có 5 giác quan.', 'Thị giác là giác quan nhìn.', 'Thính giác là giác quan nghe.', 'Khứu giác là giác quan ngửi.', 'Vị giác là giác quan nếm.', 'Xúc giác là giác quan sờ.',
  ],
  'Âm nhạc và nghệ thuật': [
    ...hang(['đàn ghi ta', 'đàn piano', 'đàn bầu', 'đàn tranh', 'đàn nhị', 'sáo', 'trống', 'kèn', 'đàn violon', 'đàn organ', 'đàn tơ rưng', 'cồng chiêng', 'kèn harmonica'], '{x} là nhạc cụ.'),
    'Đàn bầu là nhạc cụ của Việt Nam.', 'Đàn tranh là nhạc cụ của Việt Nam.', 'Đàn bầu có 1 dây.', 'Đàn ghi ta có 6 dây.', 'Đàn violon có 4 dây.', 'Đàn piano có phím đàn.', 'Trống có mặt trống.',
    ...cap([['đàn', 'chơi nhạc'], ['micro', 'hát to'], ['bút vẽ', 'vẽ tranh'], ['giá vẽ', 'đặt tranh khi vẽ'], ['màu nước', 'tô tranh'], ['đất nặn', 'nặn hình'], ['máy quay phim', 'quay phim'], ['sân khấu', 'biểu diễn']], '{a} dùng để {b}.'),
    ...hang(['hội họa', 'âm nhạc', 'điêu khắc', 'múa', 'sân khấu', 'điện ảnh', 'nhiếp ảnh', 'văn học', 'kiến trúc'], '{x} là một môn nghệ thuật.'),
    ...hang(['chèo', 'tuồng', 'cải lương', 'quan họ', 'ca trù', 'hát xoan', 'nhã nhạc', 'đờn ca tài tử', 'múa rối nước'], '{x} là nghệ thuật dân gian.'),
    'Quan họ ở Bắc Ninh.', 'Nhã nhạc ở Huế.', 'Hát xoan ở Phú Thọ.', 'Múa rối nước có con rối.', 'Múa rối nước ở mặt nước.',
    'Bài hát có lời.', 'Bài hát có giai điệu.', 'Bài thơ có vần.', 'Truyện có nhân vật.', 'Phim có diễn viên.', 'Bức tranh có màu sắc.', 'Dàn nhạc có nhạc trưởng.',
    'Nghe nhạc gây ra thư giãn.', 'Hát gây ra vui.', 'Vẽ tranh gây ra sáng tạo.',
    ...trai([['cao', 'trầm'], ['vui tươi', 'buồn bã']]),
  ],
  'Vật nuôi và chăn nuôi': [
    ...hang(['chó', 'mèo', 'gà', 'vịt', 'ngan', 'ngỗng', 'lợn', 'trâu', 'dê', 'cừu', 'ngựa', 'thỏ', 'chim bồ câu', 'cá vàng', 'chuột hamster'], '{x} là vật nuôi.'),
    ...hang(['trâu', 'dê', 'cừu', 'ngựa', 'lợn', 'bò'], '{x} là gia súc.'), ...hang(['gà', 'vịt', 'ngan', 'ngỗng', 'chim bồ câu'], '{x} là gia cầm.'),
    ...cap([['chó', 'giữ nhà'], ['mèo', 'bắt chuột'], ['trâu', 'cày ruộng'], ['ngựa', 'kéo xe'], ['gà', 'lấy trứng'], ['bò sữa', 'lấy sữa'], ['cừu', 'lấy lông'], ['ong', 'lấy mật'], ['tằm', 'lấy tơ'], ['chim bồ câu', 'đưa thư']], 'Nuôi {a} để {b}.'),
    'Chuồng gà là nơi ở của gà.', 'Chuồng lợn là nơi ở của lợn.', 'Chuồng trâu là nơi ở của trâu.', 'Ổ là nơi ở của chó.', 'Tổ là nơi ở của chim.', 'Bể cá là nơi ở của cá vàng.',
    
    'Gà con là con của gà.', 'Vịt con là con của vịt.', 'Bê là con của bò.', 'Nghé là con của trâu.', 'Chó con là con của chó.', 'Mèo con là con của mèo.', 'Ngựa con là con của ngựa.', 'Lợn con là con của lợn.',
    'Thức ăn của lợn là cám.', 'Thức ăn của gà là thóc.', 'Thức ăn của trâu là rơm.', 'Thức ăn của thỏ là cà rốt.', 'Thức ăn của cá vàng là cám.', 'Thức ăn của mèo là cá.', 'Thức ăn của chó là xương.',
    'Gà có mỏ.', 'Gà có mào.', 'Vịt có màng chân.', 'Trâu có sừng.', 'Dê có sừng.', 'Ngựa có bờm.', 'Thỏ có tai dài.', 'Cừu có lông xoăn.',
  ],
  'Nông nghiệp': [
    ...hang(['lúa', 'ngô', 'khoai lang', 'sắn', 'đậu tương', 'lạc', 'mía', 'chè', 'cà phê', 'cao su', 'hồ tiêu', 'điều', 'bông'], '{x} là cây trồng.'),
    'Ruộng lúa có nước.', 'Lúa ở ruộng.', 'Cà phê ở Tây Nguyên.', 'Chè ở trung du.', 'Cao su ở Đông Nam Bộ.', 'Lúa ở đồng bằng sông Cửu Long.', 'Lúa ở đồng bằng sông Hồng.',
    ...cap([['cái cày', 'cày ruộng'], ['cái bừa', 'làm nhỏ đất'], ['cái cuốc', 'xới đất'], ['cái liềm', 'gặt lúa'], ['máy gặt', 'gặt lúa'], ['máy cày', 'cày ruộng'], ['bình tưới', 'tưới cây'],
      ['phân bón', 'nuôi cây'], ['thuốc trừ sâu', 'diệt sâu bệnh'], ['bù nhìn', 'đuổi chim'], ['nhà kính', 'trồng rau'], ['cái xẻng', 'xúc đất'], ['quang gánh', 'gánh hàng']], '{a} dùng để {b}.'),
    'Gieo hạt là bỏ hạt xuống đất.', 'Cấy lúa là cắm mạ xuống ruộng.', 'Gặt lúa là cắt lúa chín.', 'Tưới cây là cho cây uống nước.', 'Thu hoạch là hái quả chín.',
    'Mạ là cây lúa non.', 'Thóc là hạt lúa.', 'Gạo là hạt thóc bỏ vỏ.', 'Rơm là thân lúa khô.', 'Trấu là vỏ thóc.',
    'Hạn hán gây ra mất mùa.', 'Sâu bệnh gây ra mất mùa.', 'Bón phân gây ra cây tốt.', 'Tưới nước gây ra cây xanh.', 'Mưa thuận gió hòa gây ra được mùa.',
    ...trai([['được mùa', 'mất mùa'], ['gieo', 'gặt'], ['chín', 'xanh'], ['tươi tốt', 'héo úa']]),
  ],
  'Nấu ăn': [
    'Luộc là nấu chín trong nước sôi.', 'Rán là nấu chín trong dầu.', 'Nướng là nấu chín trên lửa.', 'Hấp là nấu chín bằng hơi nước.', 'Kho là nấu với nước mắm cho thấm.', 'Xào là đảo thức ăn trong chảo với ít dầu.',
    'Nấu canh là nấu món có nước.', 'Thái là cắt thành miếng.', 'Băm là chặt nhỏ.', 'Gọt là bỏ vỏ.', 'Rửa rau là làm sạch rau.', 'Nêm là cho gia vị.',
    'Trứng luộc là món ăn.', 'Gà nướng là món ăn.', 'Cá hấp là món ăn.', 'Rau xào là món ăn.', 'Khoai luộc là món ăn.', 'Ngô nướng là món ăn.',
    'Dầu ăn dùng để rán.', 'Nước sôi dùng để luộc.', 'Lò nướng dùng để nướng bánh.', 'Xửng hấp dùng để hấp.', 'Giấy bạc dùng để gói thức ăn khi nướng.', 'Tạp dề dùng để giữ sạch áo khi nấu.',
    'Nước sôi ở 100 độ C.', 'Nước đá ở 0 độ C.', 'Nấu quá lửa gây ra cháy.', 'Dầu nóng gây ra bỏng.', 'Rửa tay trước khi nấu gây ra sạch sẽ.',
  ],
  'An toàn': [
    'Lửa gây ra bỏng.', 'Điện gây ra giật.', 'Nước sâu gây ra đuối nước.', 'Dao sắc gây ra đứt tay.', 'Thuốc lạ gây ra ngộ độc.', 'Đồ chơi nhỏ gây ra hóc.', 'Leo cao gây ra ngã.', 'Chơi gần đường ray gây ra tai nạn.',
    'Bình chữa cháy dùng để dập lửa.', 'Mũ bảo hiểm dùng để bảo vệ đầu.', 'Áo phao dùng để nổi trên nước.', 'Dây an toàn dùng để giữ người trên xe.', 'Hộp cứu thương dùng để sơ cứu.', 'Chuông báo cháy dùng để báo cháy.',
    'Số điện thoại cứu hỏa là 114.', 'Số điện thoại cấp cứu là 115.', 'Số điện thoại công an là 113.',
    'Người lạ là người không quen biết.', 'Ổ điện là nơi nguy hiểm.', 'Hồ ao là nơi nguy hiểm.', 'Bếp lửa là nơi nguy hiểm.', 'Đường ray là nơi nguy hiểm.',
    ...trai([['an toàn', 'nguy hiểm'], ['cẩn thận', 'bất cẩn']]),
    'Bất cẩn gây ra tai nạn.', 'Cẩn thận gây ra an toàn.', 'Học bơi gây ra ít bị đuối nước.',
  ],
  'Vũ trụ': [
    ...hang(['sao Thủy', 'sao Kim', 'Trái Đất', 'sao Hỏa', 'sao Mộc', 'sao Thổ', 'sao Thiên Vương', 'sao Hải Vương'], '{x} là hành tinh.'),
    'Hệ Mặt Trời có 8 hành tinh.', 'Mặt Trời là ngôi sao.', 'Mặt Trăng là vệ tinh của Trái Đất.', 'Sao Mộc là hành tinh lớn nhất.', 'Sao Thủy là hành tinh nhỏ nhất.', 'Sao Thổ có vành đai.',
    'Sao Hỏa có màu đỏ.', 'Trái Đất có nước.', 'Trái Đất có khí quyển.', 'Trái Đất có sự sống.', 'Trái Đất có 1 mặt trăng.', 'Sao Hỏa có 2 mặt trăng.',
    'Ngân Hà là thiên hà.', 'Sao chổi có đuôi.', 'Thiên thạch là đá rơi từ vũ trụ.', 'Nhà du hành vũ trụ là người bay vào vũ trụ.', 'Tàu vũ trụ dùng để bay vào vũ trụ.', 'Kính thiên văn dùng để nhìn các vì sao.',
    'Vệ tinh nhân tạo dùng để truyền tín hiệu.', 'Trái Đất quay gây ra ngày và đêm.', 'Nhật thực là Mặt Trăng che Mặt Trời.', 'Nguyệt thực là Trái Đất che Mặt Trăng.',
    'Phạm Tuân là người Việt Nam đầu tiên bay vào vũ trụ.',
  ],
  'Khoa học thường thức': [
    'Nước có 3 thể.', 'Nước đá là thể rắn.', 'Nước lỏng là thể lỏng.', 'Hơi nước là nước ở thể khí.', 'Đun nóng gây ra bay hơi.', 'Làm lạnh gây ra đóng băng.', 'Băng là nước đá.',
    'Nam châm có 2 cực.', 'Kim loại là chất dẫn điện.', 'Đồng là chất dẫn điện.', 'Nhựa là chất cách điện.', 'Cao su là chất cách điện.', 'Nước ẩm gây ra gỉ sắt.',
    'Quang hợp là cách cây tạo ra thức ăn.', 'Ánh sáng gây ra quang hợp.', 'Oxy là khí cần cho sự sống.', 'Không khí có oxy.', 'Không khí có ni tơ.',
    'Gương dùng để soi.', 'Kính lúp dùng để phóng to.', 'Nhiệt kế dùng để đo nhiệt độ.', 'Cân dùng để đo khối lượng.', 'Thước dùng để đo chiều dài.', 'Đồng hồ dùng để đo thời gian.', 'La bàn dùng để chỉ hướng.',
    'La bàn có kim nam châm.',
    'Mét là đơn vị đo chiều dài.', 'Ki-lô-gam là đơn vị đo khối lượng.', 'Lít là đơn vị đo thể tích.', 'Giây là đơn vị đo thời gian.', 'Độ C là đơn vị đo nhiệt độ.',
    'Ma sát gây ra nóng.', 'Trọng lực gây ra rơi.', 'Gió gây ra sóng.', 'Ô nhiễm không khí gây ra bệnh hô hấp.', 'Rác thải nhựa gây ra ô nhiễm biển.',
    'Vi khuẩn là sinh vật nhỏ bé.', 'Kính hiển vi dùng để nhìn vi khuẩn.',
  ],
  'Việt Nam': [
    'Việt Nam có 63 tỉnh thành.', 'Thủ đô của Việt Nam là Hà Nội.', 'Việt Nam ở Đông Nam Á.', 'Việt Nam có hình chữ S.', 'Việt Nam có biển Đông.', 'Việt Nam có 3 miền.',
    'Quốc kỳ Việt Nam có ngôi sao vàng.', 'Quốc ca của Việt Nam là Tiến quân ca.', 'Tiếng nói của Việt Nam là tiếng Việt.', 'Tiền của Việt Nam là đồng.', 'Việt Nam có 54 dân tộc.',
    'Hồ Chí Minh là chủ tịch nước đầu tiên của Việt Nam.', 'Sông Hồng ở miền Bắc.', 'Sông Mê Kông ở miền Nam.', 'Phan Xi Păng là núi cao nhất Việt Nam.',
    'Phan Xi Păng ở Lào Cai.', 'Vịnh Hạ Long ở Quảng Ninh.', 'Phố cổ Hội An ở Quảng Nam.', 'Cố đô Huế ở Thừa Thiên Huế.', 'Động Phong Nha ở Quảng Bình.', 'Chợ Bến Thành ở Thành phố Hồ Chí Minh.',
    'Hồ Gươm ở Hà Nội.', 'Văn Miếu ở Hà Nội.', 'Lăng Bác ở Hà Nội.', 'Đà Lạt ở Lâm Đồng.', 'Phú Quốc là đảo.', 'Côn Đảo là đảo.', 'Phú Quốc ở Kiên Giang.',
    'Vịnh Hạ Long là di sản thiên nhiên thế giới.', 'Phố cổ Hội An là di sản văn hóa thế giới.', 'Cố đô Huế là di sản văn hóa thế giới.',
    'Áo dài là trang phục truyền thống.', 'Nón lá là biểu tượng của Việt Nam.', 'Phở là món ăn nổi tiếng của Việt Nam.', 'Hoa sen là quốc hoa của Việt Nam.', 'Trống đồng Đông Sơn là cổ vật của Việt Nam.',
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
