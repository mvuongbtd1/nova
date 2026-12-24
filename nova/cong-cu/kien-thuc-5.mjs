// Kiến thức nạp đợt 5 (chủ 24/12 "làm sao cho nova nói chuyện", bước 4): LỜI KHUYÊN ("nên") và NGUYÊN NHÂN ("vì"),
// cùng cảm giác / tình huống thường ngày để NOVA đáp được "mình đói", "trời mưa thì nên làm gì", "tại sao gà gáy buổi sáng".
// Khuôn mới (ngon-ngu.js): "X thì nên Y." / "Khi X nên Y." / "X không nên Y." → quan hệ 'nên'; "X vì Y." → "Y gây ra X".
//   node cong-cu/kien-thuc-5.mjs [thư-mục-ra]
const hoa = (x) => x.replace(/^./, (c) => c.toUpperCase())
// { tình huống: 'việc 1, việc 2' } → "Tình huống thì nên việc."
const nen = (o) => Object.entries(o).flatMap(([a, ds]) => ds.split(/,\s*/).map((b) => `${hoa(a)} thì nên ${b}.`))
const khongNen = (o) => Object.entries(o).flatMap(([a, ds]) => ds.split(/,\s*/).map((b) => `${hoa(a)} không nên ${b}.`))
const vi = (ds) => ds.map(([a, b]) => `${hoa(a)} vì ${b}.`)

export const BAI = {
  'Lời khuyên khi mệt, đói, buồn': [
    ...nen({ 'đói': 'ăn cơm, ăn đủ bữa', 'khát': 'uống nước, uống nước lọc', 'mệt': 'nghỉ ngơi, ngủ một giấc, uống nước', 'buồn': 'nghe nhạc, trò chuyện với người thân, đi dạo',
      'buồn ngủ': 'đi ngủ, rửa mặt', 'chán': 'đọc sách, chơi thể thao, đi dạo', 'lo lắng': 'hít thở sâu, nói chuyện với người tin cậy', 'giận': 'hít thở sâu, đếm đến mười, đi ra chỗ khác',
      'sợ': 'nói với người lớn, bật đèn', 'cô đơn': 'gọi điện cho bạn bè, trò chuyện với người thân', 'căng thẳng': 'nghỉ giải lao, hít thở sâu, đi dạo', 'mất ngủ': 'tắt điện thoại sớm, uống sữa ấm',
      'nóng bức': 'uống nước mát, bật quạt, mặc áo mỏng', 'rét': 'mặc áo ấm, uống nước ấm, đội mũ len', 'ngứa': 'bôi thuốc, không gãi', 'chóng mặt': 'ngồi xuống nghỉ, uống nước',
      'đau đầu': 'nghỉ ngơi, ngủ đủ giấc', 'đau bụng': 'nằm nghỉ, uống nước ấm, đi khám', 'ốm': 'nghỉ ngơi, uống thuốc, đi khám bác sĩ', 'sốt': 'uống nhiều nước, chườm mát, đi khám',
      'ho': 'uống nước ấm, uống mật ong chanh', 'cảm': 'nghỉ ngơi, uống nước ấm, ăn cháo', 'say xe': 'ngồi gần cửa sổ, nhìn xa' }),
    ...khongNen({ 'đói': 'ăn quá no', 'mệt': 'thức khuya', 'ốm': 'tắm nước lạnh', 'sốt': 'đắp chăn dày', 'ngứa': 'gãi mạnh', 'giận': 'nói lời khó nghe', 'buồn': 'ở một mình quá lâu' }),
    ...vi([['đói', 'nhịn ăn lâu'], ['khát', 'thiếu nước'], ['mệt', 'làm việc quá sức'], ['buồn ngủ', 'thiếu ngủ'], ['chóng mặt', 'thiếu máu'], ['ngứa', 'muỗi đốt'], ['đau bụng', 'ăn đồ ôi thiu'], ['cảm', 'dầm mưa']]),
    'Vui trái với buồn.', 'Buồn trái với vui.', 'Nghe nhạc gây ra vui.', 'Đi chơi gây ra vui.', 'Gặp bạn bè gây ra vui.', 'Được tặng quà gây ra vui.', 'Ăn ngon gây ra vui.',
    'Ngủ ngon gây ra khỏe khoắn.', 'Tập thể dục gây ra khỏe khoắn.', 'Ăn uống đủ chất gây ra khỏe khoắn.',
  ],
  'Lời khuyên theo thời tiết': [
    ...nen({ 'trời mưa': 'mang ô, mặc áo mưa, đi chậm', 'trời nắng': 'đội mũ, bôi kem chống nắng, uống nhiều nước', 'trời lạnh': 'mặc áo ấm, đeo khăn, đi tất', 'trời nóng': 'mặc áo mỏng, uống nhiều nước, ở chỗ mát',
      'trời có bão': 'ở trong nhà, chằng chống nhà cửa, tích trữ nước uống', 'trời có sấm sét': 'ở trong nhà, tránh xa cây cao', 'trời có sương mù': 'bật đèn xe, đi chậm', 'trời gió to': 'đóng cửa sổ, tránh xa cây cao',
      'đường trơn': 'đi chậm, đi giày chống trơn', 'ngập lụt': 'tránh xa chỗ nước sâu, ngắt điện' }),
    ...khongNen({ 'trời có sấm sét': 'đứng dưới gốc cây, tắm sông', 'trời mưa': 'chạy nhanh trên đường trơn', 'trời nắng': 'ra ngoài buổi trưa quá lâu', 'trời có bão': 'ra biển' }),
    ...vi([['trời mưa', 'mây nặng nước'], ['cầu vồng', 'ánh nắng chiếu qua giọt mưa'], ['sấm', 'tia sét'], ['lá rụng', 'mùa thu đến'], ['nước biển mặn', 'nước biển có muối'],
      ['bầu trời màu xanh', 'ánh sáng mặt trời tán xạ'], ['trời tối', 'mặt trời lặn'], ['sương đọng trên lá', 'đêm lạnh']]),
  ],
  'Lời khuyên ở nhà và trường': [
    ...nen({ 'trước khi ăn': 'rửa tay', 'sau khi ăn': 'súc miệng, đánh răng', 'trước khi ngủ': 'đánh răng, tắt điện thoại', 'buổi sáng': 'ăn sáng, tập thể dục', 'buổi tối': 'ngủ sớm',
      'đi học': 'mang đủ sách vở, đi đúng giờ', 'làm bài tập': 'ngồi thẳng lưng, tắt ti vi', 'đọc sách': 'ngồi chỗ đủ sáng', 'xem ti vi': 'ngồi xa màn hình',
      'qua đường': 'nhìn trái nhìn phải, đi trên vạch kẻ đường', 'đi xe máy': 'đội mũ bảo hiểm', 'đi ô tô': 'thắt dây an toàn', 'đi bơi': 'khởi động trước, có người lớn đi cùng',
      'gặp người lớn': 'chào hỏi lễ phép', 'được giúp đỡ': 'nói cảm ơn', 'làm sai': 'nói xin lỗi', 'có cháy': 'gọi 114, chạy ra ngoài, bò thấp dưới khói', 'bị lạc': 'đứng yên một chỗ, nhờ công an giúp',
      'bị đứt tay': 'rửa sạch vết thương, băng lại', 'bị bỏng': 'xả nước mát lên chỗ bỏng', 'bị chảy máu cam': 'ngồi cúi đầu về trước, bóp chặt mũi', 'thi cử': 'ôn bài sớm, ngủ đủ giấc' }),
    ...khongNen({ 'trước khi ngủ': 'ăn quá no, chơi điện thoại', 'qua đường': 'chạy vội', 'đi học': 'đi muộn', 'làm bài tập': 'vừa làm vừa xem ti vi', 'có cháy': 'đi thang máy',
      'gặp người lạ': 'đi theo người lạ, nhận quà của người lạ', 'bị bỏng': 'bôi kem đánh răng' }),
  ],
  'Vì sao – thiên nhiên và con vật': [
    ...vi([['gà gáy', 'trời sáng'], ['gà trống gáy buổi sáng', 'trời sáng'], ['chim bay về phương nam', 'mùa đông lạnh'], ['gấu ngủ đông', 'mùa đông thiếu thức ăn'], ['mèo kêu', 'mèo đói'],
      ['chó vẫy đuôi', 'chó vui'], ['chó lè lưỡi', 'trời nóng'], ['cá chết', 'nước bẩn'], ['cây héo', 'thiếu nước'], ['lá cây màu xanh', 'lá cây có diệp lục'], ['hoa thơm', 'hoa có tinh dầu'],
      ['ong bay đến hoa', 'hoa có mật'], ['kiến xếp hàng', 'kiến đi theo mùi'], ['đom đóm phát sáng', 'đom đóm có chất phát quang'], ['lạc đà sống được ở sa mạc', 'lạc đà trữ mỡ ở bướu'],
      ['cá heo thở bằng phổi', 'cá heo là thú'], ['dơi bay được ban đêm', 'dơi nghe được tiếng vang'], ['tắc kè đổi màu', 'tắc kè muốn ẩn nấp'], ['rắn lột da', 'rắn lớn lên'],
      ['băng tan', 'trời nóng lên'], ['nước sôi', 'nước được đun nóng'], ['sắt bị gỉ', 'sắt gặp nước và không khí'], ['quả táo rơi', 'trọng lực'], ['có ngày và đêm', 'Trái Đất quay'],
      ['có bốn mùa', 'Trái Đất nghiêng khi quay quanh Mặt Trời'], ['mặt trăng sáng', 'mặt trăng phản chiếu ánh sáng mặt trời'], ['thủy triều lên xuống', 'lực hút của mặt trăng'],
      ['động đất', 'các mảng đất dịch chuyển'], ['núi lửa phun', 'dung nham dưới lòng đất'], ['lũ lụt', 'mưa lớn kéo dài'], ['hạn hán', 'lâu ngày không mưa'], ['sạt lở đất', 'mưa lớn và chặt phá rừng']]),
  ],
  'Vì sao – con người': [
    ...vi([['ngáp', 'buồn ngủ'], ['hắt hơi', 'bụi bay vào mũi'], ['đổ mồ hôi', 'cơ thể nóng'], ['run', 'trời lạnh'], ['nấc cụt', 'ăn quá nhanh'], ['sâu răng', 'ăn nhiều đồ ngọt'],
      ['béo phì', 'ăn nhiều và ít vận động'], ['cận thị', 'nhìn gần quá lâu'], ['đau lưng', 'ngồi sai tư thế'], ['da cháy nắng', 'ở ngoài nắng lâu'], ['đau mắt', 'dụi mắt bằng tay bẩn'],
      ['bị cảm', 'dầm mưa'], ['bị tiêu chảy', 'ăn đồ không sạch'], ['khóc', 'buồn'], ['cười', 'vui'], ['đỏ mặt', 'xấu hổ'], ['tim đập nhanh', 'hồi hộp'], ['chuột rút', 'vận động quá sức'],
      ['người già tóc bạc', 'tuổi tác'], ['trẻ em lớn lên', 'ăn uống đủ chất'], ['thi đỗ', 'học chăm chỉ'], ['bị điểm kém', 'lười học'], ['có bạn bè', 'sống tốt với mọi người']]),
    ...nen({ 'mỗi ngày': 'uống đủ nước, ngủ đủ giấc, vận động', 'trẻ em': 'uống sữa, ngủ đủ giấc, vui chơi', 'người lớn tuổi': 'đi bộ nhẹ nhàng, ăn uống điều độ' }),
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
    fs.writeFileSync(`${ra}/${chu_de.replace(/[\s,–]+/g, '-')}.json`, JSON.stringify({ chu_de, nguon: 'tu_dien', cau }))
    console.log(`${chu_de}: ${cau.length} câu`); tong += cau.length
  }
  console.log('Tổng', tong)
}
