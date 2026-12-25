// NOVA – học từ thầy AI (Worker nova-thay, tài khoản Cloudflare riêng). Thầy CHỈ dạy NOVA, không trả lời người dùng.
// Mỗi câu thầy dạy đã được HAI AI đồng ý (AI soạn + AI chấm) → ghi là hai nguồn độc lập 'thay:gpt' và 'thay:gemma'
// (mỗi nguồn bằng chứng 2 → c = 0,8, hai nguồn → "đã xác minh").
// Chế độ "Đang huấn luyện" (mặc định bật): thầy nói khác điều đã biết thì theo thầy. Tắt: theo điều chủ dạy.
import { xungLoai, suaTenNoi, ghiTenNoi, tachNghia, theoNghia } from './loc-rac.js'
import { phanTich, khoa } from './ngon-ngu.js'
import { boDau } from './doan-y.js'
import { hocCau } from './hoc.js'
import { chuanKhuon, khuonHoiHopLe, khuonDapHopLe } from './cach-noi.js'
import { chuanGT, GIAO_TIEP_GOC } from './giao-tiep.js'

export const THAY_URL = 'https://nova-thay.nguyenkhoibtd.workers.dev'
export const NGUON_THAY = [{ k: 'thay', ten: 'gpt' }, { k: 'thay', ten: 'gemma' }]
// Giáo án chủ nạp (AI bên ngoài soạn, gemma chấm): vẫn là hai nguồn thầy, "đã xác minh".
export const NGUON_NGOAI = [{ k: 'thay', ten: 'AI ngoài' }, { k: 'thay', ten: 'gemma' }]
// Từ điển mở (Wiktionary tiếng Việt): một nguồn, nạp thẳng không qua chấm (chủ 22/12) → "chưa chắc" tới khi có nguồn thứ hai.
export const NGUON_TU_DIEN = [{ k: 'thay', ten: 'từ điển' }]

// Câu hỏi gửi thầy: câu chủ hỏi mà NOVA chưa trả lời được + câu NOVA đang thắc mắc (dạng có/không hoặc cần gõ).
// Mọi câu hỏi NOVA chưa trả lời được (gõ thiếu "?" cũng gửi, tự thêm "?").
const hoi = (c) => String(c).trim().replace(/[.!\s]*$/, '').replace(/([^?])$/, '$1?')
export function cauHoiChoThay(kho) {
  const ra = new Set()
  for (const c of kho.tatCa('ch:')) if (!c.xong && c.kieu !== 'chua_hieu' && c.cau.trim().length > 3) ra.add(hoi(c.cau))
  for (const q of kho.tatCa('tm:')) if (q.tt === 'cho' && !q.ch && (q.kieu === 'co_khong' || q.kieu === 'go') && /\?\s*$/.test(q.cau)) ra.add(q.cau.trim())
  return [...ra].slice(0, 50)
}

// Câu NOVA không hiểu, chưa gửi thầy (gửi rồi thì đánh dấu 'gui', thầy dạy khuôn hỏi qua bài cách nói).
export function cauChuaHieuChoThay(kho) {
  return kho.tatCa('ch:').filter((c) => !c.xong && c.kieu === 'chua_hieu' && !c.gui).map((c) => c.cau.trim()).slice(0, 30)
}
export function daGuiChuaHieu(kho, ds) {
  const co = new Set(ds)
  for (const c of kho.tatCa('ch:')) if (c.kieu === 'chua_hieu' && !c.gui && co.has(c.cau.trim())) kho.dat('ch:' + c.id, { ...c, gui: true }, 'câu chưa hiểu', 'đã gửi thầy AI', 'nova')
}

const NGUON_CHU = new Set(['chu', 'chu_xn'])
// Học một bài thầy gửi. Trả về số liệu { moi, them, da_biet, mau_thuan, theo_thay, theo_chu, tra_loi, khong_hieu }.
export function hocBai(kho, bai, huanLuyen = kho.cauHinh('huan_luyen', true)) {
  const kq = { moi: 0, them: 0, da_biet: 0, mau_thuan: 0, theo_thay: 0, theo_chu: 0, tra_loi: 0, khong_hieu: 0, cach_noi: 0 }
  const NG = bai.nguon === 'ngoai' ? NGUON_NGOAI : bai.nguon === 'tu_dien' ? NGUON_TU_DIEN : NGUON_THAY
  kho.giaoDich(bai.nguon === 'tu_dien' ? `Từ điển: ${bai.chu_de || ''}` : bai.nguon === 'ngoai' ? `Giáo án: ${bai.chu_de || ''}` : `Thầy AI dạy: ${bai.chu_de || ''} (bài ${bai.seq})`, () => {
    const ds = [...(bai.cau || []).map((c) => [c, null]), ...(bai.tra_loi || []).flatMap((t) => (t.cau || []).map((c) => [c, t.hoi]))]
    const moiP = []
    // Tên nơi thiếu chữ dẫn đầu (ten-noi.js): lượt 1 tìm "X là quận / dãy núi…" để ghi dấu, lượt 2 viết lại mọi câu của bài.
    for (const [c] of ds) { const s = suaTenNoi(kho, c, true); if (s) ghiTenNoi(kho, s.ct, s.ten) }
    for (const d of ds) { const s = suaTenNoi(kho, d[0], true); if (s) { d[0] = s.cau; kq.ten_noi = (kq.ten_noi || 0) + 1 } }
    // Từ nhiều nghĩa: câu xung loại tách nghĩa ("Sáo là nhạc cụ" → "Cây sáo là nhạc cụ"; Áo quốc gia → nước Áo), câu khác đi theo nghĩa hợp vị ngữ.
    for (let [cau] of ds) {
      { const t = tachNghia(kho, cau) || theoNghia(kho, cau); if (t) { cau = t; kq.nghia = (kq.nghia || 0) + 1 } }
      const pt = phanTich(cau, (t) => kho.biet(t))
      if (pt.kieu !== 'day' && pt.kieu !== 'ten_khac') { kq.khong_hieu++; continue }
      if (pt.kieu === 'ten_khac') { const r = hocCau(kho, pt, { ...NG[0], cau }); r.ket === 'da_biet' ? kq.da_biet++ : kq.moi++; continue }
      // Tầng 2: thầy dạy câu xung loại vẫn nhớ (từ nhiều nghĩa: "Sáo là nhạc cụ", "Áo khoác là áo"), chỉ đếm để bộ quét rác (tầng 5) xem lại.
      if (xungLoai(kho, pt.ve)) kq.xung_loai = (kq.xung_loai || 0) + 1
      const r1 = hocCau(kho, pt, { ...NG[0], cau })
      const r2 = hocCau(kho, pt, { ...NG[1], cau })
      if (r1.ket === 'moi' || r1.ket === 'mau_thuan') kq.moi++
      else if (r1.ket === 'them_bang_chung' || r2.ket === 'them_bang_chung') kq.them++
      else kq.da_biet++
      if (r1.ket === 'mau_thuan') moiP.push(r1.p.id)
    }
    // Mâu thuẫn: đang huấn luyện thì theo thầy; tắt huấn luyện thì theo bên chủ dạy (bên khác không phải chủ thì để chủ chọn).
    for (const id of moiP) for (const x of kho.mauThuanCua(id)) {
      kq.mau_thuan++
      const ben = x.a === id ? x.b : x.a
      if (huanLuyen) { kho.chonBen(x.id, id); kq.theo_thay++ }
      else if ((kho.md(ben)?.nguon || []).some((n) => NGUON_CHU.has(n.k))) { kho.chonBen(x.id, ben); kq.theo_chu++ }
    }
    // Thầy rút lại câu sai đã dạy (bai.bo, chủ 23/12: "vòng hoa là hoa"): bác bỏ điều đó nếu chỉ thầy / từ điển dạy, chủ dạy thì giữ.
    for (const c of bai.bo || []) {
      const pt = phanTich(c, (t) => kho.biet(t))
      // Rút lại câu tên khác ("Thành phố Đà Nẵng còn gọi là Hội An."): tách lại hai khái niệm.
      if (pt.kieu === 'ten_khac') {
        const ph = khoa(pt.phu), m = ph.match(/^(?:con|cái|chiếc|quả|trái|quyển|cuốn|tờ|tấm|bức) (.+)$/)
        // "Quả dứa còn gọi là quả thơm": máy cũ đã gộp chữ "thơm" → tách "thơm", giữ tên đầy đủ "quả thơm".
        if (m && !/\s/.test(m[1])) {
          const dich = kho.khoaCua(pt.chinh)
          if (kho.lay('bd:' + m[1]) && kho.khoaCua(m[1]) === dich) { kho.tachTen(m[1], { ai: 'thay' }); kq.bo = (kq.bo || 0) + 1 }
          if (!kho.lay('bd:' + ph) && kho.biet(pt.chinh)) kho.dat('bd:' + ph, { k: ph, ve: kho.khoaCua(pt.chinh) }, 'tên khác', pt.phu + ' → ' + pt.chinh, 'thay')
          continue
        }
        // Tên khác đó đang trỏ đâu cũng tách (chuỗi cũ có thể đã lệch: đường qua tâm → đường kính → đường cát).
        if (kho.lay('bd:' + ph)) { kho.tachTen(ph, { ai: 'thay' }); kq.bo = (kq.bo || 0) + 1 }
        continue
      }
      if (pt.kieu !== 'day' || !kho.biet(pt.ve.ct)) continue
      const kc = kho.khoaCua(pt.ve.ct), kd = kho.khoaCua(pt.ve.dt)
      for (const p of kho.cua(kc)) {
        if (p.qh !== pt.ve.qh || (p.dt !== kd && p.dt !== pt.ve.dt) || (p.nguon || []).some((n) => NGUON_CHU.has(n.k))) continue
        kho.dat('md:' + p.id, { ...p, tt: 'bi_bac_bo' }, 'bác bỏ', 'thầy rút lại câu sai: ' + c, 'thay'); kq.bo = (kq.bo || 0) + 1
      }
    }
    // Đánh dấu câu hỏi đã được thầy trả lời.
    for (const t of bai.tra_loi || []) {
      if (!(t.cau || []).length) continue
      let co = false
      for (const c of kho.tatCa('ch:')) if (!c.xong && hoi(c.cau) === t.hoi) { kho.dat('ch:' + c.id, { ...c, xong: true, thay: true }, 'câu chưa trả lời', 'thầy AI đã trả lời', 'thay'); co = true }
      for (const q of kho.tatCa('tm:')) if (q.tt === 'cho' && q.cau.trim() === t.hoi) { kho.dat('tm:' + q.id, { ...q, tt: 'da_tra_loi', tra_loi: 'thay' }, 'thắc mắc', 'thầy AI trả lời', 'thay'); co = true }
      if (co) kq.tra_loi++
    }
    // Cách nói (khuôn hỏi, khuôn đáp, câu trò chuyện nói khác): kiểm tra lại trên máy rồi mới nhớ.
    for (const x of bai.khuon_hoi || []) {
      const h = khuonHoiHopLe(x.noi, x.y); if (!h) continue
      const k = 'kh:' + chuanKhuon(h.noi.replace(/\{([XY])\}/g, '@$1'))
      if (!kho.lay(k)) { kho.dat(k, { noi: h.noi, y: h.y, loai: h.loai, luc: kho.gio() }, 'cách hỏi', `“${h.noi}” = “${h.y}”`, 'thay'); kq.cach_noi++ }
    }
    for (const x of bai.khuon_dap || []) {
      const h = khuonDapHopLe(x.loai, x.khuon); if (!h) continue
      const k = 'kd:' + h.loai + ':' + h.khuon
      if (!kho.lay(k)) { kho.dat(k, { loai: h.loai, khuon: h.khuon, luc: kho.gio() }, 'cách đáp', h.thu, 'thay'); kq.cach_noi++ }
    }
    for (const x of bai.gv || []) {
      const n = chuanGT(x.noi); if (!n || !GIAO_TIEP_GOC.some((g) => g.y === x.y)) continue
      if (!kho.lay('gv:' + n)) { kho.dat('gv:' + n, { noi: String(x.noi).slice(0, 120), y: x.y, luc: kho.gio() }, 'cách nói trò chuyện', `“${x.noi}” = ${x.y}`, 'thay'); kq.cach_noi++ }
    }
    kho.datCauHinh('thay_tu', Math.max(kho.cauHinh('thay_tu', 0), bai.seq || 0))
  })
  return kq
}

// Ngày theo giờ máy (yyyy-mm-dd).
export const ngayMay = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
const NHOM_NGUON = (ai) => (ai === 'thay' ? 'thay' : ai === 'chu' || ai === 'chu_xn' ? 'chu' : ai === 'nova' || ai === 'suy' ? 'nova' : ai === 'goi' ? 'goi' : 'khac')

// Báo cáo học tập đọc thẳng từ nhật ký: mỗi ngày bao nhiêu câu mới theo nguồn, bao nhiêu thắc mắc được giải.
export function baoCaoHoc(kho, soNgay = 7, ngayXem = null, bay = kho.gio()) {
  const ngay = {}
  const mo = (d) => (ngay[d] ||= { thay: 0, chu: 0, nova: 0, goi: 0, khac: 0, giai_thay: 0, giai_chu: 0 })
  const tu = ngayMay(bay - (soNgay - 1) * 86400e3)
  const xem = ngayXem || ngayMay(bay)
  const cauNgay = []
  for (const d of kho.nk) {
    const dn = ngayMay(d.luc)
    if (dn < tu && dn !== xem) continue
    if (d.k.startsWith('md:') && d.viec === 'tạo' && d.sau) {
      const n = NHOM_NGUON(d.ai)
      if (dn >= tu) mo(dn)[n]++
      if (dn === xem && n !== 'goi') cauNgay.push({ cau: d.sau.cau || d.ly_do || '', nguon: n, luc: d.luc })
    } else if (d.k.startsWith('tm:') && d.sau?.tt === 'da_tra_loi' && d.truoc?.tt === 'cho' && dn >= tu) mo(dn)[d.sau.tra_loi === 'thay' ? 'giai_thay' : 'giai_chu']++
    else if (d.k.startsWith('ch:') && d.sau?.xong && !d.truoc?.xong && dn >= tu) mo(dn)[d.ai === 'thay' ? 'giai_thay' : 'giai_chu']++
  }
  const ds = []
  for (let i = soNgay - 1; i >= 0; i--) { const d = ngayMay(bay - i * 86400e3); ds.push({ ngay: d, ...(ngay[d] || mo(d)) }) }
  return { ngay: ds, xem, cau: cauNgay.slice(-300).reverse(), tong: kho.menhDe().filter((p) => p.tt !== 'bi_bac_bo').length }
}

// ---------- thầy kiểm tra (chủ 21/12) ----------
// Chấm câu trả lời của NOVA cho câu hỏi kiểm tra: hiểu (không phải "chưa hiểu" / "Ý bạn là") và đúng
// (≥ 60% chữ có nghĩa của đáp án có trong câu trả lời, cùng khẳng định / phủ định).
const RONG = new Set(['la', 'co', 'cua', 'o', 'khong', 'va', 'mot', 'con', 'cai', 'nhung', 'cac', 'duoc', 'thi', 'rat', 'le', 'dung', 'chua', 'chac'])
const chuThi = (x) => ' ' + boDau(String(x).toLowerCase()).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' '
export function chamThi(dap, ra) {
  const chu = String(ra?.chu || '').split('\n').filter((l) => !/^\((?:Hiểu là|Tai)/.test(l)).join(' ').trim()
  if (!chu || ra.doan || /chưa hiểu|Ý bạn là|Bạn gõ có dấu/i.test(chu)) return { hieu: false, dung: false }
  if (ra.tt === 'chua_biet' || /^Mình chưa biết/i.test(chu)) return { hieu: true, dung: false }
  const a = chuThi(dap), b = chuThi(chu)
  const tu = a.trim().split(' ').filter((w) => w && !RONG.has(w))
  const co = tu.filter((w) => b.includes(' ' + w + ' ')).length
  const than = chuThi(chu.replace(/^(?:có lẽ |mình đoán là )?(?:có|không|đúng|không đúng|sai)[.:,]\s*/i, ''))
  const phu = (x) => / khong /.test(x)
  return { hieu: true, dung: tu.length > 0 && co / tu.length >= 0.6 && phu(a) === phu(than) }
}
