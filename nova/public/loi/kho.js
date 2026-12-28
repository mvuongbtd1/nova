// NOVA – kho tri thức (giai đoạn 1–2).
// Không bao giờ sửa đè: mọi thay đổi là một dòng nhật ký { seq, luc, viec, k, truoc, sau, ly_do, ai, nhom }.
// Bản hiện tại (S) chỉ là kết quả đọc nhật ký, nên hoàn tác = thêm dòng ngược, xuất/nhập = chép nhật ký.
// Khóa trong S: 'md:' mệnh đề, 'kn:' khái niệm, 'cx:' chờ xem (mâu thuẫn), 'dl:' điểm lưu,
// 'yt:' ý tưởng (kho riêng, suy luận không đọc), 'tm:' NOVA đang thắc mắc, 'ch:' câu chưa trả lời được,
// 'ki:' kinh nghiệm theo phép, 'ch_hinh' cấu hình.
import { W_NGUON, tuBangChung, kyVong } from './chan-tri.js'
import { khoa, chuan } from './ngon-ngu.js'
// Tầng 4 chặn rác (chủ 24/12): điều "nhẹ" – chỉ một nguồn yếu (người lạ, "hình như…") hoặc đang mâu thuẫn – vẫn nhớ và trả lời
// khi hỏi thẳng, nhưng CHƯA dùng làm tiền đề để suy ra điều khác (kế thừa, bắc cầu), để một câu sai không lan ra cả nghìn điều.
export const nhe = (p) => !!p && ((p.w?.t ?? 9) < 2 || p.tt === 'mau_thuan')
const TU_LOAI = /^(con|cái|chiếc|quả|trái|quyển|cuốn|tờ|tấm|bức) (\S.*)$/
// Tên cụt (chủ 23/12): tên khác một chữ chỉ là phần ĐẦU của tên chính ("anh trai" → "anh", "xe đạp" → "xe", "cá voi" → "cá")
// làm mất chữ phân biệt → không nhận làm tên khác. Bỏ chữ loại đầu ("quả chanh" → "chanh") vẫn nhận.
// Chỉ chặn tên cụt MỘT chữ (anh, chị, xe, cá): "thiên văn" = "thiên văn học" vẫn nhận.
// Tên không phải tên vật: có ngoặc kép, dấu phẩy, hay là "từ …" (từ ngữ pháp: từ “nhờ vào” = do → để cho từ đồng nghĩa lo).
export const tenLa = (x) => /["“”,]/.test(String(x || '')) || /^từ\s/i.test(String(x || '').trim())
export const tenCut = (chinh, phu) => !!chinh && !!phu && chinh !== phu && !/\s/.test(phu) && chinh.startsWith(phu + ' ')
const LOAI_THEM = ['con', 'cái', 'chiếc']
const TU_NOI = /^(nước|đất nước|quốc gia|thành phố|tp|thủ đô|tỉnh|sông|núi|hồ|đảo|biển|vịnh|châu|thị xã|huyện) (\S.*)$/
const QG = /^(?:một )?(?:quốc gia|nước|đất nước|quốc đảo|vương quốc|cộng hòa)/i
const LOAI_NOI = { 'nước': QG, 'đất nước': QG, 'quốc gia': QG, 'thành phố': /thành phố|thủ đô/i, tp: /thành phố|thủ đô/i, 'thủ đô': /thủ đô|thành phố/i, 'tỉnh': /tỉnh/i,
  'sông': /sông/i, 'núi': /núi/i, 'hồ': /^(?:một )?hồ/i, 'đảo': /đảo/i, 'biển': /^(?:một )?biển/i, 'vịnh': /vịnh/i, 'châu': /châu lục|lục địa/i, 'thị xã': /thị xã/i, 'huyện': /huyện/i }
export const TU_GHEP = new Set(['con người', 'con trai', 'con gái', 'con cái', 'con số', 'con đường', 'con dấu', 'con cháu', 'con nít', 'con ngươi', 'con rối', 'con lắc', 'con chữ', 'con tim', 'con mồi', 'con giống', 'con nuôi', 'con ruột',
  'cái tôi', 'cái đẹp', 'cái ác', 'cái thiện', 'trái đất', 'trái tim', 'trái cây', 'trái phải', 'quả đất', 'quả tim', 'quả bóng', 'quả cầu', 'quả đấm', 'quả báo', 'tờ báo', 'tấm lòng', 'bức xạ', 'chiếc lá'])

export const PHIEN_BAN_CAU_TRUC = 1

const sao = (x) => (x == null ? null : JSON.parse(JSON.stringify(x)))
export const tv = (p) => tuBangChung(p.w.d, p.w.t)
export const khoaBoBa = (t) => [t.ct, t.qh, t.dt].join('|') + (t.tg != null ? '@' + t.tg : '') +
  (t.dk && t.dk.length ? '#' + t.dk.map((d) => [d.ct, d.qh, d.dt, d.phu ? 0 : 1].join('|')).join('&') : '')
const maNguon = (n) => n.k + ':' + (n.ten || '')

// Hàm băm FNV-1a: mã kiểm tra tệp .nova.
export function bam(s) {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0 }
  return h.toString(16).padStart(8, '0')
}

export class Kho {
  constructor() {
    this.nk = []
    this.S = new Map()
    this.ct = new Map() // khóa chủ thể → Set id mệnh đề
    this.dt = new Map() // khóa đối tượng → Set id mệnh đề
    this.ql = new Set() // id các quy luật (nếu … thì …)
    this.nhom = new Map() // tiền tố khóa ('md:', 'cx:' …) → Set khóa
    this.dem = new Map() // bộ nhớ đệm kết luận: khóa câu hỏi → { r, cham }
    this.demTheo = new Map() // dấu ('c:khái niệm', 'QL') → Set khóa đệm, để xóa đúng chỗ khi kho đổi
    this.demTrung = 0
    this.nghe = null // hàm nhận các dòng mới để lưu bền (IndexedDB)
    this._gd = null
    this.gio = () => Date.now()
  }

  // Số thứ tự dòng tiếp theo (không dùng nk.length: bộ não nạp từ ảnh chụp bắt đầu bằng một dòng mang số lớn).
  tiep() { return (this.nk.length ? this.nk[this.nk.length - 1].seq : 0) + 1 }
  static tuNhatKy(nk) { const k = new Kho(); for (const d of nk) k._ap(d, true); k.nk = nk.slice(); return k }

  // ---------- đọc ----------
  lay(k) { return this.S.get(k) }
  md(id) { return this.S.get('md:' + id) }
  tatCa(tien) { return [...(this.nhom.get(tien) || [])].map((k) => this.S.get(k)) }
  menhDe() { return this.tatCa('md:') }
  conHieuLuc = (p) => p && p.tt !== 'bi_bac_bo'
  cua(ct) { return [...(this.ct.get(ct) || [])].map((id) => this.md(id)).filter(this.conHieuLuc) }
  toi(dt) { return [...(this.dt.get(dt) || [])].map((id) => this.md(id)).filter(this.conHieuLuc) }
  quyLuat() { return [...this.ql].map((id) => this.md(id)).filter(this.conHieuLuc) }
  // Tên → khóa khái niệm, đi qua bảng tên khác ('bd:'): "Sài Gòn" → "thành phố hồ chí minh".
  // Từ chỉ loại ("con gà" = "gà", "cái bàn" = "bàn", chủ 20/12): bỏ khi tên đầy đủ chưa là khái niệm;
  // ngược lại "thằn lằn" tìm cả "con thằn lằn". Từ ghép cố định (con người, trái đất…) giữ nguyên.
  khoaCua(ten) {
    const bd = (k) => { for (let i = 0; i < 5; i++) { const b = this.S.get('bd:' + k); if (!b) break; k = b.ve } return k }
    const co = (k) => this.S.has('kn:' + k)
    const k = bd(khoa(ten))
    // "loài thú", "giống gà", "loại chó" là thú / gà / chó (chủ 28/12 dạy các giống vật nuôi): "Gà ri là một giống gà" → gà ri là gà.
    { const mg = k.match(/^(?:loài|loại|giống|các giống|các loài) (.+)$/); if (mg && !TU_GHEP.has(k)) { const g = bd(mg[1]); if (co(g)) return g } }
    if (co(k)) return k
    // "con vật / loài vật" là động vật, không phải "vật" (đồ vật, vật thể) (chủ 23/12).
    if (/^(?:con|loài) vật$/.test(k)) return bd('động vật')
    // Không dựa vào chữ hoa (chủ 24/12): "con voi" luôn là con vật; dãy núi phải viết "núi Con Voi" (ten-noi.js).
    const m = k.match(TU_LOAI)
    let goc = m && !TU_GHEP.has(k) ? bd(m[2]) : k
    // Từ chỉ loại trái với loại đã biết thì không bỏ (chủ 25/12): "quả cóc" ≠ con cóc (lưỡng cư); "con dao"… vẫn như cũ.
    if (goc !== k && co(goc)) {
      const la = (this.cua(goc) || []).filter((p) => (p.qh === 'là' || p.qh === 'là một') && p.tt !== 'bi_bac_bo').map((p) => khoa(this.S.get('kn:' + p.dt)?.ten || p.dt))
      const DV = /^(?:động vật|thú|chim|cá|côn trùng|bò sát|lưỡng cư|gia súc|gia cầm|con vật)$/, TV = /^(?:thực vật|cây|trái cây|quả|hoa|rau)$/
      if ((/^(?:quả|trái|cái|chiếc)$/.test(m[1]) && la.some((x) => DV.test(x))) || (m[1] === 'con' && la.some((x) => TV.test(x)) && !la.some((x) => DV.test(x)))) goc = k
    }
    if (goc !== k && co(goc)) return goc
    // "nước Pháp" = "Pháp", "thành phố Huế" = "Huế", "sông Mê Kông" = "Mê Kông" (chủ 24/12): chỉ khi tên sau đúng là loại đó
    // ("nước cam" không phải nước Cam vì cam không là quốc gia; "sông Hồng" không thành hoa hồng).
    const mn = k.match(TU_NOI)
    if (mn) {
      const k3 = bd(mn[2])
      if (co(k3) && (this.cua(k3) || []).some((p) => (p.qh === 'là' || p.qh === 'là một') && p.tt !== 'bi_bac_bo' && LOAI_NOI[mn[1]].test(String(this.S.get('kn:' + p.dt)?.ten || p.dt)))) return k3
    }
    for (const l of LOAI_THEM) { const k2 = bd(l + ' ' + goc); if (k2 !== k && co(k2) && !TU_GHEP.has(l + ' ' + goc)) return k2 }
    // KHÔNG tự quy tên trơn về "<chữ dẫn đầu> tên" (từng làm "tiền" thành sông Tiền); "cái bè" → huyện Cái Bè do dấu nghĩa khác (loc-rac ghiNghia, dong-co thuNghia) lo.
    return goc
  }
  biet(ten) { return this.S.has('kn:' + this.khoaCua(ten)) }
  // Tên để đặt giữa câu: tên chỉ gặp ở đầu câu thì viết thường chữ đầu, trừ tên nhiều chữ đều viết hoa (Hà Nội).
  ten(k) {
    const c = this.S.get('kn:' + k); if (!c) return k
    if (!c.tuDau) return c.ten
    const w = c.ten.split(' ')
    if (w.length > 1 && w.every((x) => /^\p{Lu}/u.test(x))) return c.ten
    // Một chữ viết hoa, là cá thể hoặc nơi chốn ("Huế ở Việt Nam", "Pip là một chim cánh cụt"): coi là tên riêng.
    if (w.length === 1 && /^\p{Lu}/u.test(c.ten) && this.cua(k).some((p) => p.qh === 'là một' || p.qh === 'ở')) return c.ten
    return c.ten[0].toLowerCase() + c.ten.slice(1)
  }
  laViNgu(k) { const c = this.S.get('kn:' + k); return !!(c && c.viNgu) }
  khaiNiem() { return this.tatCa('kn:') }

  // ---------- ghi ----------
  _ap(d, phatLai) {
    // Dòng ảnh chụp ('@anh'): cả bộ não ở một thời điểm (nạp não từ mây). Không hoàn tác được.
    if (d.k === '@anh') { this._xoaDemHet(); for (const [k, v] of d.anh) this._ap({ k, sau: v }, true); if (!phatLai) this.nk.push(d); return }
    const cu = this.S.get(d.k)
    if (d.k.startsWith('md:')) { for (const p of [cu, d.sau]) if (p) this._xoaDem(['c:' + p.ct, 'c:' + p.dt, ...(p.dk && p.dk.length ? ['QL'] : [])]) }
    else if (d.k.startsWith('bd:') || d.k.startsWith('cx:')) this._xoaDemHet()
    if (d.k.startsWith('md:') && cu) this._boChiMuc(cu)
    const tien = d.k.slice(0, d.k.indexOf(':') + 1)
    if (!this.nhom.has(tien)) this.nhom.set(tien, new Set())
    if (d.sau == null) { this.S.delete(d.k); this.nhom.get(tien).delete(d.k) } else { this.S.set(d.k, d.sau); this.nhom.get(tien).add(d.k) }
    if (d.k.startsWith('md:') && d.sau) this._chiMuc(d.sau)
    if (!phatLai) this.nk.push(d)
  }
  _chiMuc(p) {
    for (const [m, x] of [[this.ct, p.ct], [this.dt, p.dt]]) { if (!m.has(x)) m.set(x, new Set()); m.get(x).add(p.id) }
    if (p.dk && p.dk.length) this.ql.add(p.id)
  }
  // ---------- bộ nhớ đệm kết luận ----------
  layDem(k) { const e = this.dem.get(k); if (!e) return null; this.dem.delete(k); this.dem.set(k, e); this.demTrung++; return e.r }
  ghiDem(k, r, cham) {
    this.dem.set(k, { r, cham })
    for (const t of cham) { if (!this.demTheo.has(t)) this.demTheo.set(t, new Set()); this.demTheo.get(t).add(k) }
    if (this.dem.size > 20000) { const cu = this.dem.keys().next().value; this.dem.delete(cu) }
  }
  _xoaDem(dau) { for (const t of dau) { const ks = this.demTheo.get(t); if (!ks) continue; for (const k of ks) this.dem.delete(k); this.demTheo.delete(t) } }
  _xoaDemHet() { this.dem.clear(); this.demTheo.clear() }
  _boChiMuc(p) { this.ct.get(p.ct)?.delete(p.id); this.dt.get(p.dt)?.delete(p.id); this.ql.delete(p.id) }

  // Mọi thay đổi chạy trong một giao dịch: lưu bền một lần, hoàn tác theo nhóm.
  giaoDich(ten, fn) {
    if (this._gd) return fn()
    this._gd = { nhom: 'g' + this.tiep(), ten, dong: [] }
    try { return fn() } finally {
      const gd = this._gd; this._gd = null
      if (gd.dong.length && this.nghe) this.nghe(gd.dong)
    }
  }
  dat(k, sau, viec, ly_do, ai = 'nova') {
    const ghi = () => {
      const d = { seq: this.tiep(), luc: this.gio(), viec, k, truoc: sao(this.S.get(k) ?? null), sau: sao(sau), ly_do, ai, nhom: this._gd.nhom, ten_nhom: this._gd.ten }
      this._ap(d); this._gd.dong.push(d); return d
    }
    return this._gd ? ghi() : this.giaoDich(viec, ghi)
  }
  datCauHinh(k, v) { this.dat('ch_hinh:' + k, v, 'cấu hình', k, 'chu') }
  cauHinh(k, macDinh) { const v = this.S.get('ch_hinh:' + k); return v === undefined ? macDinh : v }

  // ---------- khái niệm ----------
  khaiNiemCua(ten, dau = false, viNgu = false) {
    const cungTen = (a, b) => khoa(a) === khoa(b) || khoa(b).endsWith(' ' + khoa(a))
    const k = this.khoaCua(ten), cu = this.S.get('kn:' + k)
    const goc = chuan(ten).replace(/^một /i, '')
    if (!cu) this.dat('kn:' + k, { k, ten: goc, tenKhac: [], tuDau: !!dau, viNgu: !!viNgu, tao: this.gio() }, 'tạo khái niệm', ten)
    // Tên lỡ viết hoa giữa câu ("Chất liệu của Chai…") rồi gặp lại viết thường giữa câu: là danh từ chung, đổi về chữ thường.
    // Không đổi tên nơi chốn / cá thể (có "ở", "là một"): "Huế" giữ hoa (chủ 23/12).
    else if (!dau && !cu.tuDau && cu.ten !== goc && /^\p{Lu}/u.test(cu.ten) && /^\p{Ll}/u.test(goc) && cu.ten.slice(1) === goc.slice(1) && !this.cua(k).some((p) => p.qh === 'là một' || p.qh === 'ở')) this.dat('kn:' + k, { ...cu, ten: goc }, 'sửa khái niệm', 'viết thường', 'thay')
    // Chỉ đổi tên đầu câu khi là CÙNG chữ ("Chai" → "chai"); tên khác trỏ tới ("vận động viên" → cầu thủ) không được đè tên.
    else if ((cu.tuDau && !dau && cungTen(goc, cu.ten)) || (viNgu && !cu.viNgu)) this.dat('kn:' + k, { ...cu, ...(cu.tuDau && !dau && cungTen(goc, cu.ten) ? { ten: goc, tuDau: false } : {}), ...(viNgu ? { viNgu: true } : {}) }, 'sửa khái niệm', ten)
    return k
  }

  // ---------- dạy ----------
  // ve = { ct, qh, dt, phu }, nguon = { k: 'chu'|'chu_xn'|'goi'|'la'|'nova'|'suy', ten, cau, tu, w? }
  day(ve, nguon, them = {}) {
    return this.giaoDich('dạy: ' + (them.cau || ''), () => {
      const t = { ct: this.khaiNiemCua(ve.ct, ve.ctDau), qh: ve.qh, dt: this.khaiNiemCua(ve.dt, false, ve.xp), tg: them.tg ?? null,
        dk: (them.dk || []).map((d) => ({ ct: this.khaiNiemCua(d.ct), qh: d.qh, dt: this.khaiNiemCua(d.dt, false, d.xp), phu: !!d.phu })) }
      // them.tin: độ tin của người nói ("hình như …" = 0.4) làm bằng chứng nhẹ hơn (chủ 24/12).
      const w0 = (nguon.w ?? W_NGUON[nguon.k] ?? 1) * (them.tin ?? 1)
      const d = ve.phu ? 0 : w0
      const kb = khoaBoBa(t)
      const n = { ...nguon, luc: this.gio() }
      // 1. Trùng hẳn (cùng bộ ba, cùng chiều)
      const cung = this.cua(t.ct).filter((p) => khoaBoBa(p) === kb)
      const cungChieu = cung.find((p) => (tv(p).f > 0.5) === !ve.phu)
      if (cungChieu) {
        if (cungChieu.nguon.some((x) => maNguon(x) === maNguon(n))) return { ket: 'da_biet', p: cungChieu }
        const p = sao(cungChieu)
        p.w = { d: p.w.d + d, t: p.w.t + w0 }; p.nguon.push(n); p.sua = this.gio(); p.pb++
        p.tt = this.trangThai(p)
        this.dat('md:' + p.id, p, 'thêm bằng chứng', 'nguồn độc lập: ' + maNguon(n), nguon.k)
        return { ket: 'them_bang_chung', p: this.md(p.id) }
      }
      const id = 'm' + this.tiep()
      const p = { id, loai: them.loai || 'khai_niem', ...t, w: { d, t: w0 }, nguon: [n], tt: 'chua_chac', tao: this.gio(),
        sua: this.gio(), pb: 1, cau: them.cau || '' }
      p.tt = this.trangThai(p)
      this.dat('md:' + id, p, 'tạo', them.cau || '', nguon.k)
      // 2. Mâu thuẫn
      const dois = this.timMauThuan(this.md(id))
      for (const q of dois) this.ghiMauThuan(this.md(id), q)
      return { ket: dois.length ? 'mau_thuan' : 'moi', p: this.md(id), mau_thuan: dois }
    })
  }

  trangThai(p) {
    if (p.tt === 'bi_bac_bo') return 'bi_bac_bo'
    if (this.mauThuanCua(p.id).length) return 'mau_thuan'
    const ngoai = p.nguon.filter((n) => n.k !== 'nova' && n.k !== 'suy')
    if (!ngoai.length) return 'gia_thuyet'
    const doc = new Set(ngoai.map(maNguon)).size
    return tv(p).c >= 0.8 && doc >= 2 ? 'da_xac_minh' : 'chua_chac'
  }

  timMauThuan(p) {
    const dung = (x) => tv(x).f > 0.5
    const ra = []
    const chongTg = (a, b) => a.tg == null || b.tg == null || a.tg === b.tg
    for (const q of this.cua(p.ct)) {
      if (q.id === p.id || q.tt === 'bi_bac_bo') continue
      if (khoaBoBa(q) === khoaBoBa(p) && dung(q) !== dung(p)) { ra.push(q); continue }
      // Quan hệ một giá trị: cùng chủ thể, khác đối tượng, cùng thời gian
      if (q.qh === p.qh && !QH_NHIEU.has(p.qh) && !p.qh.startsWith('cách ') && q.dt !== p.dt && dung(p) && dung(q) && chongTg(p, q) && !p.dk.length && !q.dk.length) { ra.push(q); continue }
      // Trái nghĩa: X có A, X có B, A trái với B
      if (q.qh === p.qh && (p.qh === 'có' || p.qh === 'là') && dung(p) && dung(q) && this.traiVoi(p.dt, q.dt) && !p.dk.length && !q.dk.length) ra.push(q)
    }
    return ra
  }
  traiVoi(a, b) {
    return this.cua(a).some((x) => x.qh === 'trái với' && x.dt === b && tv(x).f > 0.5) ||
      this.cua(b).some((x) => x.qh === 'trái với' && x.dt === a && tv(x).f > 0.5)
  }
  ghiMauThuan(a, b) {
    const id = 'x' + this.tiep()
    const ca = tv(a).c, cb = tv(b).c
    this.dat('cx:' + id, { id, a: a.id, b: b.id, chenh: Math.abs(ca - cb), xong: false, tao: this.gio() }, 'mâu thuẫn', a.id + ' ↔ ' + b.id)
    for (const p of [a, b]) { const q = sao(this.md(p.id)); q.tt = this.trangThai(q); this.dat('md:' + q.id, q, 'đổi trạng thái', 'mâu thuẫn') }
  }
  // Chủ chọn bên đúng: bên kia bị bác bỏ (không xóa).
  chonBen(cxId, thangId) {
    return this.giaoDich('chọn bên đúng', () => {
      const x = this.lay('cx:' + cxId); if (!x || x.xong) return false
      const thua = x.a === thangId ? x.b : x.a
      this.dat('cx:' + cxId, { ...x, xong: true, thang: thangId }, 'xử mâu thuẫn', 'chủ chọn', 'chu')
      const pt = sao(this.md(thua)); pt.tt = 'bi_bac_bo'; this.dat('md:' + thua, pt, 'bác bỏ', 'chủ chọn bên kia', 'chu')
      const pw = sao(this.md(thangId)); pw.tt = this.trangThai(pw); this.dat('md:' + thangId, pw, 'đổi trạng thái', 'hết mâu thuẫn', 'chu')
      return true
    })
  }
  mauThuanCua(id) { return this.tatCa('cx:').filter((x) => !x.xong && (x.a === id || x.b === id)) }

  // ---------- gộp hai tên chỉ cùng một vật (chủ xác nhận) ----------
  // Chủ nói "X còn gọi là Y": Y thành tên khác của X. Y đã là khái niệm riêng thì gộp hết mệnh đề của Y vào X.
  tenKhac(chinhTen, phuTen) {
    if (this.khoaCua(phuTen) === this.khoaCua(chinhTen)) return { ket: 'da_biet' }
    if (tenCut(khoa(chinhTen), khoa(phuTen)) || tenLa(chinhTen) || tenLa(phuTen)) return { ket: 'mo_ho' }
    return this.giaoDich('tên khác: ' + chinhTen + ' = ' + phuTen, () => {
      // Chỉ Y đã biết, X chưa: vẫn lấy X làm tên chính như chủ nói.
      this.khaiNiemCua(chinhTen, true)
      // Tên khác một chữ sau khi bỏ chữ loại ("trái thơm" → "thơm") giữ nguyên chữ loại: "thơm" còn là mùi thơm.
      const ph0 = khoa(phuTen), phK = this.khoaCua(phuTen), m0 = ph0.match(TU_LOAI)
      const phu = m0 && phK === m0[2] && !/\s/.test(phK) ? ph0 : phK, chinh = this.khoaCua(chinhTen)
      if (phu === phK && this.S.has('kn:' + phu)) { this.gopKhaiNiem(phuTen, chinhTen); return { ket: 'gop', chinh, phu } }
      const kc = this.S.get('kn:' + chinh)
      this.dat('kn:' + chinh, { ...kc, tenKhac: [...new Set([...(kc.tenKhac || []), phuTen])] }, 'thêm tên khác', phuTen, 'chu')
      this.dat('bd:' + phu, { k: phu, ve: chinh }, 'tên khác', phuTen + ' → ' + kc.ten, 'chu')
      return { ket: 'ten_khac', chinh, phu }
    })
  }
  // Tách một tên khác đã gộp nhầm (chủ 23/12: "anh trai / nước Anh", "thủy tinh / Sao Thủy", "thơm / dứa"):
  // bỏ 'bd:', tạo lại khái niệm riêng, trả về đó các điều KHÔNG có câu nào nhắc tên chính (hay tên khác còn giữ).
  // Điều không có câu (gói gốc) chỉ trả về khi là tên cụt (cut). Trả về số điều đã chuyển, -1 nếu không có tên khác đó.
  tachTen(k, { cut = false, ai = 'chu' } = {}) {
    const b0 = this.S.get('bd:' + k); if (!b0) return -1
    // Đi hết chuỗi tên khác (a → b → c): khái niệm đích là cuối chuỗi.
    let cuoi = b0.ve; for (let i = 0; i < 5 && !this.S.has('kn:' + cuoi) && this.S.get('bd:' + cuoi); i++) cuoi = this.S.get('bd:' + cuoi).ve
    const b = { ...b0, ve: cuoi }, kc = this.S.get('kn:' + cuoi)
    if (!kc) { this.dat('bd:' + k, null, 'bỏ tên khác', k, ai); return 0 }
    const giu = [kc.ten, ...(kc.tenKhac || [])].filter((x) => khoa(x) !== k)
    const coTen = (cau) => { const c = ' ' + khoa(String(cau || '').replace(/[.,!?;:“”"()]/g, ' ')).replace(/\s+/g, ' ') + ' '; return giu.some((x) => c.includes(' ' + khoa(x) + ' ')) }
    const ve = (p) => { const cc = (p.nguon || []).filter((n) => n.cau); return cc.length ? !cc.some((n) => coTen(n.cau)) : cut }
    const doi = this.menhDe().filter((p) => (p.ct === b.ve || p.dt === b.ve) && ve(p))
    const cau1 = doi.flatMap((p) => p.nguon || []).map((n) => n.cau).find((c) => c && khoa(c.slice(0, k.length)) === k)
    const tenNgan = cau1 ? cau1.slice(0, k.length) : ((kc.tenKhac || []).find((x) => khoa(x) === k) || k)
    return this.giaoDich('tách tên khác: ' + k, () => {
      this.dat('bd:' + k, null, 'bỏ tên khác', k + ' ≠ ' + kc.ten, ai)
      this.dat('kn:' + b.ve, { ...kc, tenKhac: (kc.tenKhac || []).filter((x) => khoa(x) !== k) }, 'bỏ tên khác', k, ai)
      if (!this.S.has('kn:' + k)) this.dat('kn:' + k, { k, ten: tenNgan, tenKhac: [], tuDau: !!cau1, viNgu: false, tao: this.gio() }, 'tạo khái niệm', tenNgan, ai)
      // Khái niệm cũ mang nhầm tên của bên kia ("cầu thủ" hiện là "vận động viên"): trả lại tên của nó.
      else if (khoa(this.S.get('kn:' + k).ten) !== k) this.dat('kn:' + k, { ...this.S.get('kn:' + k), ten: tenNgan }, 'sửa khái niệm', tenNgan, ai)
      for (const p of doi) this.dat('md:' + p.id, { ...sao(p), ct: p.ct === b.ve ? k : p.ct, dt: p.dt === b.ve ? k : p.dt }, 'tách tên khác', k, ai)
      // Điều tự chỉ mình do lỡ gộp ("Cầu thủ là vận động viên" thành cầu thủ là cầu thủ): đặt lại bên có tên k.
      const coK = (c) => (' ' + khoa(String(c || '').replace(/[.,!?;:“”"()]/g, ' ')).replace(/\s+/g, ' ') + ' ').includes(' ' + k + ' ')
      for (const p of this.menhDe()) if (p.ct === b.ve && p.dt === b.ve && !doi.includes(p)) {
        const c = (p.nguon || []).map((n) => n.cau).find(coK); if (!c) continue
        const dau = khoa(c).startsWith(k + ' ')
        this.dat('md:' + p.id, { ...sao(p), ct: dau ? k : p.ct, dt: dau ? p.dt : k }, 'tách tên khác', k, ai)
      }
      return doi.length
    })
  }
  // Sửa máy đã lỡ gộp: tên cụt một chữ, tên khác có ngoặc kép / dấu phẩy ("từ “nhờ vào”" = "do"),
  // tên khác một chữ do bỏ chữ loại ("trái thơm" → "thơm" gộp chữ thơm vào dứa → giữ lại "trái thơm").
  suaTenKhac() {
    let n = 0
    for (const b of this.tatCa('bd:')) {
      if (!b || !this.S.has('bd:' + b.k)) continue
      let ve = b.ve; for (let i = 0; i < 5 && !this.S.has('kn:' + ve) && this.S.get('bd:' + ve); i++) ve = this.S.get('bd:' + ve).ve
      const kc = this.S.get('kn:' + ve); if (!kc) continue
      b.ve = ve
      if (tenCut(b.ve, b.k)) { this.tachTen(b.k, { cut: true }); n++; continue }
      if (tenLa(b.k) || tenLa(b.ve)) { this.tachTen(b.k); n++; continue }
      const du = !/\s/.test(b.k) && (kc.tenKhac || []).find((x) => { const m = khoa(x).match(TU_LOAI); return m && m[2] === b.k })
      if (du) { this.tachTen(b.k); this.dat('bd:' + khoa(du), { k: khoa(du), ve: b.ve }, 'tên khác', du + ' → ' + kc.ten, 'chu'); n++ }
    }
    return n
  }
  gopKhaiNiem(phuTen, chinhTen) {
    const phu = this.khoaCua(phuTen), chinh = this.khoaCua(chinhTen)
    if (phu === chinh || !this.S.has('kn:' + phu) || !this.S.has('kn:' + chinh)) return false
    return this.giaoDich('gộp tên: ' + phuTen + ' = ' + chinhTen, () => {
      const kp = this.S.get('kn:' + phu), kc = this.S.get('kn:' + chinh)
      const doi = (x) => (x === phu ? chinh : x)
      const lienQuan = this.menhDe().filter((p) => p.ct === phu || p.dt === phu || (p.dk || []).some((d) => d.ct === phu || d.dt === phu))
      for (const p of lienQuan) {
        const q = { ...sao(p), ct: doi(p.ct), dt: doi(p.dt), dk: (p.dk || []).map((d) => ({ ...d, ct: doi(d.ct), dt: doi(d.dt) })) }
        // "Lợn là heo" + heo = lợn → "lợn là lợn": bỏ, không giữ điều tự chỉ mình (chủ 28/12).
        if (q.ct === q.dt && /^(?:là|là một|giống|ở|còn gọi là)$/.test(q.qh)) { this.dat('md:' + p.id, null, 'bỏ điều tự chỉ mình', 'gộp tên', 'chu'); continue }
        const trung = this.cua(q.ct).find((x) => x.id !== p.id && khoaBoBa(x) === khoaBoBa(q) && (tv(x).f > 0.5) === (tv(q).f > 0.5))
        if (trung) {
          const m = sao(trung), co = new Set(m.nguon.map(maNguon))
          for (const n of q.nguon) if (!co.has(maNguon(n))) { m.nguon.push(n); m.w = { d: m.w.d + (tv(q).f > 0.5 ? q.w.t : 0), t: m.w.t + q.w.t } }
          m.tt = this.trangThai(m); this.dat('md:' + m.id, m, 'gộp bằng chứng', 'gộp tên', 'chu')
          this.dat('md:' + p.id, null, 'gộp mệnh đề trùng', 'gộp tên', 'chu')
        } else this.dat('md:' + p.id, q, 'đổi tên khái niệm', 'gộp tên', 'chu')
      }
      this.dat('kn:' + chinh, { ...kc, tenKhac: [...new Set([...(kc.tenKhac || []), kp.ten, ...(kp.tenKhac || [])])] }, 'thêm tên khác', kp.ten, 'chu')
      this.dat('bd:' + phu, { k: phu, ve: chinh }, 'tên khác', kp.ten + ' → ' + kc.ten, 'chu')
      this.dat('kn:' + phu, null, 'gộp khái niệm', 'gộp vào ' + kc.ten, 'chu')
      return true
    })
  }

  // ---------- hoàn tác, điểm lưu ----------
  nhomGanDay(n = 20) {
    const r = [], thay = new Set()
    for (let i = this.nk.length - 1; i >= 0 && r.length < n; i--) {
      const d = this.nk[i]
      if (thay.has(d.nhom) || d.viec === 'hoàn tác' || d.k === '@anh') continue
      thay.add(d.nhom); r.push({ nhom: d.nhom, ten: d.ten_nhom, luc: d.luc, ai: d.ai })
    }
    return r
  }
  hoanTacNhom(nhom) {
    const dong = this.nk.filter((d) => d.nhom === nhom)
    if (!dong.length || dong.some((d) => d.k === '@anh') || this.nk.some((d) => d.hoan_tac === nhom)) return false
    return this.giaoDich('hoàn tác', () => {
      for (const d of dong.slice().reverse()) {
        const x = this.dat(d.k, d.truoc, 'hoàn tác', 'hoàn tác ' + nhom, 'chu'); x.hoan_tac = nhom
      }
      return true
    })
  }
  datDiemLuu(ten) { this.dat('dl:' + ten, { ten, seq: this.tiep(), luc: this.gio() }, 'điểm lưu', ten, 'chu') }
  quayVe(ten) {
    const dl = this.lay('dl:' + ten); if (!dl) return false
    const sau = this.nk.filter((d) => d.seq > dl.seq && d.k !== '@anh')
    return this.giaoDich('quay về ' + ten, () => {
      for (const d of sau.slice().reverse()) this.dat(d.k, d.truoc, 'hoàn tác', 'quay về điểm lưu ' + ten, 'chu')
      return true
    })
  }

  // ---------- xuất / nhập (.nova) ----------
  xuat() {
    const nk = JSON.stringify(this.nk)
    return JSON.stringify({ dinh_dang: 'nova', cau_truc: PHIEN_BAN_CAU_TRUC, luc: this.gio(), so_dong: this.nk.length, ma: bam(nk), nk: this.nk })
  }
  static nhap(chu) {
    const o = JSON.parse(chu)
    if (o.dinh_dang !== 'nova') throw new Error('Không phải tệp .nova')
    if (o.cau_truc > PHIEN_BAN_CAU_TRUC) throw new Error('Tệp của bản NOVA mới hơn')
    if (bam(JSON.stringify(o.nk)) !== o.ma) throw new Error('Tệp hỏng (sai mã kiểm tra)')
    return Kho.tuNhatKy(o.nk)
  }
  // ---------- ảnh chụp bộ não (kho trên mây) ----------
  // Cả trạng thái hiện tại (không kèm lịch sử): máy mới tải một lần là dùng được, không phải học lại từng bài.
  anhChup() {
    const S = [...this.S.entries()]
    return { dinh_dang: 'nova-anh', cau_truc: PHIEN_BAN_CAU_TRUC, seq: this.tiep() - 1, luc: this.gio(), tao: this.nk[0]?.luc || this.gio(), ma: bam(JSON.stringify(S)), S }
  }
  static tuAnh(o) {
    if (!o || o.dinh_dang !== 'nova-anh') throw new Error('Không phải ảnh chụp bộ não NOVA')
    if (o.cau_truc > PHIEN_BAN_CAU_TRUC) throw new Error('Ảnh chụp của bản NOVA mới hơn')
    if (bam(JSON.stringify(o.S)) !== o.ma) throw new Error('Ảnh chụp hỏng (sai mã kiểm tra)')
    return Kho.tuNhatKy([{ seq: o.seq, luc: o.tao || o.luc, viec: 'ảnh chụp', k: '@anh', anh: o.S, truoc: null, sau: null, ly_do: 'não từ mây ' + new Date(o.luc).toISOString(), ai: 'may', nhom: 'anh' + o.seq, ten_nhom: 'nạp não từ mây' }])
  }
  anh() { return JSON.stringify([...this.S.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1))) }
}

// Quan hệ cho phép nhiều giá trị (không coi khác đối tượng là mâu thuẫn).
export const QH_NHIEU = new Set(['là', 'là một', 'có', 'ở', 'gây ra', 'trước', 'sau', 'lớn hơn', 'nhỏ hơn', 'giống',
  'trái với', 'dùng để', 'có bộ phận', 'thức ăn', 'màu', 'chất liệu', 'làm bằng', 'làm từ'])
export { kyVong }
