// Cách B (chủ 24/12): dạy NOVA hiểu cách nói tự nhiên từ ví dụ. Thầy (Claude soạn) gửi cặp "câu nói → ý NOVA hiểu"
// qua /nap-thang (gv: ý trò chuyện; khuon_hoi: cách hỏi khác của mẫu câu hỏi). NOVA kiểm lại trên máy rồi mới nhớ,
// tai nơ-ron học thêm từ các câu này nên nghe câu lạ cùng kiểu cũng nhận ra.
// Chạy: node cong-cu/cach-noi-1.mjs > goi.json
export const GV = {
  toi_doi: ['bụng réo rồi', 'bụng kêu ọc ọc', 'mình đói meo rồi', 'đói xỉu luôn', 'đói rã ruột', 'chưa ăn gì cả ngày', 'mình muốn ăn gì đó', 'thèm ăn quá', 'cồn cào cả bụng', 'mình khát nước quá', 'khô cổ quá', 'đói muốn xỉu', 'bụng đói meo', 'muốn kiếm gì bỏ bụng', 'tui đói rồi'],
  toi_buon: ['mình thấy chán đời quá', 'chẳng muốn làm gì cả', 'hôm nay tệ quá', 'mình muốn khóc', 'thấy trống rỗng quá', 'không ai chơi với mình', 'mình bị buồn', 'tâm trạng tệ lắm', 'mình đang suy', 'buồn thiu', 'thấy tủi thân quá', 'nản quá', 'mình thấy cô đơn', 'chán quá đi', 'mình hơi down'],
  toi_met: ['mình đuối quá', 'mệt rã rời', 'mệt muốn xỉu', 'hết pin rồi', 'mình kiệt sức rồi', 'không còn sức nữa', 'mỏi hết cả người', 'mình buồn ngủ díp mắt', 'oải quá', 'mệt như chó', 'làm cả ngày mệt quá', 'mình rã rời rồi', 'tui mệt lắm'],
  toi_om: ['mình bị cảm rồi', 'mình đau đầu quá', 'mình bị sổ mũi', 'mình nhức đầu', 'người mình nóng ran', 'mình bị đau bụng', 'mình ho suốt', 'mình thấy không khỏe', 'mình bị đau họng', 'mình bị ốm mấy hôm nay', 'đầu mình như búa bổ', 'mình bị sốt cao'],
  toi_gian: ['mình điên lên được', 'tức muốn nổ', 'bực cả mình', 'mình cáu lắm rồi', 'tức anh ách', 'mình khó chịu quá', 'điên tiết thật', 'mình đang nóng máu', 'mình bực bội quá', 'tức chết đi được'],
  toi_vui: ['mình sướng quá', 'vui ghê luôn', 'hôm nay tuyệt vời', 'mình đang rất phấn khích', 'mình mừng quá', 'vui muốn nhảy cẫng lên', 'hôm nay mình được điểm mười', 'mình vừa được khen', 'đời đẹp quá', 'mình hạnh phúc lắm'],
  toi_ranh: ['mình chẳng có gì làm', 'buồn chán không biết làm gì', 'đang ngồi không', 'rảnh rỗi sinh nông nổi', 'hôm nay mình rảnh', 'không có việc gì làm cả'],
  ke_tiep: ['nói thêm đi', 'kể nữa đi', 'tiếp đi', 'còn nữa không', 'thêm nữa đi', 'nói tiếp coi', 'kể thêm chút nữa', 'rồi sao nữa', 'còn gì khác không', 'nữa đi'],
  that_khong: ['thiệt hả', 'thiệt không', 'thật vậy sao', 'có thật không', 'nói thật đó hả', 'ghê vậy', 'trời ơi thật hả', 'vậy luôn hả', 'không đùa chứ', 'chắc không đó'],
  khong_hieu: ['là sao', 'ý là sao', 'mình chưa hiểu lắm', 'nói rõ hơn đi', 'nói dễ hiểu hơn được không', 'giải thích lại đi', 'khó hiểu quá', 'mình không hiểu gì hết', 'nghĩa là gì vậy', 'hả là sao'],
  cam_on: ['cảm ơn nha', 'cám ơn nhiều nhé', 'thank nha', 'cảm ơn bạn nhiều lắm', 'ơn bạn', 'cảm ơn nhé', 'cảm ơn đã giúp mình'],
  tam_biet: ['mình đi đây', 'thôi mình out nhé', 'gặp lại sau nha', 'mình off đây', 'mai nói chuyện tiếp', 'thôi chào nha', 'bái bai nha'],
  chao: ['hello', 'hi bạn', 'alo', 'ê bạn ơi', 'chào nha', 'xin chào nova', 'chào cậu nhé', 'hế lô'],
  hoi_tham: ['dạo này sao rồi', 'bạn ổn không', 'khỏe không bạn', 'bạn vẫn khỏe chứ', 'hôm nay bạn thế nào', 'bạn dạo này ra sao'],
  khen: ['bạn giỏi ghê', 'hay quá đi', 'đỉnh thật', 'bạn thông minh quá', 'tuyệt cú mèo', 'xịn quá', 'giỏi lắm', 'bạn khá đấy'],
  che: ['sai bét rồi', 'bạn dở quá', 'trả lời ngu thế', 'sai rồi đó', 'bạn kém quá', 'nói linh tinh'],
  dong_y: ['ok luôn', 'được đó', 'chuẩn rồi', 'đúng vậy', 'ừ đúng rồi', 'oke bạn', 'vâng ạ', 'chính xác'],
  khong: ['thôi khỏi', 'không cần đâu', 'để lúc khác nhé', 'thôi không cần', 'không đâu'],
  lam_duoc_gi: ['bạn biết làm gì', 'bạn giúp được gì', 'bạn có thể làm những gì', 'bạn làm được gì cho mình'],
  ban_la_ai: ['bạn là ai vậy', 'bạn tên gì', 'cậu là ai thế', 'giới thiệu bản thân đi'],
}
// Cách hỏi khác của mẫu câu hỏi NOVA hiểu ({X}, {Y} là chỗ trống).
export const KHUON = [
  ['{X} là con gì', '{X} là gì'], ['{X} là cái gì vậy', '{X} là gì'], ['{X} nghĩa là gì', '{X} là gì'], ['giải thích {X} giúp mình', '{X} là gì'], ['{X} là thứ gì', '{X} là gì'], ['bạn biết {X} không', '{X} là gì'],
  ['{X} nằm ở đâu', '{X} ở đâu'], ['{X} thuộc nước nào', '{X} ở đâu'], ['{X} ở chỗ nào', '{X} ở đâu'], ['tìm {X} ở đâu', '{X} ở đâu'],
  ['{X} thích ăn gì', '{X} ăn gì'], ['{X} hay ăn gì', '{X} ăn gì'], ['thức ăn của {X} là gì', '{X} ăn gì'], ['{X} ăn những gì', '{X} ăn gì'],
  ['con gì hay ăn {X}', 'con gì ăn {X}'], ['ai ăn {X}', 'con gì ăn {X}'], ['con nào ăn {X}', 'con gì ăn {X}'],
  ['{X} dẫn đến gì', '{X} gây ra gì'], ['{X} gây ra những gì', '{X} gây ra gì'], ['hậu quả của {X} là gì', '{X} gây ra gì'], ['{X} làm hại gì', '{X} gây ra gì'],
  ['tại sao lại có {X}', '{X} do đâu'], ['nguyên nhân của {X} là gì', '{X} do đâu'], ['{X} từ đâu mà ra', '{X} do đâu'], ['cái gì gây ra {X}', '{X} do đâu'],
  ['{X} cần những gì', '{X} cần gì'], ['muốn có {X} thì cần gì', '{X} cần gì'],
  ['{X} gồm những gì', '{X} có những bộ phận gì'], ['{X} gồm những phần nào', '{X} có những bộ phận gì'], ['cấu tạo của {X}', '{X} có những bộ phận gì'],
  ['{X} biết {Y} không', '{X} có {Y} không'], ['{X} có {Y} được không', '{X} có {Y} không'], ['{X} {Y} được không', '{X} có {Y} không'],
  ['{X} có phải {Y} không', '{X} có phải là {Y} không'], ['{X} là {Y} hả', '{X} có phải là {Y} không'], ['{X} là {Y} đúng không', '{X} có phải là {Y} không'],
  
  ['{X} với {Y} có liên quan gì', '{X} và {Y} liên quan thế nào'], ['{X} và {Y} giống nhau không', '{X} và {Y} liên quan thế nào'],
  ['làm sao để {Y} {X}', 'cách {Y} {X} là gì'], ['{Y} {X} như thế nào', 'cách {Y} {X} là gì'], ['muốn {Y} {X} thì làm sao', 'cách {Y} {X} là gì'],
]
const goi = { chu_de: 'Cách nói tự nhiên', nguon: 'tu_dien', cau: [], gv: Object.entries(GV).flatMap(([y, ds]) => ds.map((noi) => ({ noi, y }))), khuon_hoi: KHUON.map(([noi, y]) => ({ noi, y })) }
if (process.argv[1]?.endsWith('cach-noi-1.mjs')) console.log(JSON.stringify(goi))
