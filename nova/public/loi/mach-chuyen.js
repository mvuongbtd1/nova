// NOVA – SỔ MẠCH CHUYỆN (chủ 23/12: "làm thế nào cho nova hiểu xuyên suốt 1 cuộc trò chuyện").
import { NAO_RE, GI_RE } from './giong.js'
// Sổ giữ vài lượt hỏi gần nhất: vật đang nói tới (một hay hai vật), câu hỏi đã hiểu, danh sách vừa trả lời, lý do.
// Câu mới thiếu ý thì tra sổ để hiểu:
//   1. đại từ ở mọi chỗ: nó, con đó, cái đó, chúng nó, "con mèo đó"…; "con kia" = vật còn lại.
//   2. câu thiếu tên vật: "vậy mấy chân?" → "Gà có mấy chân?".
//   3. câu đổi điều hỏi: "còn cánh?" → "Gà có mấy cánh?" (còn + tên vật đã biết thì đổi vật: "còn vịt?").
//   4. nhắc danh sách vừa trả lời: "quả thứ hai", "cái đầu tiên", "trong đó con nào …", "cả hai / tất cả …".
//   5. hỏi lại câu trả lời: "tại sao?", "sao biết?", "chắc không?" → lý do của câu trả lời vừa rồi.
//   6. câu dạy có "nó": "Nó 3 tuổi." → hỏi lại "Ý bạn là: Mi-lu 3 tuổi?" rồi mới nhớ.
// Không chắc (hai vật mà hỏi "nó") thì hỏi lại "Bạn hỏi về gà hay vịt?". Tệp này không đụng tới bộ não: chỉ viết lại câu.
import { chuan } from './ngon-ngu.js'

export const SO_LUOT = 10, HAN_PHUT = 30
const hoaDau = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const ESC = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const bo = (s) => chuan(String(s || '')).replace(/[?!.…]+\s*$/, '').replace(/\s+/g, ' ').trim()

export function soMoi() { return { luc: Date.now(), luot: [] } }
// Sổ còn dùng được: lượt cuối chưa quá HAN_PHUT phút.
export function conHan(so, bay = Date.now()) { return !!so && so.luot?.length > 0 && bay - so.luc < HAN_PHUT * 60000 }
const cuoi = (so) => (so && so.luot.length ? so.luot[so.luot.length - 1] : null)

// Ghi một lượt: hoi = câu hỏi đã hiểu (câu chuẩn), cts = vật được hỏi (1 hay 2), ds = danh sách trong câu trả lời, ly = lý do, chu = câu trả lời.
export function ghiLuot(so, luot) {
  if (!so) return
  const l = { hoi: luot.hoi || '', cts: (luot.cts || []).filter(Boolean).map(String), ds: (luot.ds || []).filter(Boolean).map(String), ly: (luot.ly || []).slice(0, 12), chu: String(luot.chu || '').slice(0, 600), tt: luot.tt || null, day: !!luot.day }
  if (!l.cts.length && !l.ds.length && !l.ly.length) return
  so.luot.push(l); if (so.luot.length > SO_LUOT) so.luot.splice(0, so.luot.length - SO_LUOT)
  so.luc = Date.now()
}
// Vật đang nói tới (lượt gần nhất có vật).
function vatGan(so) { for (let i = so.luot.length - 1; i >= 0; i--) if (so.luot[i].cts.length) return so.luot[i]; return null }
// Hai vật khác nhau gần nhất (lượt có hai vật, hoặc hai lượt gần nhất).
function haiGan(so) {
  const ds = []
  for (let i = so.luot.length - 1; i >= Math.max(0, so.luot.length - 4) && ds.length < 2; i--) for (const c of so.luot[i].cts) if (!ds.some((x) => x.toLowerCase() === c.toLowerCase())) ds.push(c)
  return ds.length >= 2 ? ds.slice(0, 2) : null
}
function dsGan(so) { for (let i = so.luot.length - 1; i >= Math.max(0, so.luot.length - 3); i--) if (so.luot[i].ds.length) return so.luot[i]; return null }

const DAI = '(?:chúng nó|tụi nó|bọn nó|con đó|con này|con ấy|cái đó|cái này|cái ấy|thứ đó|thứ này|quả đó|quả này|trái đó|cây đó|cây này|chỗ đó|nơi đó|ông ấy|bà ấy|anh ấy|chị ấy|cô ấy|nó)'
const RE_DAI = new RegExp(`(^|\\s)${DAI}(?=\\s|$|[?.,!])`, 'i')
const RE_DAI_G = new RegExp(`(^|\\s)${DAI}(?=\\s|$|[?.,!])`, 'gi')
const RE_KIA = /(^|\s)(?:con|cái|quả|cây|thứ) kia(?=\s|$|[?.,!])/i
const NHIEU = /^(?:cả hai(?: con| cái| quả| cây)?|hai (?:con|cái|quả|cây|thứ) (?:đó|này|ấy)|cả ba|tất cả(?: (?:các|những) (?:con|cái|quả|cây|thứ) (?:đó|này|ấy))?|(?:mấy|những|các) (?:con|cái|quả|cây|thứ|loài) (?:đó|này|ấy|kia)|chúng nó|tụi nó|bọn nó)\s+(.+)$/i
const THU = { 'nhất': 0, 'đầu tiên': 0, 'đầu': 0, 'một': 0, '1': 0, 'hai': 1, '2': 1, 'ba': 2, '3': 2, 'bốn': 3, 'tư': 3, '4': 3, 'năm': 4, '5': 4, 'sáu': 5, '6': 5, 'bảy': 6, '7': 6, 'tám': 7, '8': 7, 'chín': 8, '9': 8, 'mười': 9, '10': 9 }
const RE_THU = /(^|\s)(?:(?:con|cái|quả|trái|cây|thứ|món|loài|hoa|tên|chỗ|nơi)\s+)?(?:thứ\s+(nhất|hai|ba|bốn|tư|năm|sáu|bảy|tám|chín|mười|[1-9]|10)|(đầu tiên)|(cuối cùng|sau cùng|cuối))(?=\s|$|[?.,!])/i
const TRONG = /^(?:trong (?:đó|số đó|mấy (?:con|cái|quả|cây|thứ|loài) (?:đó|này|ấy)|những (?:con|cái|quả|cây|thứ|loài) (?:đó|này|ấy))|(?:mấy|những) (?:con|cái|quả|cây|thứ|loài) (?:đó|này|ấy)),?\s+(?:thì\s+)?(?:(con|cái|quả|trái|cây|thứ|loài)\s+)?(?:nào|gì)\s+(.+)$/i
const HOI_LAI = /^(?:(?:vậy|thế|ủa|ơ)\s+)?(?:tại sao|vì sao|sao vậy|sao thế|sao|vì đâu|do đâu|lý do|lý do là gì|sao bạn biết|sao biết|làm sao bạn biết|bạn chắc không|bạn chắc chứ|chắc không|chắc chưa|chắc chứ|có chắc không|thật không|thật hả|thật à|thiệt hông|thiệt không|thật vậy hả|thật vậy sao|đúng không|nguồn đâu|ai nói vậy|ai dạy bạn)(?:\s+(?:vậy|thế|ta|bạn|nova|hả|à|ạ|chứ|nhỉ))*$/i
// Câu cụt bắt đầu bằng điều hỏi (thiếu tên vật).
const CUT = /^(?:(?:vậy|thế|còn|vậy còn|thế còn|vậy thì|thế thì|rồi)\s+)?(?:thì\s+)?((?:có|là|ở|sống|nằm|mấy|bao nhiêu|màu|vị|dùng|ăn|bay|biết|thuộc|giống|khác|lớn|nhỏ|nặng|cao|dài|khoảng|chừng|cỡ|tầm|cân nặng|tuổi thọ|chiều dài|chiều cao|tốc độ|chạy|thích|cần|làm)(?:\s.*|$))$/i
const CON = /^(?:còn|thế còn|vậy còn|với lại|rồi còn)\s+(.+?)(?:\s+thì sao|\s+thì thế nào|\s+thì sao nhỉ|\s+thì|\s+nữa|\s+thì có không)?$/i

// Xem câu cau có cần tra sổ không. o = { biet(ten), coVat(ten): tên là vật có điều đã biết (có "là …"), laHoi(cau) }.
// Trả về: null | { cau, cach } (câu đã viết lại) | { ly: lượt } | { nhieu: [câu…], cach } | { loc: { ds, vi_ngu, loai } } | { hoiLai: [câu…] } | { day: câu }.
export function theoMach(cau, so, o) {
  if (!conHan(so)) return null
  let s = bo(cau); if (!s || s.length > 120) return null
  const l = cuoi(so), v = vatGan(so)
  const hoi = o.laHoi(cau)
  // 5. Hỏi lại câu trả lời vừa rồi.
  if (HOI_LAI.test(s) && l && !l.day) return { ly: l }
  // Bỏ chữ mở đầu ("vậy nó…", "thế còn…" giữ "còn" cho luật 3).
  const s0 = s
  s = s.replace(/^(?:vậy|thế|ủa|ơ|à|rồi|vậy thì|thế thì)\s+(?:thì\s+)?(?!còn\s)/i, '')
  if (!s) s = s0
  // 4. Danh sách vừa trả lời.
  const d = dsGan(so)
  if (d && hoi) {
    const m = s.match(RE_THU)
    if (m) {
      const i = m[4] ? d.ds.length - 1 : m[3] ? 0 : THU[m[2].toLowerCase()]
      if (i != null && i < d.ds.length) {
        const moi = s.slice(0, m.index) + m[1] + d.ds[i] + s.slice(m.index + m[0].length)
        return { cau: hoaDau(moi.trim()) + '?', cach: `“${m[0].trim()}” là ${d.ds[i]}` }
      }
    }
    const t = s.match(TRONG)
    if (t) return { loc: { ds: d.ds.slice(0, 10), vi_ngu: t[2], loai: t[1] || '' } }
  }
  // Hai vật vừa nói (chủ 24/12): "con nào to hơn?" → "con nào to hơn, hổ hay sư tử?"; "hai con đó giống nhau không?" → liên quan.
  const hai = haiGan(so)
  if (hai && hoi) {
    const ch = s.match(/^(?:vậy |thế )?(?:con|cái|loài|thứ|quả|cây|ai)\s+nào\s+(.+?\s+hơn)$/i)
    if (ch) return { cau: hoaDau(`${ch[1].includes(' hơn') ? 'con nào ' + ch[1] : ch[1]}, ${hai[0]} hay ${hai[1]}`) + '?', cach: `so ${hai[0]} và ${hai[1]} vừa nói` }
    if (/^(?:hai|cả hai|2)\s+(?:con|cái|thứ|loài|quả|cây)?\s*(?:đó|này|ấy|kia)?\s*(?:có\s+)?(?:giống|khác|liên quan|giống nhau|khác nhau)/i.test(s) || /^(?:chúng|chúng nó|tụi nó|bọn nó)\s+(?:có\s+)?(?:giống|khác|liên quan)/i.test(s))
      return { cau: `${hoaDau(hai[0])} và ${hai[1]} liên quan thế nào?`, cach: `“hai con đó” là ${hai[0]} và ${hai[1]}` }
  }
  // "cả hai / tất cả / mấy con đó …": hỏi từng vật.
  const nh = s.match(NHIEU)
  if (nh && hoi) {
    const ds = v && v.cts.length > 1 ? v.cts : d ? d.ds.slice(0, 6) : v ? v.cts : []
    if (ds.length > 1) return { nhieu: ds.map((x) => hoaDau(`${x} ${nh[1]}`) + '?'), cach: `“${s.slice(0, s.length - nh[1].length).trim()}” là ${ds.join(', ')}` }
  }
  if (!v) return null
  const ct = v.cts[0]
  // 1. Đại từ. Hai vật mà nói "nó" → hỏi lại; "con kia" = vật còn lại.
  if (RE_KIA.test(s) && v.cts.length === 2 && hoi) {
    const kia = v.cts[1]
    return { cau: hoaDau(s.replace(RE_KIA, (_, a) => a + kia)) + '?', cach: `“con kia” là ${kia}` }
  }
  if (RE_DAI.test(s)) {
    if (!hoi) {
      // 6. Câu dạy có "nó": hỏi lại trước khi nhớ.
      if (v.cts.length !== 1) return null
      return { day: hoaDau(s.replace(RE_DAI_G, (_, a) => a + ct)) + '.' }
    }
    if (v.cts.length > 1) return { hoiLai: v.cts.map((x) => hoaDau(s.replace(RE_DAI_G, (_, a) => a + x)) + '?') }
    return { cau: hoaDau(s.replace(RE_DAI_G, (_, a) => a + ct)) + '?', cach: `“nó” là ${ct}` }
  }
  if (!hoi) return null
  // "con mèo đó ăn gì": bỏ chữ chỉ ("đó", "này", "ấy") sau tên đã biết.
  const chi = s.match(/^((?:con|cái|quả|trái|cây)\s+)?(.+?)\s+(?:đó|này|ấy|kia)(?=\s)(.*)$/i)
  if (chi && o.biet(chi[2])) return { cau: hoaDau(`${chi[1] || ''}${chi[2]}${chi[3]}`.trim()) + '?', cach: `bỏ chữ chỉ “${s.match(/\s(đó|này|ấy|kia)\s/)?.[1] || 'đó'}”` }
  // 3. "còn X?": X là vật đã biết → đổi vật; không thì đổi điều hỏi.
  const c = s.match(CON)
  if (c && l && l.hoi) {
    const x = c[1].trim()
    if (/\s(?:có|là|ở)\s/.test(' ' + x + ' ')) return null
    const lh = bo(l.hoi), ctl = (l.cts[0] || ct)
    if (o.coVat(x)) {
      const i = lh.toLowerCase().indexOf(ctl.toLowerCase())
      if (i >= 0 && x.toLowerCase() !== ctl.toLowerCase()) return { cau: hoaDau(lh.slice(0, i) + x + lh.slice(i + ctl.length)) + '?', cach: `hỏi như câu trước, đổi ${ctl} thành ${x}` }
      return null
    }
    const re = (t) => new RegExp('^' + ESC(ctl) + t + '$', 'i')
    let m2
    if ((m2 = lh.match(re(' có mấy (.+)')))) return { cau: hoaDau(`${ctl} có mấy ${x}`) + '?', cach: `hỏi tiếp về ${ctl}` }
    if ((m2 = lh.match(re(' có (.+) không')))) return { cau: hoaDau(`${ctl} có ${x} không`) + '?', cach: `hỏi tiếp về ${ctl}` }
    if ((m2 = lh.match(re(' (?:có )?(.+?) gì')))) return { cau: hoaDau(`${ctl} ${/^(?:có|là|ở|dùng)\s/.test(x) ? x : 'có ' + x} gì`) + '?', cach: `hỏi tiếp về ${ctl}` }
    if ((m2 = lh.match(new RegExp('^(.+) của ' + ESC(ctl) + ' là gì$', 'i')))) return { cau: hoaDau(`${x} của ${ctl} là gì`) + '?', cach: `hỏi tiếp về ${ctl}` }
    return { cau: hoaDau(`${ctl} có ${x} không`) + '?', cach: `hỏi tiếp về ${ctl}` }
  }
  // 2. Câu cụt thiếu tên vật: "vậy mấy chân?", "có bay không?", "màu gì?".
  // Câu tự đủ ý (chủ 28/12): "có những giống gà nào", "gà nào có chân to", "con gà có da đen là gà gì".
  if (/^có\s+(?:những|các)\s/i.test(s) || NAO_RE.test(s) || GI_RE.test(s)) return null
  // Câu hỏi chung về một việc ("Ăn nhiều đường có tốt không?", "Thức khuya có hại không?"): không ghép vật vừa nói (chủ 28/12).
  if (/\s(?:có\s+)?(?:tốt|hại|nên|lợi|sao|được)\s+(?:không|ko|hông|chứ)\s*$|\scó\s+(?:tốt|hại|nên|lợi)(?:\s|$)/i.test(' ' + s)) return null
  const k = s.match(CUT)
  if (k) {
    const dau = k[1].split(' ')[0]
    // Câu đã có tên vật ở đầu thì thôi ("ăn gì" thì không, "có" + tên đã biết thì không).
    // "Chạy là gì", "Nóng trái với gì": chữ đầu là tên đã biết và theo sau là chữ khung → câu đủ ý (chủ 23/12).
    const tu = k[1].split(' ')
    if (o.biet(tu[0]) && /^(?:là|trái|gây|dùng|giống|khác)$/i.test(tu[1] || '') && !/^(?:có|là|ở|mấy|bao|màu|vị|dùng)$/i.test(dau)) return null
    // "Màu của máu là gì?": đã có "của <tên đã biết>" thì câu đủ ý, không ghép vật của câu trước (chủ 23/12: "chợ màu của máu").
    { const cu = k[1].match(/\scủa\s+(.+?)(?:\s+(?:là|có|ở)\s.*)?$/i); if (cu && (o.biet(cu[1]) || o.biet(cu[1].split(' ').slice(0, 2).join(' ')) || o.biet(cu[1].split(' ')[0]))) return null }
    if (!o.biet(k[1].split(' ').slice(0, 2).join(' ')) || /^(?:có|là|ở|mấy|bao|màu|vị|dùng)$/i.test(dau)) {
      if (v.cts.length > 1) return { hoiLai: v.cts.map((x) => hoaDau(`${x} ${k[1]}`) + '?') }
      return { cau: hoaDau(`${ct} ${k[1]}`) + '?', cach: `hỏi tiếp về ${ct}` }
    }
  }
  return null
}
// Trả lời "tại sao / chắc không" bằng lý do của lượt vừa rồi.
export function traLy(l) {
  const ly = (l.ly || []).filter((x) => !/gửi câu hỏi này cho thầy|gửi câu này cho thầy/.test(x))
  const dau = l.hoi ? `Về câu “${l.hoi}”: ` : ''
  if (/^Mình chưa (?:biết|hiểu)/.test(l.chu)) return { chu: dau + 'mình chưa biết nên chưa có lý do. Bạn dạy mình nhé.', tt: 'chua_biet' }
  if (!ly.length) return { chu: dau + `mình trả lời theo điều đã học: ${l.chu.replace(/\s*\([^)]*\)/g, '')}`, tt: l.tt }
  const chac = l.tt === 'da_xac_minh' ? 'Điều này đã xác minh.' : l.tt === 'chua_chac' ? 'Điều này mình chưa chắc lắm.' : ''
  return { chu: `${dau}vì\n${ly.slice(0, 6).map((x) => (/^[•\-]/.test(x) ? x : '• ' + x)).join('\n')}${chac ? '\n' + chac : ''}`, tt: l.tt }
}
