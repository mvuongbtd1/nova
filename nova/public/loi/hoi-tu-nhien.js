// NOVA – hiểu câu hỏi nói tự nhiên (chủ 22/12: "muốn nova hiểu câu hỏi của mình", chọn 1+2+3+4).
// (2) chuanHoi: nhiều cách hỏi cùng một ý → rút về khuôn chuẩn NOVA đã hiểu ("nằm chỗ nào" → "ở đâu", "bao nhiêu cái chân" → "mấy chân"…).
// (3) traLoiTuNhien: kiểu hỏi mới – so sánh hai vật, nhiều / ít … nhất. ("kể tên vài loài chim" được chuanHoi đổi thành "những gì là chim?".)
import { bietVe } from './suy-luan.js'
import { tenFn } from './ngon-ngu.js'
import { tv } from './kho.js'

const HOI = /\?|(?:^|\s)(?:gì|chi|nào|đâu|mấy|bao nhiêu|không|hông|hem|ko|sao|chưa|hả|hở|kể|liệt kê|nêu)(?=\s|$|[?.!,])/i
// Chữ đệm cuối câu hỏi (giữ "không" vì là câu hỏi có/không).
const DEM_CUOI = /\s+(?:vậy ta|vậy hả|vậy nhỉ|thế nhỉ|vậy à|thế à|vậy|thế|ta|hả|hở|à|ạ|nhỉ|nha|nhé|đó|đấy|ha|hen|hông ta)\s*$/i
const LOAI = '(?:loài|loại|con|cái|thứ|món|giống|kiểu)'

export function chuanHoi(cau) {
  const s0 = String(cau || '').trim()
  if (!s0 || !HOI.test(s0) || s0.length > 160) return s0
  const hoi = /\?\s*$/.test(s0)
  let s = s0.replace(/[?!.]+\s*$/, '').trim()
  // Lời mở đầu không mang nghĩa.
  s = s.replace(/^(?:(?:nova|bạn|em|cậu|anh|chị)\s+ơi,?\s+)/i, '').replace(/^cho\s+(?:mình|tôi|em|tui|tớ)?\s*hỏi(?:\s+chút|\s+xíu)?,?\s+/i, '')
    .replace(/^(?:mình|tôi|em|tui)\s+(?:muốn|hỏi)\s+(?:hỏi\s+)?/i, '')
  for (let i = 0; i < 3; i++) s = s.replace(DEM_CUOI, '')
  // Phương ngữ / gõ tắt: "chi" = "gì", "hông / hem / ko / k" = "không".
  s = s.replace(/(^|\s)(?:cái|làm|con)\s+chi(?=\s|$)/gi, (m, a) => m.replace(/chi$/i, 'gì')).replace(/\s+chi$/i, ' gì')
    .replace(/\s+(?:hông|hem|hok|ko|k|khum)$/i, ' không')
  // "là gì": nghĩa là gì, có nghĩa là gì, là sao, là cái gì vậy.
  s = s.replace(/\s+(?:có\s+)?nghĩa\s+là\s+(?:gì|sao)$/i, ' là gì').replace(/\s+(?:là\s+sao|là\s+thế\s+nào|là\s+như\s+thế\s+nào)$/i, ' là gì')
  // "ở đâu": nằm chỗ nào, ở nơi nào, nằm ở đâu, chỗ nào.
  s = s.replace(/\s+(?:nằm|ở)\s+(?:ở\s+)?(?:chỗ|nơi|vùng|khu vực)\s+nào$/i, ' ở đâu').replace(/\s+nằm\s+ở\s+đâu$/i, ' ở đâu')
  // "X thì có / là / ở …" → bỏ "thì".
  s = s.replace(/\s+thì\s+(?=(?:có|là|ở|dùng|sống|ăn|không)\s)/i, ' ')
  // Đếm: "bao nhiêu cái chân", "mấy cái chân", "mấy con mắt" → "mấy chân"; "X bao nhiêu chân" (thiếu "có") → "X có mấy chân".
  s = s.replace(/\b(?:bao\s+nhiêu|mấy)\s+(?:cái|con|chiếc|đôi\s+)?\s*(?=\p{L})/giu, 'mấy ').replace(/\s{2,}/g, ' ')
  s = s.replace(/^(.+?)\s+(?!có\s)(mấy\s+\p{L}+)$/iu, (m, a, b) => /\s(?:có|là|ở)$/i.test(a) ? m : `${a} có ${b}`)
  // Sống dưới nước (chủ 22/12): "sống dưới nước", "sống trong nước", "ở trong nước" → "ở dưới nước".
  s = s.replace(/(^|\s)(?:sống|ở|bơi)\s+(?:ở\s+)?(?:dưới|trong)\s+nước(?=\s|$)/gi, '$1ở dưới nước')
  // Kiến thức đợt 2 (chủ 23/12): nơi làm việc, chất liệu, công cụ, đặc sản, họ hàng ("em gái của bố gọi là gì").
  s = s.replace(/^(.+?)\s+làm\s+việc\s+(?:ở\s+)?(?:đâu|chỗ nào|nơi nào)$/i, 'nơi làm việc của $1 là gì')
    .replace(/^(?!(?:cái|thứ|đồ|vật)\s+(?:gì|nào)\s)(.+?)\s+(?:được\s+)?làm\s+(?:bằng|từ)\s+(?:chất\s+liệu\s+)?(?:gì|cái gì|chất gì)$/i, 'chất liệu của $1 là gì')
    .replace(/^(.+?)\s+(?:dùng|cần)\s+(?:công\s+cụ|dụng\s+cụ|đồ\s+nghề)\s+gì$/i, 'công cụ của $1 là gì')
    .replace(/^(.+?)\s+(?:làm\s+(?:nghề|công\s+việc)\s+gì|làm\s+gì)$/i, (m, a) => /^(?:con|cái|chiếc)\s|dùng để$/i.test(a) ? m : `công việc của ${a} là gì`)
    .replace(/^(.+?)\s+có\s+(?:món\s+)?đặc\s+sản\s+gì$/i, 'đặc sản của $1 là gì')
    .replace(/^((?:anh|chị|em)\s+(?:trai|gái)\s+của\s+(?:bố|mẹ|ba|má))\s+(?:gọi\s+là|là)\s+(?:gì|ai)$/i, '$1 là gì')
  // Từ vựng (chủ 23/12 "nova còn yếu từ vựng"): "trái nghĩa của nóng (là gì)", "từ trái nghĩa với nóng", "nóng trái nghĩa với gì" → "nóng trái với gì".
  s = s.replace(/^(?:từ\s+)?trái\s+nghĩa\s+(?:của|với)\s+(?:từ\s+)?(.+?)(?:\s+là\s+(?:gì|từ\s+gì|chữ\s+gì))?$/i, '$1 trái với gì')
    .replace(/^(?:từ\s+)?(.+?)\s+trái\s+nghĩa\s+(?:với|là)\s+(?:gì|từ\s+gì|chữ\s+gì)$/i, '$1 trái với gì')
    .replace(/^(?:ngược\s+lại|ngược)\s+(?:của|với)\s+(.+?)(?:\s+là\s+gì)?$/i, '$1 trái với gì')
  s = s.replace(/^(.+?)\s+(?:sống|mọc|nằm)\s+ở\s+đâu$/i, '$1 ở đâu')
  s = s.replace(/^(.+?)\s+có\s+(?:sống\s+|nằm\s+)?ở\s+(.+?)\s+(không|hông|ko)$/i, '$1 ở $2 không')
  // Chữ đệm "nó", "mà" (chủ 23/12): "bò nó có ăn cỏ hông" → "bò có ăn cỏ hông", "con gì mà có vây" → "con gì có vây".
  s = s.replace(/^(\S+(?:\s+\S+){0,3}?)\s+nó\s+(?=(?:có|là|ở|biết|ăn|sống|bay|dùng|thì|mấy|bao)(?:\s|$))/i, '$1 ')
    .replace(/(\s(?:gì|nào))\s+mà\s+/i, '$1 ')
    // "trái sấu ăn vị gì", "quả nào ăn chua": "ăn" chỉ vị → bỏ.
    .replace(/\s+ăn\s+(?=(?:có\s+)?(?:vị\s|(?:ngọt|chua|chát|đắng|cay|bùi|béo|thơm)(?:\s|$)))/i, ' ')
    .replace(/(ngọt|chua|đắng|cay|chát|mặn)\s+(?:lè|lét|lịm|lừ|ngắt|xè|quá|lắm|ghê|ghê gớm|ơi là \S+)(?=\s|$)/i, '$1')
    .replace(/^(?!(?:quả|trái|con|cây|cái)\s+(?:gì|nào)\s)(.+?)\s+(?:có\s+)?(ngọt|chua|chát|đắng)\s+(không|hông|ko|hả|không vậy)$/i, '$1 có vị $2 không')
  // Trái cây (chủ 22/12): "quả gì chua" → "quả gì có vị chua", "trái gì màu đỏ" → "quả gì có vỏ màu đỏ", "xoài vị gì" → "xoài có vị gì",
  // "quả xoài có ngọt không" → "xoài có vị ngọt không"; "trái" = "quả".
  const VI = '(ngọt|chua|chát|đắng|cay|bùi|béo|thơm)'
  s = s.replace(/^(?:trái|quả)\s+(gì|nào)(?=\s)/i, 'quả $1')
    .replace(new RegExp(`^quả\\s+(?:gì|nào)\\s+(?:có\\s+)?(?:vị\\s+)?${VI}(?:\\s+nhất)?$`, 'i'), 'quả gì có vị $1')
    .replace(/^quả\s+(?:gì|nào)\s+(?:có\s+)?(?:vỏ\s+)?màu\s+(.+)$/i, 'quả gì có vỏ màu $1')
    .replace(/^quả\s+(?:gì|nào)\s+(?:có\s+)?ruột\s+(?:màu\s+)?(.+)$/i, 'quả gì có ruột màu $1')
    .replace(new RegExp(`^(?:quả|trái)\\s+(?!gì|nào|đất|tim|cầu|bóng)(.+?)\\s+(?:có\\s+)?(?:vị\\s+)?${VI}\\s+(không|hông|ko)$`, 'i'), '$1 có vị $2 không')
    .replace(new RegExp(`^(.+?)\\s+(?:có\\s+)?vị\\s+${VI}\\s+(không|hông|ko)$`, 'i'), '$1 có vị $2 không')
    .replace(/^(?:(?:quả|trái)\s+)?(.+?)\s+(?:có\s+)?vị\s+(?:gì|thế nào|ra sao)$/i, '$1 có vị gì')
    .replace(/^(?:quả|trái)\s+(?!gì|nào|đất|tim|cầu|bóng)(.+?)\s+(?:có\s+)?(?:vỏ\s+)?màu\s+gì$/i, '$1 có vỏ màu gì')
    .replace(/^(?:quả|trái)\s+(?!gì|nào|đất|tim|cầu|bóng)(.+?)\s+(?:có\s+)?(?:hình|hình dạng)\s+(?:gì|thế nào|ra sao)$/i, '$1 có hình gì')
  // Cây và hoa (chủ 22/12): "hoa gì thơm" → "cây gì có hoa thơm", "hoa huệ màu gì" → "huệ có hoa màu gì", "lá thông hình gì" → "thông có lá hình gì".
  s = s.replace(/^(?:hoa|bông)\s+(?:gì|nào)\s+(?:có\s+)?(?:mùi\s+|hương\s+)?thơm(?:\s+nhất)?$/i, 'cây gì có hoa thơm')
    .replace(/^(?:hoa|bông)\s+(?:gì|nào)\s+(?:có\s+)?màu\s+(.+)$/i, 'cây gì có hoa màu $1')
    .replace(/^(?:hoa|bông)\s+(?:gì|nào)\s+(?:có\s+)?mùi\s+(?:hôi|thối)$/i, 'cây gì có hoa mùi hôi')
    .replace(/^(?:hoa|bông)\s+(.+?)\s+(?:có\s+)?màu\s+gì$/i, '$1 có hoa màu gì')
    .replace(/^(?:hoa|bông)\s+(.+?)\s+(?:có\s+)?(?:mùi\s+|hương\s+)?thơm\s+không$/i, '$1 có hoa thơm không')
    .replace(/^(?:hoa|bông)\s+(.+?)\s+(?:có\s+)?(?:hình|hình dạng|dáng)\s+(?:gì|thế nào|ra sao)$/i, '$1 có hoa hình gì')
    .replace(/^lá\s+(?:cây\s+)?(.+?)\s+(?:có\s+)?hình\s+gì$/i, '$1 có lá hình gì')
    .replace(/^cây\s+(?:gì|nào)\s+(?:có\s+)?lá\s+(?!hình)(.+)$/i, (m, a) => (/^(?:kim|tim|bầu dục|trái xoan|mũi mác|bàn tay)$/.test(a) ? `cây gì có lá hình ${a}` : `cây gì có lá ${a}`))
  // Con vật (chủ 23/12): "hổ là con vật gì" → "hổ là con gì"; "kể về con hổ" → "bạn có biết con hổ không".
  s = s.replace(/\s+là\s+(?:(?:con|loài|giống)\s+vật|động\s+vật|con\s+thú|giống)\s+(?:gì|nào)$/i, ' là con gì')
  const ke = s.match(/^(?:hãy\s+)?(?:kể|nói|giới\s+thiệu|cho\s+(?:mình|tôi|em|anh)\s+biết)(?:\s+(?:cho|với)\s+(?:mình|tôi|em|anh))?(?:\s+(?:nghe|biết))?\s+về\s+(?!(?:chính\s+)?(?:bản thân|bạn|mình|nova|cậu|em|tôi|anh|chị)(?:\s|$))(.+)$/i)
  if (ke) return `Bạn có biết ${ke[1].trim()} không?`
  // "Hổ là thú?" (câu khẳng định thêm dấu hỏi) → hỏi xác nhận.
  if (hoi && !/\d/.test(s) && !/^(?:bạn|nova|cậu|em|mày|tôi|mình|anh|chị)\s/i.test(s) && /^.+?\s+là\s+\S/i.test(s) && !HOI.test(s) && !/(?:^|\s)(?:không|hông|ko|chưa|chứ|à|hả|đúng|phải|gì|nào|ai|đâu|sao|mấy|bao nhiêu|nếu|hay)(?:\s|$)/i.test(s)) s += ', đúng không'
  // Kể tên: "kể tên vài loài chim", "liệt kê các con côn trùng", "những con nào là cá", "có những loài chim nào".
  let m = s.match(new RegExp(`^(?:hãy\\s+)?(?:kể\\s+tên|kể\\s+ra|kể|liệt\\s+kê|nêu\\s+tên|nêu|cho\\s+biết)\\s+(?:(?:vài|một\\s+vài|mấy|các|những|một\\s+số|\\d+)\\s+)?(?:${LOAI}\\s+)?(.+)$`, 'iu'))
  if (m && /^(?:ở|có|mọc|biết)\s/.test(m[1].trim())) return `Những gì ${m[1].trim()}?`
  if (m && !/\s(?:là|có|ở)\s/.test(m[1])) return `Những gì là ${m[1].trim()}?`
  m = s.match(new RegExp(`^có\\s+(?:những|các)\\s+(?:${LOAI}\\s+)?(.+?)\\s+nào$`, 'iu'))
  if (m) return `Những gì là ${m[1].trim()}?`
  m = s.match(new RegExp(`^(.+?)\\s+gồm\\s+(?:có\\s+)?(?:những\\s+)?(?:${LOAI}\\s+)?(?:gì|nào)$`, 'iu'))
  if (m) return `Những gì là ${m[1].trim()}?`
  s = s.replace(new RegExp(`^(?:những|các)\\s+(${LOAI}\\s+(?:nào|gì))\\s+`, 'iu'), '$1 ')
  s = s.replace(/^\p{Ll}/u, (c) => c.toUpperCase())
  return s + (hoi || HOI.test(s) ? '?' : '')
}

// So sánh hai vật: "gà với vịt khác nhau chỗ nào", "gà và vịt có gì giống nhau", "so sánh gà và vịt", "gà khác vịt thế nào".
const SO_SANH = [
  /^so\s+sánh\s+(.+?)\s+(?:và|với)\s+(.+?)$/i,
  /^(.+?)\s+(?:và|với)\s+(.+?)\s+(?:có\s+gì\s+)?(khác|giống)\s+nhau(?:\s+(?:chỗ|ở|điểm|thế|như\s+thế|ra)\s*(?:nào|sao|gì)?)?$/i,
  /^(.+?)\s+(?:và|với)\s+(.+?)\s+(khác|giống)\s+(?:gì|nhau\s+gì)(?:\s+nhau)?$/i,
  /^(.+?)\s+(khác|giống)\s+(.+?)\s+(?:chỗ|ở|điểm|thế|như\s+thế|ra)\s*(?:nào|sao|gì)$/i,
  /^(.+?)\s+(khác|giống)\s+(.+?)\s+không$/i,
]
const tachVi = (ten, ds) => {
  const t = ten.toLowerCase()
  return new Set(ds.map((c) => c.replace(/[.]\s*$/, '')).filter((c) => c.toLowerCase().startsWith(t + ' ')).map((c) => c.slice(ten.length).trim()))
}
function soSanh(D, a, b, kieu) {
  const A = bietVe(D, a), B = bietVe(D, b)
  if (!A.n && !B.n) return { chu: `Mình chưa biết gì về ${a} và ${b} để so sánh.`, tt: 'chua_biet', ly_do: [] }
  const va = tachVi(A.ten, A.cau), vb = tachVi(B.ten, B.cau)
  const giong = [...va].filter((v) => vb.has(v)), ka = [...va].filter((v) => !vb.has(v)), kb = [...vb].filter((v) => !va.has(v))
  const dong = []
  dong.push(giong.length ? `Giống nhau: cả hai đều ${giong.slice(0, 5).join(', ')}.` : 'Mình chưa thấy điểm giống nhau nào.')
  {
    if (ka.length || kb.length) {
      dong.push('Khác nhau:')
      if (ka.length) dong.push(`• ${hoaDau(A.ten)} ${ka.slice(0, 4).join(', ')}.`)
      if (kb.length) dong.push(`• ${hoaDau(B.ten)} ${kb.slice(0, 4).join(', ')}.`)
    } else dong.push('Mình chưa thấy điểm khác nhau nào.')
  }
  if (!A.n) dong.push(`(Mình chưa biết gì về ${a}.)`)
  if (!B.n) dong.push(`(Mình chưa biết gì về ${b}.)`)
  return { chu: dong.join('\n'), tt: 'tra_cuu', ly_do: [...A.nguon.slice(0, 6), ...B.nguon.slice(0, 6)] }
}

// "Con nào nhiều chân nhất", "con gì có ít chân nhất", "con vật nào có nhiều cánh nhất".
const NHAT = /^(?:con|cái|loài|vật|thứ)?\s*(?:vật\s+)?(?:gì|nào)\s+(?:có\s+)?(nhiều|ít)\s+(\p{L}+(?:\s+\p{L}+)?)\s+nhất$/iu
function nhieuNhat(D, nhieu, vat) {
  if (!D.menhDe) return null
  const T = tenFn(D), re = new RegExp(`^(\\d+)\\s+${vat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')
  const ds = []
  let dem = 0
  for (const p of D.menhDe()) {
    if (++dem > 40000) break
    if (p.qh !== 'có' || p.dk?.length || p.loai === 'quy_luat' || tv(p).f <= 0.5) continue
    const m = String(p.dt).match(re)
    if (m) ds.push({ n: +m[1], ten: T(p.ct) })
  }
  if (!ds.length) return { chu: `Mình chưa biết con nào có ${vat} để so.`, tt: 'chua_biet', ly_do: [] }
  const tot = nhieu ? Math.max(...ds.map((x) => x.n)) : Math.min(...ds.map((x) => x.n))
  const ten = [...new Set(ds.filter((x) => x.n === tot).map((x) => x.ten))]
  return { chu: `${hoaDau(ten.slice(0, 6).join(', '))}${ten.length > 6 ? '…' : ''} có ${nhieu ? 'nhiều' : 'ít'} ${vat} nhất: ${tot} ${vat} (trong những gì mình biết).`, tt: 'tra_cuu',
    ly_do: [`Mình so ${ds.length} điều “… có N ${vat}” đã biết.`] }
}

const hoaDau = (x) => x.replace(/^\p{Ll}/u, (c) => c.toUpperCase())

export function traLoiTuNhien(D, cau) {
  const s = String(cau || '').trim().replace(/[?!.]+\s*$/, '').replace(/^\p{Lu}/u, (c) => c.toLowerCase())
  for (const re of SO_SANH) {
    const m = s.match(re)
    if (!m) continue
    let a, b, k
    if (re === SO_SANH[0]) { a = m[1]; b = m[2]; k = 'ca' } else if (re === SO_SANH[3] || re === SO_SANH[4]) { a = m[1]; k = m[2]; b = m[3] } else { a = m[1]; b = m[2]; k = m[3] }
    k = k === 'khác' ? 'khac' : k === 'giống' ? 'giong' : 'ca'
    a = a.replace(/^(?:con|cái)\s+/i, '').trim(); b = b.replace(/^(?:con|cái)\s+/i, '').trim()
    if (a && b && a.split(' ').length <= 4 && b.split(' ').length <= 4) return soSanh(D, a, b, k)
  }
  // "Thanh long màu gì?", "hoa sen màu gì": mọi điều đã biết của X có chữ "màu" (vỏ màu, hoa màu, ruột màu…).
  const mau = s.match(/^(?:(?:quả|trái|hoa|bông|cây|con)\s+)?(.+?)\s+(?:có\s+)?(?:màu|màu sắc)\s+(?:gì|nào|ra sao|thế nào)$/i)
  if (mau) {
    for (const ten of [mau[1], s.replace(/\s+(?:có\s+)?(?:màu|màu sắc)\s+(?:gì|nào|ra sao|thế nào)$/i, '')]) {
      const B = bietVe(D, ten), ds = B.cau.filter((c) => /\bmàu\s/.test(c) && !/không/.test(c))
      if (ds.length) return { chu: ds.slice(0, 4).map((c) => hoaDau(c) + '.').join(' '), tt: 'tra_cuu', ly_do: B.nguon.filter((x) => /màu/.test(x)).slice(0, 6) }
    }
  }
  const n = s.match(NHAT)
  if (n) return nhieuNhat(D, n[1].toLowerCase() === 'nhiều', n[2].toLowerCase())
  return null
}
