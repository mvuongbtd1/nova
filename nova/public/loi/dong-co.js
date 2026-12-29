// NOVA – động cơ: mọi việc đọc / ghi bộ não, trả về dữ liệu thuần (chữ, số) cho giao diện.
// Chạy trong Web Worker (worker.js) để suy luận không làm giật màn hình; máy không có Worker module thì chạy ngay trên trang.
import { moKho, saoLuuNgay, daBenVung, docTai, luuTai, docMach, luuMach, docTrongSo, luuTrongSo } from './luu.js'
import { soMoi, conHan, ghiLuot, theoMach, traLy } from './mach-chuyen.js'
import { TaiNoRon } from './tai-no-ron.js'
import { Kho, tv, TU_GHEP } from './kho.js'
import { phanTich, goiY, cauCua, hoa, tenFn, chuVoNghia, khoa } from './ngon-ngu.js'
import { hoi, hoiKhung, bietVe, tachKhung, nguonChu, LopTam } from './suy-luan.js'
import { TEN_TT } from './chan-tri.js'
import { GOI_GOC } from './goi-goc.js'
import { thacMacDangHien, traLoiThacMac, ghiCauChuaBiet, guiLaiThay, nhip, TEN_PHEP } from './to-mo.js'
import { chayLab } from './lab.js'
import { traLoiGiaoTiep, coXungHo, viDuGT, dapTheoY, doanGiaoTiep } from './giao-tiep.js'
import { apKhuon, dungMach } from './cach-noi.js'
import { tinhToan, soLuong } from './tinh-toan.js'
import { giaiLoiVan } from './toan-loi-van.js'
import { taiHopLe, miengHopLe } from './tai-mieng.js'
import { locGiaoAn } from './huan-luyen.js'

import { hocCau } from './hoc.js'
import { THAY_URL, cauHoiChoThay, cauChuaHieuChoThay, daGuiChuaHieu, hocBai, baoCaoHoc, chamThi, ngayMay } from './thay-ai.js'
import { doanYA, chonTheoNghia, boDau, giongChu } from './doan-y.js'
import { chuanHoiXN, chuanCauDay } from './tu-chuc-nang.js'
import { xungLoai, suaTenNoi, ghiTenNoi } from './loc-rac.js'
import { doanKT } from './doan-kt.js'
import { tuSuy, tuHoiThay } from './tu-hoc.js'
import { timTheoDacDiem } from './giong.js'
import { nghi, hocNghi, kiemGoiY, bietQuanh } from './vong-nghi.js'
import { KE_RE, keChuyen, DO_RE, raDo, chamDo, timConVat, noiVeThich } from './vui.js'
import { taiNghia, daCo as daCoNghia, trangThai as ttNghia, doanYNghia, xoaNghia } from './nghia-gan.js'
import { rutGon } from './rut-gon.js'
import { traTu, noiTuDien, taiTuDien } from './tu-dien.js'
import { taiLuoi, thayBang, noiLuoi, mucCua, TEN_MOI } from './luoi-tu.js'
import { khongDau, themDauVoi, soKho, chuanKho, suaChuHoi, bienTheKhung } from './them-dau.js'
import { chuanHoi, traLoiTuNhien } from './hoi-tu-nhien.js'
import { suyDem } from './suy-dem.js'
import { giaThiet } from './gia-thiet.js'
import { conVat, traLoiConVat } from './con-vat.js'
import { traHoSo, chuanSoDo, tachSoDo, chaCua } from './ho-so.js'
import { troChuyen, chuan as chuanTC, dapTheoY as dapTheoYTC, dapLai } from './tro-chuyen.js'
import { TrongSo, kichHoat, doanChoCau } from './truc-giac.js'
import { rutKhuon, chuLa, khuonGan, doanQuanHe, timVat } from './hoc-hieu.js'
import { traQuanHe, mangLuoi, BANG_QH, canh } from './quan-he.js'
export { hocCau }

// ---------- dùng chung (cả bài thử) ----------
// Nạp gói gốc. Gói có bản mới (GOI_GOC.ban tăng) thì nạp thêm: câu đã có không tính thêm bằng chứng.
export function napGoi(kho, goi = GOI_GOC) {
  const ban = goi.ban || 1
  if (kho.cauHinh('goi_ban', 0) >= ban && kho.nk.length) return false
  const lanDau = !kho.nk.length
  kho.giaoDich('nạp ' + goi.ten + ' (bản ' + ban + ')', () => {
    for (const c of goi.cau) hocCau(kho, phanTich(c, (t) => kho.biet(t)), { k: 'goi', ten: goi.ten })
    kho.datCauHinh('goi_ban', ban)
  })
  if (lanDau) kho.datDiemLuu('sau ' + goi.ten)
  return true
}

const cauMd = (p, T) => hoa(cauCua({ ...p, phu: tv(p).f <= 0.5 }, T))

// ---------- động cơ có trạng thái (một bộ não) ----------
let kho = null, thayNao = null

// Máy khách (mở link lần đầu, não tải từ mây): chỉ hỏi, tạm thời chưa nhận dạy (chủ 20/12).
export const laKhach = (k) => k.cauHinh('vai', 'chu') === 'khach'
const KHACH_CHU = 'NOVA ở máy này đang được thầy AI huấn luyện, tạm thời chỉ trả lời câu hỏi, chưa nhận dạy. Bạn cứ hỏi nhé (câu hỏi có dấu chấm hỏi).'
function tomTat() {
  return { soMd: kho ? kho.nhom.get('md:')?.size || 0 : 0, soThac: kho && !laKhach(kho) ? thacMacDangHien(kho).length : 0, loiLuu: kho?.loiLuu || null, khach: kho ? laKhach(kho) : false }
}
// Tải ảnh chụp bộ não trên mây (Worker nova, /may/). Có thể chia nhiều phần. Lỗi / mất mạng thì null.
export async function taiAnhMay(goc = '/may/') {
  const ct = new AbortController(); const hen = setTimeout(() => ct.abort(), 90000)
  try {
    const r = await fetch(goc + 'nao.json', { cache: 'no-store', signal: ct.signal }); if (!r.ok) return null
    const o = await r.json()
    if (o.dinh_dang !== 'nova-anh') return null
    if (Array.isArray(o.phan)) { o.S = []; for (const f of o.phan) { const p = await fetch(goc + f, { cache: 'no-store', signal: ct.signal }); if (!p.ok) return null; for (const e of await p.json()) o.S.push(e) } delete o.phan }
    return o
  } catch (e) { return null } finally { clearTimeout(hen) }
}
// Đổi kết quả hỏi / dạy thành dữ liệu thuần (mệnh đề → chữ).
function goiChon(chon) {
  if (!chon || !chon.cx) return null
  const T = tenFn(kho)
  return { cx: chon.cx, a: { id: chon.a.id, chu: cauMd(chon.a, T) }, b: { id: chon.b.id, chu: cauMd(chon.b, T) } }
}

const RIENG = /^(?:(?:thôi|ừ|ờ|à|ôi|ui|ơ|haiz+|dạ|vâng|trời ơi|chà),? )?(?:(?:hôm nay|nay|giờ|bây giờ|tối nay|sáng nay),? )?(?:mình|tôi|tui|tớ|tao|bọn mình|chúng mình|chúng tôi|nhà mình|(?:bụng|đầu|chân|tay|lưng|mắt|họng|răng|người|mẹ|bố|ba|má|bạn|em|anh|chị|nhà|lớp|trường) (?:mình|tôi|tui|tớ|em|con))(?:\s|$)/i
export const laChuyenRieng = (pt) => RIENG.test(String(pt.cau || '').trim())
const chon1 = (ds) => ds[Math.floor(Math.random() * ds.length)]
// Bộ hiểu nghĩa (cách C, nghia-gan.js, cấu hình 'nghia_gan' mặc định TẮT vì tải ~120 MB): đoán ý trò chuyện theo nghĩa.
const batNghia = () => kho.cauHinh('nghia_gan', false)
async function doanNghia(cau) {
  if (!batNghia() || !ttNghia.san) return null
  const a = await doanYNghia(cau, viDuGT(kho)).catch(() => null)
  if (!a) return null
  const r = dapTheoYTC(kho, a.y, luotTruoc) || dapTheoY(kho, a.y)
  if (!r) return null
  return { ...r, chu: `(Hiểu là: “${a.cau}”)\n` + r.chu, ly_do: [`Bộ hiểu nghĩa thấy câu của bạn gần nghĩa với “${a.cau}” (giống ${Math.round(a.d * 100)}%).`, ...(r.ly_do || [])] }
}
let tinCau = 1 // độ tin của câu dạy đang xét ("hình như" → 0.4), dayChu dùng rồi trả về 1
// "Không phải chim nào cũng biết bay": nhớ là chỉ một số (qh 'một số không'), kể ví dụ nếu biết.
function dayMotSo(cd) {
  if (laKhach(kho)) return { chu: KHACH_CHU }
  const { ct, dt } = cd.mot_so
  const r = hocCau(kho, { kieu: 'day', ve: { ct, qh: 'một số không', dt }, cau: cd.cau }, { k: 'chu', cau: cd.cau })
  const vd = viDuKhong(ct, dt)
  return { chu: `Đã nhớ: ${cd.cau.replace(/\.$/, '')}${vd.length ? ` (ví dụ ${vd.join(', ')})` : ''}.`, hoanTac: kho.nk.at(-1).nhom, ly_do: ['“Không phải … nào cũng …” nghĩa là chỉ một số, nên mình không áp điều này cho mọi ' + ct + '.'] }
}
// Những loài của X mà mình biết là KHÔNG Y.
function viDuKhong(ct, dt) {
  const K = kho.khoaCua(ct), T = tenFn(kho), y = String(dt).toLowerCase()
  const con = kho.toi(K).filter((p) => (p.qh === 'là' || p.qh === 'là một') && tv(p).f > 0.5).map((p) => p.ct)
  return [...new Set(con)].filter((c) => kho.cua(c).some((p) => tv(p).f <= 0.5 && String(T(p.dt)).toLowerCase() === y.replace(/^(?:có|biết)\s+/, '') || tv(p).f <= 0.5 && String(T(p.dt)).toLowerCase() === y)).slice(0, 4).map((c) => T(c))
}
// "Chim nào cũng biết bay, đúng không?"
function traMotSo(xn, goc = '') {
  const m = String(xn).match(/^(.+?)\s+nào\s+cũng\s+(.+?),\s*đúng không\??$/i)
  if (!m) return null
  const ct = m[1].replace(/^(?:con|loài|cái)\s+/i, ''), K = kho.khoaCua(ct), T = tenFn(kho)
  // Giữ chữ người hỏi dùng ("biết bay"), không lấy chữ đã đổi đồng nghĩa ("có bay").
  const g = String(goc).match(/\snào\s+cũng\s+(.+?)(?:\s+(?:không|chứ|à|hả|đúng không|phải không))?\s*\??$/i), dt = g ? g[1] : m[2]
  if (!kho.biet(ct)) return null
  const ms = kho.cua(K).some((p) => p.qh === 'một số không' && String(T(p.dt)).toLowerCase() === dt.toLowerCase())
  const vd = viDuKhong(ct, dt)
  if (ms || vd.length) return { chu: `Không phải. Không phải ${ct.toLowerCase()} nào cũng ${dt}${vd.length ? ` – ví dụ ${vd.join(', ')}` : ''}.`, tt: 'tra_cuu', vat: ct }
  return null
}
// "Chuột phá gì?", "Nó còn phá gì nữa?": tìm điều của X bắt đầu bằng động từ đó ("phá hoại mùa màng") (chủ 24/12).
function traDongTu(cau) {
  const s = String(cau).trim().replace(/[?!.]+$/, '')
  const m = s.match(/^(.+?)\s+(?:còn\s+)?(?:có\s+)?(?:hay\s+|thường\s+)?(\S+(?:\s\S+)?)\s+(?:được\s+)?(?:những\s+)?(?:gì|cái gì|những gì|thứ gì|con gì|ai)(\s+(?:khác\s+)?nữa)?(?:\s+không)?$/i)
  if (!m || !kho.biet(m[1]) || /^(?:là|có|ở|ăn|dùng để|gây ra|cần|sợ|thích)$/i.test(m[2])) return null
  const ct = m[1], dtu = m[2].toLowerCase(), K = kho.khoaCua(ct), T = tenFn(kho)
  const dau = [dtu, dtu.split(' ')[0]]
  const ds = []
  for (const p of kho.cua(K)) {
    if (tv(p).f <= 0.5 || p.qh !== 'có') continue
    const d = String(T(p.dt))
    const v = dau.find((x) => d.toLowerCase().startsWith(x + ' '))
    if (v) ds.push(d)
  }
  if (!ds.length) return null
  const nua = !!m[3] || /\scòn\s/.test(' ' + s + ' ')
  const daNoi = String(luotTruoc?.chu || '') + ' ' + String(luotTruoc?.cau || '')
  const moi = nua ? ds.filter((d) => !daNoi.toLowerCase().includes(d.toLowerCase())) : ds
  const Ten = hoa(T(K))
  if (!moi.length) return { chu: `Ngoài ${ds.join(', ')}, mình chưa biết ${T(K)} còn ${dtu} gì khác.`, tt: 'chua_biet', vat: ct, ly_do: ['Những điều đó bạn vừa nói rồi, mình không kể lại.'] }
  return { chu: `${Ten} ${moi.slice(0, -1).join(', ')}${moi.length > 1 ? ' và ' : ''}${moi.at(-1)}.`, tt: 'tra_cuu', vat: ct, ly_do: [`Mình tìm những điều về ${T(K)} bắt đầu bằng “${dtu}”.`] }
}
// "Đuôi của mèo thế nào?": điều của mèo (và loài cha) bắt đầu bằng "đuôi" (chủ 24/12).
function traBoPhan(cau) {
  const m = String(cau).trim().replace(/[?!.]+$/, '').match(/^(\S+(?:\s\S+)?)\s+của\s+(.+?)\s+(?:thì\s+)?(?:thế nào|như thế nào|ra sao|trông thế nào|trông ra sao|ra làm sao|như nào|ra sao vậy)$/i)
  if (!m || !kho.biet(m[2])) return null
  const a = m[1].toLowerCase(), K = kho.khoaCua(m[2]), T = tenFn(kho)
  const ds = []
  for (const c of [K, ...chaCua(kho, K, 2)]) for (const p of kho.cua(c)) {
    if (tv(p).f <= 0.5 || p.qh !== 'có') continue
    const d = String(T(p.dt))
    if (d.toLowerCase().startsWith(a + ' ') && !ds.includes(d)) ds.push(d)
  }
  if (!ds.length) {
    const co = kho.cua(K).some((p) => p.qh === 'có' && tv(p).f > 0.5 && String(T(p.dt)).toLowerCase() === a)
    if (!co) return null
    return { chu: `${hoa(T(K))} có ${a}, nhưng mình chưa biết ${a} của ${T(K)} thế nào. Bạn kể mình nghe nhé.`, tt: 'chua_biet', vat: T(K) }
  }
  return { chu: `${hoa(T(K))} có ${ds.join(', ')}.`, tt: 'tra_cuu', vat: T(K), ly_do: [`Mình tìm những điều về ${T(K)} bắt đầu bằng “${a}”.`] }
}
// "Sư tử cũng vậy" / "Báo cũng thế": điều vừa nói về vật trước cũng đúng với vật này → hỏi lại trước khi nhớ.
function cungVay(cau) {
  const m = String(cau).trim().replace(/[?!.]+$/, '').match(/^(?:còn\s+)?(.+?)\s+(?:cũng|cũng đều)\s+(?:vậy|thế|như vậy|như thế|y vậy|giống vậy)(\s+(?:à|hả|không|chứ|phải không|đúng không))?$/i)
  if (!m || !luotTruoc || !kho.biet(m[1])) return null
  const vat = luotTruoc.vat, truoc = String(luotTruoc.cau || '')
  if (!vat || !truoc) return null
  const i = truoc.toLowerCase().indexOf(String(vat).toLowerCase())
  if (i < 0) return null
  const moi = (truoc.slice(0, i) + m[1] + truoc.slice(i + String(vat).length)).replace(/[?.!]+$/, '')
  const hoiQ = !!m[2] || /\?$/.test(String(cau)) || /\?$/.test(truoc)
  if (hoiQ) return { sau: hoa(moi) + '?', chuyen: true }
  return { chu: `Ý bạn là: “${hoa(moi)}.”?`, doan: { goc: cau, cau: hoa(moi) + '.', ds: [hoa(moi) + '.'], cach: 'mach' }, ly_do: [`“cũng vậy” nghĩa là điều vừa nói về ${vat} cũng đúng với ${m[1]}.`] }
}
// "Ở đó có con gì?", "Chỗ đó còn gì nữa?": nơi chốn vừa nhắc trong câu trả lời trước (chủ 24/12).
function oDo(cau) {
  const m = String(cau).trim().replace(/[?!.]+$/, '').match(/^(?:vậy |thế |còn )?(?:ở |tại |trong )?(?:đó|chỗ đó|nơi đó|ở đó|vùng đó|chỗ ấy|nơi ấy)\s+(?:thì\s+)?(?:còn\s+)?(?:có\s+)?(con|cây|cái|loài|thứ)?\s*(?:gì|nào)(?:\s+(?:khác\s+)?nữa)?(?:\s+không)?$/i)
  if (!m || !luotTruoc) return null
  const n = String(luotTruoc.chu || '').replace(/\s*\([^)]*\)/g, '').match(/(?:sống|ở|mọc|sinh sống)\s+(?:ở\s+)?([^.,;]+?)(?:\s+và\s+[^.,;]+)?[.,;]/i)
  if (!n) return null
  return `${hoa(m[1] || 'con')} gì ở ${n[1].trim()}?`
}
function dayChu(pt) {
  if (laKhach(kho)) return { chu: KHACH_CHU }
  const la = chuVoNghia(pt, (t) => kho.biet(t))
  if (la) return { chu: `Mình chưa hiểu từ “${la}”, nên chưa ghi nhớ câu này.`, ly_do: ['Mình chỉ ghi nhớ câu có nghĩa bằng tiếng Việt. Tên nước ngoài viết theo kiểu sách giáo khoa, ví dụ Pa-ri, Tô-ky-ô.'] }
  const nguon = { k: 'chu', cau: pt.cau }
  const tin = tinCau; tinCau = 1
  if (tin < 1) pt = { ...pt, tin }
  if (pt.kieu === 'ten_khac') {
    const r = hocCau(kho, pt, nguon)
    if (r.ket === 'da_biet') return { chu: 'Mình đã biết hai tên này là một.' }
    if (r.ket === 'mo_ho') return { chu: `Mình không gộp “${pt.phu}” với “${pt.chinh}”: “${pt.phu}” ngắn quá, còn chỉ nhiều thứ khác.`, ly_do: ['Tên khác phải chỉ đúng một thứ. Ví dụ “quả chanh còn gọi là chanh” được, “anh trai còn gọi là anh” thì không (còn có nước Anh, anh họ…).'] }
    const T = tenFn(kho)
    const chu = r.ket === 'gop' ? `Đã gộp: “${T(r.phu)}” là tên khác của “${T(r.chinh)}”. Mọi điều mình biết về hai tên giờ là một.` : `Đã nhớ: “${pt.phu}” là tên khác của “${T(r.chinh)}”.`
    return { chu, hoanTac: kho.nk.at(-1).nhom }
  }
  // Tầng 3 chặn rác (chủ 24/12): câu NOVA phải ĐOÁN chỗ tách (tên lạ, ve.ngo) → hỏi lại cách hiểu, bấm Đúng mới nhớ.
  if (!dangMach && pt.ve?.ngo && !kho.biet(pt.ve.ct)) {
    return { chu: `Mình hiểu câu này là: “${pt.ve.ct}” → ${pt.ve.dt}. Đúng không? (Sai thì bạn viết lại rõ hơn, ví dụ “${pt.ve.ct} là …”.)`,
      doan: { goc: pt.cau, cau: pt.cau, ds: [pt.cau], cach: 'mach' }, ly_do: ['Mình chưa biết từ đầu câu nên phải đoán chỗ tách chủ ngữ – vị ngữ; hỏi lại để khỏi nhớ sai.'] }
  }
  // Tầng 2 chặn rác: xung loại thì hỏi lại; bấm Đúng (xacNhanMach, dangMach) mới nhớ.
  const xl = !dangMach && xungLoai(kho, pt.ve)
  if (xl) return { chu: `Ủa, ${tenFn(kho)(kho.khoaCua(pt.ve.ct))} là ${xl.cu} mà, sao lại là ${pt.ve.dt}? Nếu bạn nói về một ${xl.moi} có tên giống vậy, hãy thêm chữ chỉ nơi phía trước (ví dụ “núi Con Voi”, “quận Cái Răng”). Còn nếu đúng là vậy, bấm Đúng để mình nhớ.`,
    doan: { goc: pt.cau, cau: pt.cau, ds: [pt.cau], cach: 'mach' }, ly_do: [`Mình đã biết đây là ${xl.cu}; một thứ không thể vừa là ${xl.cu} vừa là ${xl.moi}.`] }
  const r = hocCau(kho, pt, nguon)
  if (r?.ket === 'tu_chi_minh') return { chu: `Với mình, “${pt.ve.ct}” và “${pt.ve.dt}” là cùng một thứ nên câu này không thêm điều gì mới.` }
  const nhom = kho.nk.at(-1).nhom
  const p = r.p, T = tenFn(kho)
  const moTa = `${TEN_TT[p.tt]}${p.tt === 'chua_chac' && p.nguon.length < 2 ? ' vì mới có một nguồn' : ''}, độ tin ${tv(p).c.toFixed(2)}`
  let chu
  if (r.ket === 'da_biet') chu = 'Mình đã biết điều này rồi (bạn dạy lại không tính thêm bằng chứng).'
  else if (r.ket === 'them_bang_chung') chu = `Thêm bằng chứng từ nguồn khác: giờ là ${moTa}.`
  else if (r.ket === 'mau_thuan') chu = `Mình đã nhớ, nhưng điều này trái với: ${r.mau_thuan.map((q) => '“' + cauMd(q, T) + '” (' + nguonChu(q) + ')').join(', ')}.`
  else chu = `Đã nhớ: ${cauMd(p, T)}${pt.them?.length ? '. ' + pt.them.map((v) => hoa(cauCua(v, Object.assign((x) => x, { viNgu: () => !!v.xp })))).join('. ') : ''}${p.dk.length ? ' (khi điều kiện đúng)' : ''}. (${moTa})`
  if (pt.tin < 1 && r.ket !== 'da_biet') chu += ' Bạn nói chưa chắc (“hình như”, “có lẽ”…) nên mình ghi nhẹ, chưa coi là chắc.'
  const chon = r.ket === 'mau_thuan' ? goiChon({ cx: kho.mauThuanCua(p.id)[0]?.id, a: p, b: r.mau_thuan[0] }) : null
  return { chu, chon, hoanTac: r.ket !== 'da_biet' ? nhom : null }
}

// Cách B: nhờ thầy so nghĩa câu với các câu NOVA hỏi được (chỉ khi có mạng; lỗi / hết giờ thì thôi).
// gt: câu ví dụ trò chuyện ({y, cau}) so cùng lúc. Câu trò chuyện giống nhất ≥ 0,78 và không kém câu kiến thức → { gt: ý }.
async function doanYB(cau, ung_vien, gt = []) {
  if (dangThi) return null
  if ((!ung_vien.length && !gt.length) || !kho.cauHinh('doan_y_ai', true)) return null
  ung_vien = ung_vien.slice(0, 300 - gt.length)
  try {
    const ct = new AbortController(); const hen = setTimeout(() => ct.abort(), 6000)
    const r = await fetch(THAY_URL + '/vec', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ cau, ds: [...gt.map((x) => x.cau), ...ung_vien] }), signal: ct.signal })
    clearTimeout(hen)
    const d = r.ok ? await r.json() : null
    if (!d || !Array.isArray(d.diem)) return null
    const dGt = d.diem.slice(0, gt.length), dKt = d.diem.slice(gt.length)
    const iGt = dGt.indexOf(Math.max(...dGt)), maxKt = dKt.length ? Math.max(...dKt) : 0
    if (gt.length && dGt[iGt] >= 0.78 && dGt[iGt] >= maxKt) return { gt: gt[iGt].y }
    return ung_vien.length ? chonTheoNghia(ung_vien, dKt) : null
  } catch (e) { return null }
}
// Không hiểu câu: thử đoán ý (A rồi B). Đoán được thì hỏi lại "Ý bạn là …?", chủ bấm Đúng mới làm theo.
async function thuDoan(cau, chiTen = false) {
  const a = doanYA(kho, cau, chiTen)
  let d = a.cau ? a : chiTen ? null : await doanYB(a.sua || cau, a.ung_vien || [], coXungHo(cau) ? viDuGT(kho) : [])
  if (d && d.gt) return { gt: d.gt }
  if (!d || boDau(d.cau) === boDau(cau)) return null
  const dk = kho.lay('dk:' + boDau(cau)); if (dk && boDau(dk.cau) === boDau(d.cau)) return null
  if (d.cach === 'nho') return { nho: d.cau }
  return { doan: { goc: cau, cau: d.cau, ds: d.ds && d.ds.length > 1 ? d.ds : [d.cau], cach: d.cach } }
}
// Gửi thầy AI các câu NOVA chưa biết đáp (ds) và chưa hiểu (chua). Thầy dạy ở các lô sau (~15 phút).
// Hồ sơ bị hỏi mà còn trống (chủ 23/12): gửi tên vật để thầy điền hồ sơ đó trước.
const utCho = []
const NHOM_UT = { 'động vật': 'dv', 'thực vật': 'tv', 'đồ vật': 'dd' }
async function guiThay() {
  if (!kho || !kho.cauHinh('thay_bat', true) || typeof fetch !== 'function') return
  const ds = cauHoiChoThay(kho), chua = cauChuaHieuChoThay(kho), ut = utCho.splice(0, 20)
  if (!ds.length && !chua.length && !ut.length) return
  const r = await fetch(THAY_URL + '/hoi', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ds, chua, ut }) }).catch(() => null)
  if (r && r.ok && chua.length) { daGuiChuaHieu(kho, chua); await kho.choLuu() }
}
let henGui = null
// Thầy kiểm tra (chủ 21/12): mỗi bài thầy gửi kèm câu hỏi tự nhiên về câu vừa dạy, đáp án là câu đó.
// NOVA tự trả lời (không dùng mạng), chấm, ghi điểm theo ngày ở 'kt:<ngày>'. Câu không hiểu thì gửi thầy dạy khuôn.
let dangThi = false
// Đang thử câu gốc trước khi so chữ với kho: chưa gửi thầy (so chữ không ra mới gửi).
let imLang = false
const SO_CHO = new Set()
async function thiThu(ds) {
  if (!ds.length) return null
  const d = ngayMay(Date.now())
  const cu = kho.lay('kt:' + d) || { ngay: d, n: 0, hieu: 0, dung: 0, sai: [] }
  const giu = mach
  dangThi = true
  try {
    for (const x of ds.slice(0, 25)) {
      let ra = null
      try { ra = await hieuCau(x.hoi, true) } catch (e) { continue }
      const c = chamThi(x.dap, ra)
      cu.n++; if (c.hieu) cu.hieu++; if (c.dung) cu.dung++
      else cu.sai = [...cu.sai, { hoi: x.hoi, dap: x.dap, nova: String(ra?.chu || '').slice(0, 160), hieu: c.hieu }].slice(-8)
    }
  } finally { dangThi = false; mach = giu }
  kho.dat('kt:' + d, { ...cu }, 'kiểm tra', `thầy kiểm tra: hiểu ${cu.hieu}/${cu.n}, đúng ${cu.dung}/${cu.n}`, 'thay')
  await kho.choLuu()
  return cu
}
function guiThaySau() { clearTimeout(henGui); henGui = setTimeout(() => guiThay().catch(() => null), 5000) }
function chuaHieu(cau, pt) {
  // Khung chỉ có câu ngắn (chủ 20/12); gợi ý mẫu câu và cách dạy nằm trong phần chạm để xem (ly_do).
  if (pt.kieu === 'thieu_dau') return { chu: 'Bạn gõ có dấu giúp mình nhé.', ly_do: ['Mình chưa đoán được chữ không dấu. Ví dụ: “Chim có cánh.”'] }
  if (pt.viec) return { chu: 'Mình chưa biết vật được nói tới trong câu này.', ly_do: ['Dạy mình vật đó trước nhé, ví dụ: “Cây xoài là cây.”'] }
  const hoiCau = /\?\s*$/.test(cau), chu = !laKhach(kho)
  const ly = []
  if (coXungHo(cau)) ly.push('Mình hiểu tốt câu ngắn theo mẫu, như “Sẻ có bay không?”, “Huế ở đâu?”, hoặc phép tính như “15 nhân 7 bằng mấy?”. Gõ “Bạn làm được gì?” để xem thêm.')
  else { const m = goiY(cau, hoiCau); ly.push(`Mẫu gần nhất: “${m[0]}”, ví dụ: “${m[1]}”.`) }
  if (chu) ly.push(`Dạy mình cách đáp: Khi tôi nói “${cau.replace(/[.!?]+$/, '')}” thì trả lời “…”.`)
  // Gửi câu này cho thầy AI để thầy dạy mình cách hiểu (chủ 20/12).
  if (!imLang && /\p{L}+\s+\p{L}+/u.test(cau) && cau.length <= 150 && ghiCauChuaBiet(kho, cau.trim(), 'chua_hieu')) { guiThaySau(); ly.push('Mình đã gửi câu này cho thầy AI, thầy sẽ dạy mình cách hiểu.') }
  return { chu: 'Mình chưa hiểu câu này.', ly_do: ly }
}
// Khuôn hỏi học từ thầy ("{X} {Y} được hông" = "{X} có {Y} không"): đổi câu về mẫu rồi hiểu.
// Ưu tiên câu đổi ra mà NOVA trả lời được.
async function thuKhuon(cau) {
  const ds = kho.tatCa('kh:').filter(Boolean)
  if (!ds.length) return null
  let dau = null
  for (const c of apKhuon(ds, cau, (t) => kho.biet(t))) {
    const p2 = phanTich(c, (t) => kho.biet(t))
    if (['chua_hieu', 'thieu_dau', 'rong', 'day', 'ten_khac'].includes(p2.kieu)) continue
    const sau = await hieuCau(c, false)
    const ra = { ...sau, chu: `(Hiểu là: “${c}”)\n` + sau.chu }
    if (sau.tt !== 'chua_biet') return ra
    dau ||= ra
  }
  return dau
}
// Tai / miệng bằng mạng nơ-ron (cấu hình 'tai_mieng', mặc định TẮT; chỉ khi có mạng). Lỗi / quá 5 giây thì thôi.
const batTM = () => kho.cauHinh('tai_mieng', false)
async function goiTM(duong, du) {
  try {
    const ct = new AbortController(); const hen = setTimeout(() => ct.abort(), 5000)
    const r = await fetch(THAY_URL + duong, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(du), signal: ct.signal })
    clearTimeout(hen)
    return r.ok ? await r.json() : null
  } catch (e) { return null }
}
// Tai: AI viết lại câu NOVA không hiểu thành câu theo mẫu; máy kiểm tra không có vật / việc nào mới.
// Câu tai viết lại dùng được: bộ hiểu câu đọc ra câu hỏi, hoặc là câu hỏi khung chung ("X có vị gì?", "Con gì có vây?") mà hoiKhung hiểu.
function taiCauDung(c) {
  const p2 = phanTich(c, (t) => kho.biet(t))
  if (!['chua_hieu', 'thieu_dau', 'rong', 'day', 'ten_khac'].includes(p2.kieu)) return true
  if (traQuanHe(kho, c) || traHoSo(kho, c)) return true
  if (p2.kieu !== 'chua_hieu') return false
  const kh = hoiKhung(kho, c)
  return !!kh && (!kh.chua_biet || !!kh.hieu)
}
// Tai AI (chủ 22/12, cấu hình 'tai_ai', mặc định BẬT khi có mạng): câu tai nơ-ron không hiểu thì hỏi AI trên mây.
// AI nghe đúng (bộ não trả lời được) thì nhớ cách nói đó (dy:, tu 'tai_ai') để TAI NƠ-RON học, lần sau hiểu luôn không cần mạng.
const batTaiAI = () => kho.cauHinh('tai_ai', true)
async function thuTai(cau) {
  if (!batTaiAI() || dangThi || dangThuHieu) return null
  const d = await goiTM('/tai', { cau })
  const c = taiHopLe(cau, d && d.cau)
  if (!c) return null
  if (!taiCauDung(c)) return null
  const sau = await hieuCau(c, false)
  const traLoiDuoc = sau.tt && !['chua_biet', 'chua_hieu'].includes(sau.tt) && !sau.chua_biet
  if (traLoiDuoc && !laKhach(kho) && !kho.lay('ts:' + boDau(cau))) {
    kho.dat('dy:' + boDau(cau), { noi: cau, cau: c, luc: Date.now(), tu: 'tai_ai' }, 'tai AI dạy tai nơ-ron', `“${cau}” = “${c}”`, 'nova')
    if (!khongDau(cau)) hocKhuon(cau, c, 'nova')
    setTimeout(hocTai, 1500)
  }
  return { ...sau, chu: `(Tai AI nghe là: “${c}”)\n` + sau.chu, tn: { goc: cau, cau: c, tu: 'ai', nho: traLoiDuoc } }
}
// Miệng: AI nói lại câu trả lời kiến thức của NOVA; máy kiểm tra giữ đúng ý, mức chắc chắn, không thêm điều mới.
async function noiLai(cau, ra) {
  if (!batTM() || !ra || !['da_xac_minh', 'chua_chac', 'chua_biet'].includes(ra.tt)) return ra
  const dong = ra.chu.split('\n'), dau = dong.filter((x) => /^\((?:Hiểu là|Tai AI|Tai nơ-ron)/.test(x)), loi = dong.filter((x) => !/^\((?:Hiểu là|Tai AI|Tai nơ-ron)/.test(x)).join(' ')
  if (!loi) return ra
  const d = await goiTM('/mieng', { hoi: cau, dap: loi })
  const moi = miengHopLe(loi, d && d.chu, ra.tt, cau)
  if (!moi) return ra
  return { ...ra, chu: [...dau, moi].join('\n'), mieng: true, ly_do: [...(ra.ly_do || []), `Câu này do “miệng” AI nói lại cho tự nhiên. Lời gốc của NOVA: “${loi}”`] }
}
// Mạch chuyện: câu hỏi vừa trả lời (để hiểu "nó", "còn X thì sao?"). Chỉ trong bộ nhớ, tắt app là quên.
let mach = null
let luotTruoc = null // lượt vừa rồi { cau, chu, vat } cho câu đáp lại ("ủa vậy hả", "kể tiếp")
// Sổ mạch chuyện (chủ 23/12, mach-chuyen.js): vài lượt gần nhất, lưu riêng (không vào nhật ký), quá 30 phút thì quên.
let so = soMoi(), dangMach = false
const laHoiMach = (c) => /\?\s*$/.test(c) || HOI_TU.test(c) || HOI_CUOI.test(c) || !!rutGon(c).hoi
const coVatMach = (x) => kho.biet(x) && kho.cua(kho.khoaCua(x)).some((p) => (p.qh === 'là' || p.qh === 'là một') && p.tt !== 'bi_bac_bo')
// Vật được hỏi trong câu đã hiểu: chủ ngữ của câu hỏi; câu khung chung thì tên đã biết đứng đầu; "A và B" thì cả hai.
function vatCua(c) {
  const s = String(c || '').replace(/^\(Hiểu là: “|”\)$/g, '').replace(/[?.!]+\s*$/, '').trim()
  const hai = s.match(/^(?:so sánh\s+)?(.+?)\s+(?:và|với|hay)\s+(.+?)(?:\s+(?:khác|giống|có|là|ai|con nào|cái nào|thì).*)?$/i)
  if (hai) { const a = hai[1].replace(/^(?:con|cái|quả|trái)\s+/i, ''), b = hai[2].replace(/^(?:con|cái|quả|trái)\s+/i, ''); if (kho.biet(a) && kho.biet(b)) return [a, b] }
  const pt = phanTich(s + (/[?]$/.test(c) ? '?' : ''), (t) => kho.biet(t))
  const ct = pt.ve?.ct || pt.ct
  if (ct && typeof ct === 'string' && kho.biet(ct)) return [ct]
  const w = s.split(/\s+/)
  for (let n = Math.min(4, w.length); n >= 1; n--) { const x = w.slice(0, n).join(' '); if (kho.biet(x) && !/^(?:con|cái|quả|gì|nào|ai|những)$/i.test(x)) return [x.replace(/^(?:con|cái|quả|trái)\s+/i, '')] }
  return []
}
function ghiMach(cau, ra) {
  if (!ra || ra.khongMach || dangThi || !kho) return
  const chu = String(ra.chu || '')
  if (/^(?:\(Hiểu là[^\n]*\n)?(?:Mình chưa hiểu|Bạn gõ có dấu)/.test(chu)) return
  if (ra.doan && ra.doan.cach !== 'mach') {
    // NOVA đang hỏi lại ý: vẫn nhớ vật được hỏi (để "màu gì?" sau đó hiểu đúng vật), không nhớ câu trả lời.
    const hl0 = chu.match(/^\(Hiểu là: “(.+?)”\)/), v0 = vatCua(hl0 ? hl0[1] : String(cau))
    if (v0.length) { ghiLuot(so, { hoi: hl0 ? hl0[1] : String(cau).trim(), cts: v0, chu: '', day: true }); luuMach(so) }
    return
  }
  if (ra.doan) return
  const hl = chu.match(/^\(Hiểu là: “(.+?)”\)/)
  const hoi = hl ? hl[1] : String(cau).trim()
  const day = !laHoiMach(hoi) && !/\?\s*$/.test(hoi)
  const dong = chu.split('\n').filter((x) => !/^\((?:Hiểu là|Tai AI|Tai nơ-ron)/.test(x)).join(' ')
  ghiLuot(so, { hoi, cts: ra.ho_so ? [String(ra.ho_so).toLowerCase()] : ra.vat ? [String(ra.vat)] : vatCua(hoi), ds: ra.ds || [], ly: ra.ly_do || [], chu: dong, tt: ra.tt, day })
  luuMach(so)
}
// Câu thiếu ý: tra sổ (đại từ, câu cụt, "còn …", danh sách, "tại sao", câu dạy có "nó").
async function traMach(cau) {
  // Câu tự đủ nghĩa theo cột ("có bao nhiêu loài chim", "kể hết về hổ") thì không ghép vật của câu trước.
  { const h = traHoSo(kho, cau) || traQuanHe(kho, cau); if (h && !h.chua_biet) return null }
  if (dangMach || dangThi || !conHan(so)) return null
  const tm = theoMach(cau, so, { biet: (t) => kho.biet(t), coVat: coVatMach, laHoi: laHoiMach })
  if (!tm) return null
  const chay = async (c) => { dangMach = true; try { return await API.gui0(c) } finally { dangMach = false } }
  if (tm.ly) return { ...traLy(tm.ly), khongMach: true }
  if (tm.hoiLai) return { chu: 'Bạn hỏi về cái nào?', doan: { goc: cau, cau: tm.hoiLai[0], ds: tm.hoiLai, cach: 'mach' } }
  if (tm.day) return { chu: `Ý bạn là: “${tm.day}”?`, doan: { goc: cau, cau: tm.day, ds: [tm.day], cach: 'mach' }, ly_do: ['Mình hiểu “nó” theo câu vừa nói. Bấm Đúng thì mình mới nhớ.'] }
  if (tm.cau) {
    const sau = await chay(tm.cau)
    if (/^(?:\(Hiểu là[^\n]*\n)?Mình chưa hiểu/.test(String(sau.chu || ''))) return null
    return { ...sau, chu: (/^\(Hiểu là/.test(sau.chu) ? '' : `(Hiểu là: “${tm.cau}”)\n`) + sau.chu, ly_do: [...(sau.ly_do || []), `Theo mạch chuyện: ${tm.cach}.`] }
  }
  if (tm.nhieu) {
    const dong = [], ly = []
    for (const c of tm.nhieu) { const r = await chay(c); dong.push('• ' + String(r.chu || '').split('\n').filter((x) => !/^\(/.test(x)).join(' ')); ly.push(...(r.ly_do || []).slice(0, 2)) }
    return { chu: dong.join('\n'), tt: 'tra_cuu', ly_do: [...ly, `Theo mạch chuyện: ${tm.cach}.`], khongMach: true }
  }
  if (tm.loc) {
    // "Trong đó quả nào ngọt": hỏi "quả gì có vị ngọt" trên cả kho rồi giữ những tên trong danh sách vừa trả lời.
    const q = chuanHoi(`${tm.loc.loai || 'cái'} gì ${tm.loc.vi_ngu}?`)
    const kh = hoiKhung(kho, q)
    if (!kh || (kh.chua_biet && !kh.hieu)) return null
    const K = (x) => kho.khoaCua(String(x).toLowerCase())
    const trong = new Set(tm.loc.ds.map(K)), co = (kh.ds || []).filter((x) => trong.has(K(x)))
    const phai = q.replace(/^\S+\s+gì\s+/i, '').replace(/[?]$/, '')
    return { chu: co.length ? `Trong đó, ${co.join(', ')} ${phai}.` : `Trong ${tm.loc.ds.slice(0, 5).join(', ')}${tm.loc.ds.length > 5 ? '…' : ''}, mình chưa biết cái nào ${phai}.`,
      tt: co.length ? 'tra_cuu' : 'chua_biet', ds: co, ly_do: [...(kh.ly_do || []).filter((x) => co.some((c) => x.toLowerCase().includes(c.toLowerCase()))), `Theo mạch chuyện: “trong đó” là ${tm.loc.ds.slice(0, 10).join(', ')}.`] }
  }
  return null
}
// Tai nơ-ron trên máy (cấu hình 'tai_no_ron', mặc định BẬT, không cần mạng). Học lại khi có khuôn / cách nói mới.
let tai = null, taiHoc = null
const batTNR = () => kho.cauHinh('tai_no_ron', true)
async function thuTaiNR(cau) {
  if (!batTNR() || !tai) return null
  if (kho.lay('ts:' + boDau(cau))) return null // chủ đã bấm "Sai" cho câu này
  const r = tai.nghe(cau, (t) => kho.biet(t), 0.7, (t) => (kho.biet(t) ? kho.cua(kho.khoaCua(t)).length + 1 : 0))
  const c = r && taiHopLe(cau, r.cau)
  if (!c) return null
  if (!taiCauDung(c)) return null
  const sau = await hieuCau(c, false)
  return { ...sau, chu: `(Tai nơ-ron nghe là: “${c}”)\n` + sau.chu, tn: { goc: cau, cau: c } }
}
const HIEU_VAI_RE = /^(?:\([^\n]*\n)?Mình (?:hiểu bạn hỏi |biết .+, nhưng chưa có dữ liệu vì sao )/
const NHO_RE = /^(?:(?:bạn|nova|cậu|em)\s+(?:ơi\s*,?\s*)?)?(?:hãy|mời bạn|cho (?:mình|tôi|tớ|em|tui) (?:biết|nghe|hỏi)|kể|nói (?:cho|về|thử|sơ)|giới thiệu|mô tả|miêu tả|tả|liệt kê|giải thích|bạn (?:có thể |nói |kể |mô tả )?(?:kể|nói|mô tả|miêu tả|thử))/i
async function taiTraLoi(cau) {
  if (!batTNR() || !tai || kho.lay('ts:' + boDau(cau))) return null
  const r = tai.nghe(cau, (t) => kho.biet(t), 0.7, (t) => (kho.biet(t) ? kho.cua(kho.khoaCua(t)).length + 1 : 0))
  const c = r && taiHopLe(cau, r.cau)
  if (!c || boDau(c) === boDau(cau)) return null
  imLang = true
  let sau; try { sau = await API.gui0(c) } catch (e) { return null } finally { imLang = false }
  const chu = String(sau?.chu || '')
  if (!sau || sau.doan || /^(?:\(Hiểu là[^\n]*\n)?(?:Mình chưa hiểu|Bạn gõ có dấu|Ý bạn là|Mình chưa biết vật)/.test(chu)) return null
  return { ...sau, chu: `(Tai nơ-ron nghe là: “${c}”)\n` + chu.replace(/^\(Hiểu là[^\n]*\n/, ''), tn: { goc: cau, cau: c } }
}
// Học từng lát ≤ 25 ms, nghỉ 15 ms giữa các lát (bộ não vẫn trả lời được trong lúc học); xong thì lưu trọng số.
let dangHocTai = false
async function hocTai() {
  if (dangHocTai || !kho || !taiCanHoc()) return
  dangHocTai = true
  try {
    taiHoc = new TaiNoRon(); taiHoc.chuanBi(kho)
    while (taiHoc && !taiHoc.hocLat(25)) await new Promise((ok) => setTimeout(ok, 15))
    if (taiHoc) { tai = taiHoc; await luuTai(tai.xuat()) }
  } catch (e) { console.error('Tai nơ-ron lỗi', e) } finally { taiHoc = null; dangHocTai = false }
}
function taiCanHoc() { return batTNR() && !taiHoc && (!tai || tai.dau !== TaiNoRon.dauDuLieu(kho)) }
// Câu kết bằng từ hỏi ("… có râu hông", "… ko") là câu HỎI dù không có dấu "?": không bao giờ ghi nhớ như câu dạy.
// Có từ hỏi ("gà mấy chân", "cá voi là con gì thế"): là câu hỏi, không bao giờ ghi nhớ như câu dạy.
const HOI_TU = /(?:^|\s)(?:mấy|bao nhiêu|bao nhiu)\s|(?:^|\s)(?:gì|đâu|nào|sao)(?:\s+(?:vậy|thế|nhỉ|ta|hả|ạ|đó|đấy|nhở))?\s*[.!]*\s*$/i
const HOI_CUOI = /(?:^|\s)(?:hông|hôn|hem|ko|kg(?<!\d\s?kg)|không|chưa|hả|hở|chăng)(?:\s+(?:dạ|vậy|ạ|nhỉ|ta|thế|nhở))?\s*[.!]*\s*$/i
async function hieuCau(cau, choDoan = true) {
  let pt = phanTich(cau, (t) => kho.biet(t))
  // Rút gọn câu hỏi (chủ 22/12): bỏ chữ thừa, gom chữ cùng nghĩa ("có biết" = "biết", bỏ "không / chứ" cuối câu…).
  // Câu gốc không hiểu, bị hiểu lầm thành câu dạy, hay là "có biết" mà bị bắt nhầm thì dùng câu rút gọn.
  const rg = rutGon(cau)
  if (rg.hoi && boDau(rg.gon) !== boDau(cau)) {
    const p2 = phanTich(rg.gon, (t) => kho.biet(t))
    const xau = ['chua_hieu', 'day', 'ten_khac', 'thieu_dau'].includes(pt.kieu) || (pt.kieu === 'co_khong' && /^(?:bạn|nova|cậu|em|mày)$/i.test(String(pt.ve?.ct || '')))
    if (p2.kieu === 'co_biet' && pt.kieu !== 'co_biet' || (xau && !['chua_hieu', 'thieu_dau', 'rong', 'day', 'ten_khac'].includes(p2.kieu))) pt = { ...p2, cau }
  }
  if ((pt.kieu === 'day' || pt.kieu === 'ten_khac') && (rg.hoi || HOI_CUOI.test(cau) || HOI_TU.test(cau))) pt = { kieu: 'chua_hieu', cau }
  // Câu hỏi đọc được nhưng vật được hỏi lạ ("Bò nó có ăn cỏ không?" → vật "bò nó"): nhờ tai nơ-ron nghe lại trước (chủ 23/12).
  if (choDoan && ['co_khong', 'la_gi', 'o_dau', 'dem', 'phai_la'].includes(pt.kieu)) {
    const ct = String(pt.ve?.ct || pt.ct || '').trim()
    if (ct && !kho.biet(ct) && !/^(?:bạn|nova|cậu|em|mày|tôi|mình)$/i.test(ct)) { const k = await thuTaiNR(cau); if (k && k.tt !== 'chua_biet' && !k.chua_biet) return k }
    if (ct && !kho.biet(ct) && !/^(?:bạn|nova|cậu|em|mày|tôi|mình)$/i.test(ct) && pt.kieu !== 'la_gi') { const k = await thuLuoi(cau, ct); if (k) return k }
  }
  if (pt.kieu === 'thieu_dau' || pt.kieu === 'chua_hieu' || pt.kieu === 'rong') {
    // Câu trò chuyện nói khác mẫu ("bạn rành tiếng Việt hông"): so chữ với câu ví dụ, trả lời luôn.
    const g = pt.kieu === 'chua_hieu' ? (doanGiaoTiep(kho, cau, giongChu) || (await doanNghia(cau))) : null
    if (g) return g
    if (pt.kieu === 'chua_hieu') { const t = await hoiTen(cau); if (t) return t }
    // Khung hỏi chung: "Cây trắc dùng để làm gì?", "Con gì ăn chuột?" (chủ 21/12).
    const kh = pt.kieu === 'chua_hieu' ? (hoiKhung(kho, rg.hoi ? rg.gon : cau) || hoiKhung(kho, cau)) : null
    if (kh && !kh.chua_biet) return { chu: kh.chu, tt: kh.tt, ly_do: kh.ly_do, ds: kh.ds }
    // Tai nơ-ron trước khuôn đoán (khuôn đoán hay hỏi lại "Ý bạn là…"; tai chỉ trả lời khi nghe chắc và bộ não trả lời được).
    if (choDoan && pt.kieu === 'chua_hieu') { const k = await thuTaiNR(cau); if (k) return k }
    if (choDoan && pt.kieu === 'chua_hieu') { const k = await thuKhuon(cau); if (k) return k }
    if (choDoan && pt.kieu === 'chua_hieu') { const k = await thuTai(cau); if (k) return k }
    const d = choDoan && pt.kieu !== 'rong' && !pt.viec ? await thuDoan(cau) : null
    if (d && d.gt) return dapTheoY(kho, d.gt)
    if (d && d.nho) { const sau = await hieuCau(d.nho, false); return { ...sau, chu: `(Hiểu là: “${d.nho}”)\n` + sau.chu } }
    if (d) return { chu: d.doan.ds.length > 1 ? 'Ý bạn là câu nào?' : `Ý bạn là: “${d.doan.cau}”${/\?$/.test(d.doan.cau) ? '' : '?'}`, doan: d.doan }
    // Hiểu câu hỏi (khung chung) nhưng chưa biết đáp: gửi thầy như câu hỏi, không phải câu chưa hiểu.
    if (kh && kh.hieu) {
      if (!dangThi && !imLang && ghiCauChuaBiet(kho, cau.trim())) guiThaySau()
      return { chu: kh.chu, tt: 'chua_biet', ly_do: ['Mình đã gửi câu hỏi này cho thầy AI, thầy sẽ dạy mình câu trả lời.'] }
    }
    return chuaHieu(cau, pt)
  }
  // Chuyện riêng của người nói ("Mình bị nhức đầu.", "Bụng mình réo quá.") không phải kiến thức: không ghi nhớ (chủ 24/12).
  // Đoán ý trò chuyện (chữ giống, rồi mô hình nghĩa gần); không đoán được thì đáp nhẹ nhàng.
  if (pt.kieu === 'day' && laChuyenRieng(pt)) {
    const g = doanGiaoTiep(kho, cau, giongChu) || (await doanNghia(cau))
    if (g) return g
    return { chu: chon1(['Mình nghe rồi nè. Bạn kể thêm đi.', 'Vậy à. Rồi sao nữa?', 'Mình hiểu rồi. Bạn muốn mình giúp gì không?']), tt: 'tro_chuyen', ly_do: ['Đây là chuyện riêng của bạn nên mình không ghi nhớ thành kiến thức.'] }
  }
  if (pt.kieu === 'day' || pt.kieu === 'ten_khac') return dayChu(pt)
  if (pt.kieu === 'co_biet') return (await traLoiBiet(pt, cau, choDoan)) || chuaHieu(cau, { kieu: 'chua_hieu' })
  let r = hoi(kho, pt)
  // "Sư tử có ăn thịt không?": điều được học dưới dạng quan hệ ("thức ăn: thịt") chứ không phải "có ăn thịt" (chủ 24/12).
  if (r.chua_biet && pt.kieu === 'co_khong' && pt.ve?.qh === 'có') {
    const mv = String(pt.ve.dt).match(/^(?:(?:thường|hay)\s+)?(ăn|cần|sống ở|ở|gây ra|dùng để)\s+(.+)$/i)
    const QH = { 'ăn': 'thức ăn', 'cần': 'cần', 'sống ở': 'ở', 'ở': 'ở', 'gây ra': 'gây ra', 'dùng để': 'dùng để' }
    if (mv) { const r2 = hoi(kho, { ...pt, ve: { ...pt.ve, qh: QH[mv[1].toLowerCase()], dt: mv[2], xp: false } }); if (!r2.chua_biet) r = r2 }
  }
  // Hỏi về chính NOVA ("bạn có biết hát không?") mà kho không có: đó là câu trò chuyện, không phải kiến thức thiếu
  // (không gửi thầy AI). Đoán ý trò chuyện; không được thì nói thật mình hiểu được gì.
  const chuNgu = String(pt.ve?.ct || pt.ct || '').toLowerCase()
  if (r.chua_biet && /^(?:bạn|nova|cậu|em)$/.test(chuNgu)) {
    const g = doanGiaoTiep(kho, cau, giongChu) || (choDoan ? await doanYB(cau, [], viDuGT(kho)) : null)
    if (g && g.gt) return dapTheoY(kho, g.gt)
    if (g && g.chu) return g
    return chuaHieu(cau, { kieu: 'chua_hieu' })
  }
  if (r.chua_biet && choDoan) { const k = await thuKhuon(cau); if (k && k.tt !== 'chua_biet') return k }
  const ctMach = pt.ve?.ct || pt.ct
  if (ctMach && pt.kieu !== 'phan_thuc') mach = { ct: String(ctMach), cau: pt.cau }
  // "X là gì?" mà NOVA chưa có điều nào về X: tra từ điển mở (chủ 22/12).
  // Gặp từ lạ (chủ 23/12 "nova còn yếu từ vựng"): vẫn đọc nghĩa từ điển, và gửi "X là gì?" cho thầy dạy thành điều NOVA biết.
  // Biết tên mà chưa biết đáp: lưới từ chỉ ra từ đồng nghĩa / loại cha đã biết thì hỏi theo từ đó (chủ 29/12).
  if (r.chua_biet && choDoan && ['co_khong', 'o_dau', 'dem', 'phai_la', 'thuoc_tinh'].includes(pt.kieu)) {
    const ct = String(pt.ve?.ct || pt.ct || '').trim()
    if (ct && !/^(?:bạn|nova|cậu|em|mày|tôi|mình)$/i.test(ct)) { const k = await thuLuoi(cau, ct); if (k) return k }
  }
  if (r.chua_biet && pt.kieu === 'la_gi') {
    const td = await traTu(pt.ct)
    if (td) {
      const o = await kemLuoi(noiTuDien(td), td.tu)
      if (!dangThi && !imLang && ghiCauChuaBiet(kho, `${hoa(String(pt.ct))} là gì?`)) { guiThaySau(); o.ly_do = [...(o.ly_do || []), 'Mình đã gửi từ này cho thầy AI, thầy sẽ dạy mình thêm.'] }
      return o
    }
  }
  if (r.chua_biet) {
    // Hỏi về tên NOVA chưa biết mà gần giống tên đã biết ("Tokyo" – "Tô-ky-ô"): hỏi lại ý.
    const d = choDoan ? await thuDoan(cau, true) : null
    if (d && d.nho) { const sau = await hieuCau(d.nho, false); return { ...sau, chu: `(Hiểu là: “${d.nho}”)\n` + sau.chu } }
    if (d) return { chu: `Mình chưa biết điều này. Ý bạn là: “${d.doan.cau}”`, doan: d.doan }
    if (!dangThi && !imLang && ghiCauChuaBiet(kho, cau)) guiThaySau()
    return { chu: r.chu, tt: r.tt, ly_do: [...(r.ly_do || []), 'Mình đã gửi câu hỏi này cho thầy AI, thầy sẽ dạy mình câu trả lời.'], chon: goiChon(r.chon) }
  }
  return { chu: r.chu, tt: r.tt, ly_do: r.ly_do, chon: goiChon(r.chon) }
}

// "Bạn có biết X không?" (chủ 21/12): X là câu hỏi ("mèo ăn gì") thì NOVA thử trả lời; X là một vật thì kể điều biết về X.
// Có thì "Mình biết: …" kèm đáp án; chỉ đoán được thì "Mình không chắc, …"; không có thì "Mình chưa biết" (gửi thầy).
const SAI_KIEU = ['chua_hieu', 'thieu_dau', 'rong', 'day', 'ten_khac', 'co_biet']
// Viết thường chữ đầu (đứng sau "Mình biết:"), trừ khi đó là tên riêng ("Huế", "Hà Nội").
function thuong1(s) {
  s = String(s); const w = s.split(' ')
  for (let n = Math.min(3, w.length); n >= 1; n--) { const t = w.slice(0, n).join(' ').replace(/[.,:;]+$/, ''); if (kho.biet(t) && /^\p{Lu}/u.test(kho.ten(kho.khoaCua(t)))) return s }
  return s.replace(/^\p{Lu}/u, (c) => c.toLowerCase())
}
const CHUA_CHAC = /\s*\((?:chưa chắc|giả thuyết|mâu thuẫn)\)/g
// Gộp các điều đã biết về một vật thành một câu tự nhiên (chủ 22/12): "là gì → ở đâu → điều khác", tối đa ~4 ý.
// ["Rạch Giá là thành phố", "Rạch Giá ở Kiên Giang", "Rạch Giá ở Việt Nam"] → "Rạch Giá là thành phố ở Kiên Giang, Việt Nam."
export function gomCau(ten, ds) {
  const T = String(ten), dau = T.toLowerCase() + ' '
  const la = [], o = [], khac = [], rieng = []
  for (const c0 of ds) {
    const c = String(c0).replace(/[.!]+$/, '').trim()
    if (!c.toLowerCase().startsWith(dau)) { rieng.push(c); continue }
    const r = c.slice(dau.length)
    const them = (ds2, v) => { if (!ds2.some((y) => y.toLowerCase() === v.toLowerCase())) ds2.push(v) } // "là thành phố" = "là một thành phố"
    if (/^là\s/i.test(r)) them(la, r.replace(/^là\s+(?:một\s+)?/i, ''))
    else if (/^ở\s/i.test(r)) them(o, r.replace(/^ở\s+/i, ''))
    else them(khac, r)
  }
  const ten1 = T.replace(/^\p{Ll}/u, (ch) => ch.toUpperCase())
  const laV = la.slice(0, 2), oV = o.filter((x) => !laV.some((l) => l.includes(x))).slice(0, 2)
  let s = ten1
  if (laV.length) s += ' là ' + laV.join(' và ')
  if (oV.length) s += ' ở ' + oV.join(', ')
  const conCho = Math.max(1, 4 - laV.length - oV.length), kV = khac.slice(0, conCho)
  if (kV.length) s += (laV.length || oV.length ? ', ' : ' ') + kV.join(', ')
  if (s === ten1) return rieng.length ? rieng.slice(0, 2).map((x) => x.replace(/^\p{Ll}/u, (ch) => ch.toUpperCase())).join('. ') + '.' : ''
  return s + '.' + (rieng.length && laV.length + oV.length + kV.length < 4 ? ' ' + rieng[0].replace(/^\p{Ll}/u, (ch) => ch.toUpperCase()) + '.' : '')
}
// Câu chỉ có một cái tên ("tây ninh?", "Bạc Liêu?", "gà?"): tìm trong điều đã biết → từ điển → trả lời luôn, không hỏi lại.
const TU_HOI_TEN = /(?:^|\s)(?:gì|mấy|đâu|ai|nào|sao|bao nhiêu|là|có|ở|không|của|và|thì|với)(?:\s|$)/i
// Lưới từ (chủ 29/12): thêm một dòng liên hệ dưới nghĩa từ điển, kèm nút xem lưới.
async function kemLuoi(o, tu) {
  const lt = await taiLuoi(), m = mucCua(lt, tu)
  if (!m) return o
  const dong = ['l', 'd', 't', 'g'].filter((k) => m.o[k] && m.o[k].length).map((k) => `${TEN_MOI[k].toLowerCase()}: ${m.o[k].slice(0, 4).join(', ')}`)
  return { ...o, ...(dong.length ? { chu: o.chu + `\nLưới từ: ${dong.join(' · ')}.` } : {}), luoi: noiLuoi(lt, m.tu)?.luoi }
}
// Từ lạ trong câu hỏi: lưới từ chỉ ra từ đã biết đứng thay (đồng nghĩa, hoặc loại cha) → hỏi lại bằng từ đó, ghi rõ "theo lưới từ".
async function thuLuoi(cau, ct) {
  const lt = await taiLuoi()
  const t = lt && thayBang(lt, ct, (w) => kho.biet(w))
  if (!t) return null
  const i = String(cau).toLowerCase().indexOf(String(ct).toLowerCase())
  if (i < 0) return null
  const c2 = hoa(String(cau).slice(0, i) + t.thay + String(cau).slice(i + String(ct).length))
  const r = await hieuCau(c2, false)
  if (!r || r.doan || r.chua_biet || r.tt === 'chua_biet' || /^(?:\([^\n]*\n)?(?:Mình chưa|Ý bạn là|Bạn gõ có dấu)/.test(String(r.chu || ''))) return null
  const cach = t.cach === 'dong' ? `“${ct}” đồng nghĩa với “${t.thay}”` : `“${ct}” là một loại ${t.chuoi.slice(1).join(' → ')}`
  return { ...r, chu: `(Theo lưới từ: ${cach}, nên mình trả lời theo ${t.thay}${t.cach === 'loai' ? ', chưa chắc' : ''}.)\n` + String(r.chu).replace(/^\(Hiểu là[^\n]*\n/, ''),
    tt: t.cach === 'loai' ? 'gia_thuyet' : (r.tt === 'da_xac_minh' ? 'chua_chac' : r.tt), luoi: noiLuoi(lt, ct)?.luoi,
    ly_do: [`Lưới từ (rút từ từ điển): ${t.chuoi.join(' → ')}.`, ...(r.ly_do || [])] }
}
// Hỏi về mối liên hệ của một từ: "lưới từ chó", "chó liên quan tới những từ nào", "từ đồng nghĩa với ô tô", "nóng trái nghĩa với gì".
const LUOI_RE = [
  [/^(?:xem\s+)?(?:lưới từ|liên hệ|mối liên hệ)(?:\s+của)?\s+(?:từ\s+)?["“]?(.+?)["”]?\s*\??$/i, null],
  [/^(?:các\s+|những\s+)?từ\s+(?:liên quan|gần nghĩa|cùng nhóm)\s+(?:với|tới|đến)\s+["“]?(.+?)["”]?\s*\??$/i, ['g', 'n', 'l', 'c', 'd']],
  [/^(?:từ\s+)?["“]?(.+?)["”]?\s+(?:liên quan|gần nghĩa|liên hệ)\s+(?:với|tới|đến)\s+(?:những\s+|các\s+)?(?:từ\s+)?(?:gì|nào)\s*\??$/i, ['g', 'n', 'l', 'c', 'd']],
  [/^(?:các\s+|những\s+)?từ\s+đồng nghĩa\s+(?:với|của)\s+["“]?(.+?)["”]?(?:\s+là gì)?\s*\??$/i, ['d']],
  [/^(?:từ\s+)?["“]?(.+?)["”]?\s+đồng nghĩa\s+(?:với\s+)?(?:từ\s+)?(?:gì|nào)\s*\??$/i, ['d']],
  [/^(?:các\s+|những\s+)?từ\s+trái nghĩa\s+(?:với|của)\s+["“]?(.+?)["”]?(?:\s+là gì)?\s*\??$/i, ['t']],
  [/^(?:từ\s+)?["“]?(.+?)["”]?\s+trái nghĩa\s+(?:với\s+)?(?:từ\s+)?(?:gì|nào)\s*\??$/i, ['t']],
  [/^(?:có\s+)?(?:những\s+|các\s+)?loại\s+(.+?)\s+(?:nào|gì)\s+trong từ điển\s*\??$/i, ['c']],
]
async function hoiLuoi(cau) {
  const s = String(cau).trim()
  for (const [re, chi] of LUOI_RE) {
    const m = s.match(re)
    if (!m || m[1].split(/\s+/).length > 4) continue
    const lt = await taiLuoi()
    const o = lt && noiLuoi(lt, m[1], chi)
    if (o) return { ...o, tt: 'tu_dien', ly_do: ['Lưới từ rút tự động từ Wiktionary tiếng Việt và ConceptNet (CC BY-SA 4.0). Đây là mối liên hệ giữa các TỪ, chưa phải điều mình đã học; thầy AI đang chấm dần.'] }
    return { chu: `Lưới từ chưa có mối liên hệ ${chi && chi.length === 1 ? TEN_MOI[chi[0]].toLowerCase() + ' ' : ''}nào cho “${m[1]}”.`, tt: 'chua_biet' }
  }
  return null
}
async function hoiTen(cau, laTen = false) { // laTen: đã biết chắc là một cái tên (con vật), bỏ giới hạn số chữ
  const hoiDau = /\?\s*$/.test(cau)
  const x = String(cau).replace(/[?.!]+\s*$/, '').replace(/\s+(?:vậy|nhỉ|nhở|hả|à|ạ|thế|ta)\s*$/i, '').trim()
  const w = x.split(/\s+/)
  if (!x || (!laTen && (w.length > 4 || TU_HOI_TEN.test(x) || /[\d=+*/<>:;,]/.test(x)))) return null
  let ten = x
  if (!kho.biet(ten)) { const ngan = ten.replace(/^(?:con|cây|quả|trái|xe|cái|chiếc|hoa|loài|tỉnh|thành phố|sông|núi|nước)\s+/i, ''); if (ngan !== ten && kho.biet(ngan)) ten = ngan }
  if (kho.biet(ten)) {
    const b = bietVe(kho, ten)
    const chu = b.n ? gomCau(b.ten, b.cau) : ''
    if (chu) return { chu, tt: 'tra_cuu', ly_do: b.nguon.slice(0, 20) }
  }
  const td = await traTu(x)
  if (td) return kemLuoi(noiTuDien(td), td.tu)
  if (!hoiDau) return null
  if (!dangThi && !imLang && ghiCauChuaBiet(kho, `${x} là gì?`)) guiThaySau()
  return { chu: `Mình chưa biết về ${thuong1(x)}.`, tt: 'chua_biet', ly_do: ['Mình đã gửi tên này cho thầy AI, thầy sẽ dạy mình.'] }
}

async function traLoiBiet(pt, cau, choDoan) {
  let x = pt.x.replace(/[.?!]+$/, '').trim()
  // "xe ô tô" = "ô tô", "con mèo" = "mèo", "cây xoài" = "xoài" khi kho chỉ biết tên ngắn (hoặc ngược lại).
  if (!kho.biet(x)) { const ngan = x.replace(/^(?:con|cây|quả|trái|xe|cái|chiếc|hoa|loài)\s+/i, ''); if (ngan !== x && kho.biet(ngan)) x = ngan }
  const q = x.replace(/^\p{Ll}/u, (c) => c.toUpperCase()) + '?'
  const ptq = phanTich(q, (t) => kho.biet(t))
  // Tên ngắn (≤ 2 từ, không từ hỏi) là một vật, không phải câu hỏi ("ô tô" không phải "ô có tô").
  const tenNgan = x.split(/\s+/).length <= 2 && !/(?:^|\s)(?:gì|mấy|đâu|ai|nào|sao|bao nhiêu)(?:\s|$)/i.test(x)
  if (!tenNgan && (!SAI_KIEU.includes(ptq.kieu) || tachKhung(q))) {
    const r = await hieuCau(q, choDoan)
    const chu = String(r.chu || '').split('\n').filter((l) => !/^\((?:Hiểu là|Tai)/.test(l)).join(' ').trim()
    if (r.doan || /chưa hiểu|Ý bạn là/i.test(chu)) return null
    if (r.tt === 'chua_biet' || /^Mình chưa biết/i.test(chu)) return { ...r, chu: `Mình chưa biết ${thuong1(x)}.`, tt: 'chua_biet' }
    const chac = (r.tt === 'da_xac_minh' || r.tt === 'tra_cuu' || r.tt === 'tinh') && chu.search(CHUA_CHAC) < 0
    const sach = chu.replace(CHUA_CHAC, '')
    return { ...r, chu: chac ? 'Mình biết: ' + thuong1(sach) : 'Mình không chắc, ' + (/^(?:Có lẽ|Mình đoán)/i.test(sach) ? thuong1(sach) : 'có lẽ ' + thuong1(sach)) }
  }
  const b = bietVe(kho, x)
  if (!b.n || !kho.biet(x)) {
    // X là một câu khẳng định ("chim có cánh"): hỏi xác nhận, nói điều đúng.
    const ptd = phanTich(x, (t) => kho.biet(t))
    const coKhung = /(?:^|\s)(?:là|có|ở|không|của|trái với|giống|dùng để|gây ra|lớn hơn|nhỏ hơn|bằng)(?:\s|$)/i.test(x) || (ptd.ve && kho.biet(ptd.ve.ct))
    if (!tenNgan && ptd.kieu === 'day' && !ptd.dk?.length && coKhung) {
      const r = await hieuCau(q.replace(/\?$/, ', đúng không?'), choDoan)
      if (r.tt === 'chua_biet' || /^Mình chưa biết/i.test(r.chu)) return { ...r, chu: `Mình chưa biết ${thuong1(x)} hay không.`, tt: 'chua_biet' }
      if (!/chưa hiểu|Ý bạn là/i.test(r.chu) && !r.doan) {
        const chac = (r.tt === 'da_xac_minh' || r.tt === 'tra_cuu') && String(r.chu).search(CHUA_CHAC) < 0
        const su = String(r.chu).replace(CHUA_CHAC, '').replace(/^(?:có lẽ |mình đoán là )?(?:không đúng|đúng|có|không)[.:,]\s*/i, '')
        return { ...r, chu: (chac ? 'Mình biết: ' : 'Mình không chắc, có lẽ ') + thuong1(su) }
      }
    }
  }
  if (b.n) {
    const gom = gomCau(b.ten, b.cau)
    return { chu: 'Mình biết: ' + gom, tt: 'tra_cuu', ly_do: b.nguon.slice(0, 20) }
  }
  // Không phải vật đã biết: có thể là câu trò chuyện ("Bạn có biết hát không?").
  const g = doanGiaoTiep(kho, cau, giongChu)
  if (g) return g
  if (!dangThi && !imLang && ghiCauChuaBiet(kho, cau.trim())) guiThaySau()
  const td = await traTu(x)
  if (td) { const o = await kemLuoi(noiTuDien(td), td.tu); return { ...o, chu: `Mình chưa học về ${thuong1(x)}, nhưng ${o.chu.replace(/^T/, 't')}` } }
  return { chu: `Mình chưa biết về ${thuong1(x)}.`, tt: 'chua_biet', ly_do: ['Mình đã gửi câu hỏi này cho thầy AI, thầy sẽ dạy mình.'] }
}

// Bài toán có đề: "Con bò có 4 chân. 10 con bò có mấy chân?" (hoặc viết liền không dấu chấm).
// Câu đề là điều GIẢ SỬ của bài (thế giới tạm), không ghi nhớ vào não; câu cuối là câu hỏi.
const LA_HOI = ['dem', 'so_dem', 'tim_dem', 'co_khong', 'la_gi', 'o_dau', 'thuoc_tinh']
function tachDeBai(kho, cau) {
  const pt = (c) => phanTich(c, (t) => kho.biet(t))
  const laDe = (c) => { const p = pt(c); return p.kieu === 'day' && !p.dk?.length && !HOI_TU.test(c) ? p : null }
  const laHoi = (c) => { const p = pt(c); return LA_HOI.includes(p.kieu) ? p : null }
  const cauSach = String(cau).trim()
  const phan = cauSach.split(/(?<=[.!;,])\s+/).map((x) => x.trim()).filter(Boolean)
  if (phan.length >= 2) {
    const q = laHoi(phan.at(-1)), de = phan.slice(0, -1).map((c) => laDe(c.replace(/[,;]$/, '')))
    if (q && de.every(Boolean)) return { de, q, chu: phan.slice(0, -1).map((c) => c.replace(/[.,;!]+$/, '')) }
  }
  const w = cauSach.replace(/[?]+$/, '').split(/\s+/)
  for (let i = w.length - 3; i >= 3; i--) {
    const a = w.slice(0, i).join(' '), b = w.slice(i).join(' ')
    if (!soLuong(b) || /\s(?:và|với|cộng|thêm|,)$/.test(a)) continue
    const de = laDe(a), q = de && laHoi(b + '?')
    if (q) return { de: [de], q, chu: [a] }
  }
  return null
}
export function giaiDeBai(kho, cau) {
  const d = tachDeBai(kho, cau); if (!d) return null
  const L = new LopTam(kho)
  for (const p of d.de) {
    const v = p.ve, t = { ct: kho.khoaCua(v.ct), qh: v.qh, dt: kho.khoaCua(v.dt) }
    const m = L.themMd(t, v.phu ? { d: 0, t: 9 } : { d: 9, t: 9 }, [{ k: 'de_bai' }]); m.tt = 'da_xac_minh'
  }
  const r = hoi(L, d.q)
  if (r.tt === 'chua_hieu') return null
  return { chu: `(Theo đề bài: ${d.chu.map((c) => c.replace(/^\p{Lu}(?=\p{Ll})/u, (x) => x.toLowerCase())).join('; ')})\n` + r.chu, tt: r.tt, ly_do: r.ly_do }
}

// Dọn điều ghi nhớ nhầm từ câu hỏi (chủ 22/12: "gà là gì" thành “gà là Gì”): chỗ của tên là từ hỏi → bác bỏ.
const TEN_HOI = /^(?:(?:cái|con|thứ|loài|loại) )?(?:gì|j|chi|ai|đâu|nào|mấy|bao nhiêu)(?: (?:vậy|thế|nhỉ|ta|hả|ạ|á|ấy|đó|đấy|z|bạn|nha|nhé|không|ko))*$/i
export function donHoiNham(k) {
  const rac = k.menhDe().filter((p) => p && p.tt !== 'bi_bac_bo' && [p.ct, p.dt].some((x) => x && TEN_HOI.test(k.ten(x))))
  if (!rac.length) return 0
  k.giaoDich('dọn câu hỏi bị nhớ nhầm', () => { for (const p of rac) k.dat('md:' + p.id, { ...p, tt: 'bi_bac_bo' }, 'bác bỏ', 'câu hỏi bị nhớ nhầm thành câu dạy', 'nova') })
  return rac.length
}

// Từ đồng nghĩa (chủ 22/12) nằm trong NÃO CHUNG: thầy giữ danh sách (GET/POST /dong-nghia, chỉ chủ sửa),
// mọi máy tải về thành dn:<từ bỏ dấu> = { tu, chuan }. Câu gõ vào đổi từ → từ chuẩn trước khi hiểu,
// theo chuỗi (rành → biết → hiểu), từ dài đổi trước, giữ chữ hoa đầu câu.
const ESC_RE = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
export function dsDongNghia(k) { return k.tatCa('dn:').filter((d) => d && !d.xoa).sort((a, b) => a.tu.localeCompare(b.tu, 'vi')) }
function cuoiChuoi(map, x) { let y = x; for (let i = 0; i < 10; i++) { const d = map.get(boDau(y)); if (!d || boDau(d.chuan) === boDau(x)) break; y = d.chuan } return y }
export function apDongNghia(k, cau) {
  const ds = dsDongNghia(k); if (!ds.length) return cau
  const map = new Map(ds.map((d) => [boDau(d.tu), d]))
  let s = String(cau)
  for (const d of ds.sort((a, b) => b.tu.length - a.tu.length)) {
    const chuan = cuoiChuoi(map, d.tu)
    // Từ hỏi ("chi" = "gì") không thay ở đây: "chi là gì" là hỏi chữ "chi"; "làm chi" đã có chuanHoi lo (chủ 23/12).
    if (/^(?:gì|chi|nào|đâu|sao|ai|mấy|không|hông|ko|chưa)$/i.test(d.tu) || /^(?:gì|chi|nào|đâu|sao|ai|mấy|không|hông|ko|chưa)$/i.test(chuan)) continue
    s = s.replace(new RegExp(`(^|[\\s,.?!;:“”"'(])${ESC_RE(d.tu)}(?=$|[\\s,.?!;:“”"')])`, 'giu'), (m, a) => a + (/^\p{Lu}/u.test(m.slice(a.length)) ? chuan.replace(/^\p{Ll}/u, (c) => c.toUpperCase()) : chuan))
  }
  return s
}
// Đọc chữ dán vào (AI ngoài hay viết lộn xộn): "xe hơi = ô tô, xe lửa = tàu hỏa", mỗi dòng một hay nhiều cặp;
// "ô tô = xe hơi = xe con" là một nhóm; đoạn không có "=" ghép vào nhóm trước ("xe hơi = ô tô, xe con").
// Bỏ số thứ tự, gạch đầu dòng, in đậm, ngoặc giải thích, tiêu đề. Từ chuẩn của nhóm = vế phải của "=" nếu NOVA biết, không thì từ NOVA đã biết, không nữa thì vế phải.
// Nhóm có từ hai tên NOVA đều biết (tên sự vật) → thêm câu "X còn gọi là Y." để thầy gộp hai tên trong não chung.
// DN_NHIEU: từ nhiều nghĩa, bỏ cả cặp. DN_CAM: từ chức năng, chỉ được làm từ chuẩn ("hổng = không").
const DN_NHIEU = new Set(['ba', 'má', 'trái', 'bông', 'chi', 'mắt', 'đường', 'bàn'])
const DN_CAM = new Set(['ai', 'đâu', 'nào', 'gì', 'có', 'là', 'không', 'và', 'thì', 'mà', 'của', 'cho', 'được', 'chưa'])
const gonTu = (x) => { let t = x.replace(/\([^)]*\)/g, ' ').replace(/[“”"'`*_#]/g, ' ').replace(/[.!?…]+$/, '').replace(/\s+/g, ' ').trim(); if (/^\p{Lu}[^\p{Lu}]*$/u.test(t)) t = t.toLowerCase(); return t }
const tuHopLe = (x) => x.length >= 2 && x.length <= 40 && /\p{L}/u.test(x) && !/\d/.test(x) && x.split(' ').length <= 5
export function docDongNghia(chu, biet = () => false, laTen = () => false) {
  const nhom = [], bo = []
  for (const dong0 of String(chu || '').split(/\n/)) {
    let dong = dong0.replace(/^\s*(?:[-*•+>]|\d+\s*[.):]|\(\d+\))\s*/, '').replace(/\*\*|__/g, '').trim()
    if (!dong) continue
    dong = dong.replace(/\s*(?:=>|->|→|⇒|≈|<=>|↔)\s*/g, ' = ').replace(/\s+[-–—]\s+/g, ' = ')
    if (!/=/.test(dong) && /^[^:]{2,40}:\s*\S/.test(dong)) dong = dong.replace(':', ' = ')
    // Câu kiểu giáo án: "Đẹp giống xinh.", "Vui đồng nghĩa với mừng", "Lợn còn gọi là heo."
    if (!/=/.test(dong)) dong = dong.replace(/^([^,.;]{1,40}?)\s+(?:giống|đồng nghĩa với|gần nghĩa với|cùng nghĩa với|nghĩa là|còn gọi là|cũng là|tức là)\s+([^,;]{1,40}?)[.!]?$/i, '$1 = $2')
    // Dòng chỉ gồm các từ ngắn cách nhau dấu phẩy ("đẹp, xinh, tươi"): một nhóm.
    if (!/=/.test(dong) && /^[\p{L} ]{2,30}(?:,\s*[\p{L} ]{2,30})+\.?$/u.test(dong) && dong.split(',').every((x) => x.trim().split(' ').length <= 3)) dong = dong.replace(/\.$/, '').split(',').join(' = ')
    if (!/=/.test(dong)) { bo.push(dong0.trim()); continue }
    let cur = null
    for (const doan of dong.split(/[,;]| hoặc /)) {
      if (!doan.trim()) continue
      if (/=/.test(doan)) { const ps = doan.split('=').map(gonTu); cur = [...ps]; cur.phai = ps[ps.length - 1]; nhom.push(cur) } else if (cur) cur.push(gonTu(doan))
    }
  }
  // Gộp các nhóm có chung một từ ("đẹp = xinh" và "đẹp, xinh, tươi" → một nhóm, một từ chuẩn).
  const gop = []
  for (const g of nhom) {
    // So chữ có dấu (chữ thường), KHÔNG bỏ dấu: "lợn" ≠ "lớn", "dứa" ≠ "dừa" (chủ 23/12, lỗi gộp nhầm khi nạp).
    const thuong = (x) => String(x).toLowerCase()
    const khoa = new Set(g.map(thuong))
    const cung = gop.filter((h) => h.some((x) => khoa.has(thuong(x))))
    const moi = Object.assign([...cung.flat(), ...g], { phai: cung[0]?.phai || g.phai })
    if (!cung.length) { gop.push(moi); continue }
    gop[gop.indexOf(cung[0])] = moi
    for (const h of cung.slice(1)) gop.splice(gop.indexOf(h), 1)
  }
  const cap = [], ten = [], da = new Set()
  for (const g0 of gop) {
    const sai = g0.filter((x) => x && !tuHopLe(x))
    const g = [...new Map(g0.filter(tuHopLe).map((x) => [x.toLowerCase(), x])).values()]
    if (sai.length) bo.push(sai.join(', ') + ' (từ quá ngắn, có số hoặc nhiều nghĩa)')
    if (g.length < 2) continue
    // Không từ nào đã biết: lấy vế phải của dấu "=" ("xe hơi = ô tô, xe con" → ô tô).
    // Từ nhiều nghĩa / từ chức năng (ba, trái, không…) chỉ được làm từ chuẩn, không bị đổi đi.
    if (g.some((x) => DN_NHIEU.has(x.toLowerCase()))) { bo.push(g.join(' = ') + ' (có từ nhiều nghĩa)'); continue }
    const cam = g.filter((x) => DN_CAM.has(x.toLowerCase()))
    // Vế phải của "=" là từ chuẩn người viết chọn: NOVA biết nó thì lấy nó trước (trước đây lấy từ biết đầu tiên → "heo = lợn" ra chuẩn "heo").
    const phai = g.find((x) => x.toLowerCase() === String(g0.phai || '').toLowerCase())
    const chuan = (cam.length === 1 ? cam[0] : null) || (phai && biet(phai) ? phai : null) || g.find(biet) || phai || g[g.length - 1]
    for (const x of g) if (x !== chuan && !da.has(x.toLowerCase())) { if (DN_CAM.has(x.toLowerCase())) { bo.push(x + ' (từ nhiều nghĩa, không đổi đi được)'); continue } da.add(x.toLowerCase()); cap.push({ tu: x, chuan }) }
    const tenBiet = g.filter(laTen)
    for (const x of tenBiet) if (x !== chuan && laTen(chuan)) ten.push(`${chuan.replace(/^\p{Ll}/u, (c) => c.toUpperCase())} còn gọi là ${x}.`)
  }
  return { cap, ten, bo }
}
// Thay danh sách dn: trên máy bằng danh sách chung (từ không còn trong danh sách chung → bỏ).
export function datDongNghia(k, ds, boCu = false) {
  const moi = new Map((ds || []).filter((d) => d && d.tu && d.chuan).map((d) => [boDau(d.tu), d]))
  const doi = []
  // d.luc: từ chủ dạy trên máy này trước khi có não chung, chưa gửi lên → giữ lại tới khi gửi.
  for (const d of k.tatCa('dn:')) if (d && !d.xoa && (boCu || !d.luc) && !moi.has(boDau(d.tu))) doi.push(['dn:' + boDau(d.tu), { ...d, xoa: true }])
  for (const [b, d] of moi) { const c = k.lay('dn:' + b); if (!c || c.xoa || c.chuan !== d.chuan || c.tu !== d.tu) doi.push(['dn:' + b, { tu: d.tu, chuan: d.chuan }]) }
  if (doi.length) k.giaoDich('từ đồng nghĩa chung', () => { for (const [kk, v] of doi) k.dat(kk, v, 'từ đồng nghĩa', 'não chung', 'thay') })
  return doi.length
}
async function taiDongNghia() {
  try { const r = await fetch(THAY_URL + '/dong-nghia'); if (!r.ok) return null; const o = await r.json(); if (Array.isArray(o.ds)) { const n = datDongNghia(kho, o.ds); if (n) await kho.choLuu(); return o.ds.length } } catch (e) {}
  return null
}
async function guiDongNghia(ma, du) {
  const r = await fetch(THAY_URL + '/dong-nghia', { method: 'POST', headers: { 'content-type': 'application/json', 'x-ma-chu': ma }, body: JSON.stringify(du) })
  const o = await r.json()
  if (o.loi) return o
  datDongNghia(kho, o.ds, true); await kho.choLuu()
  return o
}

const SAI_HIEU = ['chua_hieu', 'thieu_dau', 'rong']
// Chữ hỏi / nối gõ không dấu: không tính là mập mờ ("la gi" luôn là "là gì").
const CHU_HOI_TRON = new Set(['la', 'gi', 'o', 'dau', 'co', 'may', 'khong', 'nao', 'ai', 'cua', 'va', 'thi', 'ma', 'de', 'duoc', 'nhu', 'voi', 'cho', 'tu', 'den', 'trong', 'tren', 'duoi', 'bao', 'nhieu', 'sao', 'chua', 'roi', 'phai', 'dung'])
async function themDau(cau) {
  const nho = kho.lay('dy:' + boDau(cau))
  if (nho) { const sau = await API.gui0(nho.cau); return { ...sau, chu: `(Hiểu là: “${nho.cau}”)\n` + sau.chu } }
  const td = await taiTuDien()
  let r = themDauVoi(td, kho, cau)
  // Kho là nguồn chính xác: tra kho ra trọn câu (mọi chữ có trong nguồn, không chữ nào mập mờ) thì lấy cách đó trước.
  const ck = chuanKho(kho, cau, td)
  if (ck && ck.doi && !ck.mo && !ck.la) r = { cau: ck.cau, ds: [ck.cau, ...(r ? r.ds.filter((x) => x.toLowerCase() !== ck.cau.toLowerCase()) : [])].slice(0, 3), cach_biet: 99 }
  // Đọc theo khung hỏi: tên vật đã biết đứng đầu + chữ khung ("ho may chan" → "Hổ mấy chân", chủ 23/12).
  const btSet = new Set()
  { const bt = bienTheKhung(kho, cau, r ? r.ds : []); bt.forEach((x) => btSet.add(x))
    if (bt.length) { const thay = new Set(bt.map((x) => x.toLowerCase())), ds = [...bt, ...(r ? r.ds : []).filter((x) => !thay.has(x.toLowerCase()))]; r = r && !khongDau(r.cau) ? { ...r, ds } : { cau: bt[0], ds, cach_biet: 0 } } }
  if (!r || khongDau(r.cau)) return null
  // Xếp các cách thêm dấu: hiểu được trước, nói về vật đã biết trước, rồi theo điểm.
  const xep = r.ds.map((c, i) => {
    const pt = phanTich(c, (t) => kho.biet(t)), ct = pt.ve?.ct || pt.ct || pt.x
    const hieu = !SAI_HIEU.includes(pt.kieu) || !!tinhToan(c) || !!hoiKhung(kho, c) || kho.biet(c.replace(/[?.!]+\s*$/, '').trim())
    const hoiC = hieu && (!['day', 'ten_khac'].includes(pt.kieu) || rutGon(c).hoi || /\?\s*$/.test(c))
    // Trả lời được (không phải "chưa biết") thì hơn: "Hổ mấy chân" (4 chân) hơn "Hồ mấy chân".
    let dap = false
    if (hoiC && !['day', 'ten_khac', 'chua_hieu', 'thieu_dau', 'rong', 'co_biet'].includes(pt.kieu)) { try { dap = !hoi(kho, pt).chua_biet } catch { dap = false } }
    else if (hoiC && pt.kieu === 'chua_hieu') { const kh = hoiKhung(kho, c); dap = !!(kh && !kh.chua_biet) }
    return { c, i, pt, hieu, hoi: hoiC, dap, biet: ct ? kho.biet(String(ct)) : false }
  }).sort((a, b) => (b.hieu - a.hieu) || (b.hoi - a.hoi) || (b.dap - a.dap) || (b.biet - a.biet) || (a.i - b.i))
  // Chữ không dấu vừa là chữ có nghĩa vừa trùng chữ có dấu trong kho ("chi" tay chân / "chì" kim loại; chủ 22/12): nguồn có
  // hai chữ như vậy → nếu cách giữ chữ người gõ cũng trả lời được (từ điển có nghĩa) thì đưa cả hai để chọn, không tự đoán.
  // Chữ không dấu vừa là chữ có nghĩa vừa trùng chữ có dấu trong kho ("chi" tay chân / "chì" kim loại; chủ 22/12): nguồn có
  // hai chữ như vậy → nếu cách giữ chữ người gõ cũng trả lời được (từ điển có nghĩa) thì đưa cả hai để chọn, không tự đoán.
  const moTu = (ck?.moTu || []).filter((t) => !CHU_HOI_TRON.has(t))
  if (moTu.length && xep[0].hieu) {
    const giuC = xep[0].c.split(/(\s+)/).map((w) => { const t = w.replace(/[?.!,]+$/, ''); const k = moTu.find((m) => boDau(t.toLowerCase()) === m); return k && t ? (/^\p{Lu}/u.test(t) ? k[0].toUpperCase() + k.slice(1) : k) + w.slice(t.length) : w }).join('')
    if (giuC !== xep[0].c) {
      const pt = phanTich(giuC, (t) => kho.biet(t)), ct = String(pt.ve?.ct || pt.ct || pt.x || '').toLowerCase()
      if (!SAI_HIEU.includes(pt.kieu) && ct && (kho.biet(ct) || td[ct])) {
        const ds = [xep[0].c, giuC]
        return { chu: 'Bạn gõ không dấu, ý bạn là câu nào?', doan: { goc: cau, cau: ds[0], ds, cach: 'dau' },
          ly_do: [`“${moTu.join(', ')}” không dấu cũng là một chữ có nghĩa, nên mình hỏi lại. Bấm chọn thì lần sau gõ y vậy mình hiểu luôn.`] }
      }
    }
  }
  const dau = xep[0], ke = xep[1]
  // "Huế ở đâu" (câu hỏi) hơn "Huế ở đậu" (câu dạy lạ): một cách là câu hỏi, các cách khác không → chắc.
  const chac = dau.hieu && (!ke || !ke.hieu || (dau.hoi && !ke.hoi) || (dau.dap && !ke.dap) || (btSet.has(dau.c) && !btSet.has(ke.c) && dau.hoi && dau.biet) || (dau.biet && !ke.biet) || (dau.i === 0 && r.cach_biet >= 1))
  const day = ['day', 'ten_khac'].includes(dau.pt.kieu) && !rutGon(dau.c).hoi
  if (chac && !day) {
    const sau = await API.gui0(dau.c)
    return { ...sau, chu: `(Hiểu là: “${dau.c}”)\n` + sau.chu }
  }
  // Câu dạy không dấu: hỏi lại, bấm Đúng mới ghi nhớ. Chưa chắc: đưa 2–3 cách để chọn.
  const ds = (chac ? [dau] : xep.filter((x) => x.hieu).slice(0, 3)).map((x) => x.c)
  if (!ds.length) return null
  return { chu: ds.length > 1 ? 'Bạn gõ không dấu, ý bạn là câu nào?' : `Ý bạn là: “${ds[0]}”?`, doan: { goc: cau, cau: ds[0], ds, cach: 'dau' },
    ly_do: ['Mình tự thêm dấu cho câu không dấu. Bấm Đúng thì mình nhớ, lần sau gõ y vậy là hiểu luôn.'] }
}

// ---------- quên một điều sai (chủ 23/12: "muốn dạy lại chỗ … nhưng không biết cách") ----------
// "Quên: hổ may chân" / "xóa điều: Hổ có râu" → bác bỏ điều đó (cả điều chủ tự dạy), bấm Hoàn tác được.
const QUEN_RE = /^\s*(?:quên|xóa điều|xoá điều|xóa câu|xoá câu|bỏ điều)\s*(?:điều|câu|đi)?\s*[:：]?\s*[“"']?(.+?)[”"']?\s*[.!]?\s*$/i
// Nút ✏️ Sửa dưới câu trả lời (chủ 23/12 "sửa lại giao diện"): tìm các điều NOVA vừa nói mà đang có trong kho,
// để chủ bấm ✗ quên điều sai. Chỉ đưa ra câu khớp đúng một điều đang hiệu lực (không đoán).
function coDieu(c, long) {
  const biet = (t) => kho.biet(t)
  if (!long) {
    const pt = phanTich(c, biet)
    if (pt.kieu !== 'day' || !pt.ve || !biet(pt.ve.ct)) return null
    const kd = khoa(pt.ve.dt), dung = kho.cua(kho.khoaCua(pt.ve.ct)).filter((p) => p.tt !== 'bi_bac_bo' && p.qh === pt.ve.qh && (p.dt === kho.khoaCua(pt.ve.dt) || khoa(p.dt) === kd) && (tv(p).f > 0.5) === !pt.ve.phu)
    return dung.length ? dung : null
  }
  const v = timVat(c, biet)
  if (!v.length || v[0].i !== 0) return null
  const w = c.split(/\s+/), ct = w.slice(0, v[0].n).join(' '), con = khoa(w.slice(v[0].n).join(' '))
  if (!con) return null
  const ds = kho.cua(kho.khoaCua(ct)).filter((p) => p.tt !== 'bi_bac_bo')
  // Lời nói khác cách lưu ("Mèo ăn thịt" ↔ thức ăn: thịt): khớp phần đuôi câu với đối tượng của điều có trong kho.
  const duoi = ds.filter((p) => { const d = khoa(String(p.dt)); return d && tv(p).f > 0.5 && (con === d || con.endsWith(' ' + d)) && con.split(' ').length - d.split(' ').length <= 3 })
  const dai = Math.max(0, ...duoi.map((p) => khoa(String(p.dt)).length))
  const tot = duoi.filter((p) => khoa(String(p.dt)).length === dai)
  return tot.length && tot.length <= 2 ? tot : null
}
function dieuTrongDap(chu, hoi) {
  const biet = (t) => kho.biet(t), ra = [], da = new Set()
  const them = (c, long) => {
    c = c.replace(/\s+/g, ' ').trim()
    if (!c) return false
    const ds = coDieu(c, long); if (!ds) return false
    const id = ds.map((p) => p.id).sort().join(','); if (da.has(id)) return true
    da.add(id); ra.push({ chu: hoa(c), id: ds.map((p) => p.id) }); return true
  }
  const vatHoi = timVat(String(hoi || ''), biet).map((v) => v.t).filter((t) => kho.cua(kho.khoaCua(t)).length)
  // Điều lấy từ loại cha ("voi có lông" vì thú có lông, chủ 23/12): ghi cả điều của loại cha và câu "không" để dạy riêng.
  const T = tenFn(kho)
  const themKe = (c) => {
    c = c.replace(/\s+/g, ' ').trim()
    const v = timVat(c, biet); if (!v.length || v[0].i !== 0) return false
    const w = c.split(' '), x = kho.khoaCua(w.slice(0, v[0].n).join(' ')), du = w.slice(v[0].n).join(' ')
    if (!du) return false
    for (const cha of chaCua(kho, x, 2)) {
      const c2 = `${T(cha)} ${du}`, ds = coDieu(c2) || coDieu(c2, true)
      if (!ds) continue
      const id = 'ke:' + ds.map((p) => p.id).sort().join(','); if (da.has(id)) return true
      da.add(id)
      ra.push({ chu: hoa(c), id: ds.map((p) => p.id), cha: T(cha), ten: T(x), khong: hoa(cauCua({ ...ds[0], ct: x, phu: true }, T)) + '.' })
      return true
    }
    return false
  }
  const dau = (s) => { const v = timVat(s, biet); return v.length && v[0].i === 0 ? s.split(/\s+/).slice(0, v[0].n).join(' ') : null }
  const NHAN = { 'là': 'là', 'có': 'có', 'số lượng': 'có', 'sống ở / ở': 'ở', 'ở': 'ở', 'ăn': 'ăn', 'biết / tập tính': '', 'khác': '' }
  for (let dong of String(chu || '').split('\n')) {
    dong = dong.replace(/^\s*[•\-*]\s*/, '').replace(/\([^)]*\)/g, ' ').replace(/^(?:Suy ra thêm|Kéo theo|Hiểu là|Đường nối)[^:]*:\s*/i, '').trim()
    if (!dong || /^(?:Liên quan gần|Tất cả điều)/i.test(dong)) continue
    let m = dong.match(/^Giống nhau:\s*(?:cả hai\s+)?(?:đều\s+)?(.+)$/i)
    if (m) { for (const v of vatHoi) for (const cl of m[1].replace(/[.]$/, '').split(/,\s*/)) them(`${v} ${cl}`) || themKe(`${v} ${cl}`); continue }
    if (/^Khác nhau:?$/i.test(dong)) continue
    m = dong.match(/^([^:,]{1,20}):\s*(.+)$/)
    if (m && vatHoi.length) {
      const nh = NHAN[m[1].toLowerCase().trim()]
      if (nh !== undefined) { for (const it of m[2].split(/,\s*/)) { const c = `${vatHoi[0]} ${nh ? nh + ' ' : ''}${it.replace(/[.]$/, '').trim()}`; them(c) || them(c, true) || themKe(c) } continue }
    }
    for (let cau of dong.split(/(?<=[.!?])\s+|\s*→\s*/)) {
      cau = cau.replace(/[.!?…]+$/, '').replace(/^(?:có thể nói là|có thể nói|có lẽ là|có lẽ|hình như là|hình như|chắc là|đúng vậy|đúng|có|không|vâng)[,\s]+(?=\S)/i, '').replace(/\s+(?:chăng|đấy|nhé|nhỉ|đó|à|ạ)$/i, '').trim(); if (!cau) continue
      const cl = cau.split(/,\s*|\s+và\s+/)
      const chu0 = dau(cau) || vatHoi[0]
      const c0 = dau(cl[0]) ? cl[0] : (chu0 ? `${chu0} ${cl[0]}` : cl[0])
      // Vế sau thiếu chủ ngữ ("có râu") hay thiếu cả động từ ("chuột" sau "Mèo ăn thịt"): thử khớp đúng trước, khớp đuôi sau.
      const tu0 = c0.split(/\s+/), dong0 = chu0 ? tu0.slice(0, chu0.split(/\s+/).length + 1).join(' ') : null
      for (const [i, v] of cl.entries()) {
        const thu = i === 0 ? [c0] : [dau(v) ? v : null, chu0 && `${chu0} ${v}`, dong0 && `${dong0} ${v}`].filter(Boolean)
        if (!thu.some((x) => them(x)) && ![thu[0], ...thu.slice(1).reverse()].some((x) => them(x, true))) thu.some((x) => themKe(x))
      }
      // "Ó cá, mèo, gấu ăn cá": các tên trơn phía trước dùng chung vị ngữ của vế cuối.
      const cuoi = cl.at(-1), lv = cl.length > 1 && dau(cuoi)
      if (lv) for (const v of cl.slice(0, -1)) if (dau(v.trim()) === v.trim()) them(v.trim() + cuoi.slice(lv.length)) || them(v.trim() + cuoi.slice(lv.length), true)
    }
  }
  return ra.slice(0, 30)
}
async function quenId(ids, chu) {
  if (laKhach(kho)) return { chu: 'Máy khách không quên được.' }
  const ds = ids.map((id) => kho.md(id)).filter((p) => p && p.tt !== 'bi_bac_bo')
  if (!ds.length) return { chu: 'Không còn điều này.' }
  kho.giaoDich('quên: ' + chu, () => { for (const p of ds) kho.dat('md:' + p.id, { ...p, tt: 'bi_bac_bo' }, 'chủ bảo quên', chu, 'chu') })
  const nhom = kho.nk.at(-1)?.nhom
  await kho.choLuu()
  return { chu: 'Đã quên: ' + chu, hoanTac: nhom }
}
async function quenDieu(cau) {
  const m = String(cau || '').match(QUEN_RE)
  // Câu hỏi về chữ "quên" ("Quên là gì?", "quên có nghĩa gì") không phải lệnh.
  if (!m || laKhach(kho) || /\?\s*$/.test(cau) || /^(?:là|có|nghĩa|mất|đi)(?:\s|$)/i.test(m[1])) return null
  const pt = phanTich(m[1], (t) => kho.biet(t))
  if (pt.kieu !== 'day' || !kho.biet(pt.ve.ct)) return { chu: `Mình không tìm thấy điều “${m[1]}” để quên.`, ly_do: ['Gõ đúng câu như lúc dạy, ví dụ: Quên: Hổ có râu.'] }
  const kd = khoa(pt.ve.dt)
  const ds = kho.cua(kho.khoaCua(pt.ve.ct)).filter((p) => p.qh === pt.ve.qh && (p.dt === kho.khoaCua(pt.ve.dt) || p.dt === kd) && p.tt !== 'bi_bac_bo' && (tv(p).f > 0.5) === !pt.ve.phu)
  if (!ds.length) return { chu: `Mình không tìm thấy điều “${m[1]}” để quên.`, ly_do: ['Gõ đúng câu như lúc dạy, ví dụ: Quên: Hổ có râu.'] }
  kho.giaoDich('quên: ' + m[1], () => { for (const p of ds) kho.dat('md:' + p.id, { ...p, tt: 'bi_bac_bo' }, 'chủ bảo quên', m[1], 'chu') })
  const nhom = kho.nk.at(-1)?.nhom
  await kho.choLuu()
  return { chu: `Đã quên: ${m[1].replace(/^\p{Ll}/u, (c) => c.toUpperCase())}.`, hoanTac: nhom, ly_do: ['Bấm Hoàn tác nếu quên nhầm. Muốn dạy lại thì gõ câu đúng, ví dụ: Sư tử có râu.'] }
}

// ---------- tự học cách hiểu câu hỏi (hoc-hieu.js, chủ 23/12) – chạy SAU mọi cách hiểu cũ ----------
// Mức 1–2 (chủ 25/12): đoán có ghi rõ (doan-kt.js) và trò chuyện thoải mái (vui.js): kể chuyện, đố vui, hỏi lại.
let doanCho = null, doCho = null, hoiCho = null, nghiCho = null
const TG_RE = /^(?:vào\s+|về\s+)?((?:mùa (?:xuân|hạ|hè|thu|đông|mưa|khô)|ban (?:ngày|đêm)|buổi (?:sáng|trưa|chiều|tối)|ngày (?:mưa|nắng|lạnh|nóng)|trời (?:mưa|nắng|lạnh|nóng)|ban đêm|hôm nay|ngày xưa|ban sáng))\s*(?:,\s*|\s+thì\s+)(.+)$/i
const LA_HOI_RE = /\?\s*$|(?:^|\s)(?:gì|nào|không|chưa|sao|đâu|mấy|bao nhiêu|ai|hả|à|chứ)\s*[?.!]*$/i
const DUNG_RE = /^(?:đúng|đúng rồi|ừ|ừ đúng|ừm|phải|phải rồi|chuẩn|chuẩn rồi|đúng vậy|đúng thế|chính xác|ok|ừ đúng rồi)(?: (?:đó|nha|nhé|bạn|rồi))*[.!]*$/i
const SAI_RE = /^(?:sai|sai rồi|không phải|không đúng|không|chưa đúng|nhầm rồi)(?: (?:đâu|rồi|bạn|nha))*[.!]*$/i
async function vuiTruoc(cau) {
  if (dangThi) return null
  const c = String(cau || '').trim()
  // Chủ bảo NOVA nghĩ đúng / sai (chủ 28/12 vòng nghĩ): luật đã dùng mạnh lên / yếu đi.
  if (nghiCho && !doanCho && (DUNG_RE.test(c) || SAI_RE.test(c))) {
    const n = nghiCho; nghiCho = null
    const tot = DUNG_RE.test(c), so = hocNghi(kho, n.luat, tot)
    if (!tot && n.cau && !imLang) { const da = ghiCauChuaBiet(kho, n.cau); if (da) guiThaySau() }
    await kho.choLuu()
    return { chu: tot ? `Cảm ơn bạn! Mình nhớ cách nghĩ này là đúng${so ? ` (${so} luật mạnh lên)` : ''}.` : `Mình ghi lại: cách nghĩ vừa rồi sai${so ? `, ${so} luật đã yếu đi, lần sau mình cân nhắc kỹ hơn` : ''}. Mình đã hỏi thầy AI câu này.` }
  }
  if (doanCho) {
    const d = doanCho; doanCho = null
    if (DUNG_RE.test(c)) { const r = await API.xacNhanMach(d.day); return { ...r, chu: 'Cảm ơn bạn! ' + String(r.chu || '') } }
    if (SAI_RE.test(c)) return { chu: d.sai, tt: 'tro_chuyen' }
  }
  if (doCho && !DO_RE.test(c) && !KE_RE.test(c) && !/^(?:thôi|dừng|không chơi|chán)/i.test(c) && !/\?\s*$/.test(c) && c.split(/\s+/).length <= 6) {
    const r = chamDo(kho, c, doCho); doCho.lan++
    if (r.xong) doCho = null
    return { chu: r.chu, tt: 'tro_chuyen' }
  }
  doCho = null
  if (DO_RE.test(c)) { const d = raDo(kho); if (d) { doCho = { ...d, lan: 0 }; return { chu: d.chu, tt: 'tro_chuyen' } } }
  const mk = c.match(KE_RE)
  if (mk) { const r = keChuyen(kho, mk[1] ? mk[1].trim() : null); if (r) { hoiCho = r.hoiLai ? 'thich' : null; return { chu: r.chu + (r.hoiLai ? '\n' + r.hoiLai : ''), tt: 'tro_chuyen', vat: r.vat } } }
  if (hoiCho === 'thich' && (/\?\s*$/.test(c) || /\b(?:gì|không|đâu|sao|nào|mấy|bao nhiêu)\s*$/i.test(c))) hoiCho = null
  if (hoiCho === 'thich' && !/\?\s*$/.test(c) && !/\b(?:gì|không|đâu|sao|nào|mấy|bao nhiêu)\s*$/i.test(c)) { hoiCho = null; const k = timConVat(kho, c); if (k) return { chu: noiVeThich(kho, k), tt: 'tro_chuyen', vat: kho.ten(k) } }
  return null
}
// Từ nhiều nghĩa (chủ 25/12, loc-rac ghiNghia): câu có tên mang nhiều nghĩa ("áo", "sáo", "cái bè"). Hỏi không ra → thử nghĩa khác
// ("áo ở đâu" → "nước Áo ở đâu"); hỏi "X là gì" → kể thêm nghĩa khác.
async function thuNghia(cau, ra) {
  if (!ra || dangThi) return ra
  const c = String(cau || ''), thuong = ' ' + khoa(c.replace(/[?.!,;:“”"]/g, ' ')).replace(/\s+/g, ' ') + ' '
  let tim = null
  for (const [key, v] of kho.S) if (key.startsWith('ng:') && v?.ds?.length) { const t = key.slice(3); if (thuong.includes(' ' + t + ' ') && (!tim || t.length > tim.t.length)) tim = { t, ds: v.ds } }
  if (!tim) return ra
  const ds = tim.ds.filter((x) => !thuong.includes(' ' + khoa(x.ten) + ' '))
  if (!ds.length) return ra
  const re = new RegExp(tim.t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'iu'), chu = String(ra.chu || '')
  if (HONG_RE.test(chu) || ra.tt === 'chua_biet') {
    for (const x of ds) {
      const q2 = c.replace(re, x.ten), r2 = await API.gui1(q2)
      if (r2 && !HONG_RE.test(String(r2.chu || '')) && r2.tt !== 'chua_biet') return { ...r2, chu: `(Hiểu là: “${q2}”)\n` + String(r2.chu).replace(/^\(Hiểu là[^\n]*\n/, '') }
    }
    return ra
  }
  if (/(?:^|\s)là (?:gì|con gì|cái gì|ai|nước nào|nơi nào)(?=[\s?.!]|$)/i.test(c)) return { ...ra, chu: chu + `\nNgoài ra, “${tim.t}” còn chỉ: ${ds.map((x) => `${x.ten} (${x.nhom})`).join(', ')}.` }
  return ra
}
const HONG_RE = /^(?:\(Hiểu là[^\n]*\n)?(?:Mình chưa hiểu|Mình chưa biết|Bạn gõ có dấu|Thành thật mà nói|Thì mình chưa biết)/
const traLoiDuoc = (r) => !!r && !r.doan && r.tt !== 'chua_biet' && r.tt !== 'chua_hieu' && !r.chua_biet && !HONG_RE.test(String(r.chu || ''))
// Thử một cách hiểu (im lặng: không gửi thầy, không ghi mạch).
let dangThuHieu = false
async function thuHieu(c) {
  const im = imLang, dm = dangMach, dt = dangThuHieu
  imLang = true; dangMach = true; dangThuHieu = true
  try { return await API.gui0(c) } catch (e) { return null } finally { imLang = im; dangMach = dm; dangThuHieu = dt }
}
// Liên tưởng chữ → mẫu đã học ('lt:'): Map chữ → Map(mẫu → số lần).
function docLt() { const m = new Map(); for (const x of kho.tatCa('lt:')) if (x) m.set(x.w, new Map(Object.entries(x.y || {}))); return m }
// Một câu vừa được hiểu đúng (chủ bấm Đúng / tai AI nghe ra câu trả lời được): rút khuôn + học liên tưởng chữ lạ.
function hocKhuon(goc, cau, ai = 'chu') {
  if (laKhach(kho) || !goc || !cau) return null
  const kh = rutKhuon(goc, cau, (t) => kho.biet(t))
  if (!kh) return null
  const k = 'kh:' + kh.khoa
  if (!kho.lay(k)) kho.dat(k, { noi: kh.noi, y: kh.y, loai: 'tu_hoc', tu: 'tu_hoc', luc: kho.gio() }, 'tự học cách hỏi', `“${kh.noi}” = “${kh.y}”`, ai)
  for (const w of chuLa(kh)) {
    const cu = kho.lay('lt:' + w) || { w, y: {} }
    const yy = { ...cu.y }; const mau = kh.y.replace(/\{Y\}/g, '{X}')
    yy[mau] = (yy[mau] || 0) + 1
    kho.dat('lt:' + w, { w, y: yy }, 'liên tưởng chữ', `“${w}” → “${mau}”`, ai)
  }
  return kh
}
// Cách hiểu mới cho câu mà mọi cách cũ chưa hiểu. chac: chỉ khuôn đã học (khớp đúng); không thì thêm khuôn gần + đoán quan hệ.
async function hieuMoi(cau, chac) {
  if (khongDau(cau) || dangThi || dangMach) return null
  const biet = (t) => kho.biet(t), dsKh = kho.tatCa('kh:').filter(Boolean)
  // 1. Khuôn đã học khớp đúng (cả khuôn thầy dạy mà thuKhuon cũ bỏ qua vì đích là kiểu hỏi mới).
  for (const c of apKhuon(dsKh, cau, biet).slice(0, 3)) {
    const r = await thuHieu(c)
    if (traLoiDuoc(r)) return { ...r, chu: `(Hiểu là: “${c}”)\n` + r.chu, ly_do: [...(r.ly_do || []), 'Mình hiểu theo một cách hỏi đã học.'] }
  }
  // 1b. Cách hỏi về từ (chủ 23/12 "nova còn yếu từ vựng"): "vì sao vui" → "Cái gì gây ra vui?", "đói thì sao" → "Đói gây ra gì?".
  {
    const t = String(cau).replace(/[?!.\s]+$/, '').trim(), ds = []
    let m = t.match(/^(?:vì sao|tại sao|sao)\s+(?:lại\s+|bị\s+|thấy\s+|mình\s+|người ta\s+)?(.{1,30})$/i)
    // "tại sao con gà gáy buổi sáng" → thử "gà gáy buổi sáng", "gà gáy"… (cụm ngắn dần) có điều "… gây ra" (chủ 24/12).
    if (m) {
      const x0 = m[1].replace(/^(?:con|cái|loài|những|các)\s+/, ''), w = x0.split(' ')
      const xs = [m[1], x0, ...w.map((_, i) => w.slice(0, w.length - 1 - i).join(' ')).filter((t) => t.split(' ').length >= 2)]
      const x = xs.find((t) => biet(t) && kho.toi(kho.khoaCua(t)).some((p) => p.qh === 'gây ra' && p.tt !== 'bi_bac_bo')) || (biet(m[1]) ? m[1] : null)
      if (x) ds.push(`Cái gì gây ra ${x}?`)
    }
    m = t.match(/^(?:khi\s+|nếu\s+|lúc\s+)?(.{1,30}?)\s+(?:thì\s+sao|thì\s+thế\s+nào|dẫn\s+đến\s+gì|thì\s+bị\s+gì)$/i)
    if (m && biet(m[1])) ds.push(`${m[1].replace(/^\p{Ll}/u, (c) => c.toUpperCase())} gây ra gì?`)
    for (const c of ds) { const r = await thuHieu(c); if (traLoiDuoc(r)) return { ...r, chu: `(Hiểu là: “${c}”)\n` + r.chu } }
  }
  if (chac) return null
  // 2. Khuôn gần (cùng cụm ý) và 3. đoán quan hệ từ chữ lạ: chỉ đưa cách hiểu TRẢ LỜI ĐƯỢC, hỏi lại trước khi nhớ.
  const ds = [], ly = []
  for (const g of khuonGan(dsKh, cau, biet)) {
    if (ds.length >= 2) break
    if (traLoiDuoc(await thuHieu(g.cau))) { ds.push(g.cau); ly.push(`Giống cách hỏi “${g.kh.noi}” khoảng ${Math.round(g.diem * 100)}%.`) }
  }
  let tries = 0
  for (const g of doanQuanHe(cau, biet, docLt())) {
    if (ds.length >= 3 || tries++ >= 4) break
    if (ds.includes(g.cau)) continue
    if (traLoiDuoc(await thuHieu(g.cau))) { ds.push(g.cau); ly.push(`Chữ “${g.chu.join(', ')}” hay đi với kiểu hỏi “${g.y.replace('{X}', '…')}”.`) }
  }
  if (!ds.length) return null
  return { chu: ds.length > 1 ? 'Ý bạn là câu nào?' : `Ý bạn là: “${ds[0]}”?`, doan: { goc: cau, cau: ds[0], ds, cach: 'hieu' },
    ly_do: [...ly, 'Bấm chọn thì mình nhớ cách hỏi này cho mọi con vật / đồ vật, lần sau hiểu luôn.'] }
}

// ---------- trực giác (truc-giac.js, chủ 23/12) ----------
let ts = new TrongSo(), tsHen = null
function luuTsSau() { if (!ts.doi) return; clearTimeout(tsHen); tsHen = setTimeout(() => { ts.doi = false; luuTrongSo(ts.xuat()) }, 1500) }
const CHUA_BIET_RE = /^(?:\(Hiểu là[^\n]*\n)?(?:Mình chưa biết|Thành thật mà nói, mình không biết|Thì mình chưa biết)/
function trucGiac(cau, ra) {
  if (!ra || ra.doan || dangThi) return ra
  const hl = String(ra.chu || '').match(/^\(Hiểu là: “(.+?)”\)/)
  const hoi = hl ? hl[1] : String(cau)
  // 3. Chưa biết → đoán theo hàng xóm (vẫn để câu đã gửi thầy).
  if (ra.tt === 'chua_biet' || CHUA_BIET_RE.test(String(ra.chu || ''))) {
    const dg = doanChoCau(kho, ts, hoi, tachSoDo)
    if (dg) ra = { ...dg, chu: (hl ? hl[0] + '\n' : '') + dg.chu, ly_do: [...dg.ly_do, ...(ra.ly_do || []).filter((x) => /thầy/.test(x))] }
    else return ra
  }
  // 2. Hebb: vật trong câu hỏi và vật trong câu đáp cùng sáng → nối mạnh thêm một chút.
  let vh = []; try { vh = vatCua(hoi).filter((t) => kho.biet(t)) } catch (e) {}
  if (!ra.cap && vh.length) {
    const chu = String(ra.chu || '').toLowerCase(), cap = []
    for (const v of vh.slice(0, 2)) {
      const k = kho.khoaCua(v)
      for (const e of canh(kho, k).slice(0, 80)) { const t = String(kho.ten(e.toi)).toLowerCase(); if (t.length > 1 && t !== v.toLowerCase() && chu.includes(t) && !cap.some((c) => c[1] === t)) cap.push([v, t]) }
    }
    if (vh.length === 2) cap.push([vh[0], vh[1]])
    if (cap.length) ra = { ...ra, cap: cap.slice(0, 8) }
  }
  if (ra.cap) { for (const [a, b] of ra.cap) if (kho.biet(a) && kho.biet(b)) ts.doiW(kho.khoaCua(a), kho.khoaCua(b), 0.05); luuTsSau() }
  // 1. Kích hoạt: hồ sơ "kể hết" → gợi ý thứ liên quan gần.
  if (ra.ho_so && /^Tất cả điều mình biết/.test(String(ra.chu || '')) && kho.biet(String(ra.ho_so))) {
    const gy = kichHoat(kho, ts, [kho.khoaCua(String(ra.ho_so))], { buoc: 2, toiDa: 12 }).filter((x) => kho.cua(x.k).length >= 3).slice(0, 5)
    if (gy.length) ra = { ...ra, chu: ra.chu + `\nLiên quan gần: ${gy.map((x) => x.ten).join(', ')}.` }
  }
  return ra
}

export const API = {
  ping() { return 'pong' },
  // opts.chu: mở bằng link có ?vai=chu (máy của chủ) → máy này được dạy.
  async mo(opts = {}) {
    let m = await moKho()
    kho = m.kho; thayNao = m.thayNao
    if (!kho.nk.length) {
      // Máy mới: tải não đã học sẵn trên mây (gói gốc + mọi bài thầy AI), không phải học lại từ đầu.
      const o = await taiAnhMay()
      if (o) { try { await thayNao(Kho.tuAnh(o)); m = await moKho(); kho = m.kho; thayNao = m.thayNao } catch (e) { console.error('Ảnh chụp lỗi', e) } }
      napGoi(kho)
      kho.datCauHinh('vai', opts.chu ? 'chu' : 'khach')
    } else if (opts.chu && laKhach(kho)) kho.datCauHinh('vai', 'chu')
    napGoi(kho)
    // Tách tên khác đã lỡ gộp nhầm (anh trai / nước Anh, thơm / dứa, từ “…”, chủ 23/12).
    if (kho.suaTenKhac()) await kho.choLuu()
    donHoiNham(kho)
    await kho.choLuu()
    saoLuuNgay(kho)
    const o = await docTai(); if (o) { try { tai = TaiNoRon.nap(o) } catch (e) { tai = null } }
    { const m = await docMach(); if (m && conHan(m)) so = m }
    ts = new TrongSo(await docTrongSo())
    setTimeout(hocTai, 3000)
    // Đã bật thì mở lại (đã có trong máy) hoặc tải tiếp (lần trước tắt app giữa chừng – trước đây kẹt ở 0%).
    if (batNghia()) taiNghia()
    taiDongNghia()
    return tomTat()
  },
  tomTat,
  dsDongNghia() { return dsDongNghia(kho).map(({ tu, chuan, luc }) => ({ tu, chuan, cu: !!luc })) },
  taiDongNghia,
  // Chủ dán / gõ từ đồng nghĩa: đọc, gửi lên não chung (cần mã chủ), tên sự vật thì gửi thêm câu "còn gọi là" vào hàng chờ của thầy.
  async themDongNghia(chu, ma) {
    const { cap, ten, bo } = docDongNghia(chu, (t) => kho.biet(t) || dsDongNghia(kho).some((d) => boDau(d.chuan) === boDau(t)), (t) => kho.biet(t))
    if (!cap.length) return { them: 0, bo, ten: 0 }
    const o = await guiDongNghia(ma, { them: cap })
    if (o.loi) return o
    let soTen = 0
    if (ten.length) { const r = await fetch(THAY_URL + '/nap', { method: 'POST', headers: { 'content-type': 'application/json', 'x-ma-chu': ma }, body: JSON.stringify({ chu_de: 'tên gọi khác', cau: ten }) }).then((x) => x.json()).catch(() => ({})); soTen = r.vao_hang || 0 }
    return { them: o.them ?? cap.length, doc: cap.length, bo, ten: soTen }
  },
  async xoaDongNghia(tu, ma) { return guiDongNghia(ma, { xoa: [tu] }) },
  // Câu chủ gõ trong ô trò chuyện. Trả lời sau khi đã lưu bền ("đã nhớ" là đã nằm trên máy).
  // So chữ với kho (chủ 22/12): câu gốc không hiểu / chưa biết thì bỏ dấu so với tên trong kho.
  // ≥ 80% khớp: trả lời theo câu đã sửa; 50–79%: hỏi lại "Ý bạn là…". Không ra thì xử lý câu gốc như cũ (gửi thầy).
  dieuTrongDap(chu, hoi) { return laKhach(kho) ? [] : dieuTrongDap(chu, hoi) },
  async quen(cau) { return (await quenDieu('Quên: ' + cau)) || { chu: 'Không quên được.' } },
  quenId(ids, chu) { return quenId(ids, chu) },
  async gui(cau) {
    { const q = await quenDieu(cau); if (q) return q }
    { const v = await vuiTruoc(cau); if (v) { luotTruoc = { cau, chu: v.chu, vat: v.vat || null }; return v } }
    // Trạng ngữ thời gian đầu câu hỏi ("Mùa đông thì con gấu làm gì?"): vật được hỏi là con gấu, không phải mùa đông (chủ 28/12).
    { const m = String(cau).trim().match(TG_RE); if (m && LA_HOI_RE.test(m[2])) { const sau = m[2][0].toUpperCase() + m[2].slice(1); const r = await API.gui(sau); return { ...r, chu: `(Hiểu là: “${sau}”; mình chưa biết riêng lúc ${m[1].toLowerCase()})\n` + String(r.chu || '').replace(/^\((?:Hiểu là|Tai nơ-ron nghe là)[^\n]*\n/, '') } } }
    let ra = await API.gui1(cau)
    // Vòng nghĩ (chủ 28/12): câu có / không, "con gì vừa … vừa …": nghĩ cả hai phía, tự soát, kết luận có lý do.
    nghiCho = null
    try {
      const n = !dangThi && nghi(kho, cau)
      if (n && n.nghi) {
        const yeu = HONG_RE.test(String(ra?.chu || '')) || ra?.tt === 'chua_biet' || ra?.tt === 'gia_thuyet' || (ra?.doan && ra.doan.cach !== 'mach')
        const am = (x) => /(?:^|\s)(?:không|chẳng|chưa)(?:\s|$)/i.test(String(x || '').split(/[.:]/)[0])
        if ((yeu || n.vua) && n.tt !== 'chua_biet') ra = { ...n, vat: ra?.vat }
        else if (ra && !yeu && am(ra.chu) === am(n.chu)) ra = { ...ra, nghi: n.nghi }
        if (ra?.nghi === n.nghi && n.nghi.luat.length) nghiCho = n.nghi
      }
    } catch (e) { console.error('Vòng nghĩ lỗi', e) }
    // C. Mượn thầy khi bí: hỏi ngay thầy AI (có mạng, chủ bật thầy), NOVA tự kiểm gợi ý trước khi tin.
    try {
      const bi = !dangThi && !imLang && !laKhach(kho) && kho.cauHinh('thay_bat', true) && (typeof navigator === 'undefined' || navigator.onLine !== false) && (HONG_RE.test(String(ra?.chu || '')) || ra?.tt === 'chua_biet') && LA_HOI_RE.test(String(cau).trim())
      if (bi) {
        const goc = String(cau).replace(/^\(Hiểu là[^\n]*\n/, '')
        const g = await goiTM('/nghi', { hoi: goc, biet: bietQuanh(kho, goc) })
        const k = g?.cau?.length && kiemGoiY(kho, goc, g.cau)
        if (k) { const sai = `Vậy điều đúng là gì? Bạn gõ câu đúng (ví dụ “${k.cau}” hay câu phủ định) để mình nhớ nhé.`; doanCho = { day: k.cau, sai, x: ra?.vat }; ra = { chu: k.chu, tt: 'gia_thuyet', vat: ra?.vat, nghi: { buoc: k.buoc, luat: [], cau: goc }, doan: { cach: 'doan_kt', goc: cau, cau: k.cau, ds: [k.cau], sai } } }
      }
    } catch (e) { console.error('Hỏi thầy khi bí lỗi', e) }
    try { const d = !dangThi && (HONG_RE.test(String(ra?.chu || '')) || ra?.tt === 'chua_biet') && doanKT(kho, String(cau).replace(/^\(Hiểu là[^\n]*\n/, ''))
      if (d) { doanCho = d; ra = { chu: d.chu, tt: 'gia_thuyet', vat: d.x, doan: { cach: 'doan_kt', goc: cau, cau: d.day, ds: [d.day], sai: d.sai } } } } catch (e) { console.error('Đoán lỗi', e) }
    try { ra = await thuNghia(cau, ra) } catch (e) { console.error('Nghĩa khác lỗi', e) }
    try { ra = trucGiac(cau, ra) } catch (e) { console.error('Trực giác lỗi', e) }
    try { ghiMach(cau, ra) } catch (e) { console.error('Mạch chuyện lỗi', e) }
    luotTruoc = { cau, chu: ra?.chu, vat: ra?.vat || ra?.ho_so || mach?.ct || null }
    return ra
  },
  // Nút 💭 trong "Xem NOVA nghĩ": nghĩ đúng / sai → rút kinh nghiệm (vong-nghi.js).
  // Quên mạch chuyện đang nói (bắt đầu chuyện mới; công cụ thi hiểu câu dùng giữa hai câu).
  moiChuyen() { mach = null; luotTruoc = null; so = soMoi(); doanCho = doCho = hoiCho = nghiCho = null; return true },
  async hocNghi(luat, tot, cau) { if (laKhach(kho)) return 0; const so = hocNghi(kho, luat, tot); if (!tot && cau) { const da = ghiCauChuaBiet(kho, cau); if (da) guiThaySau() } nghiCho = null; await kho.choLuu(); return so },
  // Chủ bấm 👍 / 👎 dưới câu trả lời: mối nối giữa các vật trong câu mạnh lên / yếu đi (Hebb).
  async chamDap(cap, tot) {
    for (const [a, b] of cap || []) if (kho.biet(a) && kho.biet(b)) ts.doiW(kho.khoaCua(a), kho.khoaCua(b), tot ? 0.3 : -0.4)
    luuTsSau(); return true
  },
  // Chủ bấm chọn câu NOVA hiểu theo mạch chuyện ("Bạn hỏi về gà hay vịt?", "Ý bạn là: Mi-lu 3 tuổi?"): làm theo câu đó, KHÔNG nhớ cách nói.
  async xacNhanMach(cau) {
    doanCho = null
    dangMach = true
    let ra; try { ra = await API.gui0(cau) } finally { dangMach = false }
    try { ghiMach(cau, ra) } catch (e) {}
    await kho.choLuu(); return ra
  },
  async gui1(cau) {
    const nho = !khongDau(cau) && kho.lay('dy:' + boDau(cau))
    if (nho && SO_CHO.has(cau)) return API.gui0(nho.cau)
    // Gõ trơn một cái tên, không dấu "?" ("cần tho", "soc trang"): bỏ dấu so với tên trong kho TRƯỚC khi hiểu thành câu dạy
    // ("cần tho" từng bị hiểu là "cần có tho"). Giống từ 80% và chỉ một tên → trả lời như "X?".
    let tron = String(cau).replace(/[.!]+\s*$/, '').trim()
    const ck0 = chuanKho(kho, tron, await taiTuDien())
    { const ck = /\?/.test(tron) ? null : ck0; if (ck && ck.doi && kho.biet(ck.cau)) { const t = await hoiTen(ck.cau + '?'); if (t) return { ...t, chu: `(Hiểu là: “${ck.cau}”)\n` + t.chu } } }
    if (tron && !/\?/.test(tron) && tron.split(/\s+/).length <= 4 && !TU_HOI_TEN.test(tron) && !/[\d=+*/<>:;,]/.test(tron)) {
      if (kho.biet(tron) && tron.split(/\s+/).length >= 2) { const t = await hoiTen(tron + '?'); if (t) return t }
      const sk = !kho.biet(tron) && !ck0?.mo && !(await taiTuDien())?.[tron.toLowerCase()] && soKho(kho, tron) // chữ có nghĩa sẵn ("chi") thì không so ra chữ khác ("chì")
      if (sk && sk.chac && kho.biet(sk.cau)) { const t = await hoiTen(sk.cau + '?'); if (t) return { ...t, chu: `(Hiểu là: “${sk.cau}”)\n` + t.chu } }
    }
    // "con cọp" (không dấu hỏi) là tên một con vật, không phải câu dạy.
    if (/^con\s/i.test(tron) && tron.split(/\s+/).length <= 7) { const cv = conVat(kho, await taiTuDien(), tron); const t = cv && await hoiTen(cv.ten + '?', true); if (t) return t }
    // Lời nhờ ("cho mình biết chút về ếch nhé", "hãy miêu tả…", "kể tên vài loại chó đi"): không phải câu dạy. Tai nghe ra câu hỏi
    // và bộ não trả lời được thì trả lời luôn, không để gui0 ghi nhớ nhầm (chủ 28/12).
    if (NHO_RE.test(String(cau).trim())) { const t = await taiTraLoi(cau); if (t) return t }
    // Lưới từ (chủ 29/12): hỏi liên hệ / lưới của một từ thì trả lời từ lưới; đồng / trái nghĩa thì hỏi kho trước.
    if (!/đồng nghĩa|trái nghĩa/i.test(cau)) { const l = await hoiLuoi(cau); if (l) return l }
    imLang = true
    let ra
    try { ra = await API.gui0(cau) } finally { imLang = false }
    // Đã hiểu câu (có "(Hiểu là …)") mà chỉ chưa biết đáp thì không so chữ đoán câu khác (chủ 23/12: "con meo co duoi khong").
    // Hiểu câu theo vai mà chỉ chưa có dữ liệu ('Mình hiểu bạn hỏi lý do ...') cũng là đã hiểu (chủ 28/12).
    const hong = !ra.doan && !HIEU_VAI_RE.test(String(ra.chu || '')) && !(/^\(Hiểu là/.test(String(ra.chu || '')) && ra.tt === 'chua_biet') && (ra.tt === 'chua_biet' || /^(?:\(Hiểu là[^\n]*\n)?(?:Mình chưa hiểu|Mình chưa biết|Bạn gõ có dấu)/.test(String(ra.chu || '')))
    // Đã "hiểu là" một câu khác (sửa chữ) mà chưa biết đáp: cách mới thử thêm, tìm ra cách hiểu trả lời được thì hỏi lại.
    if (!hong && ra.tt === 'chua_biet' && /^\(Hiểu là/.test(String(ra.chu || '')) && !ra.doan) { const t = await taiTraLoi(cau); if (t) return t; const m = await hieuMoi(cau, false); if (m) return m }
    if (hong && /đồng nghĩa|trái nghĩa/i.test(cau)) { const l = await hoiLuoi(cau); if (l && l.tt !== 'chua_biet') return l }
    if (!hong) return ra
    // Cách mới (chắc): khuôn đã học khớp đúng.
    { const m = await hieuMoi(cau, true); if (m) return m }
    // Tai nơ-ron (chủ 28/12 "học vai từ dữ liệu"): nghe ra câu theo mẫu đủ chắc (≥ 0.7, không thêm chữ mới) mà bộ não
    // trả lời được thì dùng luôn, TRƯỚC khi so chữ / hỏi lại "Ý bạn là…". Nút ✓ / ✗ dưới câu trả lời vẫn dạy lại tai.
    { const t = await taiTraLoi(cau); if (t) return t }
    let sk = soKho(kho, cau)
    // Chỉ sửa chữ gõ sai: mọi chữ bị đổi đều là chữ có nghĩa trong từ điển ("nơi" → "nồi", "ta" → "tạ") thì không phải gõ sai.
    if (sk && sk.cau !== cau) {
      const td = await taiTuDien(), a = String(cau).toLowerCase().split(/[\s?.!,]+/).filter(Boolean)
      const bTu = new Set(sk.cau.toLowerCase().split(/[\s?.!,]+/).filter(Boolean)), doi = a.filter((w) => !bTu.has(w))
      if (doi.length && doi.every((w) => td?.[w])) sk = null
    }
    if (sk && sk.cau !== cau) {
      if (sk.chac) {
        const sau = await API.gui0(sk.cau)
        const hong2 = !sau.doan && (sau.tt === 'chua_biet' || /^(?:\(Hiểu là[^\n]*\n)?(?:Mình chưa hiểu|Bạn gõ có dấu)/.test(String(sau.chu || '')))
        if (!hong2) return { ...sau, chu: (/^\(Hiểu là/.test(sau.chu) ? '' : `(Hiểu là: “${sk.cau}”)\n`) + sau.chu }
      } else {
        SO_CHO.add(cau)
        // Cách mới đoán ra câu trả lời được thì đưa lên trước, vẫn giữ các câu so chữ (cách cũ).
        const m = await hieuMoi(cau, false)
        if (m) { const ds = [...new Set([...m.doan.ds, ...sk.ds])].slice(0, 4); return { ...m, chu: 'Ý bạn là câu nào?', doan: { ...m.doan, ds } } }
        return { chu: sk.ds.length > 1 ? 'Ý bạn là câu nào?' : `Ý bạn là: “${sk.ds[0]}”?`, doan: { goc: cau, cau: sk.ds[0], ds: sk.ds, cach: 'so' },
          ly_do: [`Mình so chữ với kho: giống khoảng ${Math.round(sk.diem * 100)}% (dưới 80% nên hỏi lại). Bấm chọn thì lần sau gõ y vậy mình hiểu luôn.`] }
      }
    }
    { const m = await hieuMoi(cau, false); if (m) return m }
    return API.gui0(cau)
  },
  async gui0(cau) {
    cau = apDongNghia(kho, cau)
    // "kể tiếp", "còn gì nữa không", "ủa vậy hả": đáp lại lượt trước TRƯỚC sổ mạch chuyện ("còn X" của mạch bắt nhầm "còn gì nữa").
    if (!dangThi && !khongDau(cau)) { const l = dapLai(kho, chuanTC(cau), luotTruoc); if (l) { if (l.vat) mach = { ct: l.vat, cau: String(cau) }; return l } }
    // Đáp lại câu NOVA vừa nói (chủ 24/12): "Đâu có, là thú chứ" → sửa: "cá voi là thú"; "Đúng rồi, nó còn …" → nói tiếp.
    if (!dangThi && !khongDau(cau) && luotTruoc) {
      const sua = String(cau).match(/^(?:đâu có|đâu phải|không phải|không đúng|chưa đúng|sai rồi|sai|nhầm rồi|bạn nhầm rồi|làm gì có)(?:\s+(?:đâu|mà|nha|nhé|bạn))?\s*[,.!:]\s*(?:(?:mà\s+)?(?:là|nó là)\s+)?(.+?)(?:\s+(?:chứ|mà|đấy|đó|nha|nhé))?[.!]*$/i)
      const ok = !sua && String(cau).match(/^(?:đúng rồi|đúng vậy|đúng|chuẩn|chính xác|phải rồi|phải|ừ|ờ|vâng|dạ)\s*[,.!]\s*(.+)$/i)
      const vat = luotTruoc.vat
      if (sua && sua[1].split(' ').length >= 1) {
        let c = sua[1].trim()
        const pt0 = phanTich(c + '.', (t) => kho.biet(t))
        if (vat && (pt0.kieu !== 'day' || !kho.biet(pt0.ve?.ct || ''))) c = `${vat} ${/^(?:là|có|ở|không|ăn|sống)\s/i.test(c) ? '' : 'là '}${c}`
        const C = c.replace(/^\p{Ll}/u, (x) => x.toUpperCase()) + '.'
        const r = await API.gui0(C)
        return { ...r, chu: `(Hiểu là: “${C}”)\nÀ, bạn sửa mình. ${String(r.chu).replace(/^\(Hiểu là[^\n]*\n/, '')}` }
      }
      if (ok) cau = ok[1]
      if (/^(?:đâu có|đâu phải|không phải|không đúng|chưa đúng|sai rồi|nhầm rồi|bạn nhầm rồi|bạn sai rồi)(?:\s+(?:đâu|mà|nha|nhé|bạn|rồi))*[.!]*$/i.test(String(cau).trim()) && !/^Mình chưa/.test(String(luotTruoc.chu || '')) && !/(?:^|[.!]\s|lẽ\s)(?:không|chưa)\b|không phải|không đúng/i.test(String(luotTruoc.chu || '').slice(0, 60)))
        return { chu: `Vậy điều đúng là gì? Bạn nói giúp mình${vat ? `, ví dụ “${hoa(vat)} là …”` : ''} để mình sửa nhé.`, tt: 'tro_chuyen', khongMach: true }
    }
    if (!dangThi && !khongDau(cau)) {
      const cv = cungVay(cau); if (cv) { if (!cv.chuyen) return cv; const r = await API.gui0(cv.sau); return { ...r, chu: `(Hiểu là: “${cv.sau}”)\n` + r.chu.replace(/^\(Hiểu là[^\n]*\n/, '') } }
      const od = oDo(cau); if (od) { const r = await API.gui0(od); return { ...r, chu: `(Hiểu là: “${od}”)\n` + r.chu.replace(/^\(Hiểu là[^\n]*\n/, '') } }
    }
    let xn = !dangThi && !khongDau(cau) ? chuanHoiXN(cau) : null
    if (xn) { const ms = traMotSo(xn, cau); if (ms) return ms; cau = xn }
    { const m = await traMach(cau); if (m) return m }
    // Từ chức năng (tu-chuc-nang.js, chủ 24/12): "có phải / liệu / … à?" → hỏi có / không; "chẳng / đâu có" → không;
    // "hình như X" → nhớ X độ tin thấp; "mọi X đều Y" → X Y; "không phải X nào cũng Y" → chỉ một số.
    if (!dangThi && !khongDau(cau)) {
      if (xn) { /* đã viết lại ở trên */ }
      else if (!/\?\s*$/.test(String(cau)) && !HOI_CUOI.test(cau) && !HOI_TU.test(cau)) {
        const cd = chuanCauDay(cau, (t) => kho.biet(t))
        if (cd?.mot_so) return dayMotSo(cd)
        if (cd) { cau = cd.cau; tinCau = cd.tin ?? 1 }
        // Tên nơi thiếu chữ dẫn đầu ("cái răng là quận" → "Quận cái răng là quận") – không dựa vào chữ hoa.
        const tn = suaTenNoi(kho, cau, false)
        if (tn) { ghiTenNoi(kho, tn.ct, tn.ten); const r = await API.gui0(tn.cau); return { ...r, chu: `(Hiểu là: “${tn.cau}”)\n` + String(r.chu).replace(/^\(Hiểu là[^\n]*\n/, '') } }
      }
      const tv0 = traDongTu(cau); if (tv0) return tv0
      const bp = traBoPhan(cau); if (bp) return bp

    }
    // Câu hỏi nói tự nhiên (chủ 22/12): rút về khuôn chuẩn ("nằm chỗ nào" → "ở đâu", "kể tên vài loài chim" → "Những gì là chim?"),
    // rồi các kiểu hỏi mới (so sánh hai vật, nhiều / ít … nhất).
    if (!khongDau(cau)) {
      // "Nếu / giả sử …, thì …?": giả thiết tạm tin, trả lời rồi quên (gia-thiet.js).
      const gt = giaThiet(kho, cau)
      if (gt) return gt
      // Trò chuyện (tro-chuyen.js, chủ 24/12): ý người nói, đáp lại lượt trước, kể ngắn, hỏi điều nên làm.
      if (!dangThi) {
        const tc = troChuyen(kho, cau, luotTruoc)
        if (tc && tc.hoiThay) { if (!imLang && ghiCauChuaBiet(kho, tc.hoiThay)) { guiThaySau(); tc.ly_do = ['Mình đã gửi câu hỏi này cho thầy AI, thầy sẽ dạy mình câu trả lời.'] } return tc }
        if (tc) { if (tc.vat) mach = { ct: tc.vat, cau: String(cau) }; return tc }
      }
      // "Hổ là con hổ", "hổ là con vật?": đúng với mọi loài, không cần ghi nhớ (con-vat.js).
      const cv = traLoiConVat(kho, await taiTuDien(), cau)
      if (cv) return cv
      // "Con lạc đà hai bướu là gì" = "lạc đà hai bướu là gì": bỏ "con" đầu câu khi sau nó là tên con vật.
      const cau0 = cau
      const mc = String(cau).match(/^\s*con\s+(.+?)(\s+(?:là|có|ở|ăn|sống)\s.+)$/i)
      if (mc && !TU_GHEP.has('con ' + mc[1].toLowerCase()) && conVat(kho, await taiTuDien(), mc[1])) cau = mc[1].replace(/^\p{Ll}/u, (c) => c.toUpperCase()) + mc[2]
      // Phân biệt giống (chủ 28/12): "gà nào có chân to", "con gà có da đen là gà gì".
      { const gg = timTheoDacDiem(kho, cau); if (gg) return gg }
      const ch = chuanHoi(cau)
      if (ch && !tinhToan(cau) && ch !== String(cau).trim() && ch.replace(/[?.!]+$/, '').toLowerCase() !== String(cau).trim().replace(/[?.!]+$/, '').toLowerCase()) cau = ch
      // Hồ sơ / cột (chủ 23/12): số đo ("hổ nặng bao nhiêu kg"), "kể hết về hổ", họ, nhiều điều kiện, phủ định.
      const sd = chuanSoDo(cau0); if (sd) cau = sd
      // Bộ máy quan hệ (quan-he.js, chủ 23/12): hỏi ngược, bộ phận, chuỗi nhân quả, hai thứ liên quan thế nào.
      const hs = (!sd && (traQuanHe(kho, cau0) || traHoSo(kho, cau0))) || traQuanHe(kho, cau) || traHoSo(kho, cau)
      if (hs && hs.chua_biet) {
        const da = hs.hoiThay && !dangThi && !imLang && ghiCauChuaBiet(kho, hs.hoiThay)
        if (da) guiThaySau()
        return { chu: hs.chu, tt: 'chua_biet', ly_do: [...(hs.ly_do || []), ...(da ? ['Mình đã gửi câu hỏi này cho thầy AI, thầy sẽ dạy mình câu trả lời.'] : [])] }
      }
      if (hs && hs.thieu?.length && NHOM_UT[hs.nhom] && !dangThi && !imLang && kho.cauHinh('thay_bat', true) && !utCho.some((x) => x.ten === String(hs.ho_so).toLowerCase())) {
        utCho.push({ ten: String(hs.ho_so).toLowerCase(), nhom: NHOM_UT[hs.nhom] }); guiThaySau()
        hs.ly_do = [...(hs.ly_do || []), 'Mình đã nhờ thầy AI điền những mục còn thiếu.']
      }
      if (hs) return hs
      const tn = traLoiTuNhien(kho, cau)
      if (tn) return tn
      // Suy luận đếm: "4 con bò 2 con vịt có mấy chân", kiểm tra "3 mèo 2 gà có 10 chân", bài toán gà – chó.
      const sdm = suyDem(kho, cau)
      if (sdm) return sdm
    }
    // Câu gõ không dấu (chủ 22/12): thêm dấu lại. Câu hỏi chắc chắn thì hiểu luôn; câu dạy hay chưa chắc thì hỏi lại.
    // Câu có dấu mà sót dấu ở chữ hỏi ("hổ may chân", "hổ ăn gi"): đọc lại thành câu hỏi, KHÔNG ghi nhớ thành câu dạy (chủ 23/12).
    if (!khongDau(cau)) {
      const sh = suaChuHoi(cau)
      if (sh && !/\.\s*$/.test(String(cau))) {
        const p1 = phanTich(cau, (t) => kho.biet(t)), p2 = phanTich(sh, (t) => kho.biet(t))
        const laHoi2 = !['day', 'ten_khac', 'chua_hieu', 'thieu_dau', 'rong'].includes(p2.kieu) || (p2.kieu === 'chua_hieu' && hoiKhung(kho, sh) && !hoiKhung(kho, sh).chua_biet)
        const ct2 = String(p2.ve?.ct || p2.ct || '')
        if (laHoi2 && (!ct2 || kho.biet(ct2)) && ['day', 'ten_khac', 'chua_hieu', 'thieu_dau'].includes(p1.kieu)) { const sau = await API.gui0(sh); return { ...sau, chu: (/^\(Hiểu là/.test(sau.chu) ? '' : `(Hiểu là: “${sh}”)\n`) + sau.chu } }
      }
    }
    const tinh0 = tinhToan(cau)
    if (khongDau(cau) && !tinh0) { const r = await themDau(cau); if (r) return r }
    // Phép tính / đổi đơn vị ("2 kg bằng bao nhiêu gam") không qua so chữ với kho ("kg" từng thành "kỹ năng").
    else if (!tinh0 && /\p{L}/u.test(cau)) {
      // Câu có dấu (đủ, nửa, hay sai dấu): bỏ dấu tra kho, kho có một cách viết thì theo kho ("sóc trang" → Sóc Trăng).
      const ck = chuanKho(kho, cau, await taiTuDien())
      if (ck && ck.doi && ck.cau !== cau) { const sau = await API.gui0(ck.cau); return { ...sau, chu: (/^\(Hiểu là/.test(sau.chu) ? '' : `(Hiểu là: “${ck.cau}”)\n`) + sau.chu } }
    }
    // Chào hỏi, trò chuyện trước; không phải câu giao tiếp thì mới hiểu như tri thức.
    if (laKhach(kho) && /^khi (?:tôi|mình|em|ai đó|người ta|có người) (?:nói|chào|hỏi|bảo)\s/i.test(String(cau).trim())) { return { chu: KHACH_CHU } }
    // Phép tính, đổi đơn vị, chẵn lẻ: bộ tính toán trả lời luôn (chính xác, không cần học, khách cũng dùng được).
    const loiVan = giaiLoiVan(cau); if (loiVan) return loiVan
    const tinh = tinhToan(cau); if (tinh) return tinh
    const deBai = giaiDeBai(kho, cau); if (deBai) return deBai
    let gt = traLoiGiaoTiep(kho, cau)
    // "hôm nay mình buồn quá" → bỏ lời đệm rồi thử lại câu giao tiếp ("mình buồn").
    if (!gt && !khongDau(cau)) { const c2 = chuanTC(cau); if (c2 && c2 !== String(cau).toLowerCase().trim()) { const g2 = traLoiGiaoTiep(kho, c2); if (g2 && !g2.con && !g2.hoanTac) gt = g2 } }
    // Ý trò chuyện đã nhận ra (cảm giác, đáp lại lượt trước) → đáp bằng kiến thức nếu có (tro-chuyen.js).
    if (gt && gt.giao_tiep && !gt.con && !dangThi) { const d = dapTheoYTC(kho, gt.giao_tiep, luotTruoc); if (d) gt = { ...d, giao_tiep: gt.giao_tiep } }
    // "Nó có cánh không?", "Còn gà thì sao?": hiểu theo câu hỏi vừa rồi.
    let theoMach = gt ? cau : dungMach(cau, mach)
    // Mạch chuyện chỉ dùng cho câu HỎI: không bao giờ biến câu thành câu dạy.
    if (theoMach !== cau && ['day', 'ten_khac', 'chua_hieu', 'thieu_dau', 'rong'].includes(phanTich(theoMach, (t) => kho.biet(t)).kieu)) theoMach = cau
    if (theoMach !== cau) { const sau = await noiLai(theoMach, await hieuCau(theoMach)); await kho.choLuu(); return { ...sau, chu: (/^\(Hiểu là/.test(sau.chu) ? '' : `(Hiểu là: “${theoMach}”)\n`) + sau.chu } }
    let ra
    if (gt && gt.con) { const sau = await hieuCau(gt.con); ra = { ...sau, chu: gt.chu ? gt.chu + '\n' + sau.chu : sau.chu } }
    else ra = gt || await hieuCau(cau)
    await kho.choLuu()
    return gt ? ra : noiLai(cau, ra)
  },
  // Chủ bấm "Đúng" khi NOVA đoán ý: nhớ cách nói này (lần sau hiểu luôn, hoàn tác được) rồi làm theo câu đã đoán.
  async xacNhanY(goc, cau) {
    kho.dat('dy:' + boDau(goc), { noi: goc, cau, luc: Date.now() }, 'đoán ý', `“${goc}” = “${cau}”`, 'chu')
    // Câu không dấu đã thêm dấu: đi đủ đường như câu gõ có dấu (phép tính, trò chuyện, dạy…).
    let ra = khongDau(goc) || SO_CHO.has(goc) ? await API.gui0(cau) : await hieuCau(cau, false)
    if (!traLoiDuoc(ra)) { const r2 = await API.gui0(cau); if (traLoiDuoc(r2)) ra = r2 }
    // Tự học: rút khuôn từ cặp chủ vừa xác nhận ("chuột sợ con gì" = "con gì ăn chuột" → "{X} sợ con gì").
    const kh = !khongDau(goc) && hocKhuon(goc, cau, 'chu')
    if (kh) ra = { ...ra, ly_do: [...(ra.ly_do || []), `Mình đã học cách hỏi “${kh.noi}” = “${kh.y}”, dùng được cho mọi vật.`] }
    await kho.choLuu()
    return ra
  },
  // Tai nơ-ron nghe một câu: bấm ✓ Đúng → nhớ cách nói (dy:, lần sau hiểu luôn) và thành câu mẫu để tai học lại;
  // bấm ✗ Sai → ghi ts: (tai không dùng cách nghe đó nữa, thành câu mẫu "không phải câu hỏi") rồi hiểu lại câu không có tai.
  async tnDung(goc, cau) {
    kho.dat('dy:' + boDau(goc), { noi: goc, cau, luc: Date.now(), tu: 'tai' }, 'tai nơ-ron nghe đúng', `“${goc}” = “${cau}”`, 'chu')
    if (!khongDau(goc)) hocKhuon(goc, cau, 'chu')
    await kho.choLuu(); setTimeout(hocTai, 500)
    return { ok: true }
  },
  async tnSai(goc, cau) {
    kho.dat('ts:' + boDau(goc), { noi: goc, cau, luc: Date.now() }, 'tai nơ-ron nghe sai', `“${goc}” không phải “${cau}”`, 'chu')
    if (kho.lay('dy:' + boDau(goc))) kho.dat('dy:' + boDau(goc), null, 'bỏ cách nói tai nghe sai', `“${goc}”`, 'chu')
    const ra = await hieuCau(goc, false)
    // Bấm Sai = về hỏi thầy (chủ 22/12): thầy dạy cách hiểu câu này.
    if (!laKhach(kho) && !/gửi câu này cho thầy/.test((ra.ly_do || []).join(' '))) { guiLaiThay(kho, goc.trim()); guiThaySau(); ra.ly_do = [...(ra.ly_do || []), 'Mình đã gửi câu này cho thầy AI, thầy sẽ dạy mình cách hiểu.'] }
    await kho.choLuu(); setTimeout(hocTai, 500)
    return ra
  },
  // Chủ bấm "Không phải" (chủ 22/12): nhớ để không đoán câu đó nữa, gửi thầy dạy cách hiểu.
  async khongPhaiY(goc, cau) {
    if (cau) kho.dat('dk:' + boDau(goc), { noi: goc, cau, luc: Date.now() }, 'đoán sai', `“${goc}” không phải “${cau}”`, 'chu')
    if (laKhach(kho)) return chuaHieu(goc, { kieu: 'chua_hieu' })
    guiLaiThay(kho, goc.trim()); guiThaySau()
    await kho.choLuu()
    return { chu: 'Mình đã gửi câu này cho thầy AI, thầy sẽ dạy mình cách hiểu.' }
  },
  // Thay não trên máy này bằng não mới nhất trên mây (mất phần chủ tự dạy). Giữ vai (chủ / khách).
  async taiNaoMay() {
    const o = await taiAnhMay(); if (!o) return { ok: false, loi: 'Không tải được não trên mây (mất mạng?)' }
    const vai = kho.cauHinh('vai', 'chu')
    const moi = Kho.tuAnh(o); moi.datCauHinh('vai', vai)
    await kho.choLuu(); kho.nghe = null; await thayNao(moi)
    return { ok: true, so: moi.nhom.get('md:')?.size || 0 }
  },
  async hoanTac(nhom) { const ok = kho.hoanTacNhom(nhom); await kho.choLuu(); return ok },
  async chonBen(cx, id) { if (laKhach(kho)) return false; const ok = kho.chonBen(cx, id); await kho.choLuu(); return ok },

  // ---------- NOVA đang thắc mắc ----------
  thacMac() {
    const T = tenFn(kho)
    const ds = thacMacDangHien(kho).map((q) => ({
      id: q.id, cau: q.cau, kieu: q.kieu, mau: q.mau || '', a: q.a || null, b: q.b || null,
      nhan: q.sang_tao ? 'Ý tưởng sáng tạo (' + (TEN_PHEP[kho.lay('yt:' + q.y_tuong)?.phep] || '') + ')' : q.y_tuong ? 'Để thử một ý tưởng (' + (TEN_PHEP[kho.lay('yt:' + q.y_tuong)?.phep] || '') + ')' : q.kieu === 'gop' ? 'Có thể là hai tên của một vật' : '',
    }))
    const yt = kho.tatCa('yt:').sort((a, b) => b.tao - a.tao)
    const dem = {}; for (const y of yt) dem[y.tt] = (dem[y.tt] || 0) + 1
    return { ds, dem, y: yt.slice(0, 30).map((y) => ({ chu: y.t ? hoa(cauCua(y.t, T)) : y.mo_ta, phep: TEN_PHEP[y.phep], tt: y.tt })) }
  },
  // tl như traLoiThacMac; câu gõ tay thì gửi { go: 'câu' }.
  async traLoiThacMac(id, tl) {
    if (laKhach(kho)) return { ok: false, khach: true }
    if (tl && tl.go != null) {
      const pt = phanTich(tl.go, (t) => kho.biet(t))
      if (pt.kieu !== 'day') return { ok: false }
      tl = { cau: pt }
    }
    traLoiThacMac(kho, id, tl)
    await kho.choLuu()
    return { ok: true }
  },
  // Một nhịp chạy ngầm, đo thời gian ngay trong động cơ.
  async nhip(buoc) {
    const t0 = performance.now()
    let viec = null
    hocTai()
    try { viec = nhip(kho, buoc).viec } catch (e) { console.error(e) }
    // Tự học lúc rảnh (chủ 25/12 "A + B"): tự suy ra điều mới, tự tìm câu hỏi gửi thầy.
    try { if (!laKhach(kho)) { if (buoc % 2 === 0) tuSuy(kho); if (buoc % 15 === 7) tuHoiThay(kho) } } catch (e) { console.error('Tự học lỗi', e) }
    const ms = performance.now() - t0
    await kho.choLuu()
    return { ms, viec }
  },

  // ---------- kho ----------
  async kho() {
    const md = kho.menhDe()
    return {
      so: [['mệnh đề', md.filter((p) => p.tt !== 'bi_bac_bo').length], ['khái niệm', kho.khaiNiem().length], ['đã xác minh', md.filter((p) => p.tt === 'da_xac_minh').length],
        ['mâu thuẫn chờ', kho.tatCa('cx:').filter((x) => !x.xong).length], ['ý tưởng', kho.tatCa('yt:').length], ['tên khác', kho.tatCa('bd:').length], ['câu giao tiếp đã dạy', kho.tatCa('gt:').length], ['cách nói đã hiểu', kho.tatCa('dy:').length], ['dòng nhật ký', kho.nk.length]],
      benVung: await daBenVung(),
      hoan: kho.nhomGanDay(40),
      dl: kho.tatCa('dl:').sort((a, b) => b.seq - a.seq).map((d) => ({ ten: d.ten, luc: d.luc })),
    }
  },
  // Mạng lưới quan hệ quanh một vật (trang Kho → Mạng lưới).
  mangLuoi(ten) {
    const m = mangLuoi(kho, ten); if (!m) return m
    for (const n of m.nut) n.w = ts.lay(m.k, n.k)
    const gan = new Set(m.nut.map((n) => n.k))
    m.goiY = kichHoat(kho, ts, [m.k], { buoc: 2, toiDa: 30 }).filter((x) => !gan.has(x.k)).slice(0, 8).map((x) => ({ ten: x.ten, sang: x.sang }))
    m.hoc = ts.so
    return m
  },
  bangQuanHe() { return Object.entries(BANG_QH).map(([qh, t]) => ({ qh, bac_cau: !!t.bac_cau, doi_xung: !!t.doi_xung, nghich: t.nghich || '', ke_thua: !!t.ke_thua })) },
  tim(q) {
    q = String(q || '').trim().toLowerCase()
    const T = tenFn(kho)
    return kho.menhDe().filter((p) => !q || p.ct.includes(q) || p.dt.includes(q)).slice(-60).reverse().map((p) => ({
      chu: cauMd(p, T), dk: p.dk.length ? p.dk.map((d) => cauCua(d, T)).join(' và ') : '', tg: p.tg, tt: p.tt, ten_tt: TEN_TT[p.tt], c: tv(p).c, nguon: nguonChu(p),
    }))
  },
  async hoanTacNhom(nhom) { kho.hoanTacNhom(nhom); await kho.choLuu(); return true },
  async quayVe(ten) { kho.quayVe(ten); await kho.choLuu(); return true },
  async datDiemLuu(ten) { kho.datDiemLuu(ten); await kho.choLuu(); return true },
  xuat() { return kho.xuat() },
  kiemTep(chu) { return Kho.nhap(chu).menhDe().length },
  // Thay xong thì ngắt ghi của bộ não cũ (kho.nghe = null) cho tới khi trang tải lại: không lẫn dòng cũ vào não mới.
  async thayNao(chu) { const moi = Kho.nhap(chu); await kho.choLuu(); kho.nghe = null; await thayNao(moi); return true },
  // ---------- thầy AI ----------
  // Gửi câu hỏi cho thầy, tải bài mới và học. Mất mạng thì thôi, lần sau học tiếp (nhớ chỗ đã học: 'thay_tu').
  async thiThu(ds) { return thiThu(ds) },
  async dongBoThay() {
    taiDongNghia()
    if (!kho.cauHinh('thay_bat', true)) return { tat: true }
    const tong = { bai: 0, moi: 0, them: 0, da_biet: 0, mau_thuan: 0, theo_thay: 0, theo_chu: 0, tra_loi: 0, khong_hieu: 0, cach_noi: 0 }
    const kiemTra = []
    try {
      await guiThay()
      for (let trang = 0; trang < 10; trang++) {
        const r = await fetch(THAY_URL + '/bai?tu=' + kho.cauHinh('thay_tu', 0))
        if (!r.ok) throw new Error('thầy trả lỗi ' + r.status)
        const d = await r.json()
        for (const b of d.bai || []) { const k = hocBai(kho, b); tong.bai++; for (const x in k) tong[x] += k[x]; if (Array.isArray(b.kiem_tra)) kiemTra.push(...b.kiem_tra) }
        await kho.choLuu()
        if (!d.bai || !d.bai.length || d.toi >= d.moi_nhat) break
      }
      if (kiemTra.length) { const k = await thiThu(kiemTra.slice(-25)); if (k) tong.thi = { n: k.n, hieu: k.hieu, dung: k.dung } }
      kho.datCauHinh('thay_luc', { luc: Date.now(), moi: tong.moi, bai: tong.bai })
      await kho.choLuu()
      return tong
    } catch (e) { await kho.choLuu(); return { ...tong, loi: String(e?.message || e) } }
  },
  // Báo cáo học tập (thẻ 📈 Học). Số câu bị loại và hạn mức AI lấy từ thầy (không có mạng thì bỏ trống).
  async baoCaoHoc(ngayXem) {
    const bc = baoCaoHoc(kho, 7, ngayXem)
    bc.tai_no_ron = { san: !!tai, dung: tai ? tai.dung : null, luc: tai ? tai.luc : null, so_mau: tai ? tai.so_mau : 0, kb: tai ? tai.coKB : 0, dang_hoc: !!taiHoc, tien: taiHoc ? taiHoc.tien : 0, cu: !!tai && tai.dau !== TaiNoRon.dauDuLieu(kho) }
    if (batNghia() && !ttNghia.san && !ttNghia.dang && !ttNghia.loi) taiNghia()
    bc.nghia_gan = { ...ttNghia }
    bc.kiem_tra = kho.tatCa('kt:').filter(Boolean).sort((a, b) => (a.ngay < b.ngay ? -1 : 1)).slice(-7)
    bc.cach_noi = { kh: kho.nhom.get('kh:')?.size || 0, kd: kho.nhom.get('kd:')?.size || 0, gv: kho.nhom.get('gv:')?.size || 0 }
    bc.cai_dat = { khach: laKhach(kho), thay_bat: kho.cauHinh('thay_bat', true), huan_luyen: kho.cauHinh('huan_luyen', true), doan_y_ai: kho.cauHinh('doan_y_ai', true), tai_mieng: kho.cauHinh('tai_mieng', false), tai_ai: kho.cauHinh('tai_ai', true), tai_no_ron: kho.cauHinh('tai_no_ron', true), nghia_gan: batNghia(), lan_cuoi: kho.cauHinh('thay_luc', null) }
    try { const r = await fetch(THAY_URL + '/bao-cao'); if (r.ok) bc.thay = await r.json() } catch (e) { bc.thay = null }
    return bc
  },
  // Huấn luyện bằng giáo án: lọc trên máy (không tốn lượt) trước khi gửi vào hàng chờ của thầy AI.
  locGiaoAn(chu) { return locGiaoAn(kho, chu) },
  async caiDatThay(ten, bat) { if (ten === 'thay_bat' || ten === 'huan_luyen' || ten === 'doan_y_ai' || ten === 'tai_mieng' || ten === 'tai_ai' || ten === 'tai_no_ron' || ten === 'nghia_gan') { kho.datCauHinh(ten, !!bat); await kho.choLuu(); if (ten === 'tai_no_ron' && bat) hocTai(); if (ten === 'nghia_gan') { if (bat) taiNghia(); else await xoaNghia() } } return true },

  lab() { return chayLab().map((r) => ({ gd: r.gd, so: r.so, ten: r.ten, ket: r.ket, ghi: r.ghi, ms: r.ms ?? null })) },
}
