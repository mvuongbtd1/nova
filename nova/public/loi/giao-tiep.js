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
    dap: ['Mình là NOVA: một trí tuệ tự học chạy ngay trên máy của {ten}, không dùng mạng nơ-ron, không gọi mạng. Mình học từ những gì {ten} dạy, biết mình chắc đến đâu, và hay tự thắc mắc.'] },
  { y: 'ai_tao', mau: [r('ai (?:tạo|làm|sinh|viết) ra {B}'), r('{B} do ai (?:tạo|làm|viết)(?: ra)?'), r('{B} từ đâu (?:đến|tới|ra)')],
    dap: ['{Ten} là chủ của mình, và Claude viết mã cho mình theo ý {ten}. Bộ não của mình nằm ngay trên máy {ten}.'] },
  { y: 'tuoi', mau: [r('{B} (?:bao nhiêu|mấy) tuổi(?: rồi)?'), r('{B} sinh (?:ra )?(?:năm|ngày|lúc) (?:nào|bao nhiêu)'), r('sinh nhật (?:của )?{B} (?:là )?(?:ngày )?(?:nào|bao giờ)')],
    dap: ['Bộ não này của mình {tuoi}, và đang biết {so} điều.'] },
  { y: 'o_dau', mau: [r('{B} (?:đang )?ở đâu'), r('{B} sống ở đâu'), r('nhà {B} ở đâu')],
    dap: ['Mình ở ngay trong máy của {ten}! Bộ não mình lưu trên máy, không nằm trên mạng.'] },
  { y: 'co_mang', mau: [r('{B} có (?:cần |dùng )?(?:mạng|internet|wifi) không'), r('{B} có (?:lên|vào) mạng (?:được )?không'), r('{B} có tra (?:google|mạng) (?:được )?không')],
    dap: ['Không, mình suy nghĩ hoàn toàn trên máy, mất mạng vẫn chạy. Vì vậy mình chỉ biết những gì {ten} dạy và gói kiến thức gốc.'] },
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
    dap: ['Mình đang biết {so} điều. {Ten} có thể:\n• Dạy mình: “Chim có cánh.”, “Cách chăm sóc cây: tưới nước, bón phân.”\n• Hỏi mình: “Sẻ có bay không?”, “Vì sao đường ướt?”, “Huế ở đâu?”\n• Hỏi giả sử: “Nếu cây thiếu nước thì sao?”\n• Dạy mình nói chuyện: Khi tôi nói “…” thì trả lời “…”\n• Trả lời thắc mắc của mình ở thẻ Thắc mắc.'] },
  // ----- khen, chê, đáp lại -----
  { y: 'khen', mau: [r('(?:{B} )?(?:giỏi|hay|thông minh|tuyệt|tốt|xịn|đỉnh|dễ thương|đáng yêu|ngoan)(?: (?:quá|lắm|thật|ghê|đấy|vậy|thế))*'), r('(?:tuyệt vời|quá hay|quá giỏi|good|great|giỏi lắm|làm tốt lắm|đúng rồi đó)')],
    dap: ['Cảm ơn {ten}! Mình giỏi được là nhờ {ten} dạy đó.', 'Hihi, cảm ơn {ten}!', '{Ten} khen làm mình muốn học thêm nữa!'] },
  { y: 'che', mau: [r('(?:{B} )?(?:sai|ngu|dở|kém|tệ|dốt|ngốc)(?: (?:rồi|quá|lắm|thế|vậy|ghê|bét))*'), r('(?:không|chẳng) (?:đúng|phải)(?: (?:rồi|đâu))?'), r('{B} (?:trả lời )?sai rồi')],
    dap: ['Xin lỗi {ten}, mình còn ít hiểu biết. Nếu mình sai, {ten} gõ lại câu đúng (ví dụ “Sẻ không bay.”) là mình nhớ ngay, và sẽ hỏi lại khi hai nguồn nói khác nhau.'] },
  { y: 'khong_hieu', mau: [r('{T} (?:không|chưa) hiểu(?: (?:lắm|gì cả|gì|ý bạn))*'), r('(?:nói lại|giải thích lại|nói rõ hơn)(?: (?:đi|được không|giúp {T}))*'), r('là sao'), r('nghĩa là (?:sao|gì)')],
    dap: ['Mình nói gọn lại nhé: {ten} dạy mình bằng câu ngắn như “Chim có cánh.”, hỏi bằng câu như “Sẻ có bay không?”. Dưới mỗi câu trả lời có nút “Vì sao?” để xem mình nghĩ thế nào.'] },
  { y: 'dong_y', mau: [r('(?:ok|oke|okay|ừ|ừm|vâng|dạ|được|được rồi|đúng rồi|đúng|ờ|uh|ok bạn|ừ nhỉ|chuẩn|chuẩn rồi)')],
    dap: ['Vâng!', 'Ừ, {ten} cứ hỏi hay dạy tiếp nhé.'] },
  { y: 'khong', mau: [r('(?:không|thôi|không cần|thôi khỏi|để sau|lúc khác|không sao)(?: (?:đâu|nhé|bạn|rồi))*')],
    dap: ['Vâng, khi nào cần {ten} cứ gọi mình.', 'Được thôi {ten}.'] },
  { y: 'that_khong', mau: [r('(?:thật|thật không|thật à|thật hả|thật sao|vậy à|thế à|vậy hả|thế hả|ồ|wow|ô)')],
    dap: ['Thật mà! Muốn biết vì sao, {ten} bấm “Vì sao?” dưới câu trả lời của mình.', 'Ừ đó! Nếu {ten} thấy sai thì dạy lại mình nhé.'] },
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
function dien(mau, kho, ngay) {
  const tenChu = kho.cauHinh('ten_chu', '')
  const ten = tenChu || 'bạn'
  return mau
    .replace('{gio}', `Bây giờ là ${ngay.getHours()} giờ ${String(ngay.getMinutes()).padStart(2, '0')}, ${THU[ngay.getDay()].toLowerCase()}, ngày ${ngay.getDate()} tháng ${ngay.getMonth() + 1} năm ${ngay.getFullYear()}.`)
    .replace('{ten_chu}', tenChu ? `Bạn là ${tenChu}. Mình nhớ mà!` : 'Mình chưa biết tên bạn. Bạn gõ: “Tôi tên là …” nhé.')
    .replace('{tuoi}', tuoiNova(kho, ngay))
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
  for (const g of GIAO_TIEP_GOC) if (g.mau.some((r) => r.test(k))) return { chu: dien(chon(g.dap), kho, ngay), giao_tiep: g.y }
  return null
}
