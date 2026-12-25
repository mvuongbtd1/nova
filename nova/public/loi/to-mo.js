// NOVA – sáng tạo và tự khám phá (giai đoạn 4).
// Bộ dò khoảng trống → bộ máy tò mò → bộ sinh câu hỏi / bộ máy kết hợp → không gian ý tưởng → thử nghiệm.
// Mọi ý tưởng là giả thuyết, nằm trong kho riêng 'yt:' mà suy luận không đọc. Chỉ câu chủ trả lời
// hoặc ý tưởng đã được xác nhận mới vào kho thật (ý tưởng xác nhận mang nguồn "NOVA suy ra").
import { kyVong, tuongTu, wTuC } from './chan-tri.js'
import { tv, khoaBoBa, QH_NHIEU } from './kho.js'
import { chung, chungDem, phanThuc } from './suy-luan.js'
import { cauCua, cauHoi, hoa, tenFn } from './ngon-ngu.js'
import { tenGanGiong } from './doan-y.js'

export const GIOI_HAN = { y_tuong: 200, y_moi_ngay: 20, cau_hien: 5, cau_moi_ngay: 5, y_moi_lan: 3, sang_tao_hien: 1, buoc_thu: 500 }
const NGAY = 864e5
const LA = new Set(['là', 'là một'])
const dung = (p) => tv(p).f > 0.5
const ns = (buoc = 300) => ({ buoc, sau: 5, ms: 200, san: 0.2, con: buoc, het: Date.now() + 200, can: false })
const homNay = (t) => Math.floor(t / NGAY)

// ---------- 1. Phát hiện khoảng trống ----------
export function timKhoangTrong(kho) {
  const ra = []
  const lop = new Map() // loại → các con
  for (const p of kho.menhDe()) if (LA.has(p.qh) && dung(p) && !p.dk.length && p.tt !== 'bi_bac_bo') {
    if (!lop.has(p.dt)) lop.set(p.dt, new Set()); lop.get(p.dt).add(p.ct)
  }
  // a. Thiếu thuộc tính (so với ≥ 3 anh em) và c. luật ít ví dụ
  for (const [y, conSet] of lop) {
    const con = [...conSet]
    if (con.length < 2) continue
    const dem = new Map()
    for (const c of con) for (const p of kho.cua(c)) if (p.qh === 'có' && !p.dk.length) {
      if (!dem.has(p.dt)) dem.set(p.dt, { co: [], khong: [] })
      dem.get(p.dt)[dung(p) ? 'co' : 'khong'].push(c)
    }
    for (const [P, o] of dem) {
      if (o.co.length < 3 || o.khong.length) continue
      if (kho.cua(y).some((p) => p.qh === 'có' && p.dt === P && !p.dk.length)) continue
      const thieu = con.filter((c) => !kho.cua(c).some((p) => p.qh === 'có' && p.dt === P && !p.dk.length))
      for (const c of thieu) ra.push({ loai: 'thieu_thuoc_tinh', t: { ct: c, qh: 'có', dt: P }, anh_em: o.co.slice(0, 5), lop: y })
      if (!thieu.length && o.co.length <= 4) ra.push({ loai: 'luat_it_vi_du', t: { ct: y, qh: 'có', dt: P }, vi_du: o.co })
    }
  }
  // b. Không có cha
  const laLop = new Set(lop.keys())
  for (const c of kho.khaiNiem()) {
    const cua = kho.cua(c.k)
    if (!cua.length || laLop.has(c.k)) continue
    if (cua.some((p) => LA.has(p.qh))) continue
    if (!cua.some((p) => p.qh === 'có' || p.qh === 'ở' || p.qh === 'dùng để')) continue
    ra.push({ loai: 'khong_cha', ct: c.k })
  }
  // g. Hai tên có thể chỉ cùng một vật: ≥ 3 điều nói về chúng giống hệt nhau, không điều nào khác.
  const theoDau = new Map(), daCap = new Set()
  for (const c of kho.khaiNiem()) {
    if (laLop.has(c.k)) continue
    const ds = kho.cua(c.k).filter((p) => !p.dk.length && p.tt !== 'bi_bac_bo' && p.qh !== 'giống' && p.qh !== 'trái với')
    if (ds.length < 3) continue
    const dau = ds.map((p) => p.qh + '|' + p.dt + '|' + dung(p)).sort().join('#')
    if (!theoDau.has(dau)) theoDau.set(dau, []); theoDau.get(dau).push(c.k)
  }
  for (const ks of theoDau.values()) {
    if (ks.length !== 2) continue // ba tên trở lên giống hệt nhau thường là anh em cùng loại, không hỏi
    const [a, b] = ks.sort()
    if (kho.cua(a).some((p) => p.dt === b) || kho.cua(b).some((p) => p.dt === a)) continue
    ra.push({ loai: 'trung_ten', a, b })
    daCap.add(a + '|' + b)
  }
  // h. Tên gần giống nhau khi bỏ dấu / gạch nối ("Tokyo" – "Tô-ky-ô"): có thể là một vật viết hai kiểu.
  for (const [a, b] of tenGanGiong(kho)) if (!daCap.has(a + '|' + b)) ra.push({ loai: 'ten_gan', a, b })

  // d. Mâu thuẫn treo
  for (const x of kho.tatCa('cx:')) if (!x.xong) ra.push({ loai: 'mau_thuan_treo', cx: x.id })
  // e. Câu chủ hỏi mà NOVA chưa trả lời được
  for (const q of kho.tatCa('ch:')) if (!q.xong && q.kieu !== 'chua_hieu') ra.push({ loai: 'cau_chua_tra_loi', id: q.id, cau: q.cau })
  // f. Mệnh đề mồ côi (không nối với gì khác)
  for (const p of kho.menhDe()) {
    if (p.tt === 'bi_bac_bo' || p.dk.length) continue
    const n = kho.cua(p.ct).length + kho.toi(p.ct).length + kho.cua(p.dt).length + kho.toi(p.dt).length
    if (n <= 2 && !laLop.has(p.ct)) ra.push({ loai: 'mo_coi', ct: p.ct })
  }
  return ra
}

// ---------- 2. Bộ máy tò mò: điểm = hữu ích × chưa chắc × kiểm chứng được ----------
export function diemToMo(kho, g) {
  const bac = (k) => kho.cua(k).length + kho.toi(k).length
  let huu = 0.5, chua = 1, kiem = 0.8
  if (g.t) {
    const r = chungDem(kho, g.t, ns())
    if (r && r.luat !== 'mau_thuan') chua = 1 - Math.abs(2 * kyVong(r) - 1)
  }
  switch (g.loai) {
    case 'cau_chua_tra_loi': huu = 1; kiem = 0.6; break
    case 'thieu_thuoc_tinh': huu = Math.min(1, 0.4 + 0.1 * g.anh_em.length + 0.02 * bac(g.t.ct)); break
    case 'luat_it_vi_du': huu = Math.min(1, 0.4 + 0.05 * bac(g.t.ct)); break
    case 'khong_cha': huu = Math.min(1, 0.3 + 0.05 * bac(g.ct)); kiem = 0.6; break
    case 'mau_thuan_treo': huu = 0.9; kiem = 0.8; break
    case 'mo_coi': huu = 0.2; kiem = 0.6; break
    case 'trung_ten': huu = 0.5; kiem = 0.9; break
    case 'ten_gan': huu = 0.6; kiem = 0.9; break
  }
  return { huu, chua, kiem, diem: huu * chua * kiem }
}

// ---------- 3. Bộ sinh câu hỏi ----------
export function maKhoangTrong(g) {
  if (g.t) return g.loai + ':' + [g.t.ct, g.t.qh, g.t.dt].join('|')
  if (g.loai === 'trung_ten' || g.loai === 'ten_gan') return g.loai + ':' + g.a + '|' + g.b
  return g.loai + ':' + (g.ct || g.cx || g.id)
}
export function sinhCauHoi(kho, g) {
  const T = tenFn(kho)
  switch (g.loai) {
    case 'thieu_thuoc_tinh': case 'luat_it_vi_du':
      return { kieu: 'co_khong', cau: cauHoi(g.t, T), t: g.t }
    case 'khong_cha': return { kieu: 'go', cau: `${hoa(T(g.ct))} là một loại gì?`, mau: `${hoa(T(g.ct))} là …`, ct: g.ct }
    case 'mo_coi': return { kieu: 'go', cau: `${hoa(T(g.ct))} là gì?`, mau: `${hoa(T(g.ct))} là …`, ct: g.ct }
    case 'mau_thuan_treo': {
      const x = kho.lay('cx:' + g.cx); const a = kho.md(x.a), b = kho.md(x.b)
      const c = (p) => cauCua({ ...p, phu: !dung(p) }, T)
      return { kieu: 'chon', cau: `Hai nguồn nói khác nhau. Bên nào đúng?`, cx: g.cx, a: { id: a.id, chu: c(a) }, b: { id: b.id, chu: c(b) } }
    }
    case 'trung_ten': case 'ten_gan': return { kieu: 'gop', cau: `${hoa(T(g.a))} và ${T(g.b)} có phải là một không?`, a: g.a, b: g.b }
    case 'cau_chua_tra_loi': return { kieu: 'go', cau: `Bạn đã hỏi: “${g.cau}”. Bạn có biết câu trả lời không?`, mau: 'Gõ một câu theo mẫu dạy', ch: g.id }
  }
  return null
}

// Chạy bộ dò + sinh câu hỏi, đưa vào mục "NOVA đang thắc mắc" (giới hạn số câu mới mỗi ngày).
export function capNhatThacMac(kho) {
  const bay = kho.gio()
  const homnay = homNay(bay)
  let moi = kho.tatCa('tm:').filter((q) => homNay(q.tao) === homnay).length
  const ds = timKhoangTrong(kho).map((g) => ({ g, ...diemToMo(kho, g), ma: maKhoangTrong(g) }))
    .filter((x) => x.diem > 0.05).sort((a, b) => b.diem - a.diem)
  const tao = [], daHoiP = new Set()
  kho.giaoDich('tò mò: thắc mắc mới', () => {
    for (const x of ds) {
      if (moi >= GIOI_HAN.cau_moi_ngay) break
      const id = 'q' + bamNgan(x.ma)
      const cu = kho.lay('tm:' + id)
      // Mỗi lượt chỉ một câu cho mỗi tính chất (đỡ hỏi dồn "chó / mèo / voi có ăn cỏ không?").
      if (x.g.loai === 'thieu_thuoc_tinh' && (!cu || cu.tt === 'cho')) { if (daHoiP.has(x.g.t.dt)) continue; daHoiP.add(x.g.t.dt) }
      if (cu) {
        // Câu đã có: chỉ cập nhật điểm. Câu bị bỏ qua thì xét hạn 30 ngày.
        if (cu.tt === 'bo_qua' && cu.han && bay >= cu.han && cu.lan_bo < 2) kho.dat('tm:' + id, { ...cu, tt: 'cho', diem: x.diem }, 'tò mò', 'hết hạn bỏ qua')
        continue
      }
      const q = sinhCauHoi(kho, x.g); if (!q) continue
      kho.dat('tm:' + id, { id, ...q, loai: x.g.loai, ma: x.ma, diem: x.diem, chi_tiet: { huu: x.huu, chua: x.chua, kiem: x.kiem }, tt: 'cho', lan_bo: 0, tao: bay, sang_tao: false }, 'tò mò', x.g.loai)
      tao.push(id); moi++
    }
    // Câu hỏi không còn là khoảng trống (đã có câu trả lời) thì tự đóng.
    const con = new Set(ds.map((x) => 'q' + bamNgan(x.ma)))
    for (const q of kho.tatCa('tm:')) if (q.tt === 'cho' && !q.sang_tao && !q.y_tuong && !q.tu_hoc && !con.has(q.id)) kho.dat('tm:' + q.id, { ...q, tt: 'tu_dong' }, 'tò mò', 'không còn là khoảng trống')
  })
  return tao
}
export function bamNgan(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0 } return h.toString(36) }

// Danh sách đang hiện: tối đa 5 câu, câu lấp khoảng trống xếp trước, ý tưởng sáng tạo tối đa 1 chỗ.
export function thacMacDangHien(kho) {
  const cho = kho.tatCa('tm:').filter((q) => q.tt === 'cho')
  const thuong = cho.filter((q) => !q.sang_tao).sort((a, b) => b.diem - a.diem)
  const sang = cho.filter((q) => q.sang_tao).sort((a, b) => b.diem - a.diem).slice(0, GIOI_HAN.sang_tao_hien)
  return thuong.slice(0, GIOI_HAN.cau_hien - sang.length).concat(sang).slice(0, GIOI_HAN.cau_hien)
}

// Chủ trả lời một câu trong "NOVA đang thắc mắc".
// tl: 'co' | 'khong' | 'khong_biet' | 'bo_qua' | 'hay' | { chon: id } | { cau: pt } (pt = câu dạy đã phân tích)
export function traLoiThacMac(kho, id, tl) {
  const q = kho.lay('tm:' + id); if (!q || q.tt !== 'cho') return null
  return kho.giaoDich('trả lời thắc mắc', () => {
    let ket = null
    if (tl === 'bo_qua') {
      const lan = (q.lan_bo || 0) + 1
      kho.dat('tm:' + id, { ...q, tt: lan >= 2 ? 'bo_han' : 'bo_qua', lan_bo: lan, han: kho.gio() + 30 * NGAY }, 'thắc mắc', 'bỏ qua', 'chu')
      if (q.y_tuong) danhDauY(kho, q.y_tuong, lan >= 2 ? 'bo_qua' : null, 'chủ bỏ qua')
      return { ket: 'bo_qua' }
    }
    if (tl === 'khong_biet') {
      kho.dat('tm:' + id, { ...q, tt: 'bo_qua', lan_bo: q.lan_bo || 0, han: kho.gio() + 30 * NGAY, diem: q.diem * 0.5 }, 'thắc mắc', 'chủ không biết', 'chu')
      return { ket: 'khong_biet' }
    }
    if (q.kieu === 'co_khong' && (tl === 'co' || tl === 'khong')) {
      ket = kho.day({ ct: kho.ten(q.t.ct), qh: q.t.qh, dt: kho.ten(q.t.dt), phu: tl === 'khong' }, { k: 'chu', cau: q.cau }, { cau: q.cau + ' → ' + (tl === 'co' ? 'Có' : 'Không') })
      if (q.y_tuong) ketQuaY(kho, q.y_tuong, tl === 'co' ? 'xac_nhan' : 'bi_bac', 'chủ trả lời ' + (tl === 'co' ? 'Có' : 'Không'))
    } else if (q.kieu === 'gop' && (tl === 'co' || tl === 'khong')) {
      // Có: tên ít dùng hơn thành tên khác của tên kia. Không: nhớ câu trả lời, không hỏi lại.
      if (tl === 'co') {
        const bac = (k) => kho.cua(k).length + kho.toi(k).length
        const [chinh, phu] = bac(q.a) >= bac(q.b) ? [q.a, q.b] : [q.b, q.a]
        ket = kho.tenKhac(kho.ten(chinh), kho.ten(phu))
      } else ket = { ket: 'khac_nhau' }
    } else if (q.kieu === 'chon' && tl && tl.chon) {
      kho.chonBen(q.cx, tl.chon); ket = { ket: 'chon' }
    } else if (q.kieu === 'go' && tl && tl.cau) {
      const pt = tl.cau
      ket = kho.day(pt.ve, { k: 'chu', cau: pt.cau }, { cau: pt.cau, dk: pt.dk, tg: pt.tg, loai: pt.loai })
      if (q.ch) { const c = kho.lay('ch:' + q.ch); if (c) kho.dat('ch:' + q.ch, { ...c, xong: true }, 'câu chưa trả lời', 'chủ đã dạy', 'chu') }
    } else if (q.sang_tao && tl === 'hay') {
      if (q.y_tuong) ketQuaY(kho, q.y_tuong, 'xac_nhan', 'chủ thấy hay')
      ket = { ket: 'hay' }
    } else return null
    kho.dat('tm:' + id, { ...q, tt: 'da_tra_loi', tra_loi: typeof tl === 'string' ? tl : 'go' }, 'thắc mắc', 'đã trả lời', 'chu')
    return ket
  })
}

// Ghi lại câu chủ hỏi mà NOVA chưa trả lời được (để bộ tò mò ưu tiên).
// kieu 'chua_hieu': câu NOVA không hiểu (gửi thầy để thầy dạy khuôn hỏi), không hiện ở tab Thắc mắc.
export function ghiCauChuaBiet(kho, cau, kieu) {
  const id = 'c' + bamNgan(cau)
  if (kho.lay('ch:' + id)) return false
  kho.dat('ch:' + id, { id, cau, xong: false, tao: kho.gio(), ...(kieu ? { kieu } : {}) }, 'câu chưa trả lời', cau)
  return true
}
// Chủ bấm Sai / Không phải (chủ 22/12): gửi lại câu cho thầy dạy cách hiểu, kể cả câu đã gửi hay đã học trước đó.
export function guiLaiThay(kho, cau) {
  const id = 'c' + bamNgan(cau), cu = kho.lay('ch:' + id)
  kho.dat('ch:' + id, { ...(cu || { id, cau, tao: kho.gio() }), xong: false, gui: false, kieu: 'chua_hieu', sai: (cu?.sai || 0) + 1 }, 'chủ bấm sai', cau, 'chu')
}

// ---------- 4. Bộ máy kết hợp: tạo ý tưởng ----------
// Loại suy cấu trúc (theo đặc điểm và theo quan hệ), chuyển phương pháp (thử được), pha trộn, tách rồi ghép, đảo ngược.
export const PHEP = ['loai_suy', 'loai_suy_qh', 'chuyen_pp', 'pha_tron', 'tach_ghep', 'dao_nguoc']
export const TEN_PHEP = { loai_suy: 'loại suy cấu trúc', loai_suy_qh: 'loại suy quan hệ', chuyen_pp: 'chuyển phương pháp', pha_tron: 'pha trộn khái niệm', tach_ghep: 'tách rồi ghép lại', dao_nguoc: 'đảo ngược', quy_nap: 'quy nạp' }

function dacDiem(kho, k) {
  return kho.cua(k).filter((p) => !p.dk.length && dung(p) && (p.qh === 'có' || LA.has(p.qh) || p.qh === 'ở'))
}
// Mỗi lần chỉ xét tối đa `han` cặp, bắt đầu từ một chỗ ngẫu nhiên (để chạy ngầm không quá lát 50 ms).
export function loaiSuy(kho, han = 1500) {
  const ds = kho.khaiNiem().map((c) => ({ k: c.k, dd: dacDiem(kho, c.k) })).filter((x) => x.dd.length >= 2)
  const ra = [], n = ds.length
  if (n < 2) return ra
  const tong = n * (n - 1), dau = tong > han ? Math.floor(Math.random() * tong) : 0
  for (let s = 0; s < Math.min(tong, han); s++) {
    const v = (dau + s) % tong, i = Math.floor(v / (n - 1)), j0 = v % (n - 1), j = j0 >= i ? j0 + 1 : j0
    const A = ds[i], B = ds[j]
    const kb = new Set(B.dd.map((p) => p.qh + '|' + p.dt))
    const chung_ = A.dd.filter((p) => kb.has(p.qh + '|' + p.dt))
    if (chung_.filter((p) => p.qh === 'có').length < 2) continue
    const hop = new Set([...A.dd, ...B.dd].map((p) => p.qh + '|' + p.dt)).size
    const giong = { f: chung_.length / hop, c: chung_.length / (chung_.length + 1) }
    for (const p of A.dd) {
      if (p.qh !== 'có' || kb.has('có|' + p.dt) || p.dt === B.k) continue
      if (kho.cua(B.k).some((q) => q.qh === 'có' && q.dt === p.dt)) continue
      const tvv = tuongTu(giong, tv(p))
      if (tvv.c < 0.15) continue
      ra.push({ phep: 'loai_suy', t: { ct: B.k, qh: 'có', dt: p.dt }, tu: [...chung_.map((x) => x.id), p.id], tv: tvv, ghi: { giong_voi: A.k, chung: chung_.length } })
    }
  }
  return ra
}
// Loại suy quan hệ: "Thủ đô của Việt Nam là Hà Nội" đi kèm "Hà Nội ở Việt Nam", và cặp Nhật Bản / Tô-ky-ô cũng thế,
// thì cặp Pháp / Pa-ri có lẽ cũng thế: "Pa-ri ở Pháp". Cần ≥ 2 cặp mẫu; cặp mới phải cùng loại với cặp mẫu.
const QH_BO = new Set(['là', 'là một', 'có', 'giống', 'trái với'])
export function loaiSuyQuanHe(kho, han = 20) {
  const cap = new Map() // 'u→v' → { u, v, nhan: Map(nhãn → mệnh đề) }
  const lay = (u, v) => { const k = u + '\u0001' + v; if (!cap.has(k)) cap.set(k, { u, v, nhan: new Map() }); return cap.get(k) }
  for (const p of kho.menhDe()) {
    if (p.dk.length || !dung(p) || p.tt === 'bi_bac_bo' || QH_BO.has(p.qh)) continue
    lay(p.ct, p.dt).nhan.set(p.qh, p); lay(p.dt, p.ct).nhan.set('^' + p.qh, p)
  }
  const ho = new Map() // 'R→S' → [cặp mẫu]
  const coR = new Map() // R → [cặp]
  for (const c of cap.values()) for (const R of c.nhan.keys()) {
    if (!coR.has(R)) coR.set(R, []); coR.get(R).push(c)
    for (const S of c.nhan.keys()) if (S !== R && R.replace('^', '') !== S.replace('^', '')) {
      const k = R + '\u0001' + S; if (!ho.has(k)) ho.set(k, []); ho.get(k).push(c)
    }
  }
  const lop = (k) => new Set(kho.cua(k).filter((p) => LA.has(p.qh) && dung(p) && !p.dk.length).map((p) => p.dt))
  // Hợp loại: không bên nào khác loại mẫu, và ít nhất một bên trùng loại mẫu.
  const hopLoai = (x, mau) => { const a = lop(x); if (!a.size) return 0; const b = new Set(mau.flatMap((m) => [...lop(m)])); if (!b.size) return 0; return [...a].some((t) => b.has(t)) ? 1 : -1 }
  const ra = [], daCo = new Set()
  for (const [k, mau] of ho) {
    if (mau.length < 2) continue
    const [R, S] = k.split('\u0001')
    const qh = S.replace('^', ''), nguoc = S.startsWith('^')
    for (const c of tron([...coR.get(R)])) {
      if (ra.length >= han) return ra
      if (c.nhan.has(S)) continue
      const hu = hopLoai(c.u, mau.map((m) => m.u)), hv = hopLoai(c.v, mau.map((m) => m.v))
      if (hu < 0 || hv < 0 || hu + hv < 1) continue
      const t = nguoc ? { ct: c.v, qh, dt: c.u } : { ct: c.u, qh, dt: c.v }
      if (kho.cua(t.ct).some((p) => p.qh === qh && p.dt === t.dt && !p.dk.length)) continue
      // Quan hệ một giá trị (thủ đô, màu …) đã có giá trị khác thì thôi.
      if (!QH_NHIEU.has(qh) && kho.cua(t.ct).some((p) => p.qh === qh && dung(p) && !p.dk.length)) continue
      const ma = t.ct + '|' + qh + '|' + t.dt; if (daCo.has(ma)) continue; daCo.add(ma)
      const s = mau.length, tvv = { f: 1, c: (s / (s + 1)) * 0.6 }
      ra.push({ phep: 'loai_suy_qh', t, tu: [...mau.flatMap((m) => [m.nhan.get(R).id, m.nhan.get(S).id]), c.nhan.get(R).id], tv: tvv,
        ghi: { neu: R, thi: S, mau: mau.slice(0, 3).map((m) => [m.u, m.v]) } })
    }
  }
  return ra
}
// Chuyển phương pháp: Z có "cách V", X cùng loại với Z (hoặc giống Z) mà chưa có cách nào cho V → ý tưởng, hỏi chủ.
export function chuyenPhuongPhap(kho, han = 10) {
  const ra = []
  for (const p of tron(kho.menhDe().filter((q) => q.qh.startsWith('cách ') && dung(q) && !q.dk.length && q.tt !== 'bi_bac_bo'))) {
    const z = p.ct, cha = kho.cua(z).filter((q) => LA.has(q.qh) && dung(q) && !q.dk.length).map((q) => q.dt)
    const ban = new Map()
    for (const c of cha) for (const q of kho.toi(c)) if (LA.has(q.qh) && dung(q) && q.ct !== z) ban.set(q.ct, q)
    for (const g of kho.cua(z).concat(kho.toi(z))) if (g.qh === 'giống' && dung(g)) ban.set(g.ct === z ? g.dt : g.ct, g)
    const ung = []
    for (const [x, g] of ban) {
      if (kho.cua(x).some((q) => q.qh === p.qh && !q.dk.length)) continue
      // Loại cha của X đã có cách này thì không cần ý tưởng: lúc hỏi tự mượn (kế thừa).
      if (kho.cua(x).some((q) => LA.has(q.qh) && dung(q) && kho.cua(q.dt).some((r) => r.qh === p.qh))) continue
      const kd = new Set(dacDiem(kho, z).map((q) => q.qh + '|' + q.dt)), dx = dacDiem(kho, x)
      const chung_ = dx.filter((q) => kd.has(q.qh + '|' + q.dt)).length
      const tl = chung_ / Math.max(1, new Set([...kd, ...dx.map((q) => q.qh + '|' + q.dt)]).size)
      ung.push({ x, g, tl })
    }
    // Mỗi phương pháp chỉ đề xuất cho 2 vật giống nhất, đỡ hỏi dồn.
    for (const { x, g, tl } of ung.sort((a, b) => b.tl - a.tl).slice(0, 2)) {
      if (ra.length >= han) return ra
      ra.push({ phep: 'chuyen_pp', t: { ct: x, qh: p.qh, dt: p.dt }, tu: [p.id, g.id], tv: tuongTu({ f: Math.max(0.5, tl), c: 0.5 }, tv(p)), ghi: { tu: z } })
    }
  }
  return ra
}
const tron = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
// Chỉ pha trộn / tách ghép đồ vật: có "dùng để", và không phải bộ phận của vật khác.
const laDoVat = (kho, k) => kho.cua(k).some((p) => p.qh === 'dùng để' && dung(p)) && !kho.toi(k).some((p) => p.qh === 'có bộ phận')
function phaTron(kho) {
  const dungDe = tron(kho.menhDe().filter((p) => p.qh === 'dùng để' && dung(p) && !p.dk.length && laDoVat(kho, p.ct)))
  const ra = []
  for (let i = 0; i < dungDe.length && ra.length < 5; i++) for (let j = i + 1; j < dungDe.length && ra.length < 5; j++) {
    const a = dungDe[i], b = dungDe[j]
    if (a.ct === b.ct || a.dt === b.dt) continue
    ra.push({ phep: 'pha_tron', mo_ta: `Một vật vừa là ${kho.ten(a.ct)} vừa là ${kho.ten(b.ct)}: dùng để ${kho.ten(a.dt)} và ${kho.ten(b.dt)}.`, tu: [a.id, b.id], tv: { f: 1, c: 0.1 } })
  }
  return ra
}
function tachGhep(kho) {
  const bp = tron(kho.menhDe().filter((p) => p.qh === 'có bộ phận' && dung(p) && !p.dk.length && laDoVat(kho, p.ct)))
  const ra = []
  for (const a of bp) for (const b of bp) {
    if (ra.length >= 5) return ra
    if (a.ct === b.ct || a.dt === b.dt) continue
    if (bp.some((x) => x.ct === a.ct && x.dt === b.dt)) continue
    ra.push({ phep: 'tach_ghep', mo_ta: `${hoa(kho.ten(a.ct))} có ${kho.ten(b.dt)} (của ${kho.ten(b.ct)}) thay cho ${kho.ten(a.dt)}.`, tu: [a.id, b.id], tv: { f: 1, c: 0.1 } })
  }
  return ra
}
function daoNguoc(kho) {
  const ra = []
  for (const r of kho.quyLuat()) {
    if (ra.length >= 3) break
    const d = r.dk[0]
    const kqua = phanThuc(kho, { ct: d.ct, qh: d.qh, dt: d.dt, phu: !d.phu }, ns(200))
    if (kqua && !/chưa suy ra/.test(kqua.chu)) ra.push({ phep: 'dao_nguoc', mo_ta: kqua.chu, tu: [r.id], tv: { f: 1, c: 0.1 } })
  }
  return ra
}

// Không gian ý tưởng: thêm ý mới (lọc trùng, giới hạn số lượng), trạng thái moi.
export function ketHop(kho, { phep } = {}) {
  const bay = kho.gio()
  const yt = kho.tatCa('yt:')
  if (yt.filter((y) => homNay(y.tao) === homNay(bay)).length >= GIOI_HAN.y_moi_ngay) return []
  const kn = (p) => kho.lay('ki:' + p) || { lan: 0, dung: 0, sai: 0 }
  // Phép hay sai (> 80% bị bác sau ≥ 10 lần) chỉ chạy 1/4 số lần.
  const chay = (p) => { const k = kn(p); return !(k.lan >= 10 && k.sai / k.lan > 0.8) || Math.random() < 0.25 }
  const ung = []
  for (const p of phep ? [phep] : PHEP) {
    if (!chay(p)) continue
    if (p === 'loai_suy') ung.push(...loaiSuy(kho))
    if (p === 'loai_suy_qh') ung.push(...loaiSuyQuanHe(kho))
    if (p === 'chuyen_pp') ung.push(...chuyenPhuongPhap(kho))
    if (p === 'pha_tron') ung.push(...phaTron(kho))
    if (p === 'tach_ghep') ung.push(...tachGhep(kho))
    if (p === 'dao_nguoc') ung.push(...daoNguoc(kho))
  }
  const daCo = new Set(yt.map((y) => y.ma))
  const moi = []
  kho.giaoDich('kết hợp: ý tưởng mới', () => {
    for (const u of ung.sort((a, b) => b.tv.c - a.tv.c)) {
      if (moi.length >= GIOI_HAN.y_moi_lan) break
      const ma = u.t ? 't:' + khoaBoBa({ ...u.t, tg: null, dk: [] }) : 'm:' + u.mo_ta
      if (daCo.has(ma)) continue
      if (u.t && kho.cua(u.t.ct).some((p) => p.qh === u.t.qh && p.dt === u.t.dt && !p.dk.length)) continue
      // Ý tưởng trái thẳng với mệnh đề đã xác minh (c ≥ 0,8) bị loại ngay (trừ đảo ngược, vốn chỉ trong hộp cát).
      if (u.t && trungVoiXacMinh(kho, u.t)) continue
      const id = 'y' + kho.tiep()
      const huu = u.t ? Math.min(1, 0.3 + 0.05 * (kho.cua(u.t.ct).length + kho.toi(u.t.ct).length)) : 0.3
      const kiem = u.t ? 0.8 : 0.5
      const y = { id, ma, phep: u.phep, t: u.t || null, mo_ta: u.mo_ta || null, tu: u.tu, f: u.tv.f, c: u.tv.c,
        diem: { moi: 1, huu, kiem }, tt: 'moi', tao: bay, cham: bay, ghi: u.ghi || null, lich_su: [{ luc: bay, tt: 'moi' }] }
      kho.dat('yt:' + id, y, 'ý tưởng mới', TEN_PHEP[u.phep])
      daCo.add(ma); moi.push(id)
      if (!u.t) {
        // Ý sáng tạo không thử được bằng kho: chỉ đưa cho chủ xem (chiếm tối đa 1 chỗ).
        const qid = 'q' + bamNgan('yt:' + id)
        kho.dat('tm:' + qid, { id: qid, kieu: 'sang_tao', cau: u.mo_ta, sang_tao: true, y_tuong: id, loai: 'y_tuong', diem: huu * kiem, tt: 'cho', lan_bo: 0, tao: bay }, 'tò mò', 'ý sáng tạo')
      }
    }
    donKhoYTuong(kho)
  })
  return moi
}
function trungVoiXacMinh(kho, t) {
  return kho.cua(t.ct).some((p) => p.qh === t.qh && p.dt === t.dt && !p.dk.length && !dung(p) && tv(p).c >= 0.8)
}

// Giới hạn kho ý tưởng: tối đa 200, phai điểm 0,9 mỗi ngày, xóa ý bỏ qua sau 90 ngày.
export function diemHienTai(kho, y) {
  const ngay = Math.max(0, (kho.gio() - y.cham) / NGAY)
  return y.diem.moi * y.diem.huu * y.diem.kiem * Math.pow(0.9, ngay)
}
export function donKhoYTuong(kho) {
  const bay = kho.gio()
  let ds = kho.tatCa('yt:')
  for (const y of ds) {
    if (y.tt === 'moi' && diemHienTai(kho, y) < 0.05) danhDauY(kho, y.id, 'bo_qua', 'lâu không ai quan tâm')
    if (y.tt === 'bo_qua' && bay - y.cham > 90 * NGAY) kho.dat('yt:' + y.id, null, 'xóa ý tưởng', 'bỏ qua quá 90 ngày')
  }
  ds = kho.tatCa('yt:')
  if (ds.length <= GIOI_HAN.y_tuong) return
  const thua = ds.filter((y) => y.tt === 'bo_qua').sort((a, b) => a.cham - b.cham)
    .concat(ds.filter((y) => y.tt === 'moi').sort((a, b) => diemHienTai(kho, a) - diemHienTai(kho, b)))
  for (const y of thua.slice(0, ds.length - GIOI_HAN.y_tuong)) kho.dat('yt:' + y.id, null, 'xóa ý tưởng', 'kho ý tưởng đầy')
}
function danhDauY(kho, id, tt, ly) {
  const y = kho.lay('yt:' + id); if (!y || !tt) return
  kho.dat('yt:' + id, { ...y, tt, cham: kho.gio(), lich_su: [...y.lich_su, { luc: kho.gio(), tt, ly }] }, 'ý tưởng: ' + tt, ly)
}
// Kết quả thử: ghi trạng thái, ghi kinh nghiệm theo phép; xác nhận thì vào kho thật (nguồn NOVA, giả thuyết).
function ketQuaY(kho, id, tt, ly, tvv) {
  const y = kho.lay('yt:' + id); if (!y || y.tt === 'xac_nhan' || y.tt === 'bi_bac') return
  danhDauY(kho, id, tt, ly)
  const k = kho.lay('ki:' + y.phep) || { phep: y.phep, lan: 0, dung: 0, sai: 0 }
  kho.dat('ki:' + y.phep, { ...k, lan: k.lan + 1, dung: k.dung + (tt === 'xac_nhan' ? 1 : 0), sai: k.sai + (tt === 'bi_bac' ? 1 : 0) }, 'kinh nghiệm', y.phep + ': ' + tt)
  if (tt === 'xac_nhan' && y.t && tvv) {
    const w = wTuC(Math.min(tvv.c, 0.79))
    kho.day({ ct: kho.ten(y.t.ct), qh: y.t.qh, dt: kho.ten(y.t.dt) }, { k: 'nova', ten: TEN_PHEP[y.phep], tu: y.tu, w }, { cau: 'NOVA suy ra (' + TEN_PHEP[y.phep] + ')', loai: 'khai_niem' })
  }
}

// ---------- 5. Thử nghiệm ý tưởng: 4 cách, rẻ trước ----------
// 1 đối chiếu kho, 2 dự đoán hệ quả, 3 hỏi chủ, 4 chờ bằng chứng.
export function thuNghiem(kho, id) {
  const y = kho.lay('yt:' + id)
  if (!y || !y.t || (y.tt !== 'moi' && y.tt !== 'dang_thu')) return null
  return kho.giaoDich('thử ý tưởng', () => {
    const t = y.t
    // 1. Đối chiếu: giả sử ý tưởng đúng trong hộp cát, xem có trái với điều đã biết chắc không.
    const r = chung(kho, t, ns(GIOI_HAN.buoc_thu))
    if (r && r.luat !== 'mau_thuan' && kyVong(r) <= 0.4 && r.c >= 0.5) { ketQuaY(kho, id, 'bi_bac', 'trái với điều mình biết'); return 'bi_bac' }
    // 2. Dự đoán hệ quả: các con của chủ thể (nguồn độc lập với gốc của ý tưởng).
    const goc = new Set(y.tu)
    let ung = 0, chong = 0
    for (const m of kho.toi(t.ct).filter((p) => LA.has(p.qh) && dung(p))) {
      for (const p of kho.cua(m.ct)) {
        if (p.qh !== t.qh || p.dt !== t.dt || p.dk.length || goc.has(p.id)) continue
        dung(p) ? ung++ : chong++
      }
    }
    if (chong) { ketQuaY(kho, id, 'bi_bac', `hệ quả sai ở ${chong} trường hợp`); return 'bi_bac' }
    if (ung) {
      const w = wTuC(y.c) + ung * 0.5
      ketQuaY(kho, id, 'xac_nhan', `hệ quả khớp ${ung} trường hợp`, { f: y.f, c: w / (w + 1) }); return 'xac_nhan'
    }
    // 3. Hỏi chủ (câu có/không), rồi 4. chờ bằng chứng.
    if (y.tt === 'moi') {
      const qid = 'q' + bamNgan('yt:' + id)
      const trung = kho.tatCa('tm:').find((q) => q.tt === 'cho' && q.t && khoaBoBa({ ...q.t, tg: null, dk: [] }) === khoaBoBa({ ...t, tg: null, dk: [] }))
      if (trung) kho.dat('tm:' + trung.id, { ...trung, y_tuong: id }, 'tò mò', 'gắn ý tưởng vào câu hỏi có sẵn')
      else if (!kho.lay('tm:' + qid)) {
        const huu = y.diem.huu
        kho.dat('tm:' + qid, { id: qid, kieu: 'co_khong', cau: cauHoi(t, tenFn(kho)), t, y_tuong: id, loai: 'y_tuong', diem: huu * 0.8, tt: 'cho', lan_bo: 0, tao: kho.gio(), sang_tao: false }, 'tò mò', 'hỏi để thử ý tưởng')
      }
      danhDauY(kho, id, 'dang_thu', 'chờ chủ trả lời hoặc bằng chứng mới')
    }
    return 'cho'
  })
}

// Một nhịp chạy ngầm: dò khoảng trống, kết hợp, thử 1 ý tưởng, dọn kho. Mỗi bước có ngân sách riêng.
export function nhip(kho, buoc) {
  const n = buoc % 3
  if (n === 0) return { viec: 'thac_mac', ket: capNhatThacMac(kho) }
  if (n === 1) return { viec: 'ket_hop', ket: ketHop(kho) }
  const y = kho.tatCa('yt:').filter((x) => x.t && (x.tt === 'moi' || x.tt === 'dang_thu')).sort((a, b) => diemHienTai(kho, b) - diemHienTai(kho, a))[0]
  return { viec: 'thu_nghiem', ket: y ? thuNghiem(kho, y.id) : null }
}
