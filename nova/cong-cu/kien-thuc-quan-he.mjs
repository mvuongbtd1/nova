// Kiến thức nạp thêm cho bộ máy quan hệ + trực giác (chủ 23/12: "nạp thêm kiến thức cho nó đi").
// Chọn đúng chỗ đang thiếu: bộ phận con vật (đuôi, sừng, cánh…) để đoán theo hàng xóm, chuỗi thức ăn để hỏi ngược,
// chuỗi nhân quả nối được nhiều bước, nhu cầu (cần / cung cấp) để nối "mưa – lúa", bộ phận đồ vật, nơi sống.
// Tránh chữ "không khí" (NOVA đọc "không" là phủ định).
// Dùng: node cong-cu/kien-thuc-quan-he.mjs [thư-mục-ra] → kiểm tra từng câu qua bộ lọc của thầy (hopLe),
// ghi mỗi chủ đề một tệp JSON { chu_de, nguon: 'tu_dien', cau } để POST /nap-thang của nova-thay.
const hang = (ds, mau) => ds.map((x) => mau.replace('{x}', x.replace(/^./, (c) => c.toUpperCase())))

const thucAn = (ds) => ds.map((c) => { const m = c.match(/^(.+?) ăn (.+)\.$/); return m ? `Thức ăn của ${m[1].replace(/^./, (x) => x.toLowerCase())} là ${m[2]}.` : c })

export const BAI = {
  'Bộ phận con vật': [
    ...hang(['mèo', 'chó', 'hổ', 'sư tử', 'báo', 'voi', 'ngựa', 'bò', 'trâu', 'dê', 'cừu', 'lợn', 'khỉ', 'thỏ', 'chuột', 'sóc', 'cáo', 'chó sói', 'ngựa vằn', 'hươu', 'hươu cao cổ', 'cá sấu', 'thằn lằn', 'cá', 'chồn', 'linh miêu'], '{x} có đuôi.'),
    'Ếch không có đuôi.', 'Nòng nọc có đuôi.',
    ...hang(['bò', 'trâu', 'dê', 'tê giác'], '{x} có sừng.'),
    ...hang(['ngựa', 'mèo', 'chó', 'lợn', 'gấu', 'voi', 'sư tử', 'hổ', 'khỉ', 'thỏ', 'ngựa vằn'], '{x} không có sừng.'),
    'Voi có vòi.', 'Voi có ngà.', 'Voi có tai to.', 'Sư tử có bờm.', 'Ngựa có bờm.', 'Hươu cao cổ có cổ dài.',
    'Rùa có mai.', 'Cua có mai.', 'Cua có 2 càng.', 'Tôm có râu.', 'Mèo có râu.', 'Chuột có râu.', 'Hổ có râu.',
    ...hang(['cá', 'cá chép', 'cá mập', 'cá rô', 'cá vàng'], '{x} có vây.'),
    ...hang(['cá chép', 'cá rô', 'cá mập', 'cá vàng'], '{x} có mang.'),
    'Cá voi có phổi.', 'Cá heo có phổi.', 'Cá voi có vây.', 'Cá heo có vây.',
    ...hang(['cá chép', 'rắn', 'thằn lằn', 'cá sấu', 'cá rô'], '{x} có vảy.'),
    ...hang(['ngựa', 'bò', 'trâu', 'dê', 'lợn', 'hươu', 'cừu', 'ngựa vằn'], '{x} có móng guốc.'),
    ...hang(['gà', 'vịt', 'ngỗng', 'chim sẻ', 'đại bàng', 'cú', 'vẹt', 'công', 'ong', 'bướm', 'muỗi', 'chuồn chuồn', 'dơi', 'ruồi'], '{x} có cánh.'),
    ...hang(['gà', 'vịt', 'ngỗng', 'chim sẻ', 'đại bàng', 'cú', 'vẹt', 'công', 'cò'], '{x} có mỏ.'),
    'Chuột túi có túi.', 'Nhện có 8 chân.', 'Bạch tuộc có 8 xúc tu.', 'Mực có 10 xúc tu.',
    ...hang(['ong', 'kiến', 'bướm', 'muỗi', 'ruồi', 'chuồn chuồn', 'gián'], '{x} có 6 chân.'),
    'Rắn không có chân.', 'Cá không có chân.', 'Giun không có chân.', 'Ốc sên không có chân.',
    'Mèo có móng vuốt.', 'Hổ có móng vuốt.', 'Gấu có móng vuốt.', 'Đại bàng có móng vuốt.', 'Chó có răng nanh.', 'Hổ có răng nanh.',
    'Nhím có lông nhọn.', 'Ong có ngòi.', 'Bọ cạp có ngòi.', 'Ốc sên có vỏ.', 'Ốc có vỏ.', 'Trai có vỏ.',
  ],
  // "X ăn Y" viết thành "Thức ăn của X là Y": bộ lọc của thầy (không có tên trong não) đọc "Mèo ăn chuột" ra chủ ngữ "Mèo ăn".
  'Chuỗi thức ăn': thucAn([
    'Mèo ăn chuột.', 'Mèo ăn cá.', 'Hổ ăn hươu.', 'Hổ ăn lợn rừng.', 'Sư tử ăn ngựa vằn.', 'Sư tử ăn linh dương.', 'Chó sói ăn cừu.', 'Cáo ăn gà.', 'Cáo ăn thỏ.',
    'Rắn ăn chuột.', 'Rắn ăn ếch.', 'Rắn ăn trứng.', 'Ếch ăn côn trùng.', 'Ếch ăn muỗi.', 'Thằn lằn ăn côn trùng.', 'Nhện ăn côn trùng.', 'Chim ăn sâu.',
    'Chim sẻ ăn hạt.', 'Gà ăn thóc.', 'Gà ăn giun.', 'Gà ăn sâu.', 'Vịt ăn ốc.', 'Vịt ăn tôm.', 'Cú ăn chuột.', 'Đại bàng ăn rắn.', 'Đại bàng ăn cá.', 'Đại bàng ăn thỏ.',
    'Cò ăn cá.', 'Cò ăn tôm.', 'Cá mập ăn cá.', 'Cá heo ăn cá.', 'Cá sấu ăn cá.', 'Cá lớn ăn cá bé.', 'Cá ăn giun.', 'Cá chép ăn rong.', 'Rùa ăn rong.',
    'Gấu ăn cá.', 'Gấu ăn mật ong.', 'Khỉ ăn chuối.', 'Thỏ ăn cà rốt.', 'Thỏ ăn cỏ.', 'Voi ăn cỏ.', 'Voi ăn lá cây.', 'Hươu ăn cỏ.', 'Hươu cao cổ ăn lá.',
    'Ngựa vằn ăn cỏ.', 'Cừu ăn cỏ.', 'Sóc ăn hạt dẻ.', 'Chuột ăn thóc.', 'Lợn ăn cám.', 'Ong ăn mật hoa.', 'Bướm ăn mật hoa.', 'Sâu ăn lá cây.', 'Châu chấu ăn lá lúa.',
    'Muỗi hút máu.', 'Chim cánh cụt ăn cá.', 'Gấu trúc ăn tre.', 'Tằm ăn lá dâu.', 'Kiến ăn đường.', 'Dơi ăn muỗi.', 'Chuồn chuồn ăn muỗi.',
  ]),
  'Nhân quả trong tự nhiên': [
    'Chặt phá rừng gây ra mất rừng.', 'Mất rừng gây ra xói mòn đất.', 'Mất rừng gây ra lũ quét.', 'Xói mòn đất gây ra sạt lở đất.', 'Mất rừng gây ra mất môi trường sống.',
    'Săn bắt trái phép gây ra tuyệt chủng.', 'Cháy rừng gây ra mất rừng.', 'Sét gây ra cháy rừng.', 'Nắng nóng gây ra cháy rừng.',
    'Khói xe gây ra ô nhiễm môi trường.', 'Đốt rác gây ra ô nhiễm môi trường.', 'Khí thải nhà máy gây ra ô nhiễm môi trường.', 'Ô nhiễm môi trường gây ra bệnh hô hấp.', 'Khói bụi gây ra bệnh hô hấp.',
    'Khí thải gây ra hiệu ứng nhà kính.', 'Hiệu ứng nhà kính gây ra nóng lên toàn cầu.', 'Nóng lên toàn cầu gây ra băng tan.', 'Băng tan gây ra nước biển dâng.',
    'Nước biển dâng gây ra ngập lụt.', 'Nóng lên toàn cầu gây ra hạn hán.', 'Hạn hán gây ra mất mùa.', 'Mất mùa gây ra thiếu lương thực.', 'Hạn hán gây ra thiếu nước.',
    'Thiếu nước gây ra cây héo.', 'Rác thải nhựa gây ra ô nhiễm biển.', 'Ô nhiễm biển gây ra cá chết.', 'Nước thải gây ra ô nhiễm nước.', 'Ô nhiễm nước gây ra cá chết.',
    'Ô nhiễm nước gây ra bệnh tiêu chảy.', 'Mưa lớn gây ra ngập lụt.', 'Mưa kéo dài gây ra sạt lở đất.', 'Động đất gây ra sóng thần.', 'Sóng thần gây ra ngập lụt.',
    'Núi lửa phun trào gây ra tro bụi.', 'Gió mạnh gây ra đổ cây.', 'Nhiệt độ cao gây ra nước bốc hơi.', 'Mây gây ra mưa.',
    'Nhiệt độ thấp gây ra nước đóng băng.', 'Ma sát gây ra nhiệt.', 'Chập điện gây ra cháy.', 'Lửa gây ra khói.', 'Ngập lụt gây ra mất mùa.',
  ],
  'Nhân quả sức khỏe': [
    'Đồ ngọt gây ra sâu răng.', 'Sâu răng gây ra đau răng.', 'Đồ ngọt gây ra béo phì.', 'Béo phì gây ra bệnh tim.', 'Hút thuốc lá gây ra bệnh phổi.',
    'Thức khuya gây ra mệt mỏi.', 'Thiếu ngủ gây ra mệt mỏi.', 'Muỗi gây ra bệnh sốt xuất huyết.', 'Muỗi gây ra bệnh sốt rét.', 'Vi khuẩn gây ra bệnh.',
    'Virus gây ra bệnh cúm.', 'Không rửa tay gây ra lây bệnh.', 'Ăn đồ ôi thiu gây ra đau bụng.', 'Uống nước bẩn gây ra bệnh tiêu chảy.', 'Nhìn màn hình lâu gây ra mỏi mắt.',
    'Ngồi sai tư thế gây ra đau lưng.', 'Dầm mưa gây ra cảm lạnh.', 'Ruồi gây ra lây bệnh.',
  ],
  'Nhu cầu sống': [
    ...hang(['lúa', 'cây xanh', 'cây', 'rau', 'hoa'], '{x} cần nước.'),
    ...hang(['lúa', 'cây xanh', 'cây', 'rau', 'hoa'], '{x} cần ánh sáng.'),
    'Cây cần đất.', 'Lúa cần phân bón.', 'Người cần nước.', 'Người cần ô-xi.', 'Người cần thức ăn.', 'Động vật cần nước.',
    'Cá cần nước.', 'Lửa cần ô-xi.', 'Ô tô cần xăng.', 'Xe máy cần xăng.', 'Điện thoại cần pin.',
    'Mưa cung cấp nước.', 'Sông cung cấp nước.', 'Bò cung cấp sữa.', 'Gà cung cấp trứng.', 
    'Lúa cung cấp gạo.', 'Tằm cung cấp tơ.', 'Cừu cung cấp len.', 'Pin cung cấp điện.', 
  ],
  'Bộ phận đồ vật': [
    'Ô tô có bánh xe.', 'Ô tô có vô lăng.', 'Ô tô có động cơ.', 'Ô tô có phanh.', 'Ô tô có đèn pha.', 'Xe máy có bánh xe.', 'Xe máy có động cơ.', 'Xe máy có yên xe.',
    'Xe máy có phanh.', 'Xe đạp có xích.', 'Xe đạp có phanh.', 'Xe đạp có ghi đông.', 'Xe đạp có khung xe.', 'Máy bay có cánh.', 'Máy bay có động cơ.', 'Máy bay có bánh xe.',
    'Máy tính có bàn phím.', 'Máy tính có màn hình.', 'Máy tính có chuột máy tính.', 'Điện thoại có màn hình.', 'Điện thoại có pin.', 'Điện thoại có loa.', 'Điện thoại có camera.',
    'Ti vi có màn hình.', 'Nhà có mái.', 'Nhà có cửa.', 'Nhà có tường.', 'Nhà có cửa sổ.', 'Dao có lưỡi dao.', 'Dao có cán.', 'Kéo có lưỡi kéo.', 'Bút có ngòi.',
    'Đồng hồ có kim.', 'Đồng hồ có mặt số.', 'Quạt có cánh quạt.', 'Quạt có động cơ.', 'Tủ lạnh có ngăn đá.', 'Bàn có mặt bàn.', 'Ghế có lưng ghế.', 'Giày có đế giày.',
    'Áo có tay áo.', 'Áo có cổ áo.', 'Sách có trang sách.', 'Sách có bìa sách.', 'Thuyền buồm có buồm.', 'Tàu hỏa có toa tàu.', 'Tàu hỏa có đầu máy.', 'Cầu thang có bậc thang.',
  ],
  'Nơi sống': [
    'Cá voi ở biển.', 'Cá heo ở biển.', 'Cá mập ở biển.', 'Bạch tuộc ở biển.', 'Mực ở biển.', 'Rùa biển ở biển.', 'Sứa ở biển.', 'Sao biển ở biển.',
    'Cá chép ở ao.', 'Ếch ở ao.', 'Cá sấu ở sông.', 'Hà mã ở sông.', 'Lạc đà ở sa mạc.', 'Gấu Bắc Cực ở Bắc Cực.', 'Chim cánh cụt ở Nam Cực.',
    'Hổ ở rừng.', 'Voi ở rừng.', 'Khỉ ở rừng.', 'Chó sói ở rừng.', 'Cáo ở rừng.', 'Sóc ở rừng.', 'Gấu ở rừng.', 'Hươu ở rừng.', 'Gấu trúc ở rừng tre.',
    'Sư tử ở đồng cỏ.', 'Ngựa vằn ở đồng cỏ.', 'Hươu cao cổ ở đồng cỏ.', 'Linh dương ở đồng cỏ.', 'Chuột túi ở Úc.', 'Gấu túi ở Úc.',
    'Ong ở tổ ong.', 'Kiến ở tổ kiến.', 'Giun ở trong đất.', 'Dơi ở hang.',
  ],
}

// ---------- kiểm tra + xuất ----------
if (import.meta.url === `file://${process.argv[1]}`) {
  const fs = await import('node:fs')
  // Kiểm bằng đúng bộ lọc của thầy (nova-thay/src/loc.js hopLe): câu không qua sẽ bị thầy bỏ.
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
