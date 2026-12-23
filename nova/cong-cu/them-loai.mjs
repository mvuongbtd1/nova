// Thêm loài quen thuộc cho nhóm còn ít: HOA, RAU, TRÁI CÂY (chủ 23/12: "làm hết 4 đề xuất" – đề xuất 2).
// Chạy: node cong-cu/them-loai.mjs ra.json   → câu "Hoa cúc là hoa.", "Rau dền là rau.", "Quả ổi là trái cây."
// Chỉ thêm khi bộ não chung (public/may) chưa xếp vật đó vào đúng nhóm. Trái cây một chữ ("đào", "lê") gọi "quả X" như trai-cay.py,
// trừ khi não đã biết đúng tên đó là trái cây. Đặc điểm (màu, mùi, vị, mùa…) để thầy điền (lô hồ sơ).
import { readFileSync, writeFileSync } from 'fs'
const D = new URL('../public/', import.meta.url)
const { Kho } = await import(new URL('loi/kho.js', D))
const { conCua } = await import(new URL('loi/ho-so.js', D))
const o = JSON.parse(readFileSync(new URL('may/nao.json', D)))
if (Array.isArray(o.phan)) { o.S = []; for (const f of o.phan) for (const e of JSON.parse(readFileSync(new URL('may/' + f, D)))) o.S.push(e); delete o.phan }
const k = Kho.tuAnh(o)
const HOA = ['hoa hồng', 'hoa cúc', 'hoa lan', 'hoa huệ', 'hoa sen', 'hoa súng', 'hoa mai', 'hoa đào', 'hoa ly', 'hoa loa kèn', 'hoa tu-líp', 'hoa hướng dương', 'hoa nhài',
  'hoa sứ', 'hoa giấy', 'hoa phượng', 'hoa bằng lăng', 'hoa mười giờ', 'hoa dâm bụt', 'hoa cẩm tú cầu', 'hoa thược dược', 'hoa cẩm chướng', 'hoa mẫu đơn', 'hoa trà',
  'hoa sữa', 'hoa ban', 'hoa gạo', 'hoa đỗ quyên', 'hoa mộc lan', 'hoa oải hương', 'hoa bồ công anh', 'hoa păng-xê', 'hoa thủy tiên', 'hoa quỳnh', 'hoa dạ hương',
  'hoa ngọc lan', 'hoa cát tường', 'hoa lay ơn', 'hoa đồng tiền', 'hoa bìm bìm', 'hoa mua', 'hoa sim', 'hoa cải', 'hoa bưởi', 'hoa cau', 'hoa trạng nguyên',
  'hoa ti-gôn', 'hoa thiên lý', 'hoa mào gà', 'hoa bách hợp', 'hoa linh lan', 'hoa anh đào', 'hoa ngũ sắc', 'hoa hải đường', 'hoa cúc họa mi', 'hoa tử đinh hương',
  'hoa nguyệt quế', 'hoa móng bò', 'hoa hoàng lan', 'hoa xuyến chi', 'hoa dành dành', 'hoa râm bụt', 'hoa phong lan', 'hoa đại', 'hoa sen cạn', 'hoa vạn thọ']
const RAU = ['rau muống', 'rau cải', 'bắp cải', 'súp lơ', 'cải thảo', 'rau ngót', 'rau dền', 'rau mồng tơi', 'rau đay', 'rau lang', 'rau má', 'rau răm', 'rau mùi',
  'húng quế', 'tía tô', 'kinh giới', 'xà lách', 'cà rốt', 'cà chua', 'dưa chuột', 'bí đỏ', 'bí xanh', 'mướp', 'mướp đắng', 'su hào', 'củ cải', 'khoai tây',
  'khoai lang', 'hành lá', 'tỏi', 'gừng', 'ớt', 'đậu cô ve', 'đậu đũa', 'cà tím', 'măng', 'giá đỗ', 'rau cần', 'đậu bắp', 'su su', 'ngải cứu', 'rau diếp cá',
  'cải bó xôi', 'rau mầm', 'hành tây', 'củ đậu', 'khoai môn', 'sả', 'cải xoong']
const TRAI = ['ổi', 'đu đủ', 'thanh long', 'chôm chôm', 'sầu riêng', 'mít', 'nho', 'táo', 'lê', 'đào', 'mận', 'dưa hấu', 'dưa lê', 'dừa', 'chanh', 'quýt', 'bưởi',
  'khế', 'hồng xiêm', 'vú sữa', 'dâu tây', 'lựu', 'bơ', 'me', 'cóc', 'chanh leo', 'mãng cầu', 'kiwi', 'roi', 'nhãn', 'vải', 'chuối', 'cam', 'xoài', 'na',
  'măng cụt', 'dứa', 'hồng', 'mơ', 'sung', 'chà là', 'việt quất', 'quất', 'bòn bon', 'dâu tằm', 'thị', 'sấu', 'nhót', 'cherry', 'táo mèo']
const trong = (g) => new Set(conCua(k, k.khoaCua(g), 5, 10000))
const cau = []
for (const [ds, g] of [[HOA, 'hoa'], [RAU, 'rau']]) {
  const co = trong(g)
  for (const t of ds) if (!co.has(k.khoaCua(t))) cau.push(`${t[0].toUpperCase() + t.slice(1)} là ${g}.`)
}
const coTC = trong('trái cây')
for (const t of TRAI) {
  const ten = coTC.has(k.khoaCua(t)) || coTC.has(k.khoaCua('quả ' + t)) ? null : t.includes(' ') ? t : 'quả ' + t
  if (ten) cau.push(`${ten[0].toUpperCase() + ten.slice(1)} là trái cây.`)
}
writeFileSync(process.argv[2] || 'them-loai.json', JSON.stringify(cau, null, 0))
console.log(cau.length, 'câu:', cau.slice(0, 12).join(' '))
