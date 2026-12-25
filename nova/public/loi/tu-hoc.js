// NOVA – tự học lúc rảnh (chủ 25/12 "tự học quá ít" → "A + B"). Chạy trong nhịp ngầm (API.nhip).
// A. tuSuy: kế thừa từ loài cha ĐÃ XÁC MINH rồi ghi lại (nguồn 'suy' – "NOVA tự suy ra"): cá chép là cá, cá có vây → cá chép có vây.
//    Điều tự suy có bằng chứng nhẹ (kho.nhe) nên KHÔNG làm tiền đề suy tiếp (không lan sai); có ngoại lệ / số khác thì không suy.
// B. tuHoiThay: tìm con vật / đồ vật còn thiếu điều quan trọng (ăn gì, sống ở đâu, dùng để làm gì), kèm câu NOVA đoán (doan-kt),
//    rồi đưa vào hàng câu hỏi gửi thầy (thắc mắc 'tm:' kiểu 'go'); thầy trả lời → học như bài thường.
import { tv, nhe } from './kho.js'
import { doanKT } from './doan-kt.js'
import { bamNgan } from './to-mo.js'

const dung = (p) => p && p.tt !== 'bi_bac_bo' && !p.dk?.length && tv(p).f > 0.5
const LA = new Set(['là', 'là một'])
const NGAY = 86400000
const hom = (kho) => new Date(kho.gio()).toISOString().slice(0, 10)
const SO = /^(\d+) (.+)$/

function hanNgay(kho, ten, toiDa) {
  const o = kho.cauHinh(ten, null), h = hom(kho)
  const n = o && o.ngay === h ? o.n : 0
  return { con: Math.max(0, toiDa - n), ghi: (them) => them && kho.dat('ch_hinh:' + ten, { ngay: h, n: n + them }, 'cấu hình', ten, 'nova') }
}

let troSuy = -1
// A. Mỗi lần xét tối đa `xet` khái niệm (vòng tròn qua con trỏ), ghi tối đa `han` điều; mỗi ngày tối đa 400 điều.
export function tuSuy(kho, { xet = 60, han = 30, ngay = 400 } = {}) {
  const hn = hanNgay(kho, 'tu_suy_ngay', ngay)
  if (!hn.con) return 0
  const ds = kho.khaiNiem().map((c) => c.k)
  if (!ds.length) return 0
  // Con trỏ giữ trong bộ nhớ (không ghi sổ mỗi nhịp); mở lại thì bắt đầu chỗ ngẫu nhiên.
  if (troSuy < 0) troSuy = Math.floor(Math.random() * ds.length)
  let tro = troSuy % ds.length, ghi = 0
  const T = (x) => kho.ten(x)
  const viec = []
  for (let i = 0; i < xet && viec.length < Math.min(han, hn.con); i++, tro = (tro + 1) % ds.length) {
    const k = ds[tro], cua = kho.cua(k)
    const cha = cua.filter((p) => LA.has(p.qh) && dung(p) && !nhe(p)).map((p) => p.dt)
    if (!cha.length) continue
    const da = new Set(cua.filter((p) => p.tt !== 'bi_bac_bo').map((p) => p.qh + '|' + p.dt))
    const donVi = new Set(cua.filter((p) => p.qh === 'có').map((p) => (T(p.dt).match(SO) || [])[2] || T(p.dt)))
    for (const c of cha) for (const q of kho.cua(c)) {
      if (q.qh !== 'có' || !dung(q) || nhe(q) || q.tt !== 'da_xac_minh' || da.has('có|' + q.dt)) continue
      const d = T(q.dt), m = d.match(SO)
      if (m && donVi.has(m[2])) continue // "cá voi có 4 chân"? đã nói khác về chân thì thôi
      // Loài cha khác nói ngược lại → ngoại lệ, không suy.
      if (cha.some((c2) => c2 !== c && kho.cua(c2).some((r) => r.qh === 'có' && r.dt === q.dt && !dung(r) && r.tt !== 'bi_bac_bo'))) continue
      da.add('có|' + q.dt)
      const xp = !!kho.S.get('kn:' + q.dt)?.viNgu
      viec.push({ ct: T(k), dt: d, xp, ly: `${T(k)} là ${T(c)}, mà ${T(c)} ${xp ? '' : 'có '}${d}` })
      if (viec.length >= Math.min(han, hn.con)) break
    }
  }
  troSuy = tro
  if (!viec.length) return 0
  kho.giaoDich(`NOVA tự suy ra ${viec.length} điều`, () => {
    for (const v of viec) { const r = kho.day({ ct: v.ct, qh: 'có', dt: v.dt, xp: v.xp }, { k: 'suy', cau: v.ly }, { cau: v.ly }); if (r?.ket === 'moi') ghi++ }
  })
  hn.ghi(ghi)
  return ghi
}

// B. Câu hỏi tự tìm gửi thầy: mỗi lần tối đa `han`, mỗi ngày tối đa 40, đang chờ tối đa 30.
const CAN = [
  { loai: /^(?:động vật|thú|chim|cá|côn trùng|bò sát|lưỡng cư|gia súc|gia cầm)$/, qh: 'thức ăn', hoi: (x) => `${x} ăn gì?` },
  { loai: /^(?:động vật|thú|chim|cá|côn trùng|bò sát|lưỡng cư|gia súc|gia cầm)$/, qh: 'ở', hoi: (x) => `${x} sống ở đâu?` },
  { loai: /^(?:đồ vật|dụng cụ|đồ dùng|máy|phương tiện|thiết bị|công cụ|nhạc cụ|đồ chơi)$/, qh: 'dùng để', hoi: (x) => `${x} dùng để làm gì?` },
]
export function tuHoiThay(kho, { han = 5, ngay = 40, cho = 30 } = {}) {
  const dangCho = kho.tatCa('tm:').filter((q) => q.tt === 'cho' && q.tu_hoc).length
  const hn = hanNgay(kho, 'tu_hoi_ngay', ngay)
  const so = Math.min(han, hn.con, cho - dangCho)
  if (so <= 0) return 0
  const T = (x) => kho.ten(x), viec = []
  // Ưu tiên thứ đã biết nhiều (quan trọng) mà còn thiếu.
  const ds = kho.khaiNiem().map((c) => c.k).map((k) => ({ k, cua: kho.cua(k) })).filter((o) => o.cua.length >= 3).sort((a, b) => b.cua.length - a.cua.length)
  for (const { k, cua } of ds) {
    if (viec.length >= so) break
    const loai = cua.filter((p) => LA.has(p.qh) && dung(p)).map((p) => T(p.dt))
    for (const c of CAN) {
      if (!loai.some((l) => c.loai.test(l)) || cua.some((p) => p.qh === c.qh && p.tt !== 'bi_bac_bo')) continue
      const cau = c.hoi(T(k)).replace(/^./, (x) => x.toUpperCase()), id = 'th' + bamNgan(cau)
      if (kho.lay('tm:' + id)) continue
      let doan = null; try { doan = doanKT(kho, cau)?.day || null } catch (e) {}
      viec.push({ id, cau, doan })
      if (viec.length >= so) break
    }
  }
  if (!viec.length) return 0
  kho.giaoDich(`NOVA tự tìm ${viec.length} câu hỏi gửi thầy`, () => {
    for (const v of viec) kho.dat('tm:' + v.id, { id: v.id, kieu: 'go', cau: v.cau, doan: v.doan, tu_hoc: true, loai: 'tu_hoc', diem: 0.2, tt: 'cho', lan_bo: 0, tao: kho.gio(), sang_tao: false }, 'tò mò', 'tự tìm chỗ trống' + (v.doan ? ', mình đoán: ' + v.doan : ''), 'nova')
  })
  hn.ghi(viec.length)
  return viec.length
}
// Thầy đã trả lời câu tự hỏi: NOVA đoán đúng bao nhiêu (so câu đoán với điều đã học).
export function diemDoan(kho) {
  let dung_ = 0, co = 0
  for (const q of kho.tatCa('tm:')) if (q.tu_hoc && q.tt === 'da_tra_loi' && q.doan) { co++; if (kho.menhDe().some((p) => p.tt !== 'bi_bac_bo' && (p.nguon || []).some((n) => n.k !== 'chu' && n.k !== 'suy') && (p.cau || '').toLowerCase() === q.doan.toLowerCase())) dung_++ }
  return { co, dung: dung_ }
}
