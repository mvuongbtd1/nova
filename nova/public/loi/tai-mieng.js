// NOVA – "tai" và "miệng" bằng mạng nơ-ron (chủ 20/12: "khi nó giỏi thì dùng mạng nơ-ron kết hợp vô?").
// NOVA vẫn là BỘ NÃO: điều NOVA biết, mức chắc chắn, lý do "Vì sao" đều do NOVA suy luận.
// • Tai: câu NOVA không hiểu → AI viết lại thành câu hỏi theo mẫu. Chỉ nhận khi mọi chữ nội dung của câu mới
//   đều có trong câu chủ gõ (AI không được đổi / thêm vật, không được đoán chủ đề khác).
// • Miệng: câu trả lời của NOVA → AI nói lại cho tự nhiên. Chỉ nhận khi giữ đúng có / không, đúng mức chắc chắn
//   và không có chữ nội dung nào mới (chỉ thêm được từ đệm). Không đạt thì dùng lời gốc của NOVA.
// Tệp này chỉ có hàm kiểm tra (không gọi mạng), dùng chung cho điện thoại và bài thử.
import { MAU_DICH_HET as MAU_DICH, RAO, CHAC, LOAI_DAP } from './cach-noi.js'
import { chuan } from './ngon-ngu.js'

const tach = (s) => chuan(s).toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, ' ').split(/\s+/).filter(Boolean)

// Chữ khung của các mẫu câu hỏi (không phải nội dung).
const KHUNG_HOI = new Set([...MAU_DICH.flatMap((m) => tach(m.y.replace(/\{[XY]\}/g, ' '))), 'không', 'có', 'là', 'gì', 'một', 'nào', 'mấy', 'bao', 'nhiêu', 'được', 'cái', 'con', 'quả', 'cây', 'hoa', 'loài', 'vật', 'vị', 'dùng', 'để'])
// Từ đệm "miệng" được thêm (không mang thông tin về thế giới).
const DEM = new Set(('à ạ ừ ơi nhé nha nhá nè nhỉ đó đấy đây này nọ vậy thế rồi chứ mà là thì và với cũng đúng vâng dạ ' +
  'mình bạn tớ cậu nova theo nghĩ thấy hình như lẽ chắc có không chưa nhưng còn đâu biết được hay hỏi câu trả lời ' +
  'rõ lắm điều này ấy kìa ha hen nghen luôn thật sự quả cái ai dạy học nói').split(' '))

// Tai: câu viết lại hợp lệ khi chữ nội dung nào cũng có trong câu gốc (giữ dấu: chân ≠ chăn).
export function taiHopLe(goc, moi) {
  if (!moi || typeof moi !== 'string') return null
  moi = chuan(moi).replace(/^["“'\s]+|["”'\s]+$/g, '').trim()
  if (!moi || moi.length > 150 || !/\?$/.test(moi)) return null
  const co = new Set(tach(goc))
  const la = tach(moi).filter((w) => !KHUNG_HOI.has(w) && !co.has(w))
  if (la.length) return null
  if (tach(moi).filter((w) => !KHUNG_HOI.has(w)).length === 0) return null
  return moi
}

const PHU_DINH = /(?:^|\s)(?:không|chẳng|chả|chưa)(?=\s|$|[,.:!?])/i
const SO = /\d/g
// Miệng: tt = 'da_xac_minh' | 'chua_chac' | 'chua_biet'. goc = lời NOVA (không kèm "(Hiểu là …)"), hoi = câu chủ hỏi.
export function miengHopLe(goc, moi, tt, hoi = '') {
  if (!moi || typeof moi !== 'string') return null
  moi = chuan(moi).replace(/^["“'\s]+|["”'\s]+$/g, '').replace(/\s+/g, ' ').trim()
  if (!moi || moi.length > goc.length * 2 + 80 || /[{}<>]/.test(moi)) return null
  const loi = goc.replace(/\s*\([^)]*\)\s*\.?$/, '') // bỏ "(khá chắc, c = 0.75)"
  if (tt === 'chua_chac' && (!RAO.test(moi) || CHAC.test(moi))) return null
  if (tt === 'da_xac_minh' && RAO.test(moi)) return null
  if (tt === 'chua_biet' && !LOAI_DAP.chua_biet.phai.test(moi)) return null
  if (tt !== 'chua_biet' && PHU_DINH.test(loi) !== PHU_DINH.test(moi)) return null
  if ((moi.match(SO) || []).join('') !== (loi.match(SO) || []).join('')) return null
  const co = new Set([...tach(loi), ...tach(hoi)])
  if (tach(moi).some((w) => !co.has(w) && !DEM.has(w))) return null
  return moi
}

// Lời dặn gửi AI (máy chủ nova-thay dùng chung).
export const HE_TAI = `Bạn là "tai" của NOVA, một trí tuệ chỉ hiểu câu hỏi tiếng Việt ngắn theo mẫu:
${MAU_DICH.map((m) => '- ' + m.y.replace('{X}', 'X').replace('{Y}', 'Y') + '?').join('\n')}
- X có Y gì?  (hỏi một tính chất của X: "Sấu có vị gì?", "Thanh long có vỏ màu gì?"; hoặc "X dùng để gì?")
- Con gì / Quả gì / Cây gì / Cái gì có Y?  (hỏi vật nào có tính chất Y: "Quả gì có vị chua?", "Con gì có vây?")
- X có mấy Y?
Viết lại câu người dùng thành MỘT câu hỏi theo đúng một mẫu trên, có dấu đầy đủ, kết thúc bằng "?".
Luật: CHỈ dùng đúng các chữ chỉ vật, việc, tính chất có trong câu người dùng (không đổi sang từ đồng nghĩa, không thêm vật mới). Bỏ từ đệm ("dạ", "hông", "nó", "con", "vậy"…).
Viết hoa chữ đầu câu và tên riêng (nước, thành phố, người).
Ví dụ: "con chim cánh cụt nó bay được hông dạ" → "Chim cánh cụt có bay không?"; "thủ đô nước nhật bản tên gì" → "Thủ đô của Nhật Bản là gì?"; "cá heo sống chỗ nào" → "Cá heo ở đâu?"; "trái nào ăn chua lè vậy ta" → "Quả gì có vị chua?"; "cái chổi để làm chi" → "Chổi dùng để gì?"; "tại sao lá cây rụng" → "Vì sao lá cây rụng?".
Nếu không phải câu hỏi kiến thức hoặc không viết lại được thì trả về {"cau": null}.
Trả về đúng JSON: {"cau": "..."}`
export const HE_MIENG = `Bạn là "miệng" của NOVA. Viết lại câu trả lời của NOVA cho tự nhiên, thân thiện như người Việt trò chuyện, 1–2 câu ngắn.
Luật bắt buộc:
- KHÔNG thêm bất kỳ thông tin, lý do, ví dụ, con số nào không có trong câu trả lời. Chỉ được thêm từ đệm (nhé, nha, đó, nè, ạ…).
- Giữ nguyên ý có / không và giữ nguyên các tên gọi.
- Giữ nguyên mức chắc chắn: câu gốc có "có lẽ" thì câu mới phải có "có lẽ" hoặc "hình như" và không nói "chắc chắn"; câu gốc chắc chắn thì không thêm "có lẽ", "hình như".
- NOVA chưa biết thì nói là chưa biết.
- Bỏ phần trong ngoặc.
Chỉ trả về câu viết lại.`
