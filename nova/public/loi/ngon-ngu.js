import { rutGon } from './rut-gon.js'
import { MANH, YEU, TRUOC_DT, DAU_DANH } from './dong-tu.js'
const BO_TRANG = new Set(['thường', 'hay', 'luôn', 'đã', 'đang', 'vẫn', 'cũng', 'đều', 'từng', 'lại'])
// NOVA – tiếng Việt có kiểm soát. Chỉ nhận các mẫu câu đã định; ngoài mẫu thì báo chưa hiểu, không đoán.
// Mẫu câu là dữ liệu (MAU_DAY, MAU_HOI) để giai đoạn 5 sửa được.

export const chuan = (s) => String(s || '').normalize('NFC').replace(/\s+/g, ' ').trim()
export const boCuoi = (s) => chuan(s).replace(/[.!。…]+$/, '').trim()
export const khoa = (s) => chuan(s).toLowerCase().replace(/^một /, '')

// Gõ không dấu: các từ khung luôn có dấu khi gõ đúng. Gặp bản không dấu thì nhắc gõ lại.
const KHONG_DAU = new Set(['la', 'co', 'khong', 'gi', 'dau', 'neu', 'mot', 'gay', 'truoc', 'hon', 'giong', 'biet', 'phai'])
export function thieuDau(s) {
  return chuan(s).toLowerCase().replace(/[?.,!]/g, '').split(' ').some((w) => KHONG_DAU.has(w))
}

// Chữ có nghĩa (chủ 20/12, "chỉ ghi nhớ câu có nghĩa"): mỗi chữ phải đọc được thành 1–4 âm tiết tiếng Việt
// (phụ âm đầu + vần + âm cuối, bỏ dấu thanh). "gà", "quạt", "nghiêng", "tivi" (ti-vi), "Tô-ky-ô" được; "bla", "xyz" không.
const AM_TIET = /^(?:ngh|ng|nh|ch|gh|gi|kh|ph|qu|th|tr|[bcdghklmnpqrstvx])?[aeiouy]{1,3}(?:ch|ng|nh|[cmnptiyou])?$/
const bd = (w) => w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase()
export function tuCoNghia(w) {
  w = bd(w).replace(/[^a-z0-9]/g, '')
  if (!w || /\d/.test(w)) return true
  const di = (i, n) => i === w.length || (n < 4 && [...Array(Math.min(7, w.length - i))].some((_, j) => AM_TIET.test(w.slice(i, i + j + 1)) && di(i + j + 1, n + 1)))
  return di(0, 0)
}
// Câu dạy: chữ vô nghĩa đầu tiên trong các tên (bỏ qua tên đã biết), không có thì null.
// Ký hiệu đơn vị ("300 kg", "110 km/h") có nghĩa dù không phải chữ tiếng Việt (chủ 23/12).
const DON_VI_KH = /^(?:kg|g|mg|km|m|cm|mm|dm|ml|l|ha|km\/h|m\/s|°c|kw|w|v|m2|m²|km²|km2)$/i
export function chuVoNghia(pt, biet = () => false) {
  const ten = []
  const them = (v) => { if (v) { ten.push(v.ct, typeof v.dt === 'string' ? v.dt : ''); if (v.qh && !QH_CHUAN.has(v.qh) && !/^cách /.test(v.qh)) ten.push(v.qh) } }
  them(pt.ve); (pt.dk || []).forEach(them); ten.push(pt.chinh || '', pt.phu || '')
  for (const t of ten) {
    if (!t || biet(t)) continue
    for (const w of String(t).split(/[\s\-‐]+/)) if (w && !tuCoNghia(w) && !DON_VI_KH.test(w.replace(/[.,!?]+$/, ''))) return w.replace(/[.,!?]+$/, '')
  }
  return null
}

// Số đếm bằng chữ trước danh từ đếm được: "hai chân" = "2 chân" (chủ 20/12, phân biệt 2 / 4 / 6 chân).
const SO_CHU = { 'một': 1, 'hai': 2, 'ba': 3, 'bốn': 4, 'tư': 4, 'năm': 5, 'sáu': 6, 'bảy': 7, 'tám': 8, 'chín': 9, 'mười': 10, 'mười hai': 12, 'trăm': 100 }
export const DV_DEM = 'chân|cánh|mắt|tai|sừng|càng|ngón tay|ngón chân|ngón|râu|vây|bánh xe|bánh|cạnh|góc vuông|góc|đỉnh|mặt|tay|đầu|đuôi|mùa|ngày|tháng|tuần|giờ|phút|giây|chữ số|màu|lá|cánh hoa|cái chân|răng'
const RE_SO_CHU = new RegExp(`^(mười hai|${Object.keys(SO_CHU).join('|')})\\s+(?=(?:${DV_DEM})(?:\\s|$))`, 'i')
export const soHoa = (s) => String(s).replace(RE_SO_CHU, (m, w) => SO_CHU[w.toLowerCase()] + ' ')
// "2 chân" → { n: 2, dv: 'chân' }; "chân" (để đọc "không có chân" = 0) → { n: null, dv }.
export function docDem(s) {
  const t = soHoa(boCuoi(s).toLowerCase())
  let m = t.match(/^(\d+)\s+(\S+(?:\s\S+){0,2})$/)
  if (m) return { n: Number(m[1]), dv: m[2] }
  m = t.match(new RegExp(`^(${DV_DEM})$`))
  return m ? { n: null, dv: m[1] } : null
}

// Số chữ của động từ đứng ở w[i] (0 nếu không phải): động từ hai chữ ("ra hoa", "di cư") trước.
function laDongTu(w, i, bac) {
  const a = String(w[i] || '').toLowerCase(), b = (a + ' ' + String(w[i + 1] || '').toLowerCase()).trim()
  const co = (x) => (bac ? bac.has(x) : MANH.has(x) || YEU.has(x))
  return w[i + 1] && co(b) ? 2 : co(a) ? 1 : 0
}
const w0Dt = (s) => s.split(' ').some((x) => MANH.has(x.toLowerCase()))
const thuong = (s) => (/^\p{Lu}[^\p{Lu}]*$/u.test(s) ? String(s).replace(/^\p{Lu}/u, (c) => c.toLowerCase()) : String(s))
export const QH_CHUAN = new Set(['là', 'là một', 'có', 'ở', 'bằng', 'gây ra', 'trước', 'sau', 'lớn hơn',
  'nhỏ hơn', 'giống', 'trái với', 'dùng để', 'có bộ phận', 'nên'])

const bo = (s) => boCuoi(s).replace(/^(một|cái|con(?! vật$)) (?=\S)/i, (m) => (/^một /i.test(m) ? '' : m))

// Một vế câu khẳng định → bộ ba { ct, qh, dt, phu } (tên hiển thị, chưa đổi thành khóa).
// biet(ten) cho biết tên đã là khái niệm trong kho chưa (để tách "X P" đúng chỗ).
// Đọc câu "vì sao" theo vai từng chữ (chủ 28/12: "vì sao = hỏi, sư tử = hiểu, gầm = hiểu, to = hiểu"):
// từ hỏi lý do (vì sao / tại sao / sao / do đâu mà…) + VẬT + VIỆC + CÁCH + HOÀN CẢNH (khi… / vào buổi sáng…);
// chữ đệm "lại" bỏ qua ("Vì sao sư tử lại gầm to?" = "Vì sao sư tử gầm to?"). Trả về { ve, hc, vai, dem } hoặc null.
const VI_SAO_RE = /^(?:vì sao|tại sao|tại làm sao|tại vì sao|vì đâu|do đâu|vì lý do gì|lý do gì|vì cái gì|sao)(?:\s+(?:mà|lại))?\s+(.+)$/i
const HC_RE = /^(.+?)\s+((?:(?:mỗi|vào|trong|những|các|sau|trước)\s+)?(?:khi|lúc|buổi|ban|mùa|đêm|hằng ngày|mỗi ngày|mỗi sáng|mỗi tối|ngày (?:mưa|nắng|lạnh|nóng|đêm))(?:\s.*)?)$/i
export function docViSao(s, biet = () => false) {
  const m = String(s).trim().replace(/\?+\s*$/, '').match(VI_SAO_RE)
  if (!m) return null
  // "Sao Hỏa…", "sao không…", "sao vậy": không phải hỏi lý do của một việc.
  if (/^sao\s/i.test(s) && (/^\p{Lu}/u.test(m[1]) || /^(?:vậy|thế|rồi|không|hông|ko|nữa|chứ|đâu|kìa|ạ)(?:\s|$)/i.test(m[1]) || /\s(?:gì|nào|đâu|ai|mấy)$/i.test(m[1]))) return null
  let loi = m[1].trim(), hc = ''
  const h = loi.match(HC_RE)
  if (h && h[1].split(' ').length >= 2) { loi = h[1]; hc = h[2] }
  const dem = []
  loi = loi.replace(/(^|\s)(?<!(?:quay|trở|ở|đi|về|lùi|chạy|lặp|nhắc|lấy|dừng|đứng|ngồi|nằm)\s)lại(?=\s)/gi, (x, a) => { dem.push('lại'); return a }).replace(/\s+/g, ' ').trim()
  const v = ve(loi, biet)
  if (!v) return { ve: null }
  if (v.xp && /\s+được$/i.test(v.dt)) { v.dt = v.dt.replace(/\s+được$/i, ''); dem.push('được') } // "chim bay được" = "chim bay"
  for (const x of loi.split(' ')) if (TRUOC_DT.has(x.toLowerCase()) && !String(v.ct).split(' ').includes(x) && !String(v.dt).split(' ').includes(x)) dem.push(x)
  // Vai: vật = chủ thể; việc = động từ đầu của vị ngữ; cách = phần còn lại của vị ngữ.
  const vai = { hoi: 'lý do', vat: v.ct }
  if (v.qh === 'có' && v.xp) {
    const w = String(v.dt).split(' ')
    let i = 0; while (i < w.length - 1 && TRUOC_DT.has(w[i].toLowerCase())) i++
    const k = laDongTu(w, i)
    if (k) { vai.viec = w.slice(i, i + k).join(' '); if (w.length > i + k) vai.cach = w.slice(i + k).join(' ') } else vai.viec = w.slice(i).join(' ')
  } else vai.viec = `${v.qh} ${v.dt}`
  if (hc) vai.hc = hc
  return { ve: v, hc, vai, dem }
}
function ve(s, biet = () => false) {
  s = boCuoi(s)
  let m
  // Lời khuyên (chủ 24/12): "Trời mưa thì nên mang ô.", "Khi đói nên ăn cơm.", "Bị cảm không nên tắm nước lạnh."
  if ((m = s.match(/^(?:khi |lúc |nếu |mỗi khi )?(.+?)(?: thì)? (không )?nên (.+)$/i)) && !/(?:^|\s)là(?:\s|$)/i.test(m[1]))
    return { ct: m[1].replace(/^bị\s+/i, ''), qh: 'nên', dt: m[3], ...(m[2] ? { phu: true } : {}) }
  // Nguyên nhân: "Gà gáy vì trời sáng." = "Trời sáng gây ra gà gáy."
  if ((m = s.match(/^(.+?) (?:là )?(?:vì|bởi vì) (?!sao|thế|vậy)(.+)$/)) && !/(?:^|\s)(?:là|có|dùng để|gọi)(?:\s|$)|\s(?:các|những|Ba)$/i.test(m[1]) && !/(?:gây ra|tạo ra|nên)$/i.test(m[2])) return { ct: m[2], qh: 'gây ra', dt: m[1].replace(/^\p{Lu}(?=\p{Ll})/u, (c) => c.toLowerCase()) }
  if ((m = s.match(/^(.+?) không phải là (.+)$/i))) return { ct: m[1], qh: 'là', dt: bo(m[2]), phu: true }
  if ((m = s.match(/^(.+?) không (là|có|ở|biết) (.+)$/i))) {
    const qh = m[2].toLowerCase() === 'biết' ? 'có' : m[2].toLowerCase()
    return { ct: m[1], qh, dt: qh === 'có' ? soHoa(bo(m[3])) : bo(m[3]), phu: true }
  }
  if ((m = s.match(/^(.+?) không (\S+)$/i))) return { ct: m[1], qh: 'có', dt: m[2], phu: true, xp: true }
  // "Gà ri là một giống gà", "Hổ là một loài thú" → là gà / là thú (chủ 28/12).
  if ((m = s.match(/^(.+?) là (?:một |1 )?(?:giống|loài|loại) (?!người\b|vật\b)(.+)$/i))) return { ct: m[1], qh: 'là', dt: bo(m[2]) }
  if ((m = s.match(/^(.+?) là một (.+)$/i))) return { ct: m[1], qh: 'là một', dt: m[2] }
  if ((m = s.match(/^(.+?) của (.+?) là (.+)$/i))) return { ct: m[2], qh: m[1].toLowerCase(), dt: m[3] }
  if ((m = s.match(/^(.+?) gây ra (.+)$/i))) return { ct: m[1], qh: 'gây ra', dt: m[2] }
  if ((m = s.match(/^(.+?) có bộ phận (.+)$/i))) return { ct: m[1], qh: 'có bộ phận', dt: m[2] }
  if ((m = s.match(/^(.+?) (lớn hơn|nhỏ hơn|trước|sau|giống|trái với|dùng để) (.+)$/i)))
    return { ct: m[2].toLowerCase() === 'dùng để' ? m[1].replace(/\s+(?:thường |hay |chủ yếu )?được$/i, '') : m[1], qh: m[2].toLowerCase(), dt: m[3] }
  if ((m = s.match(/^(.+?) là (.+)$/i))) return { ct: m[1], qh: 'là', dt: bo(m[2]) }
  if ((m = s.match(/^(.+?) có (.+)$/i))) return { ct: m[1], qh: 'có', dt: soHoa(m[2]) }
  if ((m = s.match(/^(.+?) ở (.+)$/i))) return { ct: m[1], qh: 'ở', dt: m[2] }
  if ((m = s.match(/^(.+?) biết (.+)$/i))) return { ct: m[1], qh: 'có', dt: m[2], xp: true }
  // ---- Cấu trúc câu (chủ 24/12: "làm cả 5 loại") ----
  // Loại 2 – bị / được: "Chuột bị mèo bắt." = "Mèo bắt chuột."; "Cây được tưới nước." (không có người làm) giữ nguyên.
  if ((m = s.match(/^(.+?) (bị|được) (.+)$/i)) && m[1].split(' ').length <= 4 && !/(?:^|\s)(?:là|có|ở)(?:\s|$)/i.test(m[1])) {
    const r = m[3].split(' ')
    for (let j = 1; j <= Math.min(3, r.length - 1); j++) {
      const dt = laDongTu(r, j)
      if (dt && !r.slice(0, j).some((w) => MANH.has(w.toLowerCase()))) {
        const sau = r.slice(j + dt).join(' ')
        return { ct: r.slice(0, j).join(' '), qh: 'có', dt: `${r.slice(j, j + dt).join(' ')} ${thuong(m[1])}${sau ? ' ' + sau : ''}`, xp: true }
      }
    }
    if (laDongTu(r, 0)) return { ct: m[1], qh: 'có', dt: `${m[2].toLowerCase()} ${m[3]}`, xp: true }
  }
  // Trạng từ tần suất / thời gian trước động từ không đổi điều được nói (chủ 24/12): "Gấu thường ngủ đông" = gấu ngủ đông,
  // "Sư tử cũng ăn thịt", "Khủng long đã tuyệt chủng". Giữ "thỉnh thoảng / đôi khi / ít khi / sẽ / chỉ" (đổi nghĩa).
  const boTrang = (ds) => { let i = 0; while (i < ds.length - 1 && BO_TRANG.has(ds[i].toLowerCase())) i++; return ds.slice(i).join(' ') }
  // Loại 1 – câu có động từ: "Nam châm hút sắt." → [nam châm] hút sắt (không phải "nam châm hút" có "sắt").
  {
    const w = s.split(' ')
    // Tên đã biết đứng đầu, tiếp theo là động từ (hoặc trạng từ + động từ): tin nhất.
    for (let i = Math.min(w.length - 1, 5); i >= 1; i--) {
      if (!biet(w.slice(0, i).join(' '))) continue
      let j = i; while (j < w.length - 1 && TRUOC_DT.has(w[j].toLowerCase())) j++
      if (laDongTu(w, j)) return { ct: w.slice(0, i).join(' '), qh: 'có', dt: boTrang(w.slice(i)), xp: true }
      break
    }
    // Chưa biết tên: động từ mạnh đầu tiên, không có thì động từ yếu (con BÒ ăn cỏ / Rùa BÒ chậm).
    for (const bac of /["“”]/.test(s) ? [] : [MANH, YEU]) {
      for (let i = 1; i <= Math.min(4, w.length - 1); i++) {
        if (!laDongTu(w, i, bac) || (DAU_DANH.has(w[i - 1].toLowerCase()) && !(i === 1 && biet(w[0])))) continue
        let k = i; while (k > 1 && TRUOC_DT.has(w[k - 1].toLowerCase())) k--
        if (bac === YEU && w.slice(0, k).some((x) => MANH.has(x.toLowerCase()))) break
        return { ct: w.slice(0, k).join(' '), qh: 'có', dt: boTrang(w.slice(k)), xp: true, ngo: true }
      }
    }
  }
  // Loại 5 – mức độ: "Voi rất to." → voi có "to" (bỏ rất / khá / hơi…); so sánh "Voi to hơn ngựa (nhiều)."
  if ((m = s.match(/^(.+?) (to|lớn|bự|nhỏ|bé) hơn (.+?)(?: (?:nhiều|rất nhiều|một chút|chút|hẳn))?$/i)) && m[1].split(' ').length <= 4 && m[3].split(' ').length <= 4)
    return { ct: m[1], qh: /^(?:nhỏ|bé)$/i.test(m[2]) ? 'nhỏ hơn' : 'lớn hơn', dt: m[3] }
  if ((m = s.match(/^(.+?) (\S+) hơn (.+?)(?: (?:nhiều|rất nhiều|một chút|chút|hẳn))?$/i)) && m[1].split(' ').length <= 4 && m[3].split(' ').length <= 4 && !MANH.has(m[2].toLowerCase()))
    return { ct: m[1], qh: 'có', dt: `${m[2].toLowerCase()} hơn ${m[3]}`, xp: true }
  if ((m = s.match(/^(.+?) (?:rất|khá|hơi|cực kỳ|cực kì|vô cùng|siêu|thật|cũng) (\S+(?: \S+)?)(?: (?:lắm|quá))?$/i)) && m[1].split(' ').length <= 4 && !w0Dt(m[1]))
    return { ct: m[1], qh: 'có', dt: m[2], xp: true }
  // "X P." – chủ thể 1–3 từ và một từ tính chất / việc làm ("Chim bay.", "Đường ướt.").
  const w = s.split(' ')
  if (w.length >= 2 && w.length <= 5) {
    for (let i = w.length - 1; i >= 1; i--) if (biet(w.slice(0, i).join(' '))) return { ct: w.slice(0, i).join(' '), qh: 'có', dt: w.slice(i).join(' '), xp: true }
    if (w.length <= 4) return { ct: w.slice(0, -1).join(' '), qh: 'có', dt: w.at(-1), xp: true, ngo: true }
  }
  return null
}

export const MAU_DAY = [
  ['X là Y.', 'Chim sẻ là chim.'], ['X là một Y.', 'Hà Nội là một thành phố.'], ['X có Y.', 'Chim có cánh.'],
  ['X ở Y.', 'Huế ở Việt Nam.'], ['X không là / có / ở Y.', 'Cá voi không là cá.'],
  ['Q của X là Y.', 'Thủ đô của Pháp là Pa-ri.'], ['Nếu A thì B.', 'Nếu trời mưa thì đường ướt.'],
  ['A gây ra B.', 'Khói thuốc gây ra ung thư phổi.'], ['Năm N, sự việc.', 'Năm 1945, Việt Nam độc lập.'],
  ['X giống / trái với Y.', 'Nóng trái với lạnh.'], ['X P. (tính chất, việc làm một từ)', 'Chim bay.'],
  ['Cách [việc] X: các bước.', 'Cách chăm sóc cây: tưới nước, bón phân, nhổ cỏ.'], ['X còn gọi là Y.', 'Thành phố Hồ Chí Minh còn gọi là Sài Gòn.'],
]
export const MAU_HOI = [
  ['X là gì?', 'Cá voi là gì?'], ['X có phải là Y không?', 'Cá voi có phải là cá không?'],
  ['X có Y không?', 'Chim cánh cụt có bay không?'], ['Q của X là gì?', 'Thủ đô của Pháp là gì?'],
  ['X ở đâu?', 'Huế ở đâu?'], ['Vì sao …?', 'Vì sao sẻ có cánh?'], ['Nếu A thì sao?', 'Nếu cá không có vây thì sao?'],
  ['Cách [việc] X là gì?', 'Cách chăm sóc cây xoài là gì?'], ['X có mấy Y?', 'Gà có mấy chân?'], ['Con gì có N Y?', 'Con gì có 6 chân?'],
  ['X là Y, đúng không?', 'Rắn là bò sát, đúng chứ?'], ['Bạn có biết X không?', 'Bạn có biết cá voi không? / Bạn có biết mèo ăn gì không?'], ['X [làm gì] gì? / Con gì [làm gì]?', 'Cây trắc dùng để làm gì? / Con gì ăn chuột?'],
  ['Chào hỏi, trò chuyện', 'Xin chào! / Bạn khỏe không? / Bạn là ai? / Mấy giờ rồi?'],
]

// Phân tích một câu. Trả về { kieu, ... } hoặc { kieu: 'chua_hieu' } / { kieu: 'thieu_dau' }.
// Câu có từ hỏi / chữ hỏi cuối câu mà thiếu "?" (chủ 22/12: "gà là gì" từng bị ghi nhớ thành “gà là Gì”):
// không bao giờ là câu dạy. Viết lại bằng rutGon rồi hiểu lại; vẫn không hiểu thì là câu hỏi chưa hiểu.
const TU_HOI_RE = /(?:^|\s)(?:gì|j|chi|ai|đâu|nào|mấy|bao nhiêu|bao nhiu)(?:\s|[.!…]|$)(?!\s*(?:cũng|hết))(?<!(?:^|\s)(?:Ai|Chi|Đâu|Nào)\s(?=\p{Lu}))/iu
const DUOI_HOI_RE = /(?:^|\s)(?:không|hông|hôn|hem|khum|ko|k|hok|chưa|chứ|hả|hở|à|nhỉ|nhể|chăng|ư)(?:\s+(?:vậy|thế|ạ|ta|bạn|nha|nhé))?\s*[.!…]*\s*$/i
export function laCauHoi(cau, ve) {
  const s = chuan(cau)
  if (/\?\s*$/.test(s) || DUOI_HOI_RE.test(s)) return true
  if (!ve) return TU_HOI_RE.test(s)
  return [ve.ct, ve.dt].some((x) => x && TU_HOI_RE.test(String(x)))
}
export function phanTich(cau, biet) {
  const p = phanTich0(cau, biet)
  if ((p.kieu === 'day' || p.kieu === 'ten_khac') && laCauHoi(cau, p.ve || { ct: p.ct, dt: p.phu })) {
    const g = rutGon(cau).gon
    const p2 = g && !/\?$/.test(chuan(cau)) || g !== chuan(cau) ? phanTich0(g, biet) : null
    if (p2 && !['day', 'ten_khac', 'rong', 'thieu_dau'].includes(p2.kieu)) return { ...p2, cau: chuan(cau) }
    return { kieu: 'chua_hieu', cau: chuan(cau), hoi: true }
  }
  return p
}
function phanTich0(cau, biet) {
  const goc = chuan(cau)
  if (!goc) return { kieu: 'rong' }
  if (thieuDau(goc)) return { kieu: 'thieu_dau' }
  const hoi = /\?\s*$/.test(goc) || /\scó (?:mấy|bao nhiêu|bao nhiu) \S+(?: \S+){0,2}$/i.test(goc) || /[,\s](?:đúng|phải) (?:không|hông|ko|chứ)\s*$/i.test(goc)
  // Bỏ lời gọi và từ đệm lịch sự: "NOVA ơi, sẻ có bay không ạ?" = "Sẻ có bay không?"
  let s = goc.replace(/[?]+\s*$/, '').trim()
  const boGoi = s.replace(/^(?:nova|bạn|em|cậu) ơi,?\s+/i, '').replace(/^cho (?:mình|tôi|em) hỏi,?\s+/i, '')
  if (boGoi !== s) s = boGoi.replace(/^\p{Ll}/u, (c) => c.toUpperCase())
  // Hỏi xác nhận (chủ 21/12): "Rắn là bò sát, đúng chứ?", "Lớn trái với bé phải không?", "Cá voi là thú à?",
  // "Có phải rắn là bò sát không?" = hỏi câu khẳng định đó đúng hay sai.
  let xn = false, mx
  if (hoi) {
    if ((mx = s.match(/^(?:có )?(?:đúng|phải) là (.+?) (?:không|hông|ko|chứ|chưa)$/i)) || (mx = s.match(/^có phải (?!là )(.+?) (?:không|hông|ko)$/i))) { s = mx[1].replace(/^\p{Ll}/u, (c) => c.toUpperCase()); xn = true }
    else if ((mx = s.match(/^(.+?)[,\s]+(?:(?:có |thì )?(?:đúng|phải)(?: không| hông| ko| chứ| chưa| hả| hở| ha| hen| nhỉ| nhể| không nhỉ| ạ)|(?:có )?đúng|à|ạ à|hả|hở|chứ|ha|hen|nhỉ|nhể)$/i)) &&
      !/(?:^|\s)(?:gì|mấy|bao nhiêu|đâu|sao|ai|nào|không|hông|ko|chưa)$/i.test(mx[1]) && !/(?:^|\s)(?:gì|mấy|bao nhiêu|ở đâu|tại sao|vì sao|thế nào|như nào|ai|nào)(?:\s|$)/i.test(mx[1])) { s = mx[1].trim(); xn = true }
  }
  s = s.replace(/\s+(?:ạ|nhé|nha|nhỉ)(?=[.!]?$)/i, '').trim()
  if (hoi) s = s.replace(/\s+(?:vậy|thế|hả|hở)$/i, '').trim()
  let m
  // "Con gì có 6 chân?", "Kể tên con vật có 2 chân", "Những con nào có 4 chân?" (hỏi hay bảo đều được).
  if ((m = s.match(/^(?:hãy\s+)?(?:(?:kể tên|kể|liệt kê|nêu)(?:\s+(?:các|những|một số|vài|mấy))?(?:\s+(?:con vật|loài vật|động vật|con|loài|vật|hình))?(?:\s+nào)?|(?:những|các)?\s*(?:con vật|loài vật|động vật|con|loài|vật|hình)\s+(?:gì|nào))\s+(không\s+)?có\s+(.+?)(?:\s+(?:vậy|thế|nhỉ))?$/i))) {
    const d = docDem(m[2])
    if (d && (m[1] ? d.n == null : d.n != null)) return { kieu: 'tim_dem', n: m[1] ? 0 : d.n, dv: d.dv, cau: goc }
  }
  // Hỏi "có biết không" (chủ 21/12): "Bạn có biết cá voi không?", "Biết mèo ăn gì không?", "Bạn biết gì về Huế?",
  // "Cá voi, bạn biết không?" → co_biet { x }: NOVA tìm trong kiến thức, có thì nói "Mình biết" kèm đáp án.
  if (hoi) {
    const B = '(?:(?:bạn|nova|cậu|em|mày) )?(?:có )?(?:biết|rành|hiểu)'
    let mb
    if ((mb = s.match(new RegExp(`^(?:(?:bạn|nova|cậu|em|mày) )?(?:có )?(?:biết|rành|hiểu) (?:gì|những gì|chút gì|được gì) về (.+)$`, 'i'))) ||
        (mb = s.match(new RegExp(`^${B} (?:về |chuyện |là )?(.+?) (?:không|hông|ko|chưa|chứ)$`, 'i'))) ||
        (mb = s.match(/^(.+?),? (?:bạn|nova|cậu|em|mày) (?:có )?(?:biết|rành|hiểu)(?: không| hông| ko| chưa| chứ)?$/i)))
      if (!/^(?:bạn|nova|cậu|em|mày)$/i.test(mb[1].trim())) return { kieu: 'co_biet', x: mb[1].trim(), cau: goc }
  }
  if (hoi && xn) {
    const v = ve(s, biet)
    if (v) return { kieu: 'co_khong', ve: v, xac_nhan: true, cau: goc }
  }
  if (hoi) {
    { const p = docViSao(s, biet); if (p) return p.ve ? { ...p, kieu: 'vi_sao', cau: goc } : { kieu: 'chua_hieu', cau: goc } }
    if ((m = s.match(/^nếu (.+?) thì sao$/i))) { const v = ve(m[1], biet); return v ? { kieu: 'phan_thuc', ve: v, cau: goc } : { kieu: 'chua_hieu', cau: goc } }
    if ((m = s.match(/^(.+?) có (mấy|bao nhiêu|bao nhiu) (\S+(?: \S+){0,2})$/i))) return { kieu: 'dem', ct: m[1], dv: m[3].toLowerCase(), cau: goc }
    if ((m = s.match(/^(.+?) có (nhiều|ít) (.+?) hơn (.+?)(?: không| hông| ko| chứ)?$/i)) ) return { kieu: 'so_dem', a: m[1], b: m[4], dv: m[3].toLowerCase(), it: m[2].toLowerCase() === 'ít', cau: goc }
    if ((m = s.match(/^(.+?) có phải là (.+?) không$/i))) return { kieu: 'co_khong', ve: { ct: m[1], qh: 'là', dt: bo(m[2]) }, cau: goc }
    if ((m = s.match(/^cách (.+?) là gì$/i)) || (m = s.match(/^làm sao để (.+)$/i))) {
      const t = tachViec(m[1], biet)
      if (t) return { kieu: 'thuoc_tinh', ct: t.x, qh: 'cách ' + t.viec, cau: goc }
    }
    if ((m = s.match(/^(.+?) của (.+?) là gì$/i))) return { kieu: 'thuoc_tinh', ct: m[2], qh: m[1].toLowerCase(), cau: goc }
    if ((m = s.match(/^(.+?) là gì$/i))) return { kieu: 'la_gi', ct: m[1], cau: goc }
    if ((m = s.match(/^(.+?) ở đâu$/i))) return { kieu: 'o_dau', ct: m[1], cau: goc }
    if ((m = s.match(/^(.+?) (lớn hơn|nhỏ hơn|trước|sau|giống|trái với) (.+?) không$/i)))
      return { kieu: 'co_khong', ve: { ct: m[1], qh: m[2].toLowerCase(), dt: m[3] }, cau: goc }
    if ((m = s.match(/^(.+?) có (?:biết )?(.+?) không$/i))) return { kieu: 'co_khong', ve: { ct: m[1], qh: 'có', dt: soHoa(m[2]) }, cau: goc }
    if ((m = s.match(/^(.+?) ở (.+?) không$/i))) return { kieu: 'co_khong', ve: { ct: m[1], qh: 'ở', dt: m[2] }, cau: goc }
    if ((m = s.match(/^(.+?) là (.+?) không$/i))) return { kieu: 'co_khong', ve: { ct: m[1], qh: 'là', dt: bo(m[2]) }, cau: goc }
    return { kieu: 'chua_hieu', cau: goc, hoi: true }
  }
  if ((m = s.match(/^(.+?) còn gọi là (.+)$/i))) return { kieu: 'ten_khac', chinh: m[1], phu: boCuoi(m[2]), cau: goc }
  if ((m = s.match(/^cách (.+?)\s*:\s*(.+)$/i))) {
    const t = tachViec(m[1], biet)
    return t ? { kieu: 'day', ve: { ct: t.x, qh: 'cách ' + t.viec, dt: boCuoi(m[2]) }, loai: 'phuong_phap', cau: goc } : { kieu: 'chua_hieu', cau: goc, viec: true }
  }
  if ((m = s.match(/^(?:nếu|khi|lúc|hễ|mỗi khi|mỗi lần) (.+?),? thì (?!(?:không )?nên )(.+)$/i))) {
    const a = ve(m[1], biet), b = ve(m[2], biet)
    if (a && b) return { kieu: 'day', ve: b, dk: [a], loai: 'quy_luat', cau: goc }
    return { kieu: 'chua_hieu', cau: goc }
  }
  if ((m = s.match(/^năm (\d{1,4}),? (.+)$/i))) {
    const v = ve(m[2], biet); return v ? { kieu: 'day', ve: v, tg: Number(m[1]), loai: 'su_kien', cau: goc } : { kieu: 'chua_hieu', cau: goc }
  }
  // Loại 4 – trạng ngữ đầu câu (chủ 24/12): "Buổi sáng, gà gáy." → gà "gáy buổi sáng"; "Ở biển, cá heo bơi." → cá heo "bơi ở biển".
  if ((m = s.match(/^((?:vào|về|trong|tại|lúc|mỗi|ban|buổi|mùa|ngày|đêm|sáng|tối|chiều|trưa|ở|hằng|hàng|khi) [^,]{1,30}),\s*(.+)$/i))) {
    const v2 = ve(m[2], biet)
    if (v2) return { kieu: 'day', ve: { ...v2, ...(v2.qh === 'có' ? { dt: `${v2.dt} ${m[1].toLowerCase()}` } : { tn: m[1].toLowerCase() }), ctDau: true }, loai: 'khai_niem', cau: goc }
  }
  // Loại 3 – câu ghép: tách thành nhiều câu đơn (them: các vế sau).
  { const g = tachGhep(s, biet); if (g) return { kieu: 'day', ve: { ...g[0], ctDau: true }, them: g.slice(1).map((x) => ({ ...x, ctDau: false })), loai: 'khai_niem', cau: goc } }
  const v = ve(s, biet)
  // Chủ thể đứng đầu câu: chữ hoa đầu câu chưa chắc là tên riêng (ctDau).
  if (v) return { kieu: 'day', ve: { ...v, ctDau: !/ của /i.test(s) }, loai: 'khai_niem', cau: goc }
  return { kieu: 'chua_hieu', cau: goc }
}

// Câu ghép → các bộ ba (≥ 2) hoặc null.
//   "Sư tử và hổ là thú." → sư tử là thú + hổ là thú;   "Mèo có đuôi và (có) râu." → mèo có đuôi + mèo có râu;
//   "Voi to nhưng hiền." → voi to + voi hiền (vế sau mượn chủ ngữ vế trước);   "A, còn B …" / "A nhưng B …" có chủ ngữ riêng thì tách riêng.
const coQh = (x) => /(?:^|\s)(?:là|có|ở|không|của|gây ra|dùng để|nên|vì)(?:\s|$)/i.test(x)
function tachGhep(s, biet) {
  let m
  if ((m = s.match(/^(.{1,30}?) và (.{1,30}?) (là|là một|có|ở|thuộc) (.+)$/i)) && !coQh(m[1]) && !coQh(m[2]) && m[1].split(' ').length <= 4 && m[2].split(' ').length <= 4) {
    const a = ve(`${m[1]} ${m[3]} ${m[4]}`, biet), b = ve(`${m[2]} ${m[3]} ${m[4]}`, biet)
    if (a && b) return [a, b]
  }
  if ((m = s.match(/^(.+?) (có|ở) (.+?),? và (?:(?:cũng )?\2 )?(.+)$/i)) && !coQh(m[1]) && m[3].split(' ').length <= 4 && m[4].split(' ').length <= 4 && !coQh(m[3]) && !coQh(m[4])) {
    const b4 = /^màu /i.test(m[3]) && !/^màu /i.test(m[4]) && !/\s/.test(m[4]) ? 'màu ' + m[4] : m[4]
    const a = ve(`${m[1]} ${m[2]} ${m[3]}`, biet), b = ve(`${m[1]} ${m[2]} ${b4}`, biet)
    if (a && b && !a.xp) return [a, b]
  }
  if ((m = s.match(/^(.+?)(?:,? (?:nhưng mà|nhưng|và)|, còn)(?: lại| thì| cũng| vẫn)? (.+)$/i)) && !/(?:^|\s)của(?:\s|$)|\s(?:để|là|với|bằng|của)$/i.test(m[1])) {
    const a = ve(m[1], biet)
    if (!a || !a.ct) return null
    const r = m[2].split(' ')
    // Vế sau có chủ ngữ riêng (tên đã biết đứng đầu, hoặc có quan hệ là / có / ở…) → câu riêng; không thì mượn chủ ngữ vế trước.
    const rieng = coQh(m[2]) || /, còn /i.test(s) || (r.length >= 2 && r.some((_, i) => i >= 1 && biet(r.slice(0, i).join(' '))))
    const b = rieng ? ve(m[2], biet) : r.length <= 3 && a.qh === 'có' ? ve(`${a.ct} ${m[2]}`, biet) : null
    if (b && b.ct) return [a, b]
  }
  return null
}

// "chăm sóc cây xoài" → { viec: 'chăm sóc', x: 'cây xoài' }: phần cuối dài nhất là khái niệm đã biết.
function tachViec(cum, biet = () => false) {
  const w = chuan(cum).split(' ')
  for (let i = 1; i < w.length; i++) if (biet(w.slice(i).join(' '))) return { viec: w.slice(0, i).join(' ').toLowerCase(), x: w.slice(i).join(' ') }
  return null
}

// Gợi ý mẫu gần nhất cho câu chưa hiểu (đếm từ khung trùng).
export function goiY(cau, hoi) {
  const ds = hoi ? MAU_HOI : MAU_DAY
  const tu = new Set(chuan(cau).toLowerCase().split(/[\s?.,]+/))
  let tot = ds[0], diem = -1
  for (const m of ds) {
    const d = m[0].toLowerCase().split(/[\s?./]+/).filter((w) => w.length > 1 && w === w.toLowerCase() && tu.has(w)).length
    if (d > diem) { diem = d; tot = m }
  }
  return tot
}

// Hàm đổi khóa → tên, kèm biết tên nào là vị ngữ (động từ / tính từ: "chim bay", không phải "chim có bay").
export const tenFn = (D) => Object.assign((k) => D.ten(k), { viNgu: (k) => (D.laViNgu ? D.laViNgu(k) : false) })

// Bộ ba → câu tiếng Việt (để hiện và để giải thích).
export function cauCua(t, T = (x) => x) {
  const X = T(t.ct), Y = T(t.dt), q = t.qh, kh = t.phu ? 'không ' : ''
  if (q === 'có') return T.viNgu && T.viNgu(t.dt) ? `${X} ${kh}${Y}` : `${X} ${kh}có ${Y}`
  if ((q === 'là' || q === 'là một') && kh) return `${X} không phải là ${Y}`
  if (QH_CHUAN.has(q)) return `${X} ${kh}${q} ${Y}`
  if (q.startsWith('cách ')) return `${hoa(q)} ${X}${kh ? ' không phải là' : ':'} ${Y}`
  return `${hoa(q)} của ${X} ${kh}là ${Y}`
}
// Bộ ba → câu hỏi có / không.
export function cauHoi(t, T = (x) => x) {
  const X = hoa(T(t.ct)), Y = T(t.dt)
  if (t.qh === 'có') return `${X} có ${Y} không?`
  if (t.qh === 'là' || t.qh === 'là một') return `${X} có phải là ${Y} không?`
  if (t.qh === 'ở') return `${X} có ở ${Y} không?`
  if (t.qh.startsWith('cách ')) return `${hoa(t.qh)} ${T(t.ct)} có phải là: ${Y} không?`
  return `${hoa(cauCua(t, T))} không?`
}
export const hoa = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s)
