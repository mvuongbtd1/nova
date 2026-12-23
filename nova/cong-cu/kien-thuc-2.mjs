// Kiến thức nạp thêm đợt 2 (chủ 23/12: "nạp thêm kiến thức").
// Chủ đề chưa có hoặc còn mỏng: cơ thể người, cây cối, nghề nghiệp, đồ vật dùng để làm gì, vật liệu, lớp động vật,
// thủ đô các nước, Việt Nam, mùa – thời tiết, gia đình (KHÔNG viết tên cụt "anh", "chị": xem kho.tenCut).
// Câu viết đúng khuôn NOVA đọc được; chạy để kiểm qua bộ lọc của thầy (hopLe) và ghi JSON cho POST /nap-thang:
//   node cong-cu/kien-thuc-2.mjs [thư-mục-ra]
const hoa = (x) => x.replace(/^./, (c) => c.toUpperCase())
const hang = (ds, mau) => ds.map((x) => mau.replace('{x}', hoa(x)))
// {a} chỉ viết hoa khi đứng đầu câu: chữ hoa giữa câu NOVA hiểu là tên riêng ("Chất liệu của Chai" → tên "Chai").
const cap = (ds, mau) => ds.map(([a, b]) => mau.replace('{a}', mau.startsWith('{a}') ? hoa(a) : a).replace('{b}', b))

export const BAI = {
  'Cơ thể người': [
    ...cap([['tim', 'bơm máu'], ['phổi', 'thở'], ['dạ dày', 'tiêu hóa thức ăn'], ['mắt', 'nhìn'], ['tai', 'nghe'], ['mũi', 'ngửi'], ['lưỡi', 'nếm'],
      ['răng', 'nhai thức ăn'], ['chân', 'đi lại'], ['tay', 'cầm nắm'], ['não', 'suy nghĩ'], ['da', 'che chở cơ thể'], ['xương', 'nâng đỡ cơ thể'], ['thận', 'lọc máu']], '{a} dùng để {b}.'),
    'Người có 2 mắt.', 'Người có 2 tai.', 'Người có 2 tay.', 'Người có 2 chân.', 'Người có 1 mũi.', 'Người có 1 trái tim.', 'Người có 2 lá phổi.',
    'Bàn tay có 5 ngón.', 'Bàn chân có 5 ngón.', 'Người lớn có 32 cái răng.', 'Người có 206 cái xương.',
    'Cơ thể có tim.', 'Cơ thể có phổi.', 'Cơ thể có não.', 'Cơ thể có dạ dày.', 'Cơ thể có gan.', 'Cơ thể có thận.', 'Cơ thể có xương.', 'Cơ thể có da.',
    'Đầu có mắt.', 'Đầu có mũi.', 'Đầu có miệng.', 'Đầu có tai.', 'Đầu có tóc.', 'Miệng có răng.', 'Miệng có lưỡi.',
    'Người cần nước.', 'Người cần thức ăn.', 'Người cần ngủ.', 'Người cần ánh sáng.',
    'Tập thể dục gây ra khỏe mạnh.', 'Thiếu ngủ gây ra mệt mỏi.', 'Hút thuốc gây ra bệnh phổi.',
    'Ăn đồ ôi thiu gây ra đau bụng.', 'Không đánh răng gây ra sâu răng.', 'Đọc sách quá gần gây ra cận thị.', 'Dầm mưa gây ra cảm lạnh.',
  ],
  'Cây cối': [
    'Cây có rễ.', 'Cây có thân.', 'Cây có lá.', 'Cây có hoa.', 'Cây có quả.', 'Quả có hạt.',
    ...cap([['rễ', 'hút nước'], ['lá', 'quang hợp'], ['thân', 'nâng đỡ cây'], ['hoa', 'tạo ra quả'], ['hạt', 'mọc thành cây mới']], '{a} dùng để {b}.'),
    'Cây cần nước.', 'Cây cần ánh sáng.', 'Cây cần đất.', 'Cây cung cấp oxy.', 'Cây cung cấp gỗ.',
    ...cap([['chuối', 'vàng'], ['dưa hấu', 'đỏ'], ['chanh', 'xanh'], ['cà chua', 'đỏ'], ['cà tím', 'tím'], ['dâu tây', 'đỏ'], ['nho', 'tím'], ['xoài', 'vàng'], ['ớt', 'đỏ']], 'Màu của {a} là {b}.'),
    ...hang(['chuối', 'cam', 'xoài', 'dừa', 'táo', 'nho', 'dưa hấu', 'đu đủ', 'mít', 'bưởi', 'ổi', 'vải', 'nhãn', 'chôm chôm', 'sầu riêng', 'thanh long', 'măng cụt'], '{x} là trái cây.'),
    ...hang(['cà rốt', 'bắp cải', 'rau muống', 'cải xanh', 'su hào', 'súp lơ', 'cà chua', 'dưa chuột', 'bí đao', 'khoai tây'], '{x} là rau củ.'),
    ...hang(['hoa hồng', 'hoa sen', 'hoa mai', 'hoa đào', 'hoa cúc', 'hoa lan', 'hoa hướng dương', 'hoa súng'], '{x} là một loài hoa.'),
    'Hoa sen ở ao.', 'Hoa súng ở ao.', 'Xương rồng ở sa mạc.', 'Cây đước ở rừng ngập mặn.',
    'Xương rồng có gai.', 'Hoa hồng có gai.', 'Cây tre có đốt.', 'Cây mía có đốt.', 'Màu của hoa mai là vàng.', 'Màu của hoa đào là hồng.', 'Màu của hoa phượng là đỏ.', 'Màu của hoa sen là hồng.',
    'Lúa cung cấp gạo.', 'Mía cung cấp đường.', 'Bò cung cấp sữa.', 'Gà cung cấp trứng.', 'Ong cung cấp mật ong.', 'Tằm cung cấp tơ.', 'Cừu cung cấp len.',
  ],
  'Nghề nghiệp': [
    ...cap([['bác sĩ', 'bệnh viện'], ['y tá', 'bệnh viện'], ['giáo viên', 'trường học'], ['nông dân', 'cánh đồng'], ['công nhân', 'nhà máy'], ['đầu bếp', 'nhà bếp'],
      ['phi công', 'máy bay'], ['thủy thủ', 'tàu thủy'], ['ngư dân', 'biển'], ['thợ mỏ', 'hầm mỏ'], ['dược sĩ', 'hiệu thuốc'], ['thủ thư', 'thư viện'], ['nhà khoa học', 'phòng thí nghiệm']], 'Nơi làm việc của {a} là {b}.'),
    ...cap([['bác sĩ', 'chữa bệnh'], ['giáo viên', 'dạy học'], ['nông dân', 'trồng lúa'], ['đầu bếp', 'nấu ăn'], ['phi công', 'lái máy bay'], ['ngư dân', 'đánh cá'],
      ['thợ may', 'may quần áo'], ['thợ xây', 'xây nhà'], ['lính cứu hỏa', 'dập lửa'], ['công an', 'giữ trật tự'], ['họa sĩ', 'vẽ tranh'], ['ca sĩ', 'hát'], ['nhà văn', 'viết sách'],
      ['bưu tá', 'đưa thư'], ['tài xế', 'lái xe'], ['thợ cắt tóc', 'cắt tóc'], ['kiến trúc sư', 'thiết kế nhà'], ['nhà khoa học', 'nghiên cứu']], 'Công việc của {a} là {b}.'),
    ...cap([['bác sĩ', 'ống nghe'], ['thợ may', 'kim chỉ'], ['thợ mộc', 'cưa'], ['nông dân', 'cày'], ['họa sĩ', 'bút vẽ'], ['ngư dân', 'lưới'], ['lính cứu hỏa', 'vòi nước'], ['thợ xây', 'bay'], ['thợ cắt tóc', 'kéo']], 'Công cụ của {a} là {b}.'),
  ],
  'Đồ vật dùng để làm gì': [
    ...cap([['kéo', 'cắt'], ['dao', 'cắt'], ['bút', 'viết'], ['tẩy', 'xóa chữ'], ['thước kẻ', 'kẻ đường thẳng'], ['chổi', 'quét nhà'], ['ô', 'che mưa'], ['nồi', 'nấu ăn'],
      ['chảo', 'rán'], ['bát', 'đựng cơm'], ['đũa', 'gắp thức ăn'], ['thìa', 'xúc thức ăn'], ['cốc', 'đựng nước'], ['tủ lạnh', 'giữ lạnh thức ăn'], ['quạt', 'làm mát'],
      ['đèn', 'chiếu sáng'], ['đồng hồ', 'xem giờ'], ['điện thoại', 'gọi điện'], ['máy giặt', 'giặt quần áo'], ['bàn chải đánh răng', 'đánh răng'], ['xà phòng', 'rửa tay'],
      ['khăn mặt', 'lau mặt'], ['gối', 'kê đầu'], ['chăn', 'giữ ấm'], ['chìa khóa', 'mở khóa'], ['búa', 'đóng đinh'], ['cưa', 'cưa gỗ'], ['kính lúp', 'phóng to'],
      ['ti vi', 'xem phim'], ['máy ảnh', 'chụp ảnh'], ['nhiệt kế', 'đo nhiệt độ'], ['cân', 'đo cân nặng'], ['bản đồ', 'tìm đường'], ['ba lô', 'đựng đồ']], '{a} dùng để {b}.'),
  ],
  'Vật liệu': [
    ...cap([['bàn', 'gỗ'], ['ghế', 'gỗ'], ['cửa sổ', 'kính'], ['chai', 'thủy tinh'], ['nồi', 'kim loại'], ['xô', 'nhựa'], ['áo len', 'len'], ['áo', 'vải'], ['giày', 'da'],
      ['lốp xe', 'cao su'], ['giấy', 'gỗ'], ['gạch', 'đất sét'], ['bát', 'sứ'], ['nhẫn', 'vàng'], ['đinh', 'sắt'], ['dây điện', 'đồng'], ['túi ni lông', 'nhựa']], 'Chất liệu của {a} là {b}.'),
    'Sắt bị gỉ.', 'Thủy tinh dễ vỡ.', 'Cao su đàn hồi.', 'Gỗ nổi trên nước.', 'Sắt chìm trong nước.', 'Kim loại dẫn điện.', 'Đồng dẫn điện.', 'Nhựa cách điện.', 'Gỗ cách điện.',
    'Đun nóng gây ra nước sôi.', 'Lạnh giá gây ra đóng băng.',
  ],
  'Lớp động vật': [
    ...hang(['mèo', 'chó', 'hổ', 'sư tử', 'voi', 'bò', 'trâu', 'ngựa', 'lợn', 'khỉ', 'thỏ', 'chuột', 'cá voi', 'cá heo', 'dơi', 'gấu', 'hươu', 'người'], '{x} là động vật có vú.'),
    ...hang(['gà', 'vịt', 'ngỗng', 'chim sẻ', 'đại bàng', 'cú', 'vẹt', 'chim cánh cụt', 'đà điểu', 'cò', 'công', 'bồ câu'], '{x} là loài chim.'),
    ...hang(['rắn', 'thằn lằn', 'cá sấu', 'rùa', 'tắc kè'], '{x} là bò sát.'),
    ...hang(['ếch', 'cóc', 'kỳ nhông'], '{x} là lưỡng cư.'),
    ...hang(['ong', 'kiến', 'bướm', 'muỗi', 'ruồi', 'chuồn chuồn', 'châu chấu', 'gián', 'dế', 've sầu'], '{x} là côn trùng.'),
    ...hang(['cá chép', 'cá rô', 'cá mập', 'cá vàng', 'cá ngừ', 'cá trê'], '{x} là loài cá.'),
    'Loài chim đẻ trứng.', 'Bò sát đẻ trứng.', 'Côn trùng có 6 chân.', 'Loài cá có mang.',
    'Chim cánh cụt không biết bay.', 'Đà điểu không biết bay.', 'Dơi biết bay.',
    'Gấu ngủ đông.', 'Rắn ngủ đông.', 'Chim én di cư.', 
  ],
  'Thủ đô các nước': [
    ...cap([['Việt Nam', 'Hà Nội'], ['Lào', 'Viêng Chăn'], ['Campuchia', 'Phnôm Pênh'], ['Thái Lan', 'Băng Cốc'], ['Trung Quốc', 'Bắc Kinh'], ['Nhật Bản', 'Tô-ki-ô'],
      ['Hàn Quốc', 'Xơ-un'], ['Pháp', 'Pa-ri'], ['nước Anh', 'Luân Đôn'], ['Đức', 'Béc-lin'], ['Nga', 'Mát-xcơ-va'], ['Hoa Kỳ', 'Oa-sinh-tơn'], ['Ý', 'Rô-ma'],
      ['Ấn Độ', 'Niu Đê-li'], ['Ai Cập', 'Cai-rô'], ['Xin-ga-po', 'Xin-ga-po'], ['In-đô-nê-xi-a', 'Gia-các-ta'], ['Ma-lai-xi-a', 'Cua-la Lăm-pơ'], ['Phi-líp-pin', 'Ma-ni-la'], ['Ô-xtrây-li-a', 'Can-bê-ra']], 'Thủ đô của {a} là {b}.'),
    ...hang(['Lào', 'Campuchia', 'Thái Lan', 'Trung Quốc', 'Nhật Bản', 'Hàn Quốc', 'Ấn Độ', 'In-đô-nê-xi-a', 'Ma-lai-xi-a', 'Phi-líp-pin', 'Xin-ga-po'], '{x} ở châu Á.'),
    ...hang(['Pháp', 'Đức', 'Ý', 'Nga', 'Tây Ban Nha'], '{x} ở châu Âu.'),
    'Ai Cập ở châu Phi.', 'Hoa Kỳ ở châu Mỹ.', 'Bra-xin ở châu Mỹ.', 'Ô-xtrây-li-a ở châu Đại Dương.',
    'Việt Nam giáp Lào.', 'Việt Nam giáp Campuchia.', 'Lào giáp Thái Lan.',
  ],
  'Việt Nam': [
    'Việt Nam có 3 miền.', 'Việt Nam có miền Bắc.', 'Việt Nam có miền Trung.', 'Việt Nam có miền Nam.',
    ...hang(['Hà Nội', 'Hải Phòng', 'Quảng Ninh', 'Lào Cai', 'Ninh Bình', 'Nam Định', 'Thái Bình', 'Bắc Ninh'], '{x} ở miền Bắc.'),
    ...hang(['Huế', 'Đà Nẵng', 'Quảng Nam', 'Nghệ An', 'Thanh Hóa', 'Khánh Hòa', 'Quảng Bình', 'Bình Định'], '{x} ở miền Trung.'),
    ...hang(['Cần Thơ', 'Đồng Nai', 'Bình Dương', 'An Giang', 'Cà Mau', 'Kiên Giang', 'Bến Tre'], '{x} ở miền Nam.'),
    'Sông Hồng ở Hà Nội.', 'Sông Hương ở Huế.', 'Sông Hàn ở Đà Nẵng.', 'Sông Hậu ở Cần Thơ.',
    'Vịnh Hạ Long ở Quảng Ninh.', 'Phú Quốc ở Kiên Giang.', 'Sa Pa ở Lào Cai.', 'Đà Lạt ở Lâm Đồng.', 'Hội An ở Quảng Nam.', 'Phong Nha ở Quảng Bình.', 'Mũi Cà Mau ở Cà Mau.',
    'Đỉnh Phan-xi-păng ở Lào Cai.', 'Phan-xi-păng là núi cao nhất Việt Nam.', 'Việt Nam có Tết Nguyên Đán.', 'Tết Trung thu có bánh trung thu.', 'Tết Nguyên Đán có bánh chưng.',
    'Đặc sản của Hà Nội là phở.', 'Đặc sản của Huế là bún bò.', 'Đặc sản của Quảng Nam là mì Quảng.', 'Đặc sản của Đà Lạt là dâu tây.', 'Đặc sản của Bến Tre là dừa.',
  ],
  'Mùa và thời tiết': [
    'Một năm có 4 mùa.', 'Một năm có 12 tháng.', 'Một tuần có 7 ngày.', 'Một ngày có 24 giờ.', 'Một giờ có 60 phút.', 'Một phút có 60 giây.',
    'Mùa xuân ấm áp.', 'Mùa hè nóng.', 'Mùa thu mát mẻ.', 'Mùa đông lạnh.', 'Mùa xuân có Tết.', 'Mùa hè có nắng to.', 'Mùa thu có lá vàng.', 'Mùa đông có gió mùa đông bắc.',
    'Mây gây ra mưa.', 'Mưa to gây ra lũ.', 'Nắng nóng gây ra hạn hán.', 'Hạn hán gây ra mất mùa.', 'Sấm sét gây ra cháy rừng.', 'Gió mạnh gây ra đổ cây.',
    'Cầu vồng có 7 màu.', 'Mưa gây ra cầu vồng.',
  ],
  'Gia đình': [
    ...cap([['bố', 'ông nội'], ['mẹ', 'ông ngoại']], 'Bố của {a} là {b}.'), ...cap([['bố', 'bà nội'], ['mẹ', 'bà ngoại']], 'Mẹ của {a} là {b}.'),
    'Em gái của bố là cô.', 'Em trai của bố là chú.', 'Anh trai của bố là bác.', 'Em gái của mẹ là dì.', 'Em trai của mẹ là cậu.',
    'Gia đình có bố.', 'Gia đình có mẹ.', 'Gia đình có con.',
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
