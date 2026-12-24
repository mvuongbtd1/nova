// NOVA – TRÒ CHUYỆN (chủ 24/12: "làm sao cho nova nói chuyện, hiểu được những gì mình nói", làm cả 4 bước).
// Không phải kho mới: câu trả lời vẫn lấy từ điều NOVA biết (kho), chỉ là hiểu thêm kiểu câu người ta hay nói:
//   1. Ý người nói: kể cảm giác / cảm xúc ("hôm nay mình buồn quá", "mình đói rồi"), mong muốn ("mình muốn nuôi chó"),
//      sở thích ("mình thích mèo") → đáp bằng kiến thức: điều nên làm, điều gây ra điều ngược lại, món ăn…
//   1b. Câu đáp lại lượt trước: "ủa vậy hả", "kể tiếp đi", "là sao" → nối với câu NOVA vừa nói.
//   3. Kể ngắn có đầu có đuôi: "kể mình nghe về cá heo đi" → 3–4 ý chính, "kể tiếp" thì nói thêm (không lặp ý đã nói).
//   4. Hỏi lời khuyên: "trời mưa thì nên làm gì" → điều "nên" (câu dạy "Trời mưa thì nên mang ô.").
// Câu không khớp → null, để các đường cũ xử lý (giao tiếp, hỏi kiến thức…).
import { tv } from './kho.js'
import { hoSo } from './ho-so.js'

const dung = (p) => tv(p).f > 0.5 && p.tt !== 'bi_bac_bo'
const hoa = (s) => String(s || '').replace(/^\p{Ll}/u, (c) => c.toUpperCase())
const ten = (D, k) => (D.ten ? D.ten(k) : D.lay('kn:' + k)?.ten) || k
const khoa = (D, t) => (D.khoaCua ? D.khoaCua(t) : t)
const ngauNhien = (ds, n) => [...ds].sort(() => Math.random() - 0.5).slice(0, n)
const noiDs = (ds) => (ds.length > 1 ? ds.slice(0, -1).join(', ') + ' và ' + ds.at(-1) : ds[0] || '')
const T = '(?:tôi|mình|em|tớ|tui|tao)'

// Chuẩn câu nói: chữ thường, bỏ dấu câu, bỏ lời đệm đầu / cuối ("hôm nay", "quá", "rồi", "nè"…).
const DAU = /^(?:nova ơi|bạn ơi|ơi|ôi|trời ơi|haiz+|hôm nay|bữa nay|giờ|bây giờ|lúc này|tự nhiên|thật ra|ừ|à|ừm|hmm|nói chung)\s+/
const CUOI = /\s+(?:quá|lắm|ghê|rồi|thật|đi|nè|ạ|nha|nhé|nhỉ|vậy|thế|à|hà|luôn|ghê gớm|thế này|vậy nè|xỉu|giờ|bây giờ|luôn rồi)$/
export function chuan(s) {
  let x = String(s || '').normalize('NFC').toLowerCase().replace(/[.,!?…"“”'‘’:;()]+/g, ' ').replace(/\s+/g, ' ').trim()
  for (let i = 0; i < 6; i++) { const y = x.replace(DAU, '').replace(CUOI, '').trim(); if (y === x) break; x = y }
  return x
}

// ---------- 3. kể ngắn ----------
const THU_TU = ['loai', 'noi_song', 'thuc_an', 'bo_phan', 'tap_tinh', 'mau', 'cong_dung', 'chat_lieu', 'vi', 'mui', 'so', 'tieng_keu', 'mua',
  'nhu_cau', 'gay_ra', 'khoi_luong', 'tuoi_tho', 'toc_do', 'chieu_dai', 'chieu_cao', 'ho', 'giong', 'cung_cap', 'hinh']
const VI_NGU = { loai: 'là', noi_song: 'sống ở', thuc_an: 'ăn', bo_phan: 'có', tap_tinh: '', mau: 'có màu', cong_dung: 'dùng để', chat_lieu: 'làm bằng',
  vi: 'có vị', mui: 'có mùi', so: 'có', tieng_keu: 'kêu', mua: 'có mùa', nhu_cau: 'cần', gay_ra: 'gây ra', khoi_luong: 'nặng khoảng', tuoi_tho: 'sống được khoảng',
  toc_do: 'đạt tốc độ khoảng', chieu_dai: 'dài khoảng', chieu_cao: 'cao khoảng', ho: 'thuộc họ', giong: 'giống', cung_cap: 'cung cấp', hinh: 'có hình' }
const CHUNG = /^(?:động vật|sinh vật|vật|vật thể|đồ vật|thực vật|sự vật)$/
const daNoi = new Map() // khóa vật → Set ô đã kể
let vatDangNoi = null
export const vatTroChuyen = () => vatDangNoi

const tenGt = (D, g) => { const k = khoa(D, String(g)); return D.biet(String(g)) ? String(ten(D, k)) : String(g) }
// Các câu kể về một vật, mỗi cột một câu (chỉ điều của chính vật, không lấy điều kế thừa từ loại cha).
function cauKe(D, hs) {
  const ra = []
  for (const cot of THU_TU) {
    let ds = (hs.o.get(cot) || []).filter((x) => !x.suy && x.p && dung(x.p))
    if (cot === 'loai') { const r = ds.filter((x) => !CHUNG.test(String(x.gt))); if (r.length) ds = r }
    if (!ds.length) continue
    const gt = ds.slice(0, 3).map((x) => (x.bp ? `${x.bp} màu ${x.gt}` : tenGt(D, x.gt)))
    const vn = cot === 'mau' && ds[0].bp ? 'có' : cot === 'noi_song' && hs.nhom !== 'động vật' && hs.nhom !== 'thực vật' ? 'ở' : VI_NGU[cot]
    ra.push({ cot, o: ds.slice(0, 3).map((x) => cot + '|' + x.gt), chu: `${hoa(hs.ten)} ${vn ? vn + ' ' : ''}${noiDs(gt)}.` })
  }
  return ra
}
// tiep: kể tiếp phần chưa kể. n: số câu.
export function keNgan(D, tenVat, { tiep = false, n = 4 } = {}) {
  const k = khoa(D, tenVat), hs = hoSo(D, k)
  if (!hs) return null
  if (!tiep) daNoi.set(hs.k, new Set())
  const da = daNoi.get(hs.k) || new Set()
  const ds = cauKe(D, hs).filter((c) => !c.o.every((o) => da.has(o))).slice(0, n)
  vatDangNoi = hs.ten
  if (!ds.length) return { chu: tiep ? `Mình kể hết những gì mình biết về ${hs.ten} rồi. Bạn muốn hỏi gì thêm về ${hs.ten} không?` : `Mình mới biết ${hs.ten}, chưa có nhiều điều để kể.`, tt: 'tra_cuu', vat: hs.ten }
  for (const c of ds) for (const o of c.o) da.add(o)
  daNoi.set(hs.k, da)
  const con = cauKe(D, hs).some((c) => !c.o.every((o) => da.has(o)))
  const cuoi = con ? ` Bạn muốn nghe thêm không? Gõ “kể tiếp” nhé.` : ` Đó là những gì mình biết về ${hs.ten}.`
  return { chu: ds.map((c) => c.chu).join(' ') + cuoi, tt: 'tra_cuu', vat: hs.ten,
    ly_do: [`Mình chọn ${ds.length} ý chính về ${hs.ten} (loại, nơi sống, thức ăn, đặc điểm…), không kể điều chỉ suy ra từ loại cha.`, 'Muốn xem đầy đủ thì gõ “kể hết về ' + hs.ten + '”.'] }
}
const KE_RE = [
  /^(?:hãy |bạn )?(?:kể|nói|giới thiệu)(?: cho)?(?: (?:mình|tôi|em|tớ|tui))?(?: nghe)?(?: một chút| chút| sơ| sơ qua)? về (.+?)(?: đi| được không| với| cho (?:mình|tôi|em) nghe| chút| một chút)*$/,
  /^(?:bạn )?(?:biết|hiểu) (?:gì|những gì) về (.+?)(?: không)?$/,
  /^cho (?:mình|tôi|em|tớ) (?:biết|nghe) (?:về|chút về|một chút về) (.+)$/,
  /^(.+?) là (?:con|cái|loài)? ?gì (?:vậy|thế)? ?(?:kể|nói) (?:mình|tôi|em)? ?nghe (?:đi|với)$/,
]
function timVatTrong(D, s) {
  s = s.replace(/^(?:con|cái|loài|chiếc|quả|cây|một|những|các)\s+(?=\S)/, (w) => (D.biet(s) ? w : ''))
  if (D.biet(s)) return s
  const w = s.split(' ')
  for (let i = w.length - 1; i >= 1; i--) { const t = w.slice(0, i).join(' '); if (D.biet(t)) return t }
  return null
}

// ---------- 4. "nên" ----------
const NEN_RE = [
  /^(?:khi |lúc |nếu |mỗi khi )?(?:mình |tôi |em |người ta |ai đó )?(?:bị |đang |thấy )?(.+?)(?: thì)? (?:nên|phải|cần) làm (?:gì|sao|thế nào)$/,
  /^(?:khi |lúc |nếu )?(?:mình |tôi |em )?(?:bị |đang )?(.+?) thì (?:làm sao|phải làm sao|làm gì|tính sao)$/,
  /^(?:khi |lúc |nếu )?(?:mình |tôi |em )?(?:bị |đang )?(.+?) (?:thì )?nên làm gì(?: bây giờ)?$/,
]
export function dieuNen(D, x) {
  if (!x || !D.biet(x)) return []
  return D.cua(khoa(D, x)).filter((p) => p.qh === 'nên' && p.tt !== 'bi_bac_bo' && !p.dk?.length)
}
function traNen(D, x, ly = []) {
  const ds = dieuNen(D, x)
  if (!ds.length) return null
  const tot = ds.filter((p) => tv(p).f > 0.5).map((p) => ten(D, p.dt)), xau = ds.filter((p) => tv(p).f <= 0.5).map((p) => ten(D, p.dt))
  if (!tot.length && !xau.length) return null
  const X = ten(D, khoa(D, x))
  return { chu: (tot.length ? `Khi ${X} thì nên ${noiDs(ngauNhien(tot, 3))}.` : '') + (xau.length ? `${tot.length ? ' ' : ''}Không nên ${noiDs(xau.slice(0, 2))}.` : ''), tt: ds.some((p) => p.tt === 'da_xac_minh') ? 'tra_cuu' : 'chua_chac',
    ly_do: [...ly, ...ds.slice(0, 4).map((p) => `• ${p.cau || `${hoa(ten(D, p.ct))} thì nên ${ten(D, p.dt)}.`}`)] }
}

// ---------- 1. ý người nói ----------
const TOT = /^(?:vui|hạnh phúc|phấn khởi|khỏe|khỏe khoắn|no|ấm áp|mát mẻ|dễ chịu|thoải mái|tỉnh táo|sung sướng|hào hứng|yêu đời)$/
const CAM = /^(?:buồn|chán|vui|mệt|mệt mỏi|đói|khát|no|đau|ốm|sốt|ho|cảm|rét|lạnh|nóng|nóng bức|ngứa|chóng mặt|buồn ngủ|buồn nôn|đau bụng|đau đầu|mỏi|tê|lo|lo lắng|sợ|giận|tức|bực|cô đơn|căng thẳng|hạnh phúc|khỏe|khỏe khoắn|stress|hồi hộp|nhớ nhà|thất vọng|xấu hổ|ngại|bất ngờ|thèm ăn|mất ngủ)$/
const DONG_THEO = { 'ăn': ['món ăn', 'Ăn'], 'uống': ['đồ uống', 'Uống'], 'uống nước': ['đồ uống', 'Uống'] }
// Cảm giác có trong kho là "cảm giác" / "cảm xúc", hoặc trong danh sách quen.
const laCam = (D, w) => CAM.test(w) || (D.biet(w) && D.cua(khoa(D, w)).some((p) => (p.qh === 'là' || p.qh === 'là một') && dung(p) && /^(?:một )?(?:cảm giác|cảm xúc|trạng thái)/.test(String(ten(D, p.dt)))))
const conCuaLoai = (D, loai) => D.biet(loai) ? D.toi(khoa(D, loai)).filter((p) => (p.qh === 'là' || p.qh === 'là một') && dung(p) && !p.dk?.length).map((p) => String(ten(D, p.ct)).replace(/^\p{Lu}(?=[^\p{Lu}]*$)/u, (c) => c.toLowerCase())) : []
function dapCam(D, w) {
  const tot = TOT.test(w), ly = [], cau = []
  const ds = []
  // Điều nên làm.
  const nen = dieuNen(D, w).filter(dung).map((p) => ten(D, p.dt))
  if (nen.length) { ds.push(`Khi ${w} thì nên ${noiDs(ngauNhien(nen, 2))}.`); ly.push(`Mình biết khi ${w} thì nên ${noiDs(nen)}.`) }
  // Điều mà cảm giác này dẫn tới ("đói gây ra ăn") → gợi ý ("ăn" → vài món ăn).
  const sau = D.biet(w) ? D.cua(khoa(D, w)).filter((p) => p.qh === 'gây ra' && dung(p)).map((p) => String(ten(D, p.dt))) : []
  for (const v of sau) {
    const loai = DONG_THEO[v]
    if (loai) { const mon = conCuaLoai(D, loai[0]); if (mon.length >= 2) { ds.push(`${loai[1]} ${noiDs(ngauNhien(mon, 3)).replace(/ và /, ' hay ')} nhé?`); ly.push(`Mình biết ${w} gây ra ${v}, và ${mon.length} ${loai[0]}.`); break } }
  }
  if (!ds.length && sau.length && !tot) { ds.push(`Thường thì ${w} sẽ dẫn đến ${noiDs(sau.slice(0, 2))}.`); ly.push(`Mình biết ${w} gây ra ${noiDs(sau)}.`) }
  // Điều ngược lại ("buồn" ↔ "vui") và cái gây ra nó ("hát gây ra vui").
  if (!tot) {
    const nguoc = D.biet(w) ? D.cua(khoa(D, w)).filter((p) => p.qh === 'trái với' && dung(p)).map((p) => p.dt) : []
    for (const o of nguoc) {
      const giup = D.toi(o).filter((p) => p.qh === 'gây ra' && dung(p) && !p.dk?.length).map((p) => String(ten(D, p.ct)))
      if (giup.length) { ds.push(`Mình biết ${noiDs(ngauNhien(giup, 2))} giúp ${ten(D, o)} hơn đó.`); ly.push(`${hoa(w)} trái với ${ten(D, o)}; ${noiDs(giup)} gây ra ${ten(D, o)}.`); break }
    }
  }
  if (!ds.length) return null
  cau.push(tot ? `Hay quá, bạn ${w} à!` : `Ôi, bạn ${w} à.`)
  return { chu: [...cau, ...ds].join(' '), tt: 'tro_chuyen', ly_do: ly }
}
// "mình muốn nuôi chó", "mình thích mèo", "mình định đi Đà Lạt".
const MUON_RE = new RegExp(`^${T}? ?(?:đang |rất |cũng |hơi )?(muốn|thích|định|sắp|mê|yêu|ghét|sợ|tính|đang muốn)(?: (?:được|là))? (.+)$`)
const VIEC = /^(nuôi|ăn|uống|đi|đến|tới|thăm|học|chơi|trồng|mua|xem|nghe|làm|tìm hiểu|biết về|du lịch|đi chơi|đọc)\s+/
function dapMuon(D, dong, du) {
  let viec = ''
  const m = du.match(VIEC)
  if (m) { viec = m[1]; du = du.slice(m[0].length) }
  du = du.replace(/^(?:một|con|cái|chiếc|quả|cây|vài|mấy|bé|chú)\s+(?=\S)/, (w) => (D.biet(du) ? w : ''))
  const x = timVatTrong(D, du)
  if (!x || x.split(' ').length < du.split(' ').length - 2) return null
  const hs = hoSo(D, khoa(D, x))
  if (!hs) return null
  const dung2 = (cot) => (hs.o.get(cot) || []).filter((o) => o.p && dung(o.p)).slice(0, 3)
  const lay = (cot) => dung2(cot).map((o) => tenGt(D, o.gt))
  const da = new Set()
  const X = hs.ten, ds = [], ly = []
  const them = (cot, mau) => { const v = lay(cot); for (const o of dung2(cot)) da.add(cot + '|' + o.gt); if (v.length) { ds.push(mau.replace('{v}', noiDs(v.slice(0, 3)))); ly.push(`${COT_TEN[cot]} của ${X}: ${v.join(', ')}.`) } }
  let dau
  if (viec === 'nuôi') { dau = `Nuôi ${X} hay đó!`; them('thuc_an', `${hoa(X)} ăn {v}.`); them('noi_song', `${hoa(X)} sống ở {v}.`); them('nhu_cau', `${hoa(X)} cần {v}.`) }
  else if (viec === 'ăn' || viec === 'uống') { dau = `${hoa(X)} à, ngon đó!`; them('vi', `${hoa(X)} có vị {v}.`); them('loai', `${hoa(X)} là {v}.`); them('chat_lieu', `${hoa(X)} làm bằng {v}.`) }
  else if (/^(?:đi|đến|tới|thăm|du lịch|đi chơi)$/.test(viec)) { dau = `Đi ${X} thích lắm đó!`; them('noi_song', `${hoa(X)} ở {v}.`); them('bo_phan', `${hoa(X)} có {v}.`); them('loai', `${hoa(X)} là {v}.`) }
  else if (/^(?:trồng)$/.test(viec)) { dau = `Trồng ${X} hay đó!`; them('nhu_cau', `${hoa(X)} cần {v}.`); them('noi_song', `${hoa(X)} sống ở {v}.`); them('mua', `${hoa(X)} có mùa {v}.`) }
  else if (dong === 'ghét' || dong === 'sợ') { dau = `Bạn ${dong} ${X} à.`; them('loai', `${hoa(X)} là {v}.`); them('gay_ra', `${hoa(X)} gây ra {v}.`) }
  else { dau = dong === 'thích' || dong === 'mê' || dong === 'yêu' ? `Bạn thích ${X} à, mình cũng thấy ${X} thú vị!` : `${hoa(X)} à, hay đó!`; const k = keNgan(D, X, { n: 2 }); if (k && k.chu && !/^Mình mới biết/.test(k.chu)) ds.push(k.chu.replace(/ Bạn muốn nghe thêm.*$| Đó là những gì.*$/, '')) }
  if (!ds.length && !da.size) { const k = keNgan(D, X, { n: 2 }); if (k && !/^Mình mới biết/.test(k.chu)) ds.push(k.chu.replace(/ Bạn muốn nghe thêm.*$| Đó là những gì.*$/, '')) }
  if (!ds.length) return null
  if (da.size) daNoi.set(hs.k, da)
  vatDangNoi = X
  return { chu: `${dau} ${ds.join(' ')} Bạn muốn biết thêm gì về ${X} không?`, tt: 'tro_chuyen', vat: X, ly_do: ly.length ? ly : [`Mình kể vài điều mình biết về ${X}.`] }
}
const COT_TEN = { thuc_an: 'Thức ăn', noi_song: 'Nơi sống / ở', nhu_cau: 'Điều cần', vi: 'Vị', loai: 'Loại', chat_lieu: 'Làm bằng', bo_phan: 'Có', mua: 'Mùa', gay_ra: 'Gây ra' }

// ---------- 1b. câu đáp lại lượt trước ----------
const NGAC = /^(?:ủa|ồ|ơ|ô|wow|woa|oa|á|ui|ồ ồ)?\s*(?:thật|thiệt|vậy|thế|ghê|hay|thật vậy|thật sao|thật không|thiệt hả|thế à)?\s*(?:à|hả|á|ư|sao|hở|ha|hông|không|vậy|thế|nhỉ|ghê|quá)?$/
const TIEP = /^(?:rồi sao(?: nữa)?|còn gì nữa(?: không)?|còn nữa không|còn không|(?:kể|nói) (?:tiếp|thêm)(?: (?:cho|với) (?:mình|tôi|tui|tớ|em)(?: nghe)?)?(?: (?:chút |một chút )?nữa)?(?: (?:đi|coi|nào|nhé|nha))?|thêm nữa(?: đi)?|tiếp đi|tiếp tục|nữa đi|còn gì không|gì nữa)$/
const LAI = /^(?:là sao|nghĩa là sao|ý là sao|ý bạn là sao|(?:mình|tôi|em) (?:không|chưa|chả) hiểu(?: gì)?|không hiểu|khó hiểu|nói rõ hơn(?: đi)?|nói dễ hiểu hơn(?: đi)?|giải thích (?:lại|thêm)(?: đi)?)$/
export function dapLai(D, s, truoc) {
  const vat = truoc?.vat || vatDangNoi
  if (TIEP.test(s) && vat && D.biet(vat)) return keNgan(D, vat, { tiep: true, n: 3 })
  // "nói thêm đi" khi chưa nói về gì: hỏi lại, không tra hồ sơ chữ "thêm".
  if (TIEP.test(s)) return { chu: 'Bạn muốn mình kể thêm về gì? Ví dụ: “kể mình nghe về cá heo”.', tt: 'tro_chuyen' }
  if (!truoc) return null
  if (LAI.test(s) && truoc.chu) {
    const cau1 = String(truoc.chu).replace(/^\(Hiểu là[^\n]*\n/, '').split(/(?<=[.!?])\s+/)[0]
    return { chu: `Mình nói gọn lại nhé: ${cau1} Bạn bấm vào khung trả lời của mình để xem vì sao mình nghĩ vậy.`, tt: 'tro_chuyen' }
  }
  if (s && s.split(' ').length <= 4 && NGAC.test(s) && /\S/.test(s)) {
    let them = ''
    if (vat && D.biet(vat)) { const k = keNgan(D, vat, { tiep: true, n: 1 }); if (k && !/kể hết|Mình mới biết/.test(k.chu)) them = ' Mình còn biết: ' + k.chu.replace(/ Bạn muốn nghe thêm.*$| Đó là những gì.*$/, '') }
    return { chu: `Đúng vậy đó!${them}`, tt: 'tro_chuyen' }
  }
  return null
}

// ---------- cổng vào ----------
// truoc: lượt trước { cau, chu, vat }. Trả về câu trả lời hoặc null.
export function troChuyen(D, cau, truoc) {
  const goc = String(cau || '').trim()
  if (!goc || /\.\s*$/.test(goc) && !/^(?:mình|tôi|em|tớ)\s/i.test(goc)) return null // câu dạy ("Trời mưa thì nên mang ô.") để đường dạy
  const s = chuan(goc)
  if (!s) return null
  const l = dapLai(D, s, truoc); if (l) return l
  for (const r of KE_RE) { const m = s.match(r); if (m) { const x = timVatTrong(D, m[1]); if (x) return keNgan(D, x) } }
  for (const r of NEN_RE) {
    const m = s.match(r)
    if (m) {
      const x = m[1].replace(/^(?:bị|đang|thấy)\s+/, '')
      const t = traNen(D, x) || (laCam(D, x) ? dapCam(D, x) : null)
      if (t) return t
      if (x.split(' ').length <= 5) return { chu: `Mình chưa biết khi ${x} thì nên làm gì.`, tt: 'chua_biet', hoiThay: `Khi ${x} thì nên làm gì?` }
      return null
    }
  }
  // Cảm giác: "mình buồn", "mình đang đói", "đói bụng quá", "mệt".
  const mc = s.match(new RegExp(`^(?:${T} )?(?:đang |thấy |cảm thấy |bị |hơi |rất |thật là |khá |cũng )*(.+?)(?: bụng| người| trong người| quá trời| muốn chết| ghê luôn)?$`))
  if (mc && laCam(D, mc[1]) && (new RegExp(`^${T}\\s`).test(s) || s.split(' ').length <= 3)) { const d = dapCam(D, mc[1]); if (d) return d }
  // "mình đói rồi ăn gì giờ", "mệt quá làm sao".
  const mc2 = s.match(new RegExp(`^(?:${T} )?(?:đang |bị |thấy )?(.+?) (?:rồi )?(?:ăn gì|uống gì|làm gì|làm sao|tính sao|phải làm sao)$`))
  if (mc2 && laCam(D, mc2[1])) { const d = dapCam(D, mc2[1]) || traNen(D, mc2[1]); if (d) return d }
  const mm = s.match(MUON_RE)
  if (mm) { const d = dapMuon(D, mm[1], mm[2]); if (d) return d }
  return null
}

// Bước 2 (chủ 24/12): câu trò chuyện mà tai / thầy nhận ra ý (cả cách nói khác thầy dạy, 'gv:') → đáp bằng kiến thức.
const Y_CAM = { toi_buon: 'buồn', toi_doi: 'đói', toi_met: 'mệt', toi_om: 'ốm', toi_gian: 'giận', toi_vui: 'vui' }
const Y_LAI = { ke_tiep: 'kể tiếp', that_khong: 'thật hả', khong_hieu: 'là sao' }
export function dapTheoY(D, y, truoc) {
  if (Y_CAM[y]) return dapCam(D, Y_CAM[y])
  if (Y_LAI[y]) return dapLai(D, Y_LAI[y], truoc)
  return null
}
