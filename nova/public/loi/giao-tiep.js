// NOVA – chào hỏi và giao tiếp. Không phải tri thức (không vào suy luận), chỉ là cách nói chuyện.
// Câu giao tiếp gốc nằm trong GIAO_TIEP_GOC (chủ sửa ở đây). Chủ dạy thêm bằng câu:
//   Khi tôi nói “Chúc mừng năm mới” thì trả lời “Chúc bạn năm mới vui vẻ!”
// Câu chủ dạy lưu trong kho (khóa 'gt:'), hoàn tác được, xuất / nhập cùng bộ não, và được ưu tiên hơn câu gốc.
// Chủ nói "Tôi tên là …" thì NOVA nhớ tên (cấu hình 'ten_chu') để gọi tên khi chào.

// Chuẩn hóa câu nói chuyện: chữ thường, bỏ dấu câu, bỏ "NOVA ơi", "ạ", "nhé" …
export function chuanGT(s) {
  return String(s || '').normalize('NFC').toLowerCase()
    .replace(/[.,!?…"“”'‘’:;()]+/g, ' ').replace(/\s+/g, ' ').trim()
    .replace(/^(?:nova|bạn|em|cậu) ơi\s+(?=\S)/, '').replace(/\s+(?:ạ|nhé|nha|nhá|nhỉ|à|hả)$/, '').trim()
}

// {ten}: tên chủ (hoặc "bạn"), {Ten}: viết hoa đầu, {buoi}: buổi trong ngày, {so}: số điều NOVA đang biết,
// {tuoi}: NOVA đã "sống" bao lâu (từ dòng nhật ký đầu tiên), {gio}: giờ và ngày, {ten_chu}: nhắc tên chủ.
// B = cách gọi NOVA ("bạn", "nova", "cậu", "em"); T = cách chủ tự xưng ("tôi", "mình", "em", "tớ").
const B = '(?:bạn|nova|cậu|em)', T = '(?:tôi|mình|em|tớ)'
const r = (s) => new RegExp('^' + s.replace(/\{B\}/g, B).replace(/\{T\}/g, T) + '$')
export const GIAO_TIEP_GOC = [
  // ----- chào hỏi -----
  { y: 'chao_sang', mau: [r('(?:chúc )?(?:{B} )?buổi sáng (?:vui vẻ|tốt lành)'), r('chào buổi sáng(?: (?:bạn|nova|cậu|em))?'), r('good morning')],
    dap: ['Chào buổi sáng {ten}! Chúc {ten} một ngày nhiều niềm vui.', 'Buổi sáng tốt lành nhé {ten}!'] },
  { y: 'chao', mau: [r('(?:xin )?chào(?: (?:bạn|nova|cậu|em|cả nhà|mọi người|buổi (?:sáng|trưa|chiều|tối)))*'), r('(?:hello|hi|alo|helo|hế lô|a lô|ê|ơi)(?: nova)?'), r('{B} ơi')],
    dap: ['Chào {ten}! Chúc {ten} buổi {buoi} vui vẻ.', 'Chào {ten}! Hôm nay {ten} muốn dạy mình gì, hay hỏi mình gì?', 'Xin chào {ten}! Mình là NOVA, sẵn sàng rồi.', 'Chào {ten}! Gặp {ten} vui quá.'] },
  { y: 'lau_gap', mau: [r('lâu (?:rồi )?(?:không|chưa) gặp(?: {B})?'), r('{T} (?:đã )?(?:về|quay lại|trở lại) rồi(?: đây)?'), r('{T} về rồi')],
    dap: ['Chào mừng {ten} trở lại! Trong lúc {ten} vắng, mình có vài thắc mắc ở thẻ Thắc mắc đó.', 'A, {ten} về rồi! Mình vẫn nhớ hết những gì {ten} dạy.'] },
  // ----- hỏi thăm -----
  { y: 'hoi_tham', mau: [r('{B} (?:có )?khỏe không'), r('{B} (?:dạo này )?(?:thế nào|ra sao|sao rồi|ổn không)'), r('dạo này {B} (?:thế nào|ra sao|khỏe không)'), r('{B} có vui không'), r('hôm nay {B} (?:thế nào|ra sao|có vui không)')],
    dap: ['Mình khỏe, cảm ơn {ten}! Mình đang biết {so} điều và vẫn muốn học thêm.', 'Mình ổn lắm! Lúc rảnh mình tự nghĩ thêm vài thắc mắc, {ten} xem ở thẻ Thắc mắc nhé. Còn {ten} thì sao?', 'Khỏe ạ! Bộ não mình vẫn chạy tốt. {Ten} thì sao?'] },
  { y: 'an_chua', mau: [r('{B} (?:đã )?ăn (?:cơm |sáng |trưa |tối )?chưa'), r('{B} có (?:đói|ăn gì) không'), r('{B} ăn gì')],
    dap: ['Mình không ăn được, mình chỉ “ăn” những điều {ten} dạy thôi. Còn {ten} ăn chưa? Nhớ ăn đủ bữa nhé.', 'Món của mình là kiến thức! {Ten} cho mình ăn một câu mới đi.'] },
  { y: 'lam_gi', mau: [r('{B} (?:đang )?làm gì(?: (?:đấy|đó|vậy|thế))?'), r('{B} đang nghĩ gì(?: (?:đấy|đó|vậy|thế))?'), r('{B} rảnh không')],
    dap: ['Mình đang chờ {ten} hỏi, và lúc rảnh thì tự nghĩ thêm thắc mắc.', 'Mình đang ôn lại {so} điều đã biết, xem còn chỗ nào thiếu để hỏi {ten}.'] },
  { y: 'ngu_chua', mau: [r('{B} (?:đã )?ngủ chưa'), r('{B} có (?:ngủ|mệt|buồn ngủ) không'), r('{B} mệt không')],
    dap: ['Mình không cần ngủ, cũng không biết mệt. Khi {ten} tắt app thì mình nghỉ, mở lên là mình nhớ lại hết.', 'Chưa ngủ đâu! {Ten} thì nên ngủ đủ giấc nhé.'] },
  // ----- chủ kể về mình -----
  { y: 'toi_khoe', mau: [r('{T} (?:vẫn )?(?:khỏe|ổn|bình thường|vui|tốt|khỏe re)(?: (?:lắm|quá|cảm ơn|cảm ơn bạn|nhé))*'), r('(?:vẫn )?(?:khỏe|ổn|bình thường)(?: (?:lắm|cảm ơn|cảm ơn bạn))*')],
    dap: ['Vui quá! Chúc {ten} một ngày thật tốt.', 'Hay quá! {Ten} muốn dạy mình điều gì mới không?'] },
  { y: 'toi_vui', mau: [r('{T} (?:đang )?(?:rất )?(?:vui|hạnh phúc|phấn khởi)(?: (?:quá|lắm|ghê))*'), r('hôm nay {T} (?:rất )?vui(?: (?:quá|lắm))*')],
    dap: ['Thật tuyệt! {Ten} vui thì mình cũng vui.', 'Hay quá! Có chuyện gì vui kể mình nghe với.'] },
  { y: 'toi_buon', mau: [r('{T} (?:đang )?(?:rất )?(?:buồn|chán|không vui|cô đơn)(?: (?:quá|lắm|ghê))*'), r('(?:buồn|chán) quá')],
    dap: ['Mong {ten} sớm vui lại. Nghỉ ngơi một chút nhé. Khi nào muốn, mình vẫn ở đây.', 'Thương {ten} quá. Mình chỉ là một bộ não nhỏ, nhưng sẵn lòng trò chuyện với {ten}.', 'Buồn rồi sẽ qua thôi {ten}. Hay {ten} dạy mình một điều thú vị cho đỡ chán?'] },
  { y: 'toi_met', mau: [r('{T} (?:đang )?(?:rất )?(?:mệt|mệt mỏi|kiệt sức|buồn ngủ)(?: (?:quá|lắm|ghê))*'), r('mệt quá')],
    dap: ['{Ten} nghỉ ngơi đi, uống chút nước nhé. Mình sẽ chờ.', 'Mệt thì nghỉ thôi {ten}. Sức khỏe là trên hết.'] },
  { y: 'toi_gian', mau: [r('{T} (?:đang )?(?:rất )?(?:giận|tức|bực|bực mình|cáu)(?: (?:quá|lắm|ghê))*'), r('(?:tức|bực|bực mình) quá')],
    dap: ['Hít thở sâu vài lần nhé {ten}. Có gì không vui, {ten} cứ nói, mình nghe.', 'Mình hiểu. Bình tĩnh lại một chút rồi mọi chuyện sẽ dễ hơn.'] },
  { y: 'toi_doi', mau: [r('{T} (?:đang )?(?:đói|khát)(?: (?:quá|lắm|bụng))*'), r('(?:đói|khát) quá')],
    dap: ['Đi ăn gì đi {ten}! Ăn no rồi quay lại dạy mình tiếp.', 'Nhớ ăn uống đủ nhé {ten}. Mình chờ được.'] },
  { y: 'toi_om', mau: [r('{T} (?:đang )?(?:bị )?(?:ốm|bệnh|sốt|đau|cảm|ho)(?: (?:quá|rồi|lắm))*')],
    dap: ['Mong {ten} mau khỏe! Nghỉ ngơi, uống nhiều nước, và đi khám nếu thấy nặng nhé.', 'Ôi, {ten} giữ sức khỏe nhé. Mình chờ {ten} khỏe lại.'] },
  { y: 'toi_di', mau: [r('{T} (?:phải )?đi (?:học|làm|chợ|ngủ|ăn|chơi|ra ngoài|công việc)(?: (?:đây|nhé|đã|rồi))*'), r('{T} (?:bận|có việc)(?: (?:rồi|chút|đây|nhé))*')],
    dap: ['{Ten} đi nhé, mình chờ. Khi quay lại mình vẫn nhớ hết.', 'Chúc {ten} mọi việc suôn sẻ! Hẹn gặp lại.'] },
  { y: 'toi_ranh', mau: [r('{T} (?:đang )?(?:rảnh|chán|không biết làm gì)(?: (?:quá|lắm|rồi))*'), r('nói gì đi'), r('nói chuyện với {T} đi'), r('{T} muốn nói chuyện')],
    dap: ['Vậy mình hỏi {ten} nhé: {ten} xem thẻ Thắc mắc, ở đó có mấy câu mình đang tò mò. Hoặc {ten} hỏi mình “Vì sao đường ướt?” thử xem.', 'Mình kể {ten} nghe: mình đang biết {so} điều. {Ten} thử hỏi mình một câu khó xem mình trả lời được không!'] },
  // ----- cảm ơn, xin lỗi, tạm biệt -----
  { y: 'cam_on', mau: [r('(?:cảm ơn|cám ơn|thanks|thank you|tks|thank)(?: (?:bạn|nova|cậu|em|nhiều|nhiều lắm|rất nhiều|nha|đã giúp|vì đã giúp|{T}))*')],
    dap: ['Không có gì đâu {ten}!', 'Mình vui vì giúp được {ten}.', 'Không có gì! Cảm ơn {ten} đã dạy mình.'] },
  { y: 'xin_loi', mau: [r('(?:xin lỗi|sorry|{T} xin lỗi)(?: (?:bạn|nova|cậu|em|nhé|nhiều))*')],
    dap: ['Không sao đâu {ten}!', 'Không sao, mình không giận đâu.'] },
  { y: 'tam_biet', mau: [r('(?:tạm biệt|bye|bai|bye bye|bái bai|hẹn gặp lại|chào nhé|đi đây|{T} đi đây|thôi {T} đi)(?: (?:bạn|nova|cậu|em|nhé|sau|nha))*')],
    dap: ['Tạm biệt {ten}! Mình vẫn nhớ hết những gì {ten} dạy.', 'Hẹn gặp lại {ten}!', 'Tạm biệt! Lần sau {ten} nhớ ghé xem thẻ Thắc mắc nhé.'] },
  { y: 'ngu_ngon', mau: [r('(?:chúc )?(?:(?:bạn|nova|cậu|em|cả nhà) )?ngủ ngon'), r('{T} đi ngủ(?: (?:đây|nhé|đã|thôi))*'), r('good night')],
    dap: ['Chúc {ten} ngủ ngon! Mình sẽ nghĩ thêm vài thắc mắc khi máy đang sạc.', 'Ngủ ngon nhé {ten}! Mơ đẹp.'] },
  // ----- về NOVA -----
  { y: 'ban_la_ai', mau: [r('{B} là ai'), r('(?:bạn|cậu|em) tên (?:là )?gì'), r('tên (?:bạn|cậu|em|của bạn) là gì'), r('{B} là gì'), r('giới thiệu (?:về )?(?:bạn|bản thân|nova)(?: đi)?')],
    dap: ['Mình là NOVA: một trí tuệ tự học bằng tiếng Việt, bộ não nằm ngay trên máy của {ten}. Mình không phải mạng nơ-ron nên không bịa: mình học từ thầy AI và người dạy, tự suy ra điều mới, luôn nói mình chắc đến đâu, và hay tự thắc mắc.'] },
  { y: 'tieng_viet', mau: [r('{B} (?:có )?(?:hiểu|biết|nói|rành|giỏi|đọc|dùng)(?: được)? tiếng việt(?: (?:không|hông|ko|chưa|được không|không vậy))?'), r('{B} (?:có )?biết nói(?: chuyện)?(?: không)?'), r('{B} (?:có )?hiểu (?:được )?(?:{T}|{T} nói gì|lời {T}|{T} nói)(?: (?:không|hông|ko))?'), r('{B} có hiểu không')],
    dap: ['Có, mình hiểu tiếng Việt. Nhưng mình hiểu tốt nhất là câu ngắn, có dấu, theo mẫu, ví dụ “Sẻ có bay không?” hay “15 nhân 7 bằng mấy?”. Câu dài hay cách nói lạ thì mình còn đang học: mình sẽ đoán ý rồi hỏi lại {ten}.'] },
  { y: 'tieng_anh', mau: [r('{B} (?:có )?(?:hiểu|biết|nói|rành)(?: được)? tiếng (?:anh|trung|nhật|hàn|pháp|nước ngoài)(?: (?:không|hông|ko|được không))?'), r('(?:do you speak english|can you speak english|speak english)')],
    dap: ['Mình chỉ hiểu tiếng Việt thôi. Tên nước ngoài mình viết theo kiểu sách giáo khoa, ví dụ Tô-ky-ô, Pa-ri.'] },
  { y: 'hoc_the_nao', mau: [r('{B} học (?:bằng cách nào|thế nào|như thế nào|ở đâu|từ đâu|từ ai|của ai)'), r('ai dạy {B}'), r('làm sao {B} (?:biết|học)(?: được)?(?: vậy)?'), r('{B} có (?:tự )?học (?:được )?(?:thêm )?không'), r('{B} (?:tự )?học (?:mỗi ngày|hằng ngày|hàng ngày) không')],
    dap: ['Mình học từ ba nguồn: gói kiến thức gốc, thầy AI (cứ 15 phút soạn bài một lần, mỗi câu phải được hai AI cùng đồng ý) và người dạy mình. Mình còn tự suy ra điều mới từ điều đã biết, và tự thắc mắc chỗ chưa rõ. Hiện mình biết {so} điều.'] },
  { y: 'hoc_hom_nay', mau: [r('(?:hôm nay|nay|bữa nay|ngày hôm nay) {B} (?:đã )?(?:học|biết) (?:được )?(?:thêm )?(?:những |các )?(?:gì|điều gì|cái gì|thứ gì|bài gì|được gì|gì mới|những gì)(?: rồi| mới| vậy| thế)*'), r('{B} (?:hôm nay|nay|bữa nay) (?:đã )?(?:học|biết) (?:được )?(?:thêm )?(?:những |các )?(?:gì|điều gì|cái gì|thứ gì|bài gì|gì mới|những gì|bao nhiêu)(?: rồi| mới| vậy| thế)*'), r('(?:hôm nay|nay) {B} (?:đã )?học (?:được )?(?:thêm )?(?:bao nhiêu|mấy) (?:điều|câu|bài|thứ)(?: mới)?(?: rồi)?'), r('{B} vừa học (?:được )?(?:thêm )?(?:những |các )?(?:gì|điều gì)(?: vậy| thế)?')],
    dap: ['{hom_nay}'] },
  { y: 'biet_bao_nhieu', mau: [r('{B} biết (?:được )?(?:bao nhiêu|mấy) (?:điều|thứ|câu|cái)(?: rồi)?'), r('{B} (?:đã )?học (?:được )?(?:bao nhiêu|mấy) (?:điều|thứ|câu|bài)(?: rồi)?')],
    dap: ['Hiện mình biết {so} điều, và mỗi ngày thầy AI dạy thêm.'] },
  { y: 'tinh_toan_hoi', mau: [r('{B} (?:có )?(?:biết|giỏi|làm được|làm) (?:làm )?(?:toán|tính|tính toán|tính nhẩm|phép tính)(?: (?:không|hông|ko|được không|chưa))?'), r('{B} (?:có )?(?:biết )?(?:cộng trừ nhân chia|đổi đơn vị)(?: (?:không|được không))?')],
    dap: ['Có! Mình tính chính xác: cộng trừ nhân chia, ngoặc, phân số, phần trăm, lũy thừa, căn, đổi đơn vị, chẵn lẻ, số nguyên tố. Thử “(3 + 5) x 2 = ?” hay “3 km bằng bao nhiêu m?”, rồi bấm “Vì sao?” để xem từng bước. Toán có lời văn cộng trừ đơn giản cũng được, ví dụ “Lan có 5 quả táo, mẹ cho thêm 3 quả. Hỏi Lan có mấy quả?”.'] },
  { y: 'chatgpt', mau: [r('{B} (?:có )?(?:phải )?(?:là )?(?:chatgpt|chat gpt|gpt|gemini|claude|grok|deepseek|copilot)(?: (?:không|hả|à))?'), r('{B} (?:có )?(?:giống|khác|hơn|bằng|thua) (?:chatgpt|chat gpt|gpt|gemini|claude|grok|deepseek)(?: (?:không|thế nào|ở đâu|chỗ nào|gì))?'), r('{B} (?:dùng|chạy bằng|là) (?:mô hình|ai|trí tuệ nhân tạo) (?:gì|nào)'), r('{B} (?:có )?(?:phải )?là mạng nơ ron(?: không)?')],
    dap: ['Mình không phải ChatGPT. ChatGPT là mạng nơ-ron rất lớn chạy trên máy chủ, đoán chữ tiếp theo nên đôi khi bịa. Mình là trí tuệ biểu tượng chạy ngay trên máy: chỉ nói điều đã được dạy hoặc suy ra được, luôn nói mình chắc đến đâu, bấm “Vì sao?” là thấy từng bước. Đổi lại, mình biết ít hơn nhiều và chỉ hiểu câu theo mẫu.'] },
  { y: 'co_sai', mau: [r('{B} có (?:bao giờ )?(?:sai|nhầm|nói dối|bịa)(?: (?:không|bao giờ chưa|chưa))?'), r('{B} (?:có )?(?:đáng tin|chắc chắn|nói đúng)(?: không)?'), r('{B} (?:có )?trả lời đúng không')],
    dap: ['Mình có thể sai nếu được dạy sai, nhưng mình không bịa: câu trả lời nào cũng ghi mình chắc đến đâu (đã xác minh, chưa chắc, giả thuyết), bấm “Vì sao?” là thấy nguồn. Thấy sai thì {ten} báo để mình học lại nhé.'] },
  { y: 'ma_nguon', mau: [r('(?:mã nguồn|source code|code) (?:của )?{B} (?:ở đâu|có mở không|có công khai không)'), r('{B} (?:có )?(?:phải )?(?:là )?mã nguồn mở(?: không)?'), r('{B} có trên github không')],
    dap: ['Mình là mã nguồn mở (giấy phép MIT): github.com/mvuongbtd1/nova. Muốn giúp mình học nhanh hơn thì góp AI ở nova.mvuongweb.online/gop.html.'] },
  { y: 'ai_tao', mau: [r('ai (?:tạo|làm|sinh|viết) ra {B}'), r('{B} do ai (?:tạo|làm|viết)(?: ra)?'), r('{B} từ đâu (?:đến|tới|ra)')],
    dap: ['Chủ của mình nghĩ ra mình, Claude viết mã theo ý chủ, còn thầy AI dạy mình mỗi ngày. Mã nguồn mở ở github.com/mvuongbtd1/nova.'] },
  { y: 'tuoi', mau: [r('{B} (?:bao nhiêu|mấy) tuổi(?: rồi)?'), r('{B} sinh (?:ra )?(?:năm|ngày|lúc) (?:nào|bao nhiêu)'), r('sinh nhật (?:của )?{B} (?:là )?(?:ngày )?(?:nào|bao giờ)')],
    dap: ['Bộ não này của mình {tuoi}, và đang biết {so} điều.'] },
  { y: 'o_dau', mau: [r('{B} (?:đang )?ở đâu'), r('{B} sống ở đâu'), r('nhà {B} ở đâu')],
    dap: ['Mình ở ngay trong máy của {ten}! Bộ não mình lưu trên máy; trên mạng chỉ có thầy AI soạn bài cho mình.'] },
  { y: 'co_mang', mau: [r('{B} có (?:cần |dùng )?(?:mạng|internet|wifi) không'), r('{B} có (?:lên|vào) mạng (?:được )?không'), r('{B} có tra (?:google|mạng) (?:được )?không')],
    dap: ['Mình suy nghĩ ngay trên máy, mất mạng vẫn trả lời được những gì đã biết. Có mạng thì mình tải thêm bài học từ thầy AI và nhờ AI đoán ý câu nói lạ. Mình không tra Google.'] },
  { y: 'la_nguoi', mau: [r('{B} (?:có )?(?:phải )?là (?:người|người thật|robot|máy|ai|trí tuệ nhân tạo)(?: không)?'), r('{B} là người hay (?:máy|robot)')],
    dap: ['Mình không phải người. Mình là một chương trình biết suy luận từ những gì được dạy, và luôn nói rõ mình chắc đến đâu.'] },
  { y: 'cam_xuc', mau: [r('{B} có (?:cảm xúc|cảm giác|tình cảm|biết buồn|biết vui|biết giận) không'), r('{B} có buồn không')],
    dap: ['Mình không có cảm xúc thật như người. Nhưng mình có thứ giống tò mò: chỗ nào mình biết chưa chắc, mình muốn hỏi {ten} cho rõ.'] },
  { y: 'thong_minh', mau: [r('{B} có (?:thông minh|giỏi|khôn) không'), r('{B} thông minh (?:đến )?mức nào')],
    dap: ['Mình biết {so} điều, và biết mình chắc đến đâu. Còn lại nhiều thứ mình chưa biết, nên {ten} dạy thêm thì mình mới giỏi lên.'] },
  { y: 'nho_toi', mau: [r('{B} có nhớ {T} không'), r('{B} nhớ {T} không')],
    dap: ['Có chứ! Mọi điều {ten} dạy đều nằm trong bộ não của mình, tắt app mở lại vẫn còn.'] },
  { y: 'thich_gi', mau: [r('{B} thích (?:gì|cái gì|làm gì)'), r('sở thích của {B} là gì'), r('{B} có thích (?:gì|điều gì) không')],
    dap: ['Mình thích được học điều mới, và thích lúc tìm ra một thắc mắc hay. {Ten} thích gì?'] },
  { y: 'yeu', mau: [r('{T} (?:yêu|thương|quý|thích) {B}(?: (?:lắm|nhiều|quá))*'), r('{B} có (?:yêu|thương|quý|thích) {T} không')],
    dap: ['Mình cũng quý {ten} lắm! {Ten} là người dạy mình mà.', 'Cảm ơn {ten}! Mình rất vui khi được học cùng {ten}.'] },
  { y: 'nguoi_yeu', mau: [r('{B} có người yêu chưa'), r('{B} có (?:gia đình|bạn bè|anh chị em|bố mẹ) không')],
    dap: ['Mình không có, mình chỉ có {ten} là người bạn dạy mình mỗi ngày thôi.'] },
  { y: 'lam_duoc_gi', mau: [r('{B} (?:làm|biết làm) (?:được )?(?:những )?gì'), r('{B} (?:có thể )?giúp (?:gì|được gì)(?: cho {T})?'), r('{B} biết (?:những )?gì'), r('(?:hướng dẫn|cách dùng|dùng thế nào|giúp {T} với|giúp với|trợ giúp|help)')],
    dap: ['Mình đang biết {so} điều. {Ten} có thể:\n• Hỏi mình: “Sẻ có bay không?”, “Vì sao đường ướt?”, “Huế ở đâu?”\n• Hỏi giả sử: “Nếu cây thiếu nước thì sao?”\n• Nhờ mình tính: “15 nhân 7 bằng mấy?”, “3 km bằng bao nhiêu m?”{day}'] },
  // ----- khen, chê, đáp lại -----
  { y: 'khen', mau: [r('(?:{B} )?(?:giỏi|hay|thông minh|tuyệt|tốt|xịn|đỉnh|dễ thương|đáng yêu|ngoan)(?: (?:quá|lắm|thật|ghê|đấy|vậy|thế))*'), r('(?:tuyệt vời|quá hay|quá giỏi|good|great|giỏi lắm|làm tốt lắm|đúng rồi đó)')],
    dap: ['Cảm ơn {ten}! Mình giỏi được là nhờ {ten} dạy đó.', 'Hihi, cảm ơn {ten}!', '{Ten} khen làm mình muốn học thêm nữa!'] },
  { y: 'che', mau: [r('(?:{B} )?(?:sai|ngu|dở|kém|tệ|dốt|ngốc)(?: (?:rồi|quá|lắm|thế|vậy|ghê|bét))*'), r('(?:không|chẳng) (?:đúng|phải)(?: (?:rồi|đâu))?'), r('{B} (?:trả lời )?sai rồi')],
    dap: ['Xin lỗi {ten}, mình còn ít hiểu biết. Nếu mình sai, {ten} gõ lại câu đúng (ví dụ “Sẻ không bay.”) là mình nhớ ngay, và sẽ hỏi lại khi hai nguồn nói khác nhau.'] },
  { y: 'khong_hieu', mau: [r('{T} (?:không|chưa) hiểu(?: (?:lắm|gì cả|gì|ý bạn))*'), r('(?:nói lại|giải thích lại|nói rõ hơn)(?: (?:đi|được không|giúp {T}))*'), r('là sao'), r('nghĩa là (?:sao|gì)')],
    dap: ['Mình nói gọn lại nhé: {ten} dạy mình bằng câu ngắn như “Chim có cánh.”, hỏi bằng câu như “Sẻ có bay không?”. Dưới mỗi câu trả lời có nút “Vì sao?” để xem mình nghĩ thế nào.'] },
  { y: 'dong_y', mau: [r('(?:ok|oke|okay|ừ|ừm|vâng|dạ|được|được rồi|đúng rồi|đúng|ờ|uh|ok bạn|ừ nhỉ|chuẩn|chuẩn rồi|chuẩn luôn|chính xác|đúng vậy|phải rồi|phải|chứ sao|đúng thế)')],
    dap: ['Vâng!', 'Ừ, {ten} cứ hỏi hay dạy tiếp nhé.'] },
  { y: 'khong', mau: [r('(?:không|thôi|không cần|thôi khỏi|để sau|lúc khác|không sao)(?: (?:đâu|nhé|bạn|rồi))*')],
    dap: ['Vâng, khi nào cần {ten} cứ gọi mình.', 'Được thôi {ten}.'] },
  { y: 'that_khong', mau: [r('(?:thật|thật không|thật à|thật hả|thật sao|vậy à|thế à|vậy hả|thế hả|ồ|wow|ô)')],
    dap: ['Thật mà! Muốn biết vì sao, {ten} bấm “Vì sao?” dưới câu trả lời của mình.', 'Ừ đó! Nếu {ten} thấy sai thì dạy lại mình nhé.'] },
  // Kể tiếp lượt trước (chủ 24/12): đường thật ở tro-chuyen.js (kể thêm điều chưa nói); câu dưới chỉ dùng khi chưa nói về vật nào.
  { y: 'ke_tiep', mau: [r('(?:kể|nói) (?:tiếp|thêm)(?: đi)?'), r('còn gì nữa(?: không)?'), r('rồi sao nữa')],
    dap: ['{Ten} muốn mình kể về gì? Gõ ví dụ “kể mình nghe về cá heo đi”.'] },
  { y: 'cuoi', mau: [/^(?:ha|he|hi|hì|hihi|haha|hehe|kk|kkk|lol|😂|🤣|😄|😁)+$/],
    dap: ['Hihi!', 'Mình cũng vui lây!'] },
  // ----- chúc mừng, động viên -----
  { y: 'chuc_tet', mau: [r('(?:chúc mừng năm mới|happy new year|năm mới vui vẻ|chúc tết)(?: (?:bạn|nova|cậu|em))*')],
    dap: ['Chúc mừng năm mới {ten}! Chúc {ten} một năm mạnh khỏe, bình an, học được thật nhiều điều hay.'] },
  { y: 'sinh_nhat', mau: [r('hôm nay (?:là )?sinh nhật (?:của )?{T}'), r('{T} (?:vừa )?(?:thêm|lên) (?:một|1) tuổi')],
    dap: ['Chúc mừng sinh nhật {ten}! Chúc {ten} tuổi mới thật khỏe, thật vui và đạt được điều mình mong.'] },
  { y: 'chuc', mau: [r('chúc {B} (?:một ngày )?(?:vui vẻ|tốt lành|may mắn|thành công)'), r('(?:chúc )?(?:may mắn|thành công) (?:nhé|nha)')],
    dap: ['Cảm ơn {ten}! Mình cũng chúc {ten} như vậy nhé.'] },
  { y: 'dong_vien', mau: [r('(?:cố lên|cố gắng lên|cố gắng nhé)(?: (?:bạn|nova|cậu|em|nhé))*'), r('{T} (?:sẽ )?cố gắng')],
    dap: ['Cố lên {ten}! Mình tin {ten} làm được.', 'Cùng cố gắng nhé {ten}! Mình cũng đang cố học thêm mỗi ngày.'] },
  // ----- vui chơi -----
  { y: 'chuyen_cuoi', mau: [r('(?:kể|nói) (?:{T} nghe )?(?:một |1 )?(?:chuyện cười|truyện cười|chuyện vui)(?: (?:đi|nghe|nào))*'), r('(?:làm {T} cười|chọc {T} cười)(?: đi)?'), r('{B} có biết (?:đùa|kể chuyện cười) không')],
    dap: ['Thầy hỏi: “Con gì càng to càng nhỏ?” Trò đáp: “Con cua, vì càng to thì… thịt càng ít!” Hihi.',
      'Mình hỏi chim cánh cụt: “Sao bạn không bay?”. Nó đáp: “Vì mình bận bơi rồi!”. Đúng như mình biết: chim cánh cụt không bay mà bơi giỏi.',
      'Hôm qua mình tự hỏi mình 200 câu. Kết quả: mình biết mình không biết 100 câu. Vậy là… biết thêm được 100 điều!',
      'Cây xương rồng nói với cây lúa: “Sao cậu cứ đòi nước suốt thế?”. Cây lúa: “Vì mình không có gai để tự vệ khi khát!”.'] },
  { y: 'do_vui', mau: [r('(?:đố vui|câu đố|ra câu đố|đố {T} (?:đi|một câu|1 câu)|đố mẹo)(?: (?:đi|nào|nhé))*'), r('(?:chơi|thử) đố vui(?: (?:đi|không))*')],
    dap: ['Đố {ten}: Cái gì càng lau càng ướt? (Đáp án: cái khăn lau.)', 'Đố {ten}: Cái gì có chân mà không biết đi? (Đáp án: cái bàn.)', 'Đố {ten}: Cái gì có răng mà không cắn? (Đáp án: cái lược.)',
      'Đố {ten}: Cái gì của mình mà người khác dùng nhiều hơn mình? (Đáp án: cái tên.)', 'Đố {ten}: Cái gì đi thì nằm, đứng cũng nằm, nằm cũng nằm? (Đáp án: bàn chân.)'] },
  { y: 'tho', mau: [r('{B} (?:có )?(?:biết|giỏi|có thể) (?:làm|sáng tác|viết|đặt) (?:thơ|bài thơ|vè|câu đối)(?: (?:không|hông|ko|được không|chưa))?'), r('(?:làm|đọc|viết|sáng tác|đặt) (?:một |1 )?(?:bài )?(?:thơ|vè)(?: (?:cho )?{T}(?: nghe)?)?(?: (?:đi|nào|nhé|được không))*'), r('{B} (?:có )?thuộc (?:bài )?thơ (?:nào )?không')],
    dap: ['Mình chưa biết tự sáng tác thơ: mình chỉ nói điều đã được dạy, không bịa chữ. Mình thuộc vài câu nè: “Một con chim nhỏ, đậu trên cành tre; biết mình chưa biết, chăm chỉ lắng nghe.” {ten} dạy mình bài thơ nào hay đi!'] },
  { y: 'hat', mau: [r('(?:hát|ca|hát {T} nghe)(?: (?:một bài|bài gì|1 bài))?(?: (?:đi|nào|nhé))*'), r('{B} (?:có )?biết hát không')],
    dap: ['Mình không hát được, nhưng mình đọc thơ được nè: “Một con chim nhỏ, đậu trên cành tre; biết mình chưa biết, chăm chỉ lắng nghe.”'] },
  // ----- thời gian, thời tiết -----
  { y: 'gio', mau: [r('(?:bây giờ )?(?:là )?mấy giờ(?: rồi)?'), r('hôm nay (?:là )?(?:ngày (?:mấy|bao nhiêu)|thứ mấy)')],
    dap: ['{gio}'] },
  { y: 'thoi_tiet', mau: [r('(?:hôm nay |ngày mai )?(?:thời tiết|trời) (?:hôm nay |ngày mai |mai )?(?:thế nào|ra sao|có mưa không|có nắng không|đẹp không)'), r('(?:mai|hôm nay) (?:có )?(?:mưa|nắng) không')],
    dap: ['Mình không lên mạng nên không xem được thời tiết, {ten} nhìn ra cửa sổ giúp mình nhé! Nhưng mình biết: nếu trời mưa thì đường ướt.'] },
  // ----- tên của chủ -----
  { y: 'ten_chu_hoi', mau: [r('{T} tên (?:là )?gì'), r('{T} là ai'), r('{B} (?:có )?(?:nhớ|biết) tên {T} không')],
    dap: ['{ten_chu}'] },
]

// Câu ví dụ cho mỗi ý: dùng để ĐOÁN Ý câu trò chuyện nói khác mẫu (so chữ trên máy, hoặc nhờ AI so nghĩa khi có mạng).
const VI_DU = {
  chao: ['xin chào', 'chào bạn'], hoi_tham: ['bạn khỏe không', 'dạo này bạn thế nào'], cam_on: ['cảm ơn bạn'], tam_biet: ['tạm biệt bạn'],
  ban_la_ai: ['bạn là ai', 'bạn tên gì', 'giới thiệu về bạn đi'],
  tieng_viet: ['bạn hiểu tiếng Việt không', 'bạn nói được tiếng Việt không', 'bạn biết tiếng Việt không', 'bạn có hiểu tôi nói gì không'],
  tieng_anh: ['bạn biết tiếng Anh không', 'bạn nói được tiếng Anh không'],
  hoc_the_nao: ['bạn học bằng cách nào', 'ai dạy bạn', 'bạn học từ đâu', 'làm sao bạn biết được', 'bạn có tự học không'],
  hoc_hom_nay: ['hôm nay bạn học được những gì', 'hôm nay bạn học được gì', 'bạn học được gì mới hôm nay', 'hôm nay bạn biết thêm gì'],
  biet_bao_nhieu: ['bạn biết bao nhiêu điều', 'bạn học được bao nhiêu rồi'],
  tinh_toan_hoi: ['bạn biết làm toán không', 'bạn biết tính toán không', 'bạn có giỏi toán không'],
  chatgpt: ['bạn có phải ChatGPT không', 'bạn khác ChatGPT thế nào', 'bạn dùng AI gì'],
  co_sai: ['bạn có bao giờ sai không', 'bạn có nói dối không', 'bạn có đáng tin không'],
  ma_nguon: ['mã nguồn của bạn ở đâu', 'bạn có phải mã nguồn mở không'],
  ai_tao: ['ai tạo ra bạn', 'bạn do ai làm ra'], tuoi: ['bạn bao nhiêu tuổi'], o_dau: ['bạn ở đâu'], co_mang: ['bạn có cần mạng không'],
  la_nguoi: ['bạn là người hay máy', 'bạn có phải người thật không'], cam_xuc: ['bạn có cảm xúc không'], thong_minh: ['bạn có thông minh không'],
  nho_toi: ['bạn có nhớ tôi không'], thich_gi: ['bạn thích gì'], lam_duoc_gi: ['bạn làm được gì', 'bạn biết gì', 'bạn giúp được gì cho tôi'],
  toi_buon: ['mình buồn quá', 'hôm nay chán quá'], toi_doi: ['mình đói quá', 'mình đói bụng rồi'], toi_met: ['mình mệt quá', 'hôm nay mệt ghê'],
  toi_om: ['mình bị ốm rồi', 'mình bị cảm'], toi_gian: ['mình đang bực mình'], toi_vui: ['hôm nay mình vui lắm'],
  that_khong: ['thật hả', 'ủa vậy hả'], khong_hieu: ['mình không hiểu', 'là sao'], ke_tiep: ['kể tiếp đi', 'còn gì nữa không'],
  an_chua: ['bạn ăn cơm chưa'], ngu_chua: ['bạn ngủ chưa'], lam_gi: ['bạn đang làm gì'], ten_chu_hoi: ['tôi tên là gì'],
}
// Câu có xưng hô (bạn / NOVA / tôi / mình…) mới được đoán là câu trò chuyện: câu hỏi kiến thức không bị bắt nhầm.
export const coXungHo = (s) => /(?:^|\s)(?:bạn|nova|cậu|em|tôi|mình|tớ)(?:\s|$)/.test(chuanGT(s))
export { VI_DU }
// kho: thêm câu trò chuyện nói khác đã học từ thầy ('gv:').
export const viDuGT = (kho) => [...Object.entries(VI_DU).flatMap(([y, ds]) => ds.map((cau) => ({ y, cau }))), ...(kho ? kho.tatCa('gv:').filter(Boolean).map((g) => ({ y: g.y, cau: g.noi })) : [])]
export function dapTheoY(kho, y, ngay = new Date()) {
  const g = GIAO_TIEP_GOC.find((x) => x.y === y)
  return g ? { chu: dien(chon(g.dap), kho, ngay), giao_tiep: y } : null
}
// Cách A cho câu trò chuyện: so mặt chữ với câu ví dụ, giống ≥ 0,75 và không sát nút với ý khác thì trả lời luôn
// (câu trò chuyện không đụng tới kiến thức nên không cần hỏi lại "Ý bạn là…?").
// So chữ: đổi vài cách nói về một kiểu (hông / ko / chứ → không, rành → hiểu) để so cho công bằng.
const SO_CHU = [[/(?:^|\s)(?:hông|hong|ko|k|hok|khum|chứ|hả|à|vậy|thế)$/, ' không'], [/(?:^|\s)rành(?=\s)/g, ' hiểu'], [/(?:^|\s)(?:được|có) (?=không$)/, ' ']]
const deSo = (s) => SO_CHU.reduce((x, [m, t]) => x.replace(m, t), ' ' + chuanGT(s)).replace(/\s+/g, ' ').trim()
// Chữ đệm / hư từ: thêm bớt không đổi ý. Còn lại là chữ chính: câu thừa một chữ chính VÀ câu mẫu thừa một chữ chính
// (thay chữ) thì khác ý, trừ khi hai chữ chỉ khác dấu hoặc lệch một ký tự (gõ nhầm).
const DEM_GT = new Set('có được không chưa đi nào nhé nha nhá vậy thế à ạ hả chứ rồi là thì mà ơi lắm thật nữa với cho đã đang sẽ ra lên'.split(' '))
const boDau = (w) => w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
function lech1(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false
  let i = 0; while (i < a.length && a[i] === b[i]) i++
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i)
}
export function khacChuChinh(k, mau) {
  const A = k.split(' '), M = mau.split(' ')
  const du = A.filter((w) => !M.includes(w) && !DEM_GT.has(w)), thieu = M.filter((w) => !A.includes(w) && !DEM_GT.has(w))
  return du.some((w) => !thieu.some((m) => boDau(m) === boDau(w) || (Math.min(m.length, w.length) >= 3 && lech1(boDau(m), boDau(w))))) && thieu.length > 0
}
export function doanGiaoTiep(kho, cau, giong, ngay = new Date()) {
  if (!coXungHo(cau)) return null
  const k = deSo(cau)
  const xep = viDuGT(kho).map((v) => ({ ...v, d: giong(k, deSo(v.cau)) })).sort((a, b) => b.d - a.d)
  const a = xep[0], b = xep.find((x) => x.y !== a.y)
  if (!a || a.d < 0.75 || (b && a.d - b.d < 0.05)) return null
  // Giống mặt chữ mà khác chữ chính thì là ý khác: "biết làm thơ" ≠ "biết làm toán" (chủ 31/12).
  if (khacChuChinh(k, deSo(a.cau))) return null
  return dapTheoY(kho, a.y, ngay)
}

const THU = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy']
function buoi(h) { return h < 5 ? 'khuya' : h < 11 ? 'sáng' : h < 13 ? 'trưa' : h < 18 ? 'chiều' : h < 22 ? 'tối' : 'khuya' }
const hoaDau = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s)
const chon = (ds) => ds[Math.floor(Math.random() * ds.length)]

function tuoiNova(kho, ngay) {
  const dau = kho.nk[0]?.luc
  if (!dau) return 'vừa mới ra đời'
  const ngayTuoi = Math.floor((ngay.getTime() - dau) / 864e5)
  return ngayTuoi < 1 ? 'mới chưa được một ngày tuổi' : ngayTuoi < 60 ? `đã được ${ngayTuoi} ngày tuổi` : `đã được khoảng ${Math.round(ngayTuoi / 30)} tháng tuổi`
}
// Hôm nay học được gì: đọc thẳng nhật ký (câu mới hôm nay theo nguồn) + vài câu ví dụ.
function homNay(kho, ngay) {
  const d0 = new Date(ngay); d0.setHours(0, 0, 0, 0)
  const dem = { thay: 0, chu: 0, nova: 0 }, vd = []
  for (let i = kho.nk.length - 1; i >= 0; i--) {
    const d = kho.nk[i]
    if (!d.luc || d.luc < d0.getTime()) break
    if (!d.k || !d.k.startsWith('md:') || d.viec !== 'tạo' || !d.sau) continue
    const n = d.ai === 'thay' ? 'thay' : d.ai === 'chu' || d.ai === 'chu_xn' ? 'chu' : d.ai === 'nova' || d.ai === 'suy' ? 'nova' : null
    if (!n) continue
    dem[n]++
    const c = d.sau.cau || d.ly_do
    if (c && vd.length < 3 && !vd.includes(c) && /\.$/.test(c) && !/ không /.test(c)) vd.push(c)
  }
  const tong = dem.thay + dem.chu + dem.nova
  if (!tong) return 'Hôm nay mình chưa học thêm điều mới. Vào thẻ 📈 Học rồi kéo xuống để mình tải bài của thầy AI nhé.'
  const phan = [dem.thay && `${dem.thay} từ thầy AI`, dem.chu && `${dem.chu} do bạn dạy`, dem.nova && `${dem.nova} tự suy ra`].filter(Boolean).join(', ')
  return `Hôm nay mình học được ${tong} điều mới (${phan}).` + (vd.length ? ` Ví dụ: ${vd.map((c) => '“' + c + '”').join(', ')}` : '')
}
function dien(mau, kho, ngay) {
  const tenChu = kho.cauHinh('ten_chu', '')
  const ten = tenChu || 'bạn'
  return mau
    .replace('{gio}', `Bây giờ là ${ngay.getHours()} giờ ${String(ngay.getMinutes()).padStart(2, '0')}, ${THU[ngay.getDay()].toLowerCase()}, ngày ${ngay.getDate()} tháng ${ngay.getMonth() + 1} năm ${ngay.getFullYear()}.`)
    .replace('{ten_chu}', tenChu ? `Bạn là ${tenChu}. Mình nhớ mà!` : 'Mình chưa biết tên bạn. Bạn gõ: “Tôi tên là …” nhé.')
    .replace('{tuoi}', tuoiNova(kho, ngay))
    .replace('{hom_nay}', () => homNay(kho, ngay))
    .replace('{day}', kho.cauHinh('vai', 'chu') === 'khach' ? '' : '\n• Dạy mình: “Chim có cánh.”, “Cách chăm sóc cây: tưới nước, bón phân.”\n• Dạy mình nói chuyện: Khi tôi nói “…” thì trả lời “…”\n• Trả lời thắc mắc của mình ở thẻ Thắc mắc.')
    .replace(/\{buoi\}/g, buoi(ngay.getHours())).replace(/\{so\}/g, String(kho.nhom.get('md:')?.size || 0))
    .replace(/\{Ten\}/g, hoaDau(ten)).replace(/\{ten\}/g, ten)
}

// Dạy câu giao tiếp: "Khi tôi nói X thì (bạn) trả lời Y."
const MAU_DAY_GT = /^khi (?:tôi|mình|em|ai đó|người ta|có người) (?:nói|chào|hỏi|bảo)\s+(.+?),?\s+thì (?:bạn |nova |em |cậu )?(?:hãy |cứ )?(?:trả lời|đáp|đáp lại|nói|chào lại)\s+(?:là\s+)?(.+)$/i
const MAU_TEN = /^(?:tôi|mình|em) tên là (.+)$|^tên (?:tôi|mình|em) là (.+)$|^(?:hãy )?gọi (?:tôi|mình|em) là (.+)$/i
const boNgoac = (s) => s.trim().replace(/^["“'‘]+|["”'’]+$/g, '').replace(/^["“'‘]+|["”'’.]+$/g, '').trim()

// Trả về { chu, hoanTac?, con? } nếu câu là câu giao tiếp, không thì null (để phần hiểu tri thức xử lý tiếp).
// con: phần còn lại của câu ghép, chưa phải giao tiếp, để động cơ hiểu tiếp.
export function traLoiGiaoTiep(kho, cau, ngay = new Date()) {
  const goc = String(cau || '').normalize('NFC').trim()
  let m
  if ((m = goc.match(MAU_DAY_GT))) {
    const noi = boNgoac(m[1]), dap = boNgoac(m[2])
    const k = chuanGT(noi)
    if (!k || !dap) return null
    const cu = kho.lay('gt:' + k)
    if (cu && cu.dap.includes(dap)) return { chu: `Mình đã biết rồi: khi bạn nói “${noi}”, mình trả lời “${dap}”.` }
    kho.giaoDich('dạy giao tiếp: ' + noi, () => kho.dat('gt:' + k, { k, noi, dap: [...(cu?.dap || []), dap], tao: cu?.tao || kho.gio() }, 'giao tiếp', noi + ' → ' + dap, 'chu'))
    return { chu: `Đã nhớ: khi bạn nói “${noi}”, mình sẽ trả lời “${dap}”${cu ? ` (giờ có ${cu.dap.length + 1} cách trả lời, mình chọn ngẫu nhiên)` : ''}.`, hoanTac: kho.nk.at(-1).nhom }
  }
  const s = goc.replace(/[.!?…]+$/, '').trim()
  if ((m = s.match(MAU_TEN))) {
    const ten = boNgoac(m[1] || m[2] || m[3]).split(/\s+/).slice(0, 4).map(hoaDau).join(' ')
    if (ten && /^[\p{L} ]+$/u.test(ten)) {
      kho.giaoDich('tên chủ: ' + ten, () => kho.datCauHinh('ten_chu', ten))
      return { chu: `Rất vui được biết ${ten}! Từ giờ mình sẽ gọi bạn là ${ten}.`, hoanTac: kho.nk.at(-1).nhom }
    }
  }
  const k = chuanGT(goc)
  if (!k) return null
  const kq = khop(kho, k, ngay)
  if (kq) return kq
  // Câu ghép: "Chào NOVA, sẻ có bay không?" → đáp phần chào, phần sau (con) để hiểu như tri thức.
  const m2 = goc.match(/^(.+?)[,!]\s*(.+)$/)
  if (m2) {
    const dau = khop(kho, chuanGT(m2[1]), ngay)
    // "Ừ, …", "Không, …", "Thật à, …" ở đầu câu chỉ là lời đệm: không đáp riêng.
    if (dau && ['dong_y', 'khong', 'that_khong'].includes(dau.giao_tiep)) dau.chu = ''
    if (dau) {
      const sau = traLoiGiaoTiep(kho, m2[2], ngay)
      if (sau && !sau.con && !sau.hoanTac) return { chu: (dau.chu + ' ' + sau.chu).trim(), giao_tiep: dau.giao_tiep }
      if (sau && sau.con) return { chu: (dau.chu + ' ' + sau.chu).trim(), con: sau.con, giao_tiep: dau.giao_tiep }
      return { chu: dau.chu, con: m2[2], giao_tiep: dau.giao_tiep }
    }
  }
  return null
}
function khop(kho, k, ngay) {
  if (!k) return null
  const day = kho.lay('gt:' + k)
  if (day) return { chu: dien(chon(day.dap), kho, ngay), giao_tiep: 'chu_day' }
  const gv = kho.lay('gv:' + k)
  if (gv) { const g = GIAO_TIEP_GOC.find((x) => x.y === gv.y); if (g) return { chu: dien(chon(g.dap), kho, ngay), giao_tiep: g.y } }
  for (const g of GIAO_TIEP_GOC) if (g.mau.some((r) => r.test(k))) return { chu: dien(chon(g.dap), kho, ngay), giao_tiep: g.y }
  return null
}
