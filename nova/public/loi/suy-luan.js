// NOVA – bộ máy suy luận (giai đoạn 3). Đọc kho, không ghi sự thật mới vào kho.
// 8 luật: tra trực tiếp, bắc cầu, kế thừa (có ngoại lệ), theo điều kiện, quy nạp (≥ 3 ví dụ, không ví dụ ngược),
// tương tự, ngược từ mục tiêu (cách tìm đường cho luật điều kiện), giải thích ngược.
// Ngân sách: 2.000 bước, sâu 5, 300 ms, bỏ nhánh c < 0,2.
import { suyDien, tuongTu, quyNap, gop, kyVong, chuTin, BAC, TEN_BAC, TEN_TT } from './chan-tri.js'
import { tv, khoaBoBa, nhe } from './kho.js'
import { noiDap } from './cach-noi.js'
import { soLuong } from './tinh-toan.js'
import { khoa, chuan, cauCua, hoa, QH_CHUAN, tenFn, docDem } from './ngon-ngu.js'

export const NGAN_SACH = { buoc: 2000, sau: 5, ms: 300, san: 0.2 }
const LA = new Set(['là', 'là một'])
const BAC_CAU = new Set(['ở', 'trước', 'sau', 'lớn hơn', 'nhỏ hơn', 'có bộ phận'])
const NGHICH = { 'trước': 'sau', 'sau': 'trước', 'lớn hơn': 'nhỏ hơn', 'nhỏ hơn': 'lớn hơn' }
const dung = (p) => tv(p).f > 0.5

// Thế giới tạm: lớp ghi đè trên kho thật (phản thực, thử ý tưởng). Kho thật không đổi một dòng.
export class LopTam {
  constructor(goc) { this.goc = goc; this.them = []; this.tat = new Set(); this.dem = 0 }
  themMd(t, w = { d: 9, t: 9 }, nguon = [{ k: 'gia_su' }]) {
    const p = { id: 'tam' + ++this.dem, loai: t.dk?.length ? 'quy_luat' : 'khai_niem', ct: t.ct, qh: t.qh, dt: t.dt, tg: null, dk: t.dk || [], w, nguon, tt: 'gia_thuyet' }
    this.them.push(p); return p
  }
  md(id) { return this.them.find((p) => p.id === id) || this.goc.md(id) }
  cua(ct) { return this.goc.cua(ct).filter((p) => !this.tat.has(p.id)).concat(this.them.filter((p) => p.ct === ct)) }
  toi(dt) { return this.goc.toi(dt).filter((p) => !this.tat.has(p.id)).concat(this.them.filter((p) => p.dt === dt)) }
  quyLuat() { return this.goc.quyLuat().filter((p) => !this.tat.has(p.id)).concat(this.them.filter((p) => p.dk.length)) }
  ten(k) { return this.goc.ten(k) }
  laViNgu(k) { return this.goc.laViNgu ? this.goc.laViNgu(k) : false }
  mauThuanCua(id) { return this.goc.mauThuanCua ? this.goc.mauThuanCua(id) : [] }
  khoaCua(t) { return this.goc.khoaCua ? this.goc.khoaCua(t) : khoa(t) }
  menhDe() { return (this.goc.menhDe ? this.goc.menhDe() : []).filter((p) => !this.tat.has(p.id)).concat(this.them) }
}

export function moiNganSach(ns = {}) { const n = { ...NGAN_SACH, ...ns }; return { ...n, con: n.buoc, het: Date.now() + n.ms, can: false } }
function tieu(ns) { if (--ns.con < 0 || Date.now() > ns.het) { ns.can = true; return false } return true }

const ttCua = (p) => (p.tt === 'mau_thuan' ? 'chua_chac' : p.tt)
const tuNova = (p) => p.nguon && !p.nguon.some((n) => n.k !== 'nova' && n.k !== 'suy' && n.k !== 'gia_su')
// Trạng thái kết luận = thấp nhất của: mức tối đa của luật, gốc yếu nhất, mức theo c.
function ttKetLuan(luatMax, goc, c) {
  let b = BAC[luatMax]
  for (const p of goc) b = Math.min(b, BAC[ttCua(p)] || 1)
  if (c < 0.5) b = 1
  return TEN_BAC[b]
}

function kq(luat, tvv, goc, buoc, luatMax, them = {}) {
  return { luat, f: tvv.f, c: tvv.c, tt: ttKetLuan(luatMax, goc, tvv.c), goc: new Set(goc.map((p) => p.id)), mdGoc: goc, buoc, nova: goc.some(tuNova), ...them }
}
// Suy diễn khi vế sau là phủ định: tính trên dạng khẳng định rồi lật lại.
const lat = (t) => ({ f: 1 - t.f, c: t.c })
const suyDienAm = (a, b) => (b.f > 0.5 ? suyDien(a, b) : lat(suyDien(a, lat(b))))
const tot = (a, b) => (!a ? b : !b ? a : (BAC[b.tt] > BAC[a.tt] || (BAC[b.tt] === BAC[a.tt] && b.c > a.c) ? b : a))

// ---------- đường đi theo một quan hệ (bắc cầu) ----------
// Trả về Map nút → { tv, chuoi: [mệnh đề] } các nút đi tới được từ x, theo cạnh chọn bởi canh(u).
function loang(D, x, canh, ns, sauToiDa = NGAN_SACH.sau) {
  const thay = new Map([[x, { tv: { f: 1, c: 1 }, chuoi: [] }]])
  let hang = [x]
  for (let d = 0; d < sauToiDa && hang.length; d++) {
    const moi = []
    for (const u of hang) {
      const cu = thay.get(u)
      for (const [v, p] of canh(u)) {
        if (!tieu(ns)) return thay
        const t = cu.chuoi.length ? suyDien(cu.tv, tv(p)) : tv(p)
        if (t.c < ns.san) continue
        const o = thay.get(v)
        if (!o) { thay.set(v, { tv: t, chuoi: [...cu.chuoi, p] }); moi.push(v) }
      }
    }
    hang = moi
  }
  return thay
}
const canhLa = (D) => (u) => D.cua(u).filter((p) => LA.has(p.qh) && dung(p) && !nhe(p) && !p.dk.length).map((p) => [p.dt, p])
function canhQh(D, qh) {
  return (u) => {
    const r = D.cua(u).filter((p) => p.qh === qh && dung(p) && !p.dk.length).map((p) => [p.dt, p])
    if (NGHICH[qh]) for (const p of D.toi(u)) if (p.qh === NGHICH[qh] && dung(p) && !p.dk.length) r.push([p.ct, p])
    return r
  }
}
// Tổ tiên trong cây "là", xếp theo khoảng cách.
export function toTien(D, x, ns) {
  const m = loang(D, x, canhLa(D), ns)
  m.delete(x)
  return [...m.entries()].map(([n, o]) => ({ n, ...o, xa: o.chuoi.length })).sort((a, b) => a.xa - b.xa)
}

// ---------- trả lời một bộ ba (khóa) ----------
export function chung(D, t, ns, sau = 0) {
  if (sau > NGAN_SACH.sau) return null
  if (LA.has(t.qh)) return chungLa(D, t, ns, sau)
  if (t.qh === 'có') return chungCo(D, t, ns, sau)
  if (BAC_CAU.has(t.qh)) return chungBacCau(D, t, ns, sau)
  return truc(D, t) || dieuKien(D, t, ns, sau)
}

// ---------- bộ nhớ đệm kết luận ----------
// Ghi lại những khái niệm (và bộ luật) mà một lần suy luận đã đọc, để kho xóa đúng kết luận cũ khi các chỗ đó đổi.
class GhiDau {
  constructor(D) { this.D = D; this.dau = new Set() }
  cua(u) { this.dau.add('c:' + u); return this.D.cua(u) }
  toi(u) { this.dau.add('c:' + u); return this.D.toi(u) }
  quyLuat() { this.dau.add('QL'); return this.D.quyLuat() }
  md(id) { return this.D.md(id) }
  ten(k) { return this.D.ten(k) }
  laViNgu(k) { return this.D.laViNgu ? this.D.laViNgu(k) : false }
  mauThuanCua(id) { return this.D.mauThuanCua ? this.D.mauThuanCua(id) : [] }
  khoaCua(t) { return this.D.khoaCua ? this.D.khoaCua(t) : khoa(t) }
}
// Như chung(), nhưng nhớ kết quả trong kho thật. Lớp tạm (giả sử) và lần hết ngân sách thì không nhớ.
export function chungDem(D, t, ns) {
  if (!D.layDem) return chung(D, t, ns)
  const k = t.ct + '|' + t.qh + '|' + t.dt
  if (D.dem.has(k)) return D.layDem(k)
  const truoc = ns.can, g = new GhiDau(D)
  const r = chung(g, t, ns)
  if (!truoc && !ns.can) D.ghiDem(k, r, g.dau)
  return r
}

function truc(D, t) {
  const ds = D.cua(t.ct).filter((p) => p.qh === t.qh && p.dt === t.dt && !p.dk.length)
  if (!ds.length) return null
  const co = ds.filter(dung), khong = ds.filter((p) => !dung(p))
  if (co.length && khong.length) return mauThuanKq(D, co[0], khong[0])
  const p = ds.reduce((a, b) => (tv(b).c > tv(a).c ? b : a))
  return kq('tra_truc_tiep', tv(p), [p], [{ luat: 'tra_truc_tiep', p }], 'da_xac_minh')
}
function mauThuanKq(D, a, b) {
  const ca = tv(a).c, cb = tv(b).c
  if (Math.abs(ca - cb) >= 0.3) {
    const m = ca > cb ? a : b
    return kq('tra_truc_tiep', tv(m), [m], [{ luat: 'tra_truc_tiep', p: m }], 'chua_chac', { tranh_cai: true })
  }
  return { luat: 'mau_thuan', mau_thuan: [a, b], cx: D.mauThuanCua ? D.mauThuanCua(a.id)[0] : null, f: 0.5, c: 0, tt: 'mau_thuan', goc: new Set([a.id, b.id]), mdGoc: [a, b], buoc: [] }
}

function chungLa(D, t, ns, sau) {
  const r = D.cua(t.ct).filter((p) => LA.has(p.qh) && p.dt === t.dt && !p.dk.length)
  const khong = r.filter((p) => !dung(p)), co = r.filter(dung)
  if (khong.length && co.length) return mauThuanKq(D, co[0], khong[0])
  if (khong.length) return kq('tra_truc_tiep', tv(khong[0]), [khong[0]], [{ luat: 'tra_truc_tiep', p: khong[0] }], 'da_xac_minh')
  if (co.length) return kq('tra_truc_tiep', tv(co[0]), [co[0]], [{ luat: 'tra_truc_tiep', p: co[0] }], 'da_xac_minh')
  const m = loang(D, t.ct, canhLa(D), ns)
  const o = m.get(t.dt)
  let ra = null
  if (o) ra = kq('bac_cau', o.tv, o.chuoi, [{ luat: 'bac_cau', chuoi: o.chuoi }], 'da_xac_minh')
  return tot(ra, dieuKien(D, t, ns, sau))
}

function chungBacCau(D, t, ns, sau) {
  const tr = truc(D, t)
  if (tr) return tr
  const m = loang(D, t.ct, canhQh(D, t.qh), ns)
  const o = m.get(t.dt)
  let ra = null
  if (o && o.chuoi.length) ra = kq('bac_cau', o.tv, o.chuoi, [{ luat: 'bac_cau', chuoi: o.chuoi }], 'da_xac_minh')
  // Nghịch đảo một bước: "A trước B" ⇔ "B sau A"
  if (!ra && NGHICH[t.qh]) {
    const p = D.cua(t.dt).find((q) => q.qh === NGHICH[t.qh] && q.dt === t.ct && !q.dk.length)
    if (p) ra = kq('tra_truc_tiep', tv(p), [p], [{ luat: 'tra_truc_tiep', p }], 'da_xac_minh')
  }
  // "Ở" kế thừa theo loài (chủ 22/12): cá ở dưới nước, cá chép là cá → có lẽ cá chép ở dưới nước.
  if (!ra && t.qh === 'ở' && sau < 2) {
    for (const a of toTien(D, t.ct, ns).slice(0, 8)) {
      const r2 = chungBacCau(D, { ...t, ct: a.n }, ns, 9)
      if (r2 && r2.mdGoc?.length && r2.f > 0.5) { ra = kq('ke_thua', suyDien(a.tv, { f: r2.f, c: r2.c }), [...a.chuoi, ...r2.mdGoc], [{ luat: 'ke_thua', chuoi: a.chuoi, p: r2.mdGoc.at(-1), loai: a.n, ngoai_le: null }], 'chua_chac'); break }
    }
  }
  return tot(ra, dieuKien(D, t, ns, sau))
}

function chungCo(D, t, ns, sau) {
  // Luật 1: tri thức nói thẳng về X thắng mọi thứ kế thừa.
  const tr = truc(D, t)
  if (tr) return tr
  // Luật 3: kế thừa, loại gần hơn thắng; hai loại ngang hàng trái nhau → mâu thuẫn.
  const tien = toTien(D, t.ct, ns)
  let ke = null
  for (let i = 0; i < tien.length && !ke; ) {
    const xa = tien[i].xa, cung = []
    for (; i < tien.length && tien[i].xa === xa; i++) {
      const a = tien[i]
      for (const p of D.cua(a.n)) if (p.qh === 'có' && p.dt === t.dt && !p.dk.length && !nhe(p)) cung.push({ a, p })
    }
    if (!cung.length) continue
    const co = cung.filter((x) => dung(x.p)), khong = cung.filter((x) => !dung(x.p))
    if (co.length && khong.length) {
      ke = { luat: 'mau_thuan', mau_thuan: [co[0].p, khong[0].p], ke_thua: true, f: 0.5, c: 0, tt: 'mau_thuan', goc: new Set([co[0].p.id, khong[0].p.id]), mdGoc: [co[0].p, khong[0].p], buoc: [] }
      break
    }
    const x = cung.reduce((a, b) => (tv(b.p).c * b.a.tv.c > tv(a.p).c * a.a.tv.c ? b : a))
    const tvv = suyDienAm(x.a.tv, tv(x.p))
    if (tvv.c < ns.san) continue
    // Ngoại lệ: một loại xa hơn nói ngược lại (để giải thích "thường thì … nhưng …").
    let ngoaiLe = null
    for (const b of tien) if (b.xa > xa) for (const q of D.cua(b.n)) if (q.qh === 'có' && q.dt === t.dt && !q.dk.length && dung(q) !== dung(x.p)) ngoaiLe = ngoaiLe || { loai: b.n, p: q }
    ke = kq('ke_thua', tvv, [...x.a.chuoi, x.p], [{ luat: 'ke_thua', chuoi: x.a.chuoi, p: x.p, loai: x.a.n, ngoai_le: ngoaiLe }], 'chua_chac')
  }
  if (ke) return ke
  // Ngoại lệ trực tiếp ở cấp X đã xét ở trên; giờ tới luật 4: theo điều kiện.
  let ra = dieuKien(D, t, ns, sau)
  if (ra) return ra
  // Luật 6: tương tự (X giống Z, Z có P).
  for (const g of D.cua(t.ct).filter((p) => p.qh === 'giống' && dung(p)).concat(D.toi(t.ct).filter((p) => p.qh === 'giống' && dung(p)))) {
    if (!tieu(ns)) break
    const z = g.ct === t.ct ? g.dt : g.ct
    const b = truc(D, { ct: z, qh: 'có', dt: t.dt }) || (sau < 2 ? chungCoKeThua(D, { ct: z, qh: 'có', dt: t.dt }, ns) : null)
    if (!b || b.luat === 'mau_thuan') continue
    const tvv = tuongTu(tv(g), b)
    if (tvv.c < ns.san) continue
    ra = tot(ra, kq('tuong_tu', tvv, [g, ...b.mdGoc], [{ luat: 'tuong_tu', g, z, sau: b }], 'gia_thuyet'))
  }
  if (ra) return ra
  // Luật 5: quy nạp – X là một loại; ≥ 3 ví dụ có P, không ví dụ ngược.
  return quyNapCo(D, t, ns)
}
function chungCoKeThua(D, t, ns) { const r = chungCo(D, t, ns, 9); return r && r.luat !== 'tuong_tu' && r.luat !== 'quy_nap' ? r : null }

export function quyNapCo(D, t, ns, toiThieu = 3) {
  const con = D.toi(t.ct).filter((p) => LA.has(p.qh) && dung(p) && !p.dk.length)
  const co = [], nguoc = []
  for (const m of con) {
    if (!tieu(ns)) break
    for (const p of D.cua(m.ct)) if (p.qh === 'có' && p.dt === t.dt && !p.dk.length) (dung(p) ? co : nguoc).push({ m, p })
  }
  if (co.length < toiThieu || nguoc.length) return null
  let w = 0
  for (const x of co) w += quyNap(tv(x.m), tv(x.p)).w
  const tvv = { f: 1, c: w / (w + 1) }
  return kq('quy_nap', tvv, co.flatMap((x) => [x.m, x.p]), [{ luat: 'quy_nap', vi_du: co.map((x) => x.m.ct) }], 'gia_thuyet')
}

// Luật 4 + 7: muốn biết B, có "nếu A thì B" → đi tìm A (ngược từ mục tiêu), rồi suy diễn.
function dieuKien(D, t, ns, sau) {
  let ra = null
  for (const r of D.quyLuat()) {
    if (r.ct !== t.ct || r.qh !== t.qh || r.dt !== t.dt) continue
    if (!tieu(ns)) break
    let acc = tv(r), goc = [r], con = []
    let ok = true
    for (const d of r.dk) {
      const a = chung(D, { ct: d.ct, qh: d.qh, dt: d.dt }, ns, sau + 1)
      if (!a || a.luat === 'mau_thuan') { ok = false; break }
      const fa = d.phu ? { f: 1 - a.f, c: a.c } : a
      if (fa.f <= 0.5) { ok = false; break }
      acc = suyDienAm(fa, acc); goc = goc.concat(a.mdGoc); con.push({ d, a })
    }
    if (!ok || acc.c < ns.san) continue
    ra = tot(ra, kq('dieu_kien', acc, goc, [{ luat: 'dieu_kien', r, dk: con }], 'chua_chac'))
  }
  return ra
}

// Luật 8: giải thích ngược – B đúng, có "nếu A thì B" → có thể A. Trả về danh sách xếp hạng (≤ 5).
// So sánh giả thuyết: mỗi A được giả sử đúng trong một thế giới tạm riêng; xem các hệ quả khác của A
// (các luật khác có A làm điều kiện): khớp điều đã biết +1, trái điều đã biết −2, chưa biết −0,25.
export function giaiThichNguocDs(D, t, ns) {
  const b = chung(D, t, ns)
  const tb = b && b.luat !== 'mau_thuan' ? b : { f: 1, c: 0.5 }
  const ds = []
  for (const r of D.quyLuat()) {
    if (r.ct !== t.ct || r.qh !== t.qh || r.dt !== t.dt) continue
    for (const d of r.dk) {
      const tvv = quyNap(tv(r), tb)
      const biet = chung(D, { ct: d.ct, qh: d.qh, dt: d.dt }, ns, 1)
      const hq = heQua(D, d, r, ns)
      const diem = (biet && biet.luat !== 'mau_thuan' ? (biet.f > 0.5 ? 1 : -2) : -0.25) + tvv.c + hq.diem
      ds.push({ d, r, tvv, biet, diem, hq })
    }
    if (ds.length >= 5) break
  }
  return ds.sort((a, b) => b.diem - a.diem).slice(0, 5)
}
function heQua(D, d, rGoc, ns) {
  const L = new LopTam(D)
  L.themMd({ ct: d.ct, qh: d.qh, dt: d.dt }, d.phu ? { d: 0, t: 9 } : { d: 9, t: 9 })
  const ra = { diem: 0, khop: [], trai: [], chua: [] }
  for (const r of D.quyLuat()) {
    if (r.id === rGoc.id || !r.dk.some((x) => x.ct === d.ct && x.qh === d.qh && x.dt === d.dt && !!x.phu === !!d.phu)) continue
    if (ra.khop.length + ra.trai.length + ra.chua.length >= 4 || !tieu(ns)) break
    // Chỉ xét đường đi qua điều kiện (điều đã biết thẳng về hệ quả để đối chiếu ở dưới, không để che mất).
    const sau = dieuKien(L, { ct: r.ct, qh: r.qh, dt: r.dt }, ns, 0)
    if (!sau) continue
    const kv = { ct: r.ct, qh: r.qh, dt: r.dt, phu: !dung(r) }
    // Biết thật (không tính chính luật vừa dùng): đối chiếu trực tiếp trong kho thật.
    const that = truc(D, kv)
    if (!that || that.luat === 'mau_thuan') { ra.chua.push(kv); ra.diem -= 0.25 }
    else if ((that.f > 0.5) === dung(r)) { ra.khop.push(kv); ra.diem += 1 }
    else { ra.trai.push(kv); ra.diem -= 2 }
  }
  return ra
}

// ---------- câu trả lời bằng chữ ----------
const tenOf = tenFn
const tinDoan = (r) => `${chuTin(r.c)}, c = ${r.c.toFixed(2)}`
export function cauKetQua(D, t, r) {
  const T = tenOf(D)
  const cau = cauCua({ ...t, phu: false }, T)
  if (!r) return { chu: noiDap(D, 'chua_biet', cau, `Mình chưa biết ${cau} hay không.`), tt: 'chua_biet' }
  if (r.luat === 'mau_thuan') {
    const [a, b] = r.mau_thuan
    return { chu: `Có hai nguồn nói khác nhau: “${hoa(cauCua({ ...a, phu: !dung(a) }, T))}” (${nguonChu(a)}) và “${hoa(cauCua({ ...b, phu: !dung(b) }, T))}” (${nguonChu(b)}).`, tt: 'mau_thuan', chon: r.cx ? { cx: r.cx.id, a, b } : null }
  }
  const e = kyVong(r)
  const nhan = e >= 0.6 ? 'co' : e <= 0.4 ? 'khong' : 'chua_du'
  let chu
  if (nhan === 'chua_du') chu = `Chưa đủ căn cứ (${tinDoan(r)}).`
  else {
    const dap = nhan === 'co' ? 'có' : 'không'
    const khang = cauCua({ ...t, phu: nhan === 'khong' }, T)
    // Cách nói học từ thầy (khuôn đáp) được chọn ngẫu nhiên, nhưng luôn giữ đúng mức chắc chắn.
    if (r.tt === 'da_xac_minh') chu = noiDap(D, nhan, khang, `${hoa(dap)}. ${hoa(khang)}.`)
    else if (r.tt === 'chua_chac') chu = `${noiDap(D, nhan === 'co' ? 'co_le' : 'co_le_khong', khang, `Có lẽ ${dap}: ${khang}`).replace(/[.!]+$/, '')} (${tinDoan(r)}).`
    else chu = `Mình đoán là ${dap}, chưa kiểm chứng: ${khang} (${tinDoan(r)}).`
  }
  if (r.tranh_cai) chu += ' Có nguồn nói ngược lại, nhưng yếu hơn hẳn.'
  if (r.nova) chu += ' (NOVA suy ra, chưa ai xác nhận.)'
  return { chu, tt: r.tt, nhan }
}

export function nguonChu(p) {
  const n = p.nguon[0] || {}
  const ngay = n.luc ? new Date(n.luc).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }) : ''
  if (n.k === 'goi') return `theo ${n.ten || 'gói tri thức'}`
  if (n.k === 'chu' || n.k === 'chu_xn') return `bạn dạy${ngay ? ' ngày ' + ngay : ''}`
  if (n.k === 'thay') return `thầy AI dạy${ngay ? ' ngày ' + ngay : ''} (2 AI cùng đồng ý)`
  if (n.k === 'nova') return 'NOVA suy ra, chưa ai xác nhận'
  if (n.k === 'gia_su') return 'giả sử'
  if (n.k === 'de_bai') return 'theo đề bài'
  return 'nguồn không rõ'
}

// Đọc ngược chuỗi lý do bằng mẫu câu cố định.
export function giaiThich(D, t, r) {
  if (!r || !r.buoc) return []
  const T = tenOf(D), dong = []
  const c = (p) => cauCua({ ...p, phu: !dung(p) }, T)
  const chuoiLa = (ch) => { for (let i = 1; i < ch.length; i++) dong.push(`Vì ${T(ch[0].ct)} là ${T(ch[i - 1].dt)}, và ${T(ch[i].ct)} là ${T(ch[i].dt)}, nên ${T(ch[0].ct)} là ${T(ch[i].dt)}.`) }
  for (const b of r.buoc) {
    if (b.luat === 'tra_truc_tiep') dong.push(`${c(b.p)} (${nguonChu(b.p)}).`)
    else if (b.luat === 'bac_cau') {
      const ch = b.chuoi
      if (ch.every((p) => LA.has(p.qh))) chuoiLa(ch)
      else for (let i = 1; i < ch.length; i++) dong.push(`Vì ${c(ch[i - 1])}, và ${c(ch[i])}, nên nối được tiếp.`)
      if (ch.length === 1) dong.push(`${c(ch[0])}.`)
    } else if (b.luat === 'ke_thua') {
      chuoiLa(b.chuoi)
      const P = T(b.p.dt), X = T(t.ct), Y = T(b.loai)
      if (dung(b.p)) dong.push(`Vì ${X} là ${Y}, và ${Y} thường có ${P}, nên có lẽ ${X} có ${P}.`)
      else dong.push(`Vì ${X} là ${Y}, và ${Y} không có ${P}, nên có lẽ ${X} không có ${P}.`)
      if (b.ngoai_le) dong.push(`Thường thì ${T(b.ngoai_le.loai)} ${dung(b.ngoai_le.p) ? 'có' : 'không có'} ${P}, nhưng ${Y} là trường hợp riêng.`)
    } else if (b.luat === 'dieu_kien') {
      const A = b.dk.map((x) => cauCua({ ...x.d }, T).toLowerCase()).join(' và ')
      dong.push(`Vì nếu ${A} thì ${cauCua({ ...b.r, phu: !dung(b.r) }, T).toLowerCase()}, và ${A} đang đúng, nên ${cauCua({ ...b.r, phu: !dung(b.r) }, T).toLowerCase()}.`)
      for (const x of b.dk) dong.push(...giaiThich(D, x.d, x.a))
    } else if (b.luat === 'quy_nap') {
      dong.push(`Mình thấy ${b.vi_du.map(T).join(', ')} đều là ${T(t.ct)} và đều có ${T(t.dt)}, nên mình đoán ${T(t.ct)} có ${T(t.dt)}.`)
    } else if (b.luat === 'tuong_tu') {
      dong.push(`${hoa(T(t.ct))} giống ${T(b.z)}, mà ${T(b.z)} có ${T(t.dt)}, nên mình đoán ${T(t.ct)} cũng có ${T(t.dt)}.`)
    }
  }
  const nguon = [...new Map(r.mdGoc.map((p) => [p.id, p])).values()].map((p) => `• ${c(p)}: ${nguonChu(p)}, ${TEN_TT[p.tt] || p.tt}`)
  return [...dong, ...(nguon.length ? ['Nguồn:', ...nguon] : [])]
}


// ---------- đếm: "Gà có mấy chân?" (chủ 20/12) ----------
// Tìm số Y của X: nói thẳng về X trước, rồi tới loài gần nhất (gà → chim có 2 chân). "X không có Y" = 0;
// "X không có 4 Y" loại bỏ con số 4 kế thừa (cá voi là thú nhưng không có 4 chân).
export function demCua(D, x, dv, ns) {
  const K = (s) => (D.khoaCua ? D.khoaCua(s) : khoa(s))
  const bo = new Set()
  const xet = (u) => {
    let tot = null
    for (const p of D.cua(u)) {
      if (p.qh !== 'có' || p.dk.length) continue
      const d = docDem(p.dt); if (!d || d.dv !== dv) continue
      if (dung(p) && d.n != null && !bo.has(d.n)) { if (!tot || tv(p).c > tv(tot.p).c) tot = { n: d.n, p } }
      else if (!dung(p) && d.n == null) { if (!tot) tot = { n: 0, p } }
      else if (!dung(p)) bo.add(d.n)
    }
    return tot
  }
  let f = xet(x)
  if (!f) for (const a of toTien(D, x, ns)) { if ((f = xet(a.n))) break }
  if (!f) return null
  const t = f.n ? { ct: x, qh: 'có', dt: K(`${f.n} ${dv}`) } : { ct: x, qh: 'có', dt: K(dv) }
  const r = chungDem(D, t, ns)
  if (!r || r.luat === 'mau_thuan') return null
  return { n: f.n, t, r }
}
const thuong = (s) => String(s).replace(/^\p{Lu}(?=\p{Ll})/u, (c) => c.toLowerCase())
function cauDem(D, x, dv, d) { const T = tenOf(D); return d.n ? `${T(x)} có ${d.n} ${dv}` : `${T(x)} không có ${dv}` }
function noiDem(D, x, dv, d, dau = '') {
  const cau = cauDem(D, x, dv, d)
  if (d.r.tt === 'da_xac_minh') return `${dau ? dau + ' ' : ''}${hoa(cau)}.`
  if (d.r.tt === 'chua_chac') return `Có lẽ ${dau ? dau.replace(/\.$/, '').toLowerCase() + ': ' : ''}${cau} (${tinDoan(d.r)}).`
  return `Mình đoán ${dau ? dau.replace(/\.$/, '').toLowerCase() + ', ' : ''}${cau}, chưa kiểm chứng (${tinDoan(d.r)}).`
}
// Những con (loài) có đúng N Y: loài nói thẳng "có N Y" và các con thuộc loài đó (trừ con có số khác).
function timDem(D, n, dv, ns) {
  const K = (s) => (D.khoaCua ? D.khoaCua(s) : khoa(s)), T = tenOf(D)
  const goc = n ? D.toi(K(`${n} ${dv}`)).filter((p) => dung(p) && p.qh === 'có' && !p.dk.length) : D.toi(K(dv)).filter((p) => !dung(p) && p.qh === 'có' && !p.dk.length)
  const dat = (x) => { const d = demCua(D, x, dv, ns); if (!d || d.n !== n) return false; const e = kyVong(d.r); return n ? e >= 0.6 : e <= 0.4 }
  const cha = [...new Set(goc.map((p) => p.ct))].filter(dat)
  const con = (h) => {
    const ra = [], thay = new Set([h]); let hang = [h]
    for (let sau = 0; sau < 4 && hang.length; sau++) {
      const moi = []
      for (const u of hang) for (const p of D.toi(u)) if (LA.has(p.qh) && dung(p) && !p.dk.length && !thay.has(p.ct)) { thay.add(p.ct); moi.push(p.ct); if (dat(p.ct)) ra.push(p.ct) }
      hang = moi
    }
    return ra
  }
  const nhom = cha.map((h) => ({ h, ds: con(h) }))
  const trong = new Set(nhom.flatMap((g) => g.ds))
  return nhom.filter((g) => !trong.has(g.h)).map((g) => ({ ten: thuong(T(g.h)), ds: g.ds.map((x) => thuong(T(x))) }))
}

// ---------- hỏi bằng câu đã phân tích ----------
// D: kho hoặc lớp tạm. pt: kết quả phanTich. Trả về { chu, tt, ly_do: [dòng], chon?, chua_biet? }
export function hoi(D, pt, nsTuy) {
  const ns = moiNganSach(nsTuy)
  const T = tenOf(D)
  const K = (x) => (D.khoaCua ? D.khoaCua(x) : khoa(x))
  const kk = (v) => ({ ct: K(v.ct), qh: v.qh, dt: K(v.dt), phu: !!v.phu })
  if (pt.kieu === 'dem') {
    // "10 con bò có mấy chân?", "2 con gà và 3 con chó có bao nhiêu chân?": số con × số chân mỗi con, rồi cộng.
    const phan = String(pt.ct).split(/\s*,\s*|\s+(?:và|với|cộng với|thêm)\s+/).map((c) => ({ c, sl: soLuong(c) }))
    if (phan.some((p) => p.sl)) {
      const ds = []
      for (const p of phan) {
        const sl = p.sl || { n: 1, x: p.c }, x = K(sl.x), d = demCua(D, x, pt.dv, ns)
        if (!d) return { chu: `Mình chưa biết ${thuong(sl.x)} có mấy ${pt.dv}.`, tt: 'chua_biet', chua_biet: true, ly_do: [] }
        ds.push({ sl, x, d })
      }
      const tong = ds.reduce((a, o) => a + o.sl.n * o.d.n, 0)
      const chac = ds.every((o) => o.d.r.tt === 'da_xac_minh') ? 'da_xac_minh' : ds.some((o) => o.d.r.tt === 'gia_thuyet') ? 'gia_thuyet' : 'chua_chac'
      const T = tenOf(D), ten = (o) => `${o.sl.n} ${o.sl.lop ? o.sl.lop + ' ' : ''}${T(o.x)}`
      const phep = ds.map((o) => `${o.sl.n} × ${o.d.n}`).join(' + ') + ` = ${tong}`
      const dap = tong ? `${hoa(ds.map(ten).join(' và '))} có ${tong} ${pt.dv}` : `${hoa(ds.map(ten).join(' và '))} không có ${pt.dv} nào`
      const ly = ds.map((o) => `• Mỗi ${o.sl.lop ? o.sl.lop + ' ' : ''}${T(o.x)} có ${o.d.n} ${pt.dv}: ${o.sl.n}${o.sl.lop ? ' ' + o.sl.lop : ''} có ${o.sl.n} × ${o.d.n} = ${o.sl.n * o.d.n} ${pt.dv}.`)
      return { chu: `${chac === 'da_xac_minh' ? '' : chac === 'chua_chac' ? 'Có lẽ ' : 'Mình đoán '}${chac === 'da_xac_minh' ? dap : dap.replace(/^./, (c) => c.toLowerCase())} (${phep}).`, tt: chac, ly_do: [...ly, ...ds.flatMap((o) => giaiThich(D, o.d.t, o.d.r))].filter((x, i, m) => m.indexOf(x) === i) }
    }
    const x = K(pt.ct), d = demCua(D, x, pt.dv, ns)
    if (!d) return { chu: `Mình chưa biết ${thuong(pt.ct)} có mấy ${pt.dv}.`, tt: 'chua_biet', chua_biet: true, ly_do: [] }
    return { chu: noiDem(D, x, pt.dv, d), tt: d.r.tt, ly_do: giaiThich(D, d.t, d.r), t: d.t, r: d.r }
  }
  if (pt.kieu === 'so_dem') {
    const a = K(pt.a), b = K(pt.b), da = demCua(D, a, pt.dv, ns), db = demCua(D, b, pt.dv, ns)
    if (!da || !db) return { chu: `Mình chưa biết ${thuong(!da ? pt.a : pt.b)} có mấy ${pt.dv}.`, tt: 'chua_biet', chua_biet: true, ly_do: [] }
    const dung2 = pt.it ? da.n < db.n : da.n > db.n
    const ch = da.r.tt === 'da_xac_minh' && db.r.tt === 'da_xac_minh'
    const T2 = tenOf(D)
    return { chu: `${ch ? '' : 'Có lẽ '}${ch ? (dung2 ? 'Có' : 'Không') : (dung2 ? 'có' : 'không')}. ${hoa(cauDem(D, a, pt.dv, da))}, ${cauDem(D, b, pt.dv, db)}.`.replace(/^Có lẽ (có|không)\./, 'Có lẽ $1:').replace(/: (\S)/, (m, c) => ': ' + c.toLowerCase()).replace(/^(Có|Không)\. /, '$1. ') + (da.n === db.n ? ` Hai bên bằng nhau.` : ''), tt: ch ? 'da_xac_minh' : 'chua_chac', ly_do: [...giaiThich(D, da.t, da.r), ...giaiThich(D, db.t, db.r)].filter((x, i, m) => m.indexOf(x) === i), _t: T2 }
  }
  if (pt.kieu === 'tim_dem') {
    const ds = timDem(D, pt.n, pt.dv, ns)
    const nhan = pt.n ? `có ${pt.n} ${pt.dv}` : `không có ${pt.dv}`
    if (!ds.length) return { chu: `Mình chưa biết con gì ${nhan}.`, tt: 'chua_biet', chua_biet: true, ly_do: [] }
    const chu = `${hoa(nhan)}: ` + ds.map((g) => g.ten + (g.ds.length ? ` (${g.ds.slice(0, 10).join(', ')}${g.ds.length > 10 ? '…' : ''})` : '')).join('; ') + '.'
    return { chu, tt: 'tra_cuu', ly_do: ds.map((g) => `• ${hoa(g.ten)} ${nhan}${g.ds.length ? `, nên ${g.ds.join(', ')} cũng vậy` : ''}.`) }
  }
  if (pt.kieu === 'co_khong' && pt.xac_nhan) {
    // Hỏi xác nhận: trả lời câu khẳng định (bỏ "không") rồi nói "Đúng" / "Không đúng" theo câu chủ nói.
    const res = hoi(D, { ...pt, xac_nhan: false, ve: { ...pt.ve, phu: false } }, nsTuy)
    const mc = String(res.chu).match(/^(?:có lẽ |mình đoán là )?(có|không)[.:,]/i)
    const co = res.nhan === 'co' ? true : res.nhan === 'khong' ? false : mc ? mc[1].toLowerCase() === 'có' : null
    if (co == null || !res.t) return res
    const dem = res.t && res.t.qh === 'có' && docDem(String(pt.ve.dt)) && docDem(String(pt.ve.dt)).n != null
    const su = dem ? cauCua(res.t, T) : cauCua({ ...kk({ ...pt.ve, phu: false }), phu: !co }, T)
    const dungKhong = co !== !!pt.ve.phu
    const muc = res.tt === 'da_xac_minh' || res.tt === 'tra_cuu' ? '' : res.tt === 'chua_chac' ? 'có lẽ ' : 'mình đoán là '
    return { ...res, chu: hoa(`${muc}${dungKhong ? 'đúng' : 'không đúng'}. ${hoa(su)}.`) }
  }
  if (pt.kieu === 'co_khong') {
    const t = kk(pt.ve)
    const hd = t.qh === 'có' && docDem(t.dt)
    if (hd && hd.n != null && !t.phu) {
      const d = demCua(D, t.ct, hd.dv, ns)
      if (d) { const dau = d.n === hd.n ? 'Có.' : 'Không.'; return { chu: noiDem(D, t.ct, hd.dv, d, dau), tt: d.r.tt, ly_do: giaiThich(D, d.t, d.r), t: d.t, r: d.r } }
    }
    const r = chungDem(D, t, ns)
    if (!r && hd && hd.n == null) {
      const d = demCua(D, t.ct, hd.dv, ns)
      if (d) { const co = (d.n > 0) !== !!t.phu; return { chu: noiDem(D, t.ct, hd.dv, d, co ? 'Có.' : 'Không.'), tt: d.r.tt, ly_do: giaiThich(D, d.t, d.r), t: d.t, r: d.r } }
    }
    const out = cauKetQua(D, t, r)
    if (!r && ns.can) out.chu = 'Chưa đủ căn cứ (hết ngân sách suy luận).'
    return { ...out, ly_do: giaiThich(D, t, r), chua_biet: !r, t, r }
  }
  if (pt.kieu === 'la_gi') {
    const x = K(pt.ct)
    const ds = D.cua(x).filter((p) => (LA.has(p.qh) || p.qh === 'có') && !p.dk.length)
    if (!ds.length) return { chu: `Mình chưa biết ${pt.ct} là gì.`, tt: 'chua_biet', chua_biet: true, ly_do: [] }
    const chu = ds.slice(0, 8).map((p) => hoa(cauCua({ ...p, phu: !dung(p) }, T)) + (p.tt === 'da_xac_minh' ? '' : ` (${TEN_TT[p.tt]})`)).join('. ') + '.'
    const tien = toTien(D, x, ns).filter((a) => a.xa > 1).slice(0, 3)
    const them = tien.length ? ' Suy ra thêm: ' + tien.map((a) => `${T(x)} là ${T(a.n)} (${chuTin(a.tv.c)})`).join('; ') + '.' : ''
    return { chu: chu + them, tt: 'tra_cuu', ly_do: ds.map((p) => `• ${cauCua({ ...p, phu: !dung(p) }, T)}: ${nguonChu(p)}`) }
  }
  if (pt.kieu === 'thuoc_tinh' || pt.kieu === 'o_dau') {
    const x = K(pt.ct), qh = pt.kieu === 'o_dau' ? 'ở' : pt.qh
    // "màu đỏ" và "đỏ" là một (chủ 23/12: "Màu của máu là gì?" báo hai nguồn nói khác nhau): bỏ chữ "màu" đầu rồi gộp.
    const giong = new Set()
    const ds = D.cua(x).filter((p) => p.qh === qh && dung(p) && !p.dk.length)
      .sort((a, b) => (b.tt === 'da_xac_minh') - (a.tt === 'da_xac_minh'))
      .filter((p) => { const g = khoa(T(p.dt)).replace(qh === 'màu' ? /^màu\s+/ : /^$/, ''); if (giong.has(g)) return false; giong.add(g); return true })
    const ch = qh === 'ở' ? `${pt.ct} ở đâu` : `${pt.qh} của ${pt.ct} là gì`
    // "Cá chép ở đâu?": chưa nói thẳng thì theo loài gần nhất (cá ở dưới nước) – có lẽ (chủ 22/12).
    if (!ds.length && qh === 'ở') {
      for (const a of toTien(D, x, ns).slice(0, 8)) {
        const dl = D.cua(a.n).filter((p) => p.qh === 'ở' && dung(p) && !p.dk.length)
        if (dl.length) return { chu: `Có lẽ ${T(x)} ở ${dl.map((p) => T(p.dt)).join(', ')} (vì ${T(x)} là ${T(a.n)}, mà ${dl.map((p) => cauCua(p, T).toLowerCase()).join(', ')}).`, tt: 'chua_chac', ly_do: dl.map((p) => `• ${cauCua(p, T)}: ${nguonChu(p)}`) }
      }
    }
    if (!ds.length && qh.startsWith('cách ')) { const cp = chuyenPhuongPhap(D, x, qh, ns); if (cp) return cp }
    if (!ds.length) return { chu: `Mình chưa biết ${qh.startsWith('cách ') ? qh + ' ' + T(x) : ch}.`, tt: 'chua_biet', chua_biet: true, ly_do: [] }
    if (!QH_CHUAN.has(qh) && !qh.startsWith('cách ') && ds.length > 1) {
      const [a, b] = ds; const cx = D.mauThuanCua ? D.mauThuanCua(a.id)[0] : null
      return { chu: `Có hai nguồn nói khác nhau: “${hoa(cauCua(a, T))}” (${nguonChu(a)}) và “${hoa(cauCua(b, T))}” (${nguonChu(b)}).`, tt: 'mau_thuan', chon: cx ? { cx: cx.id, a, b } : null, ly_do: [] }
    }
    let chu = ds.map((p) => hoa(cauCua(p, T)) + (p.tt === 'da_xac_minh' ? '' : ` (${TEN_TT[p.tt]})`)).join('. ') + '.'
    if (qh === 'ở') {
      const m = loang(D, x, canhQh(D, 'ở'), ns)
      const xa = [...m.entries()].filter(([n, o]) => o.chuoi.length > 1).map(([n]) => T(n))
      if (xa.length) chu += ` Suy ra thêm: ${T(x)} cũng ở ${xa.join(', ')}.`
    }
    return { chu, tt: 'tra_cuu', ly_do: ds.map((p) => `• ${cauCua(p, T)}: ${nguonChu(p)}`) }
  }
  if (pt.kieu === 'vi_sao') {
    const t = kk(pt.ve)
    // Lý do đã được dạy (chủ 28/12): "Sư tử gầm to vì muốn báo lãnh thổ" (lưu: muốn báo lãnh thổ gây ra sư tử gầm to),
    // "Mèo ngủ ban ngày để đi săn ban đêm" (lưu: mèo có "ngủ ban ngày để …"). So theo vai, bỏ chữ đệm ("vào", "hay", "lại").
    if (pt.vai) {
      const ly = timLyDo(D, pt, K, T)
      if (ly) return { chu: ly.chu, tt: tv(ly.p).c >= 0.9 ? 'da_xac_minh' : 'chua_chac', ly_do: (ly.ds || [ly.p]).map((p) => `• ${cauCua(p, T)}: ${nguonChu(p)}`) }
    }
    const r = chungDem(D, t, ns)
    if (r && r.luat !== 'mau_thuan' && kyVong(r) >= 0.6 && r.luat !== 'tra_truc_tiep') {
      const gt = giaiThich(D, t, r)
      return { chu: gt[0] || cauKetQua(D, t, r).chu, tt: r.tt, ly_do: gt.slice(1) }
    }
    const ds = giaiThichNguocDs(D, t, ns)
    if (ds.length) {
      const dong = []
      for (const x of ds) {
        dong.push(`• Có thể vì ${cauCua(x.d, T).toLowerCase()}` + (x.biet && x.biet.f > 0.5 ? ' (khớp với điều mình biết)' : x.biet ? ' (trái với điều mình biết)' : ' (chưa kiểm chứng)'))
        const c = (k) => cauCua(k, T).toLowerCase()
        if (x.hq.khop.length) dong.push(`   Nếu đúng thì ${x.hq.khop.map(c).join(', ')}: đúng là vậy.`)
        if (x.hq.trai.length) dong.push(`   Nếu đúng thì ${x.hq.trai.map(c).join(', ')}: nhưng thực tế không phải.`)
        if (x.hq.chua.length) dong.push(`   Nếu đúng thì sẽ thấy: ${x.hq.chua.map(c).join(', ')} (chưa biết, có thể xem thử).`)
      }
      return { chu: `${hoa(cauCua(t, T))}: ${r && r.luat === 'tra_truc_tiep' ? 'mình biết điều này (' + nguonChu(r.mdGoc[0]) + ')' : 'mình chưa chắc điều này'}. Các giải thích có thể (giả thuyết):`, tt: 'gia_thuyet', ly_do: dong }
    }
    // Hiểu câu theo vai mà chưa có lý do (chủ 28/12): nói rõ đã hiểu gì, không nói trống "chưa biết vì sao".
    const vai = pt.vai ? [`Mình hiểu theo vai: “vì sao” = hỏi lý do · ${pt.vai.vat} = vật · ${pt.vai.viec} = việc làm${pt.vai.cach ? ` · ${pt.vai.cach} = cách` : ''}${pt.vai.hc ? ` · ${pt.vai.hc} = hoàn cảnh` : ''}${pt.dem && pt.dem.length ? ` · ${[...new Set(pt.dem)].map((x) => '“' + x + '”').join(', ')} = chữ đệm, bỏ qua` : ''}.`] : []
    const viec = `${T(t.ct)} ${t.qh === 'có' && pt.ve.xp ? T(t.dt) : t.qh + ' ' + T(t.dt)}${pt.hc ? ' ' + pt.hc : ''}`
    if (r && r.luat === 'tra_truc_tiep') return pt.vai ? { chu: `Mình biết ${T(t.ct)} ${pt.ve.xp ? T(t.dt) : t.qh + ' ' + T(t.dt)} (${nguonChu(r.mdGoc[0])}), nhưng chưa có dữ liệu vì sao ${viec}.`, tt: 'chua_biet', chua_biet: true, ly_do: [...vai, ...giaiThich(D, t, r)] }
      : { chu: `Mình biết vì ${nguonChu(r.mdGoc[0])}; chưa có lý do sâu hơn.`, tt: r.tt, ly_do: giaiThich(D, t, r) }
    // Biết việc chính mà chưa biết phần "cách": "sư tử gầm" đã biết, hỏi "vì sao sư tử gầm to".
    if (pt.vai && pt.vai.cach && pt.ve.xp) {
      const t2 = kk({ ...pt.ve, dt: pt.vai.viec }), r2 = t2.dt ? chungDem(D, t2, ns) : null
      if (r2 && r2.luat === 'tra_truc_tiep') return { chu: `Mình biết ${T(t2.ct)} ${pt.vai.viec} (${nguonChu(r2.mdGoc[0])}), nhưng chưa có dữ liệu vì sao ${viec}.`, tt: 'chua_biet', chua_biet: true, ly_do: vai }
    }
    if (pt.vai) return { chu: `Mình hiểu bạn hỏi lý do ${viec}, nhưng mình chưa có dữ liệu về lý do này.`, tt: 'chua_biet', chua_biet: true, ly_do: vai }
    return { chu: `Mình chưa biết vì sao.`, tt: 'chua_biet', chua_biet: true, ly_do: [] }
  }
  if (pt.kieu === 'phan_thuc') return phanThuc(D, kk(pt.ve), ns)
  return { chu: 'Mình chưa hiểu câu hỏi này.', tt: 'chua_hieu', ly_do: [] }
}

const DEM_LY = new Set(['vào', 'hay', 'lại', 'thường', 'luôn', 'cũng', 'vẫn', 'được', 'hay là', 'con', 'cái', 'những', 'các'])
const gonLy = (x) => String(x).toLowerCase().replace(/[.!?,]/g, ' ').split(/\s+/).filter((w) => w && !DEM_LY.has(w)).join(' ')
function timLyDo(D, pt, K, T) {
  const ct = pt.ve.ct, dt = pt.ve.xp ? String(pt.ve.dt) : `${pt.ve.qh} ${pt.ve.dt}`
  const viec = [gonLy(`${dt} ${pt.hc || ''}`), gonLy(dt)]
  const ten = [gonLy(ct), gonLy(T(K(ct)))]
  const cauV = new Set(); for (const a of ten) for (const b of viec) cauV.add(`${a} ${b}`.trim())
  // 1. "Y gây ra X": X là cả câu "sư tử gầm to".
  const vi = [], da = new Set()
  for (const c of cauV) {
    const k = D.khoaCua ? D.khoaCua(c) : null
    for (const p of k ? D.toi(k) : []) if (p.qh === 'gây ra' && dung(p) && !da.has(p.ct)) { da.add(p.ct); vi.push({ p, c }) }
  }
  if (vi.length) return { p: vi[0].p, ds: vi.slice(0, 3).map((x) => x.p), chu: `${hoa(vi[0].c)} vì ${vi.slice(0, 3).map((x) => T(x.p.ct).toLowerCase()).join(', cũng có thể vì ')}.` }
  // 2. "X V … để Y": so cả câu theo chữ (không phụ thuộc chỗ tách tên / việc, "Gà mái cục tác sau khi đẻ trứng để …").
  const full = [...cauV].sort((a, b) => b.length - a.length)
  const w = full[0].split(' '), da2 = new Set()
  for (let n = 1; n <= Math.min(4, w.length); n++) {
    const k = D.khoaCua ? D.khoaCua(w.slice(0, n).join(' ')) : null
    if (!k || da2.has(k)) continue
    da2.add(k)
    for (const p of D.cua(k)) {
      if (!dung(p)) continue
      const cau = `${T(p.ct)} ${p.qh === 'có' ? '' : p.qh + ' '}${T(p.dt)}`.replace(/\s+/g, ' ')
      const g = gonLy(cau)
      for (const c of full) if (g.startsWith(c + ' ') && /^(?:để|nhằm|vì|bởi vì|do) /.test(g.slice(c.length + 1))) return { p, chu: `${hoa(cau.trim())}.` }
    }
  }
  return null
}
// Chuyển phương pháp: chưa ai dạy "cách V X" thì mượn của loại gần nhất (chưa chắc) hoặc của vật giống X (giả thuyết).
export function timPhuongPhap(D, x, qh, ns) {
  for (const a of toTien(D, x, ns)) {
    const p = D.cua(a.n).find((q) => q.qh === qh && dung(q) && !q.dk.length)
    if (p) return { p, tu: a.n, chuoi: a.chuoi, tvv: suyDien(a.tv, tv(p)), luat: 'ke_thua', tt: 'chua_chac' }
  }
  for (const g of D.cua(x).filter((p) => p.qh === 'giống' && dung(p)).concat(D.toi(x).filter((p) => p.qh === 'giống' && dung(p)))) {
    const z = g.ct === x ? g.dt : g.ct
    const p = D.cua(z).find((q) => q.qh === qh && dung(q) && !q.dk.length)
    if (p) return { p, tu: z, chuoi: [g], tvv: tuongTu(tv(g), tv(p)), luat: 'tuong_tu', tt: 'gia_thuyet' }
  }
  return null
}
function chuyenPhuongPhap(D, x, qh, ns) {
  const m = timPhuongPhap(D, x, qh, ns)
  if (!m) return null
  const T = tenOf(D), X = T(x), Z = T(m.tu), Y = T(m.p.dt)
  const vi = m.luat === 'ke_thua' ? `${X} là ${Z}` : `${X} giống ${Z}`
  const dau = m.luat === 'ke_thua' ? 'Có lẽ' : 'Mình đoán, chưa kiểm chứng'
  return {
    chu: `Chưa ai dạy mình ${qh} ${X}. ${dau}: dùng ${qh} ${Z}: ${Y} (${chuTin(m.tvv.c)}, c = ${m.tvv.c.toFixed(2)}).`,
    tt: m.tt, ly_do: [`Vì ${vi}, mà ${qh} ${Z} là: ${Y}, nên có thể dùng cho ${X}.`, 'Nguồn:', `• ${cauCua(m.p, T)}: ${nguonChu(m.p)}`],
  }
}

// "Nếu A thì sao?" – chạy trong thế giới tạm, kho thật không đổi.
export function phanThuc(D, a, ns) {
  const T = tenOf(D)
  const L = new LopTam(D)
  const tat = []
  for (const q of D.cua(a.ct)) {
    if (q.dk.length) continue
    const cung = q.qh === a.qh && q.dt === a.dt && dung(q) === !!a.phu
    const motGt = q.qh === a.qh && !QH_CHUAN.has(a.qh) && q.dt !== a.dt && !a.phu
    if (cung || motGt) { L.tat.add(q.id); tat.push(q) }
  }
  L.themMd({ ct: a.ct, qh: a.qh, dt: a.dt }, a.phu ? { d: 0, t: 9 } : { d: 9, t: 9 })
  const hq = []
  for (const r of D.quyLuat()) {
    if (!r.dk.some((d) => d.ct === a.ct && d.qh === a.qh && d.dt === a.dt)) continue
    const b = chung(L, { ct: r.ct, qh: r.qh, dt: r.dt }, ns)
    if (b && b.luat === 'dieu_kien') hq.push(cauCua({ ...r, phu: !dung(r) }, T))
  }
  if (LA.has(a.qh) && !a.phu) {
    for (const p of D.cua(a.dt)) if (p.qh === 'có' && !p.dk.length) hq.push(`có lẽ ${T(a.ct)} ${dung(p) ? 'có' : 'không có'} ${T(p.dt)}`)
  }
  const gs = cauCua(a, T)
  const chu = hq.length ? `Giả sử ${gs.toLowerCase()} thì: ${[...new Set(hq)].slice(0, 6).join('; ')}.` : `Giả sử ${gs.toLowerCase()} thì mình chưa suy ra được điều gì thêm.`
  return { chu, tt: 'gia_thuyet', ly_do: tat.length ? ['Tạm bỏ trong thế giới giả sử:', ...tat.map((q) => `• ${cauCua({ ...q, phu: !dung(q) }, T)}`)] : [], phan_thuc: true }
}

// ---------- khung hỏi chung (chủ 21/12) ----------
// Mọi điều NOVA biết dạng "X [quan hệ] Y" đều hỏi lại được bằng cách thay một chỗ bằng từ hỏi:
// "Cây trắc dùng để làm gì?" (biết "Cây trắc dùng để làm đồ nội thất"), "Con gì ăn chuột?" (biết "Mèo ăn chuột"),
// "Cá voi là con gì?". Câu hỏi thành khuôn so khớp với câu của từng điều biết; X chưa có thì mượn của loài (có lẽ).
const TU_HOI = ['những con gì', 'những gì', 'những ai', 'cái gì', 'con gì', 'cây gì', 'cây nào', 'hoa gì', 'hoa nào', 'quả gì', 'quả nào', 'trái gì', 'rau gì', 'điều gì', 'việc gì', 'món gì', 'loài gì', 'vật gì', 'chất gì', 'nước nào', 'chỗ nào', 'nơi nào', 'cái nào', 'con nào', 'loài nào', 'gì', 'ai', 'nào', 'đâu']
  .map((t) => t.split(' '))
const ESC = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
export function tachKhung(cau) {
  const s = chuan(cau).replace(/[?!.]+$/, '').replace(/^(?:nova|bạn|em|cậu) ơi,?\s+/i, '').replace(/^cho (?:mình|tôi|em) hỏi,?\s+/i, '')
    .replace(/\s+(?:vậy|thế|hả|hở|ạ|nhỉ|nha|nhé|vậy ta|thế nhỉ)$/i, '').toLowerCase()
    .replace(/(^|\s)(?:sống|nằm|mọc|có mặt) ở(?=\s)/g, '$1ở').replace(/(^|\s)một (?=\S)/g, '$1')
    .replace(/(^|\s)(?:dùng|được dùng|sử dụng)(?: để)?(?: làm)? (gì|việc gì)$/, '$1dùng để $2') // "ấm dùng để làm gì" = "ấm dùng để gì" (chủ 22/12)
  const w = s.split(' ')
  for (let i = 0; i < w.length; i++) for (const t of TU_HOI) {
    if (w.slice(i, i + t.length).join(' ') !== t.join(' ')) continue
    const trai = w.slice(0, i).join(' '), phai = w.slice(i + t.length).join(' ')
    if (!trai && !phai) return null
    if (/(?:^|\s)(?:không|hông|ko|chưa)$/.test(phai)) return null
    const re = new RegExp('^' + (trai ? ESC(trai) + ' ' : '') + '(.+?)' + (phai ? ' ' + ESC(phai) : '') + '$')
    return { s, trai, phai, tu: t.join(' '), re }
  }
  return null
}
export function hoiKhung(D, cau, nsTuy) {
  const k = tachKhung(cau)
  if (!k) return null
  const ns = moiNganSach(nsTuy), T = tenOf(D)
  const K = (x) => (D.khoaCua ? D.khoaCua(x) : khoa(x))
  // Chủ thể là khái niệm đã biết đứng đầu (dài nhất trước).
  let x = null
  const tw = k.trai.split(' ').filter(Boolean)
  let goiX = ''
  // Quan hệ hai chiều ("A trái với B", "A giống B"): B cũng có điều đó với A (chủ 23/12: "lạnh trái với gì").
  const HAI_CHIEU = new Set(['trái với', 'giống'])
  const nguoc = (c) => (D.toi ? D.toi(c).filter((p) => HAI_CHIEU.has(p.qh) && p.ct !== c) : [])
  for (let n = tw.length; n >= 1 && !x; n--) { const c = K(tw.slice(0, n).join(' ')); if (D.cua(c).length || nguoc(c).length) { x = c; goiX = tw.slice(0, n).join(' ').toLowerCase() } }
  // Tên chủ gõ khác tên trong kho ("sấu" / "trái sấu" = "quả sấu"): so khuôn với câu đã thay bằng tên chủ gõ.
  const tenX = x ? String(T(x)).toLowerCase() : ''
  const cau1 = (p, ct) => {
    const c = cauCua({ ...p, ct, phu: false }, T).toLowerCase().replace(/(^|\s)một (?=\S)/g, '$1')
    return x && ct === x && goiX && tenX !== goiX && c.startsWith(tenX + ' ') ? goiX + c.slice(tenX.length) : c
  }
  const tim = [], thay = new Set()
  const xet = (p, ct, ke) => {
    if (!dung(p) || p.dk?.length || p.loai === 'quy_luat') return
    const c = cau1(p, ct), m = c.match(k.re)
    if (!m || !m[1] || thay.has(c)) return
    thay.add(c); tim.push({ p, c, ke, o: m[1] })
  }
  if (x) {
    for (const p of D.cua(x)) xet(p, x, null)
    for (const p of nguoc(x)) xet({ ...p, ct: x, dt: p.ct }, x, null)
    if (!tim.length) {
      const phu = new Set(D.cua(x).filter((p) => !dung(p)).map((p) => p.qh + '|' + p.dt))
      for (const a of toTien(D, x, ns).slice(0, 6)) for (const p of D.cua(a.n)) if (!phu.has(p.qh + '|' + p.dt)) xet(p, x, a)
    }
  } else if (!k.trai && D.menhDe) {
    let dem = 0
    for (const p of D.menhDe()) { if (++dem > 30000) break; xet(p, p.ct, null) }
  } else return { chua_biet: true, hieu: false, chu: `Mình chưa biết ${k.s}.`, tt: 'chua_biet', ly_do: [] }
  // "Quả gì …", "hoa gì …", "con gì …": chỉ giữ những vật thuộc loại đó nếu có (chủ 22/12: "quả gì có gai" không kể hoa hồng).
  const LOAI_HOI = { 'quả gì': ['trái cây'], 'quả nào': ['trái cây'], 'trái gì': ['trái cây'], 'con gì': ['động vật'], 'con nào': ['động vật'] }
  if (!k.trai && LOAI_HOI[k.tu] && tim.length > 1) {
    const dich = LOAI_HOI[k.tu].map(K)
    const thuoc = (o) => { const c = K(o.o); return D.cua(c).some((p) => LA.has(p.qh) && dich.includes(p.dt) && dung(p)) || toTien(D, c, moiNganSach()).some((a) => dich.includes(a.n)) }
    const loc = tim.filter(thuoc)
    if (loc.length) tim.splice(0, tim.length, ...loc)
  }
  if (!tim.length) return { chua_biet: true, hieu: !!x || !k.trai, chu: `Mình chưa biết ${k.s}.`, tt: 'chua_biet', ly_do: [] }
  const ly = tim.slice(0, 10).map((o) => `• ${cauCua({ ...o.p, phu: false }, T)}: ${nguonChu(o.p)}`)
  if (!k.trai) {
    // Tên riêng giữ chữ hoa (chủ 28/12: "chó phú quốc" → "chó Phú Quốc").
    // Chỉ hạ chữ đầu khi chữ đầu là tên loại đang hỏi ("Chó Bắc Hà" trong "… là chó"), không đụng "Cần Thơ", "Bắc Kinh".
    const loai1 = String(k.phai || '').replace(/^(?:là|là một)\s+/i, '').split(' ')[0].toLowerCase()
    const thuong1 = (t) => { const w = t.split(' '); return w.length > 1 && /^\p{Lu}/u.test(t) && loai1 && w[0].toLowerCase() === loai1 ? t[0].toLowerCase() + t.slice(1) : t }
    const ten = [...new Set(tim.map((o) => { try { return thuong1(T(o.o) || o.o) } catch { return o.o } }))]
    return { chu: `${hoa(ten.slice(0, 10).join(', '))}${ten.length > 10 ? '…' : ''} ${k.phai}.`, tt: 'tra_cuu', ly_do: ly, khung: true, ds: ten }
  }
  if (tim[0].ke) {
    const o = tim[0]
    return { chu: `Có lẽ ${o.c} (vì ${T(x)} là ${T(o.ke.n)}, mà ${cauCua({ ...o.p, phu: false }, T).toLowerCase()}).`, tt: 'chua_chac', ly_do: ly, khung: true }
  }
  return { chu: tim.slice(0, 5).map((o) => hoa(o.c) + (o.p.tt === 'da_xac_minh' ? '' : ` (${TEN_TT[o.p.tt]})`)).join('. ') + '.', tt: 'tra_cuu', ly_do: ly, khung: true }
}

// "Bạn có biết X không?" với X là một vật: những điều NOVA biết về X (điều của X, rồi các loại con của X).
export function bietVe(D, ten) {
  const K = (x) => (D.khoaCua ? D.khoaCua(x) : khoa(x)), x = K(ten), T = tenOf(D)
  const rank = (p) => (dung(p) ? 0 : 3) + (p.tt === 'da_xac_minh' ? 0 : p.tt === 'chua_chac' ? 1 : 2)
  const cua = D.cua(x).filter((p) => !p.dk?.length).sort((a, b) => rank(a) - rank(b))
  const con = D.toi ? D.toi(x).filter((p) => LA.has(p.qh) && dung(p) && !p.dk?.length) : []
  const cau = [...cua.map((p) => cauCua({ ...p, phu: !dung(p) }, T)), ...con.map((p) => cauCua({ ...p, phu: false }, T))]
  return { x, ten: T(x), n: cau.length, cau: [...new Set(cau)], nguon: [...cua, ...con].map((p) => `• ${cauCua({ ...p, phu: !dung(p) }, T)}: ${nguonChu(p)}`) }
}
