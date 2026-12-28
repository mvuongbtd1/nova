// NOVA – tai nơ-ron chạy TRONG TRÌNH DUYỆT (chủ 20/12, "nơ-ron trên trình duyệt web, trình duyệt xử lý luôn").
// Hai mạng nơ-ron nhỏ (mỗi mạng 1 lớp ẩn), tự học ngay trên máy, không cần mạng, không gửi câu đi đâu:
//   • mạng gắn nhãn: mỗi chữ trong câu là X (vật được hỏi), Y (điều được hỏi) hay không;
//   • mạng chọn mẫu: câu (đã thay X, Y bằng chỗ trống) thuộc mẫu hỏi nào trong các mẫu NOVA hiểu, hay "không phải câu hỏi".
// Dữ liệu học: cách nói mẫu có sẵn (KHUON_HAT) + khuôn hỏi thầy dạy (kh:) + cách nói chủ đã xác nhận (dy:),
// điền tên khái niệm NOVA biết (và tên lạ) vào chỗ trống. Trọng số lưu trong trình duyệt (IndexedDB).
// Tai nơ-ron KHÔNG tạo ra điều NOVA biết: nó chỉ viết lại câu theo mẫu, câu đó phải qua taiHopLe (không thêm chữ nào mới).
import { MAU_DICH, MAU_DICH_MOI, chuanKhuon } from './cach-noi.js'
import { VI_DU } from './giao-tiep.js'
import { QH_CHUAN, cauCua } from './ngon-ngu.js'

// Hai mẫu hỏi chung (chủ 22/12, "cho NOVA lai mạnh hơn"): mọi quan hệ NOVA đã học đều hỏi được, chỗ trống Y lấy từ chính kho:
//   hoi_gi "{X} {Y} gì"  ("Sấu có vị gì?", "Cái chổi dùng để gì?") – Y là phần đầu của điều đã biết;
//   gi_co  "cái gì {Y}"  ("Quả gì có vị chua?", "Con gì có vây?") – Y là cả vị ngữ; chữ loại (con / quả / cây…) lấy từ câu gốc.
// Ý mới (chủ 28/12 "hiểu câu theo vai, học từ dữ liệu"): mọi mẫu đích của MAU_DICH_MOI (ăn gì, con gì ăn, kể về, dùng để,
// liệt kê, khác nhau…) đều là lớp của tai → khuôn thầy dạy cho các mẫu đó (kh:) giờ tai cũng học. "khac" luôn ở cuối.
export const LOP = [...MAU_DICH.map((m) => ({ loai: m.loai, y: m.y })), { loai: 'hoi_gi', y: '{X} {Y} gì' }, { loai: 'gi_co', y: 'cái gì {Y}' }, { loai: 'dem', y: '{X} có mấy {Y}' },
  ...MAU_DICH_MOI.map((m) => ({ loai: m.loai, y: m.y })), { loai: 'khac', y: null }]
const SO_LOP = LOP.length, NHAN = ['O', 'X', 'Y']
// Cách nói mẫu cho từng loại (chủ / thầy dạy thêm thì học thêm). {X}, {Y} là chỗ trống.
export const KHUON_HAT = {
  co_khong: ['{X} có {Y} không', '{X} có {Y} hông', '{X} có {Y} ko', '{X} có {Y} hem', '{X} có {Y} hay không', '{X} có {Y} chứ', '{X} {Y} được không', '{X} có {Y} được không',
    '{X} biết {Y} không', '{X} có biết {Y} hông', 'con {X} có {Y} không', 'liệu {X} có {Y} không', 'có phải {X} có {Y} không', '{X} thì có {Y} không', '{X} có cái {Y} không', '{X} {Y} hông', '{X} {Y} không', 'không biết {X} có {Y} không', '{X} {Y} được hông', '{X} có {Y} được hông', '{X} có biết {Y} không', '{X} biết {Y} hông', '{X} {Y} được ko', '{X} có thể {Y} không', '{X} có thể {Y} được không', '{X} có {Y} được không', '{X} biết {Y} không', '{X} có biết {Y} hay không', '{X} có {Y} hay không vậy', '{X} {Y} được hay không'],
  phai_la: ['{X} có phải là {Y} không', '{X} là {Y} phải không', '{X} là {Y} à', '{X} là {Y} hả', '{X} là {Y} đúng không', '{X} có phải {Y} không', '{X} có là {Y} không', '{X} thuộc loài {Y} không',
    '{X} là loài {Y} phải không', 'có phải {X} là {Y} không', '{X} là một loại {Y} à', '{X} là {Y} hông', '{X} là {Y} không'],
  la_gi: ['{X} là gì', '{X} là con gì', '{X} là cái gì', '{X} là thứ gì', '{X} nghĩa là gì', '{X} là gì vậy', 'giải thích {X}', 'cho mình biết {X} là gì', '{X} là sao',
    '{X} là loài gì', '{X} là vật gì', '{X} là ai', 'mình muốn biết {X} là gì', 'thế nào là {X}', '{X} là loài nào', '{X} là loại gì', '{X} là loại hoa gì', '{X} là loại cây gì', '{X} là loại quả gì', '{X} là loài vật gì', '{X} là giống gì', '{X} thuộc loài gì', '{X} thuộc loại gì', '{X} là con vật nào', '{X} là con vật gì', 'giải thích giúp mình {X} là gì', '{X} nghĩa là sao', 'bạn có biết {X} là gì không'],
  o_dau: ['{X} ở đâu', '{X} nằm ở đâu', '{X} sống ở đâu', '{X} ở chỗ nào', '{X} nằm chỗ nào', '{X} ở nơi nào', '{X} thuộc nước nào', '{X} ở vùng nào', 'tìm {X} ở đâu', '{X} có ở đâu', 'chỗ của {X} là ở đâu', '{X} ở phương nào', '{X} sống chỗ nào', '{X} sống nơi nào', '{X} sinh sống ở đâu', '{X} hay ở đâu', '{X} trồng ở đâu', '{X} được trồng ở đâu', '{X} mọc ở đâu', '{X} được nuôi ở đâu', '{X} thường sống ở đâu', '{X} sống chỗ nào', '{X} thường sống chỗ nào', '{X} có nhiều ở đâu', '{X} sống ở vùng nào', '{X} ở xứ nào', 'quê của {X} ở đâu', '{X} thường có ở đâu', '{X} xuất hiện ở đâu'],
  thuoc_tinh: ['{Y} của {X} là gì', '{Y} của {X} là ở đâu', '{Y} của {X} tên gì', '{X} có {Y} là gì', '{Y} {X} là gì', '{Y} nước {X} là gì', '{Y} của {X} là cái gì', 'cho hỏi {Y} của {X}', '{X} có {Y} tên là gì', '{Y} của {X} là bao nhiêu'],
  vi_sao: ['vì sao {X}', 'tại sao {X}', 'sao {X}', 'do đâu {X}', 'lý do {X}', 'vì đâu {X}', 'tại làm sao {X}', 'vì cái gì mà {X}', 'giải thích vì sao {X}', 'tại sao lại {X}'],
  neu: ['nếu {X} thì sao', 'nếu {X} thì thế nào', 'nếu {X} thì chuyện gì xảy ra', 'giả sử {X} thì sao', 'nếu như {X} thì sao', 'lỡ {X} thì sao', 'khi {X} thì sao', 'nếu {X} thì ra sao'],
  cach: ['cách {Y} {X} là gì', 'làm sao để {Y} {X}', '{Y} {X} như thế nào', 'muốn {Y} {X} thì làm gì', '{Y} {X} ra sao', 'làm thế nào để {Y} {X}', 'hướng dẫn {Y} {X}', 'chỉ mình cách {Y} {X}', '{Y} {X} thế nào'],
  hoi_gi: ['{X} {Y} gì', '{X} {Y} gì vậy', '{X} {Y} gì thế', '{X} {Y} gì ta', '{X} {Y} gì nhỉ', '{X} {Y} gì vậy ta', '{X} {Y} gì hả', 'quả {X} {Y} gì', 'trái {X} {Y} gì', 'con {X} {Y} gì',
    'cây {X} {Y} gì', 'cái {X} {Y} gì', '{X} thì {Y} gì', 'cho hỏi {X} {Y} gì', 'cho mình hỏi {X} {Y} gì', '{X} {Y} cái gì', 'bạn biết {X} {Y} gì không', '{X} nó {Y} gì', '{X} {Y} những gì',
    '{X} {Y} gì vậy bạn', 'không biết {X} {Y} gì', 'trái {X} {Y} gì vậy', 'con {X} nó {Y} gì vậy', '{X} {Y} gì đó', 'mình hỏi {X} {Y} gì', '{X} {Y} làm gì', '{X} {Y} để làm gì',
    'trái {X} ăn {Y} gì', 'quả {X} ăn {Y} gì', '{X} ăn {Y} gì vậy'],
  gi_co: ['cái gì {Y}', 'con gì {Y}', 'quả gì {Y}', 'trái gì {Y}', 'cây gì {Y}', 'hoa gì {Y}', 'thứ gì {Y}', 'con nào {Y}', 'quả nào {Y}', 'trái nào {Y}', 'cây nào {Y}', 'loài nào {Y}',
    'loài gì {Y}', 'những con gì {Y}', 'những gì {Y}', 'có con gì {Y} không', 'có quả nào {Y} không', 'có cây nào {Y} không', 'con gì {Y} vậy', 'quả gì {Y} vậy ta', 'con vật nào {Y}',
    'loại quả nào {Y}', 'loại cây nào {Y}', 'kể tên con vật {Y}', 'kể tên quả {Y}', 'cái gì mà {Y}', 'con gì mà {Y} vậy', 'trái nào {Y} vậy ta', 'vật gì {Y}', 'con nào {Y} vậy', 'những quả nào {Y}'],
  dem: ['{X} có mấy {Y}', '{X} có bao nhiêu {Y}', '{X} mấy {Y}', 'số {Y} của {X} là bao nhiêu', '{X} có tất cả mấy {Y}', '{X} có bao nhiêu cái {Y}', 'con {X} có mấy {Y}', 'đếm {Y} của {X}', '{X} được mấy {Y}'],
  // Các ý mới: cách nói tự nhiên do Claude soạn (đợt 1), thầy AI dạy thêm mỗi ngày qua kh:.
  an_gi: ['{X} ăn gì', '{X} thích ăn gì', '{X} thích ăn gì nhất', '{X} hay ăn gì', '{X} thường ăn gì', '{X} ăn những gì', '{X} ăn món gì', '{X} ăn cái gì', '{X} ăn gì để sống',
    '{X} ăn gì hằng ngày', '{X} hằng ngày ăn gì', '{X} ăn gì mỗi ngày', '{X} ăn gì thường ngày', '{X} sống bằng gì', '{X} ăn thứ gì', '{X} ăn gì để lớn', '{X} nuôi bằng gì', 'cho {X} ăn gì',
    'nên cho {X} ăn gì', '{X} kiếm ăn gì', 'món khoái khẩu của {X} là gì', '{X} ăn gì vào buổi sáng', '{X} ăn gì mà béo thế', '{X} ăn gì vậy bạn', '{X} nó ăn cái gì', '{X} ăn được gì', '{X} có ăn gì'],
  bi_an: ['con gì ăn {X}', 'con nào ăn {X}', 'con gì ăn thịt {X}', 'con gì bắt {X}', 'con gì săn {X}', 'ai ăn {X}', 'loài nào ăn {X}', '{X} là mồi của con gì', '{X} bị con gì ăn', '{X} bị ăn bởi con gì',
    'kẻ thù của {X} là con gì', 'con gì hay ăn {X}', 'có con gì ăn {X} không', 'con vật nào ăn {X}', 'con gì ăn được {X}', 'đâu là loài ăn {X}', 'con gì thích ăn {X}', '{X} sợ con gì'],
  gay_ra: ['{X} gây ra gì', '{X} gây ra những gì', '{X} gây ra hiện tượng gì', '{X} gây ra hậu quả gì', '{X} gây ra bệnh gì', '{X} dẫn tới gì', '{X} dẫn đến điều gì', '{X} làm ra gì', '{X} gây hại gì',
    '{X} gây ra chuyện gì', 'tác hại của {X} là gì', '{X} có hại gì', '{X} gây ra hiện tượng nào', '{X} sẽ gây ra gì', 'hậu quả của {X} là gì', '{X} gây ra vấn đề gì', '{X} làm hại gì'],
  do_dau: ['{X} do đâu', '{X} do đâu mà có', '{X} từ đâu ra', '{X} do cái gì gây ra', 'cái gì gây ra {X}', 'nguyên nhân của {X} là gì', '{X} vì đâu mà có', 'điều gì gây ra {X}', 'nguyên nhân gây ra {X}',
    '{X} xảy ra do đâu', 'tại sao có {X}', 'vì sao có {X}', '{X} sinh ra từ đâu', 'cái gì làm ra {X}'],
  bo_phan: ['{X} có những bộ phận gì', '{X} gồm những phần nào', '{X} gồm những gì', '{X} có những phần nào', '{X} có bộ phận gì', 'các bộ phận của {X}', 'bộ phận của {X} là gì', '{X} cấu tạo gồm gì',
    '{X} có những bộ phận nào', '{X} gồm có những gì', 'kể các bộ phận của {X}', '{X} có những bộ phận chính nào', '{X} được làm từ những phần nào', 'cấu tạo của {X} thế nào', '{X} có bao nhiêu phần'],
  can_gi: ['{X} cần gì', '{X} cần những gì', '{X} cần gì để sống', '{X} cần gì để lớn', '{X} cần gì để sống khỏe', '{X} cần gì để phát triển', '{X} cần gì để sinh trưởng', '{X} cần gì để chạy',
    'muốn nuôi {X} thì cần gì', 'muốn trồng {X} thì cần gì', 'trồng {X} cần gì', 'nuôi {X} cần gì', '{X} muốn sống thì cần gì', '{X} thiếu gì thì chết', '{X} sống cần gì', '{X} cần cái gì', '{X} cần có gì'],
  lien_quan: ['{X} và {Y} liên quan thế nào', '{X} và {Y} có họ hàng không', '{X} và {Y} có họ hàng gì không', '{X} với {Y} có liên quan gì', '{X} và {Y} liên quan gì', '{X} và {Y} có giống nhau không',
    '{X} và {Y} giống nhau chỗ nào', '{X} với {Y} có họ không', '{X} có họ với {Y} không', '{X} và {Y} có quan hệ gì', '{X} có liên quan gì đến {Y}', '{X} và {Y} liên quan gì đến nhau', 'quan hệ giữa {X} và {Y}'],
  ke_ve: ['kể về {X}', 'kể về {X} đi', 'nói về {X} đi', 'kể cho mình nghe về {X}', 'nói cho mình biết về {X}', 'bạn biết gì về {X}', 'hãy miêu tả {X}', 'miêu tả {X}', 'mô tả {X}', 'hãy mô tả {X}',
    'giới thiệu về {X}', 'giới thiệu {X}', 'hãy giới thiệu về {X}', 'kể một chút về {X}', 'cho mình biết chút về {X}', 'cho mình biết về {X}', 'nói thử về {X}', '{X} trông thế nào', '{X} trông như thế nào',
    '{X} như thế nào', '{X} ra sao', 'hãy kể về {X}', 'mời bạn mô tả {X}', 'bạn kể về {X} được không', 'bạn có thể kể về {X} không', 'tả {X}', 'tả con {X}', 'hãy tả {X}', 'kể mình nghe về {X}', 'thông tin về {X}',
    '{X} là con như thế nào', 'đặc điểm của {X}', '{X} có đặc điểm gì', 'nói sơ về {X}', 'giới thiệu về {X} cho mình với', 'kể chuyện về {X}', 'mời bạn mô tả {X} một chút', 'mô tả {X} một chút', 'kể một chút về {X}', 'bạn mô tả {X} được không', 'hãy tả {X} cho mình', 'nói cho mình nghe về {X}', 'bạn có thể mô tả {X} không', 'cho mình biết chút ít về {X}'],
  dung_de: ['{X} dùng để làm gì', '{X} để làm gì', '{X} dùng làm gì', '{X} dùng vào việc gì', '{X} có tác dụng gì', '{X} có công dụng gì', 'công dụng của {X} là gì', 'tác dụng của {X} là gì', '{X} dùng để làm chi',
    'người ta dùng {X} để làm gì', '{X} được dùng để làm gì', '{X} có ích gì', '{X} dùng được vào việc gì', '{X} để làm gì vậy', 'dùng {X} làm gì', '{X} có lợi ích gì', '{X} giúp ích gì', '{X} dùng để làm gì thường ngày'],
  liet_ke: ['có những loại {X} nào', 'có những loài {X} nào', 'kể tên các loại {X}', 'kể tên vài loại {X}', 'liệt kê các loại {X}', 'các loại {X}', 'những loại {X}', 'có mấy loại {X}', 'có bao nhiêu loại {X}',
    '{X} có những loại nào', '{X} có những giống nào', 'các giống {X}', 'kể tên các giống {X}', 'những con {X} nào', 'những gì là {X}', 'kể tên {X}', 'bạn biết những loại {X} nào', 'bạn biết các loại {X} không',
    'liệt kê vài loài {X}', 'có những con {X} nào', 'cho mình biết các loại {X}', 'kể ra vài loại {X} đi', 'kể tên vài loại {X} đi', 'kể vài loại {X}', 'kể tên mấy loại {X}', 'bạn biết các loại {X} không', 'các loại {X} gồm những gì'],
  khac_nhau: ['{X} và {Y} khác nhau thế nào', '{X} và {Y} khác nhau chỗ nào', '{X} với {Y} khác nhau sao', '{X} và {Y} khác nhau ở đâu', '{X} và {Y} có gì khác', '{X} khác {Y} ở điểm nào', '{X} khác {Y} chỗ nào',
    'so sánh {X} và {Y}', 'so sánh {X} với {Y}', 'phân biệt {X} và {Y}', 'phân biệt {X} với {Y}', 'điểm khác nhau giữa {X} và {Y}', '{X} và {Y} khác gì nhau', '{X} với {Y} khác nhau như thế nào', '{X} và {Y} giống và khác nhau thế nào'],
  khac: ['{X} là {Y}', '{X} có {Y}', '{X} ở {Y}', '{X} không có {Y}', '{X} không là {Y}', '{X} lớn hơn {Y}', '{X} giống {Y}', 'nếu {X} thì {Y}', 'tôi thích {X}', 'hôm nay {X}', '{X} và {Y}',
    'cảm ơn', 'ok', 'hay quá', 'tạm biệt', 'haha', 'ừ', 'được rồi', 'không sao'],
}
const PHU_DAU = ['bạn ơi', 'bạn nói thử xem', 'nói thử xem', 'bạn thử nói xem', 'cho mình hỏi', 'cho hỏi', 'cho tớ hỏi', 'mình hỏi chút', 'nova ơi', 'bạn có biết', 'cho mình biết', 'hỏi xíu', 'ê', 'này', 'bạn nói xem', 'mình thắc mắc']
const PHU_TRUOC_X = ['mấy con', 'những con', 'các con', 'con', 'cái', 'mấy', 'loài', 'giống']
const PHU_SAU_X = ['nhà mình', 'nó', 'thường', 'hay', 'thì', 'nhà tôi', 'nhà bạn', 'ngoài tự nhiên', 'con']
// Đuôi phụ sau từ hỏi ("dùng để làm gì TRONG CUỘC SỐNG", "cần gì ĐỂ LỚN NHANH"): chỉ nói thêm hoàn cảnh, không đổi ý hỏi.
const PHU_DUOI = ['trong cuộc sống', 'hằng ngày', 'thường ngày', 'mỗi ngày', 'trong gia đình', 'để lớn nhanh', 'để phát triển tốt', 'để sống khỏe', 'vào buổi sáng', 'ngoài tự nhiên', 'quan trọng nhất', 'nhiều nhất', 'nhất', 'ở nhà', 'trong sinh hoạt']
const DAU_DUOI = new Set(['trong', 'để', 'vào', 'khi', 'cho', 'với', 'hằng', 'mỗi', 'thường', 'lúc', 'ngoài', 'trên', 'dưới', 'quan', 'nhiều', 'nhất', 'chính', 'ở', 'tại', 'giúp'])
const VIET_TAT = { ko: 'không', k: 'không', hok: 'không', hem: 'không', j: 'gì', dc: 'được', đc: 'được', dk: 'được', ntn: 'như thế nào', bn: 'bao nhiêu', mik: 'mình', mk: 'mình', bít: 'biết', z: 'vậy', dị: 'vậy', nhìu: 'nhiều' }
const PHU_CUOI = ['vậy', 'thế', 'nhỉ', 'ạ', 'vậy bạn', 'với', 'đi', 'nhé', 'được không', 'hả', 'à', 'ta', 'vậy ta', 'thế nhỉ', 'không biết', 'bạn nhỉ', 'đó', 'nha']
const DEM_NGHE = new Set('nó ạ à ơi nhé nha nhá nè nhỉ đó đấy vậy thế chứ mà thì ta hả hở bạn mình tớ em cho hỏi biết con cái chiếc được cả các những ơ ủa ừ'.split(' '))
const TEN_LA = ['bơ ra', 'ka la', 'mô tô', 'li na', 'cà rô', 'tô mi', 'quả bơ', 'xe lu', 'núi đá', 'sông mê', 'bé na', 'cây sim', 'con nai', 'hòn bi', 'mi mô', 'lá me']

// ---------- số học nhỏ ----------
function rngTu(hat) { let a = hat >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
function bam(s, H) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return (h >>> 0) % H }
const tach = (s) => chuanKhuon(s).split(' ').filter(Boolean)

// Mạng 1 lớp ẩn trên đặc trưng thưa (bảng nhúng cộng dồn → tanh → softmax).
class Mang {
  constructor(H, A, C, rng) {
    this.H = H; this.A = A; this.C = C
    this.W1 = new Float32Array(H * A).map(() => (rng() - 0.5) * 0.2); this.b1 = new Float32Array(A)
    this.W2 = new Float32Array(A * C).map(() => (rng() - 0.5) * 0.2); this.b2 = new Float32Array(C)
  }
  truoc(f) {
    const { A, C } = this, h = new Float32Array(A)
    for (let j = 0; j < A; j++) h[j] = this.b1[j]
    for (const i of f) { const o = i * A; for (let j = 0; j < A; j++) h[j] += this.W1[o + j] }
    for (let j = 0; j < A; j++) h[j] = Math.tanh(h[j])
    const z = new Float32Array(C); let m = -Infinity
    for (let c = 0; c < C; c++) { let s = this.b2[c]; for (let j = 0; j < A; j++) s += this.W2[j * C + c] * h[j]; z[c] = s; if (s > m) m = s }
    let t = 0; for (let c = 0; c < C; c++) { z[c] = Math.exp(z[c] - m); t += z[c] }
    for (let c = 0; c < C; c++) z[c] /= t
    return { h, p: z }
  }
  hoc(f, y, lr) {
    const { A, C } = this, { h, p } = this.truoc(f)
    const g = new Float32Array(C); for (let c = 0; c < C; c++) g[c] = p[c] - (c === y ? 1 : 0)
    const gh = new Float32Array(A)
    for (let j = 0; j < A; j++) { let s = 0; for (let c = 0; c < C; c++) { s += this.W2[j * C + c] * g[c]; this.W2[j * C + c] -= lr * g[c] * h[j] } gh[j] = s * (1 - h[j] * h[j]) }
    for (let c = 0; c < C; c++) this.b2[c] -= lr * g[c]
    for (let j = 0; j < A; j++) this.b1[j] -= lr * gh[j]
    const k = lr / Math.sqrt(f.length)
    for (const i of f) { const o = i * A; for (let j = 0; j < A; j++) this.W1[o + j] -= k * gh[j] }
    return -Math.log(Math.max(p[y], 1e-9))
  }
  xuat() { return { W1: this.W1, b1: this.b1, W2: this.W2, b2: this.b2 } }
  nap(o) { for (const k of ['W1', 'b1', 'W2', 'b2']) if (o[k] && o[k].length === this[k].length) this[k] = Float32Array.from(o[k]); else throw new Error('trọng số sai cỡ') }
}

// Chữ khung câu / chữ đệm không bao giờ tính là tên (kho có thể lỡ có khái niệm "gì", "con").
let DUNG_TEN = null
const laChuKhung = (x) => (DUNG_TEN ||= new Set([...DEM_NGHE, ...Object.values(KHUON_HAT).flatMap((ds) => ds.flatMap((k) => tach(k.replace(/\{[XY]\}/g, ' '))))])).has(x)
// Đánh dấu chữ thuộc tên khái niệm đã biết (B: đầu tên, I: trong tên), tìm tên dài nhất trước.
export function danhDauBiet(w, biet) {
  const d = w.map(() => 'O')
  for (let i = 0; i < w.length; i++) {
    for (let n = Math.min(4, w.length - i); n >= 1; n--) {
      // Tên không bắt đầu bằng chữ loại con / cái / chiếc ("con gà trống": tên là "gà trống").
      if (!w.slice(i, i + n).every(laChuKhung) && !(n > 1 && /^(?:con|cái|chiếc|loài|loại|giống|các|những)$/.test(w[i])) && biet(w.slice(i, i + n).join(' '))) { d[i] = 'B'; for (let k = 1; k < n; k++) d[i + k] = 'I'; i += n - 1; break }
    }
  }
  return d
}
function dacTrungChu(w, i, kb, H) {
  const g = (k) => (k < 0 ? '<s>' : k >= w.length ? '</s>' : w[k])
  const f = ['b', 'w=' + w[i], 'p=' + g(i - 1), 'n=' + g(i + 1), 'pp=' + g(i - 2), 'nn=' + g(i + 2), 'pw=' + g(i - 1) + '|' + w[i], 'wn=' + w[i] + '|' + g(i + 1),
    'pn=' + g(i - 1) + '|' + g(i + 1), 'vt=' + (i === 0 ? 'dau' : i === w.length - 1 ? 'cuoi' : 'giua'), 'kb=' + kb[i], 'kbp=' + (kb[i - 1] || '<s>') + kb[i], 'kbn=' + kb[i] + (kb[i + 1] || '</s>')]
  return f.map((s) => bam('t:' + s, H))
}
function dacTrungCau(w, H) {
  const f = ['b', 'n=' + Math.min(w.length, 9)]
  for (let i = 0; i < w.length; i++) { f.push('w=' + w[i]); f.push('bg=' + (w[i - 1] || '<s>') + '|' + w[i]) }
  f.push('bg=' + w[w.length - 1] + '|</s>')
  if (w.length) f.push('dau=' + w[0], 'cuoi=' + w[w.length - 1])
  return f.map((s) => bam('c:' + s, H))
}
// Thay chuỗi chữ X / Y bằng chỗ trống @x / @y (mỗi đoạn liền một chỗ trống).
function thayCho(w, nhan) {
  const r = []
  for (let i = 0; i < w.length; i++) {
    if (nhan[i] === 'O') r.push(w[i])
    else if (i === 0 || nhan[i - 1] !== nhan[i]) r.push(nhan[i] === 'X' ? '@x' : '@y')
  }
  return r
}

// Điền một khuôn → { w: chữ, nhan: O/X/Y từng chữ, lop }.
function dienMau(khuon, lop, X, Y) {
  const w = [], nhan = []
  for (const phan of chuanKhuon(khuon.replace(/\{([XY])\}/g, ' @$1@ ')).split(' ').filter(Boolean)) {
    const m = phan.match(/^@([xy])@$/)
    if (m) { const ten = tach(m[1] === 'x' ? X : Y); for (const t of ten) { w.push(t); nhan.push(m[1].toUpperCase()) } }
    else { w.push(phan); nhan.push('O') }
  }
  return { w, nhan, lop }
}

export class TaiNoRon {
  constructor({ H = 4096, A = 48, hat = 7 } = {}) {
    this.H = H; this.A = A; this.hat = hat
    const rng = rngTu(hat)
    this.gan = new Mang(H, A, NHAN.length, rng)
    this.chon = new Mang(H, A, SO_LOP, rng)
    this.san = false; this.dau = ''; this.mau = []; this.thu = []; this.vong = 0; this.i = 0; this.tong = 0; this.dung = null; this.luc = null; this.so_mau = 0
  }
  // Dấu của dữ liệu học: đổi khi có khuôn / cách nói mới hoặc kho thêm nhiều khái niệm → học lại.
  static dauDuLieu(kho) {
    const n = (t) => kho.nhom.get(t)?.size || 0
    return `v3:${n('kh:')}:${n('dy:')}:${n('ts:')}:${Math.floor(n('kn:') / 200)}`
  }
  // Chuẩn bị dữ liệu học (chưa học). tenBiet: tên khái niệm NOVA biết.
  chuanBi(kho) {
    const rng = rngTu(this.hat + 1)
    const chon1 = (ds) => ds[Math.floor(rng() * ds.length)]
    const gon = (t) => t && t.length < 30 && tach(t).length <= 4 && !/\d/.test(t)
    const ten = kho.khaiNiem().map((k) => k.ten || k.k).filter(gon)
    const md = kho.menhDe().filter((p) => !p.dk?.length && p.tt !== 'bi_bac_bo')
    const T = (k) => kho.ten(k)
    const bo = (ds, du) => { const r = [...new Set(ds.filter(gon))]; return r.length ? r : du }
    const vế = (v) => { try { return cauCua(v, T).toLowerCase() } catch (e) { return '' } }
    const menh = kho.menhDe().filter((p) => p.tt !== 'bi_bac_bo').flatMap((p) => [...(p.dk || []), p].map(vế))
      .filter((c) => c && !/[,:]/.test(c) && c.split(' ').length <= 6)
    // Quan hệ để hỏi "X … gì" (hoi_gi) và vị ngữ để hỏi "cái gì …" (gi_co), lấy từ điều đã biết. Quan hệ phải có ≥ 3 điều.
    const demRel = new Map(), pred = [], coY = []
    for (const p of md) {
      const dt = T(p.dt); if (!dt || /\d/.test(dt) || dt.length > 28) continue
      const d = dt.split(' ')
      if (p.qh === 'có') {
        coY.push(dt); pred.push(dt)
        if (d.length >= 2 && d.length <= 4) { const r = 'có ' + d.slice(0, -1).join(' '); demRel.set(r, (demRel.get(r) || 0) + 1) }
      } else if (['dùng để', 'gây ra', 'màu', 'giống'].includes(p.qh)) { pred.push(p.qh + ' ' + dt); demRel.set(p.qh, (demRel.get(p.qh) || 0) + 1) }
      else if (p.qh === 'ở') pred.push('ở ' + dt)
    }
    const rel = []
    for (const [r, n] of demRel) if (n >= 3 && !r.split(' ').some((x) => /^(?:không|là|của|thì)$/.test(x))) rel.push(r)
    this.rel = [...new Set(rel)]
    // Chữ "có" luôn là chữ khung (nhãn O), không nằm trong chỗ Y: học "{X} có {Y} gì" và "{X} {Y} gì" với Y = "vị", "vỏ màu"…
    const relTrong = this.rel.map((r) => r.replace(/^có\s+/, ''))
    const kho1 = {
      X: bo(md.map((p) => T(p.ct)), ten.length ? ten : ['chim sẻ', 'cá voi', 'Huế']),
      co: bo(coY, ['cánh', 'bay', 'vây']),
      la: bo(md.filter((p) => p.qh === 'là' || p.qh === 'là một').map((p) => T(p.dt)), ['chim', 'thú', 'cá']),
      qh: bo(md.filter((p) => !QH_CHUAN.has(p.qh) && !/^cách /.test(p.qh)).map((p) => p.qh), ['thủ đô', 'màu']),
      viec: bo(md.filter((p) => /^cách /.test(p.qh)).map((p) => p.qh.slice(5)).concat(['nuôi', 'trồng', 'chăm sóc', 'làm']), ['chăm sóc']),
      menh: bo(menh, ['chim bay', 'đường ướt']),
      rel: bo(relTrong, ['vị', 'dùng để', 'màu']),
      pred: bo(pred, ['cánh', 'vị chua', 'ở dưới nước']),
      dem: ['chân', 'cánh', 'mắt', 'tai', 'cạnh', 'góc', 'ngày', 'sừng', 'bánh xe', 'ngón tay'],
    }
    const CHO = { co_khong: ['X', 'co'], phai_la: ['X', 'la'], la_gi: ['X'], o_dau: ['X'], thuoc_tinh: ['X', 'qh'], vi_sao: ['menh'], neu: ['menh'], cach: ['X', 'viec'], hoi_gi: ['X', 'rel'], gi_co: ['pred', 'pred'], dem: ['X', 'dem'], khac: ['X', 'X'],
      an_gi: ['X'], bi_an: ['X'], gay_ra: ['X'], do_dau: ['X'], bo_phan: ['X'], can_gi: ['X'], lien_quan: ['X', 'X'], ke_ve: ['X'], dung_de: ['X'], liet_ke: ['la'], khac_nhau: ['X', 'X'] }
    const khuon = []
    for (const [loai, ds] of Object.entries(KHUON_HAT)) for (const k of ds) {
      const lop = LOP.findIndex((l) => l.loai === loai)
      khuon.push({ k, lop })
      if (loai === 'hoi_gi' || loai === 'gi_co') khuon.push({ k: k.replace('{Y}', 'có {Y}'), lop })
    }
    for (const kh of kho.tatCa('kh:').filter(Boolean)) { const lop = LOP.findIndex((l) => l.y === kh.y); if (lop >= 0) khuon.push({ k: kh.noi, lop }) }
    for (const ds of Object.values(VI_DU)) for (const c of ds) khuon.push({ k: c, lop: SO_LOP - 1 })
    this.khung = {}
    for (const { k, lop } of khuon) { const kk = (this.khung[LOP[lop].loai] ||= new Set()); for (const x of tach(k.replace(/\{[XY]\}/g, ' '))) kk.add(x) }
    // Thêm chữ phụ người ta hay nói (chủ 28/12: "chỉ cần có dữ liệu khi huấn luyện là nova sẽ hiểu"): lời gọi đầu câu,
    // chữ sau tên ("mèo NHÀ MÌNH", "hổ THƯỜNG"), chữ đệm cuối câu. Chữ phụ cũng thành chữ khung của mẫu đó.
    const phu = (k) => {
      let t = k
      if (rng() < 0.3) t = chon1(PHU_DAU) + ' ' + t
      if (rng() < 0.3 && /\{X\} \S/.test(t)) t = t.replace('{X} ', '{X} ' + chon1(PHU_SAU_X) + ' ')
      if (rng() < 0.15 && /(?:^|\s)\{X\}/.test(t)) t = t.replace('{X}', chon1(PHU_TRUOC_X) + ' {X}')
      if (rng() < 0.25 && /(?:gì|đâu|nào)$/.test(t)) t = t + ' ' + chon1(PHU_DUOI)
      if (rng() < 0.35) t = t + ' ' + chon1(PHU_CUOI)
      return t
    }
    for (const ds of [PHU_DAU, PHU_TRUOC_X, PHU_SAU_X, PHU_CUOI]) for (const c of ds) for (const x of tach(c)) for (const l of LOP) if (l.y && /\{X\}/.test(l.y)) (this.khung[l.loai] ||= new Set()).add(x)
    const mau = []
    for (const { k, lop } of khuon) {
      const [cx, cy] = CHO[LOP[lop].loai] || ['X', 'X']
      const lan = /\{[XY]\}/.test(k) ? 20 : 3
      for (let n = 0; n < lan; n++) {
        const X = cx === 'X' && rng() < 0.2 ? chon1(TEN_LA) : chon1(kho1[cx])
        let Y = chon1(kho1[cy || 'X']), thu = 0; while (Y === X && thu++ < 5) Y = chon1(kho1[cy || 'X'])
        mau.push(dienMau(/\{X\}/.test(k) && LOP[lop].y ? phu(k) : k, lop, X, Y))
      }
    }
    // Cách nói chủ đã xác nhận: tìm đúng chỗ X, Y trong câu gốc.
    // Mẫu "cái gì {Y}" nhận mọi chữ loại (con / quả / cây…); "có" đầu chỗ Y là chữ khung (như dữ liệu tự sinh).
    const reMau = (y) => new RegExp('^' + y.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/^cái gì /, '(?:cái|con|quả|trái|cây|hoa|loài|vật) gì (?:có )?').replace(/\{X\} \{Y\} gì$/, '{X} (?:có )?{Y} gì')
      .replace(/\{X\}/, '(?<X>.+?)').replace(/\{Y\}/, '(?<Y>.+)') + '$')
    for (const d of kho.tatCa('dy:').filter(Boolean)) {
      const lop = LOP.findIndex((l) => l.y && reMau(l.y).test(chuanKhuon(d.cau)))
      if (lop < 0) continue
      const m = chuanKhuon(d.cau).match(reMau(LOP[lop].y))
      const w = tach(d.noi), nhan = w.map(() => 'O')
      for (const [cho, gt] of Object.entries(m.groups || {})) {
        const t = tach(gt); const i = w.findIndex((_, j) => t.every((x, k) => w[j + k] === x))
        if (i >= 0) for (let k = 0; k < t.length; k++) nhan[i + k] = cho
      }
      for (let n = 0; n < 8; n++) mau.push({ w, nhan, lop })
    }
    // Câu chủ bấm "Sai": tai phải học rằng đó không phải câu hỏi theo mẫu (lớp "khác").
    for (const d of kho.tatCa('ts:').filter(Boolean)) { const w = tach(d.noi); for (let n = 0; n < 8; n++) mau.push({ w, nhan: w.map(() => 'O'), lop: SO_LOP - 1 }) }
    // Trộn rồi để riêng 1/10 để kiểm tra độ đúng.
    for (let i = mau.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [mau[i], mau[j]] = [mau[j], mau[i]] }
    const bietT = new Set(ten.map((t) => chuanKhuon(t)))
    const biet = (s) => bietT.has(s)
    for (const m of mau) m.kb = danhDauBiet(m.w, biet)
    const cat = Math.max(1, Math.floor(mau.length / 10))
    this.thu = mau.slice(0, cat); this.mau = mau.slice(cat); this.so_mau = mau.length
    this.vong = 0; this.i = 0; this.san = false; this.dau = TaiNoRon.dauDuLieu(kho)
    return this.mau.length
  }
  // Học một lát (≤ ms mili giây). Trả về true khi đã học xong (đủ số vòng).
  hocLat(ms = 25, soVong = 8) {
    if (this.san) return true
    const het = (typeof performance !== 'undefined' ? performance.now() : Date.now()) + ms
    const bay = () => (typeof performance !== 'undefined' ? performance.now() : Date.now())
    while (bay() < het) {
      if (this.i >= this.mau.length) { this.i = 0; this.vong++; if (this.vong >= soVong) { this.xong(); return true } }
      const m = this.mau[this.i++], lr = 0.08 / (1 + this.vong * 0.5)
      for (let k = 0; k < m.w.length; k++) this.gan.hoc(dacTrungChu(m.w, k, m.kb, this.H), NHAN.indexOf(m.nhan[k]), lr)
      this.chon.hoc(dacTrungCau(thayCho(m.w, m.nhan), this.H), m.lop, lr)
    }
    return false
  }
  hocHet(soVong = 8) { while (!this.hocLat(1000, soVong)); return this }
  xong() {
    let dung = 0
    for (const m of this.thu) {
      const r = this.doc(m.w, m.kb)
      if (r.lop === m.lop && r.nhan.join() === m.nhan.join()) dung++
    }
    this.dung = this.thu.length ? dung / this.thu.length : null
    this.san = true; this.luc = Date.now(); this.mau = []; this.thu = []
  }
  doc(w, kb) {
    const nhan = [], tin = []
    for (let k = 0; k < w.length; k++) { const { p } = this.gan.truoc(dacTrungChu(w, k, kb, this.H)); let b = 0; for (let c = 1; c < p.length; c++) if (p[c] > p[b]) b = c; nhan.push(NHAN[b]); tin.push(p[b]) }
    const { p } = this.chon.truoc(dacTrungCau(thayCho(w, nhan), this.H))
    let lop = 0; for (let c = 1; c < p.length; c++) if (p[c] > p[lop]) lop = c
    return { nhan, tin, lop, p: p[lop] }
  }
  // Nghe một câu → { cau: câu theo mẫu, tin, loai } hoặc null. biet(ten) cho biết tên đã là khái niệm.
  // this.vi: vì sao lần nghe vừa rồi bị bỏ (r1…r8, để dò lỗi).
  nghe(cau, biet = () => false, nguong = 0.7, soDieu = null) {
    if (!this.san) return (this.vi = 'r1', null)
    // "Rùa biển là gì thế? Cho mình hỏi nhé." → chỉ nghe câu hỏi; viết tắt ko / j / dc → không / gì / được.
    { const m = String(cau).match(/^([^?]+\?)\s*(.+)$/); if (m && tach(m[2]).length <= 6) cau = m[1] }
    cau = tach(cau).map((x) => VIET_TAT[x] || x).join(' ')
    const w = tach(cau); if (!w.length || w.length > 20) return (this.vi = 'r2', null)
    const kb = danhDauBiet(w, (s) => biet(s))
    const r = this.doc(w, kb)
    const l = LOP[r.lop]; if (!l.y) return (this.vi = 'r3', null)
    // Đuôi phụ sau từ hỏi cuối câu (≤ 6 chữ, mở đầu bằng trong / để / vào / khi…): chỉ là hoàn cảnh, không đổi ý hỏi → không thuộc chỗ trống.
    let duoi = w.length
    if (/(?:gì|đâu|nào|thế nào)$/.test(l.y) && !['gi_co', 'bi_an'].includes(l.loai)) {
      let q = -1; for (let k = 0; k < w.length; k++) if (/^(?:gì|đâu|nào)$/.test(w[k])) q = k
      if (q >= 0 && q < w.length - 1 && w.length - 1 - q <= 6 && DAU_DUOI.has(w[q + 1])) { duoi = q + 1; for (let k = duoi; k < w.length; k++) r.nhan[k] = 'O' }
    }
    const doan = { X: [], Y: [] }, tinCho = []
    for (const c of ['X', 'Y']) {
      let tot = [], cur = []
      for (let k = 0; k <= w.length; k++) { if (k < w.length && r.nhan[k] === c) cur.push(k); else { if (cur.length > tot.length) tot = cur; cur = [] } }
      doan[c] = tot.map((k) => w[k]); for (const k of tot) tinCho.push(r.tin[k])
    }
    // Mỗi chỗ trống phải là MỘT đoạn liền: có chữ gắn nhãn X / Y nằm rời ra ngoài thì không chắc, thôi.
    if (r.nhan.filter((x) => x !== 'O').length !== doan.X.length + doan.Y.length && l.loai !== 'vi_sao' && l.loai !== 'neu') return (this.vi = 'r4', null)
    // Câu "vì sao / nếu": chỗ trống là cả một vế câu → nới ra tới chữ khung câu gần nhất.
    if (l.loai === 'vi_sao' || l.loai === 'neu') {
      const khung = this.khungCua(l.loai), co = w.map((_, k) => r.nhan[k] !== 'O')
      let a = co.indexOf(true), b = co.lastIndexOf(true)
      if (a < 0) { a = b = w.findIndex((x) => !khung.has(x)) }
      if (a >= 0) {
        while (a > 0 && !khung.has(w[a - 1])) a--
        while (b < w.length - 1 && !khung.has(w[b + 1])) b++
        doan.X = w.slice(a, b + 1); doan.Y = []; tinCho.length = 0; for (let k = 0; k < w.length; k++) r.nhan[k] = k >= a && k <= b ? 'X' : 'O'
        // Chấm lại mẫu câu với vế đã nới (tin của từng chữ không còn dùng).
        const { p } = this.chon.truoc(dacTrungCau(thayCho(w, r.nhan), this.H)); r.p = p[r.lop]
      }
    }
    // Bỏ chữ đệm ở hai đầu chỗ trống ("con cá mập" → "cá mập", "bay được" → "bay").
    const DEM2 = /^(?:con|cái|chiếc|được|cả|tất|các|những)$/
    for (const c of ['X', 'Y']) { while (doan[c].length > 1 && DEM2.test(doan[c][0])) doan[c].shift(); while (doan[c].length > 1 && DEM2.test(doan[c].at(-1))) doan[c].pop() }
    const can = [...l.y.matchAll(/\{([XY])\}/g)].map((m) => m[1])
    if (can.some((c) => !doan[c].length) || (!can.includes('Y') && doan.Y.length) || (!can.includes('X') && doan.X.length)) return (this.vi = 'r5', null)
    const tin = r.p * Math.min(1, ...tinCho)
    if (tin < nguong) return (this.vi = 'r6', null)
    // Chỗ trống (trừ câu "vì sao / nếu") không được chứa chữ khung câu; tên đã biết không được bị bỏ rơi.
    const KHUNG = /^(?:là|có|không|ở|của|thì|gì|đâu|mấy|sao|hả|à|nào|hông|ko|phải)$/
    // Mẫu hỏi chung: chỗ Y là quan hệ / vị ngữ đã biết, được có "có", "ở" ("có vị", "ở dưới nước").
    const choY = ['hoi_gi', 'gi_co', 'co_khong'].includes(l.loai) ? doan.Y.filter((x) => !/^(?:có|ở)$/.test(x)) : doan.Y
    if (!['vi_sao', 'neu'].includes(l.loai) && [...doan.X, ...choY].some((x) => KHUNG.test(x))) return (this.vi = 'r7', null)
    // Chữ ngoài chỗ trống phải là chữ khung của mẫu đó hoặc chữ đệm; có chữ lạ (tên, việc…) bị bỏ rơi thì thôi.
    // Trừ đuôi phụ sau từ hỏi cuối câu (≤ 6 chữ, mở đầu bằng trong / để / vào / khi…): chỉ là hoàn cảnh, không đổi ý hỏi.
    const khung = this.khungCua(l.loai)
    if (w.some((x, k) => k < duoi && r.nhan[k] === 'O' && !khung.has(x) && !DEM_NGHE.has(x))) return (this.vi = 'r8', null)
    let Y = doan.Y.join(' '), y = l.y
    // "trái sấu" / "quả mít" / "con mèo": kho biết tên nào thì dùng tên đó (quả sấu, mít, mèo).
    // Có soDieu (số điều kho biết về tên đó): chọn tên kho biết nhiều nhất.
    {
      const goc = doan.X.join(' '), tran = /^(?:quả|trái|con|cây|cái|chiếc|hoa)\s/.test(goc) ? doan.X.slice(1).join(' ') : goc
      const thu = [...new Set([goc, tran, 'quả ' + tran, 'cây ' + tran, 'hoa ' + tran, 'con ' + tran])]
      const diem = (x) => (soDieu ? soDieu(x) : biet(x) ? 1 : 0)
      const tot = thu.reduce((a, b) => (diem(b) > diem(a) ? b : a), goc)
      if (tot !== goc && diem(tot) > diem(goc)) doan.X = tot.split(' ')
    }
    // Tên chưa biết mà phần đầu / cuối là tên đã biết ("cáo thích" → "cáo"): chữ thừa phải là chữ khung của mẫu hay chữ đệm.
    if (doan.X.length > 1 && !biet(doan.X.join(' '))) {
      const kk = this.khungCua(l.loai), du = (ds) => ds.every((x) => kk.has(x) || DEM_NGHE.has(x))
      for (let n = doan.X.length - 1; n >= 1; n--) {
        if (biet(doan.X.slice(0, n).join(' ')) && du(doan.X.slice(n))) { doan.X = doan.X.slice(0, n); break }
        if (biet(doan.X.slice(-n).join(' ')) && du(doan.X.slice(0, -n))) { doan.X = doan.X.slice(-n); break }
      }
    }
    const QH1 = /^(?:có|ở|là|dùng|gây|giống|màu)(?:\s|$)/
    if (l.loai === 'co_khong') Y = Y.replace(/^có\s+/, '')
    // "sấu vị gì" → "Sấu có vị gì?"; "quả nào có gai" → "Quả gì có gai?" (chữ loại lấy từ câu gốc).
    if (l.loai === 'hoi_gi' && !QH1.test(Y) && (this.rel || []).includes('có ' + Y)) Y = 'có ' + Y
    if (l.loai === 'gi_co') {
      if (!QH1.test(Y)) Y = 'có ' + Y
      const LOAI = { con: 'con', quả: 'quả', trái: 'quả', cây: 'cây', hoa: 'hoa', loài: 'loài', vật: 'vật', thứ: 'cái' }
      const t = w.find((x, k) => r.nhan[k] === 'O' && LOAI[x])
      y = (t ? LOAI[t] : 'cái') + ' gì {Y}'
    }
    if (l.loai === 'vi_sao' && doan.X.length > 2) doan.X = doan.X.filter((x) => x !== 'lại') // "vì sao lửa lại cháy" = "vì sao lửa cháy"
    const ra = y.replace('{X}', doan.X.join(' ')).replace('{Y}', Y)
    return { cau: ra[0].toUpperCase() + ra.slice(1) + '?', tin, loai: l.loai }
  }
  xuat() { return { H: this.H, A: this.A, rel: this.rel || [], dau: this.dau, dung: this.dung, luc: this.luc, so_mau: this.so_mau, khung: Object.fromEntries(Object.entries(this.khung || {}).map(([k, v]) => [k, [...v]])), gan: this.gan.xuat(), chon: this.chon.xuat() } }
  static nap(o) {
    const t = new TaiNoRon({ H: o.H, A: o.A })
    t.gan.nap(o.gan); t.chon.nap(o.chon)
    Object.assign(t, { rel: o.rel || [], dau: o.dau, dung: o.dung, luc: o.luc, so_mau: o.so_mau, khung: o.khung || {}, san: true })
    return t
  }
  khungCua(loai) {
    if (!this.khung) this.khung = {}
    if (!this.khung[loai]) this.khung[loai] = new Set((KHUON_HAT[loai] || []).flatMap((k) => tach(k.replace(/\{[XY]\}/g, ' '))))
    if (Array.isArray(this.khung[loai])) this.khung[loai] = new Set(this.khung[loai])
    return this.khung[loai]
  }
  get tien() { return this.san ? 1 : Math.min(0.99, (this.vong * this.mau.length + this.i) / Math.max(1, 8 * this.mau.length)) }
  get coKB() { return Math.round((this.gan.W1.length + this.chon.W1.length + this.gan.W2.length + this.chon.W2.length) * 4 / 1024) }
}
