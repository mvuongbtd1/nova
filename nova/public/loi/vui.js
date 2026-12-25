// NOVA – trò chuyện thoải mái (chủ 25/12 "1 và 2"): kể chuyện về một con vật, đố vui lấy từ kiến thức đã học, hỏi lại người nói.
// Chuyện là BỊA CHO VUI (nói rõ), nhưng mọi chi tiết về con vật lấy từ kho (đúng sự thật đã học). Đố vui chọn gợi ý sao cho chỉ một con khớp.
import { tv } from './kho.js'
import { hoa } from './ngon-ngu.js'
import { conCua } from './ho-so.js'
import { NHOM } from './loc-rac.js'

const dung = (p) => p && p.tt !== 'bi_bac_bo' && !p.dk?.length && tv(p).f > 0.5
const chon = (a) => a[Math.floor(Math.random() * a.length)]
const BO_PHAN = /^(?:\d+ )?(?:đuôi|vòi|ngà|bờm|sừng|cánh|mỏ|vây|râu|móng vuốt|mai|vảy|lông|lông vũ|chân|tai|răng nanh|cổ dài|mào|túi|gai|nọc độc|kìm|càng)\b/
const ten = (kho, k) => kho.ten(k)

// Con vật đã biết đủ nhiều để kể / đố.
export function conVat(kho) {
  const dv = kho.biet('động vật') ? conCua(kho, kho.khoaCua('động vật'), 4, 3000) : []
  return dv.filter((k) => !/\s(?:hoang dã|nuôi)$|^(?:thú|chim|cá|côn trùng|bò sát|lưỡng cư|gia súc|gia cầm|vật nuôi|thú nuôi)$/.test(ten(kho, k)))
}
function hoSo(kho, k) {
  const ds = kho.cua(k).filter(dung), T = (x) => ten(kho, x)
  return {
    o: ds.filter((p) => p.qh === 'ở').map((p) => T(p.dt)),
    an: ds.filter((p) => p.qh === 'thức ăn').map((p) => T(p.dt)),
    co: ds.filter((p) => p.qh === 'có' && BO_PHAN.test(T(p.dt))).map((p) => T(p.dt)),
    lam: ds.filter((p) => p.qh === 'có' && !BO_PHAN.test(T(p.dt)) && /^(?:bay|bơi|leo|chạy|gầm|hót|nhảy|đào|bò|lặn|kêu|sủa|gáy|hú)/.test(T(p.dt))).map((p) => T(p.dt)),
    la: ds.filter((p) => p.qh === 'là' || p.qh === 'là một').map((p) => T(p.dt)),
  }
}

// ---------- Kể chuyện ----------
export const KE_RE = /^(?:hãy |nova )?(?:kể|bịa|sáng tác|viết) (?:cho (?:mình|tớ|tôi|em|anh|chị|con) nghe )?(?:một |1 )?(?:câu |mẩu )?(?:chuyện|truyện)(?: cổ tích| vui| ngắn)?(?: (?:về|của|với) (?:con |chú |cô |bạn )?(.+?))?(?: (?:đi|nhé|nha|nào|nghe|với))*[.!?]*$/i
export function keChuyen(kho, x) {
  const dsCon = conVat(kho).filter((k) => { const h = hoSo(kho, k); return h.o.length && (h.an.length || h.co.length) })
  let k = x && kho.biet(x) ? kho.khoaCua(x) : null
  if (x && !k) return { chu: `Mình chưa biết gì về ${x} nên chưa kể được. Bạn kể mình nghe về ${x} trước nhé!` }
  if (!k) { if (!dsCon.length) return null; k = chon(dsCon) }
  const h = hoSo(kho, k), X = ten(kho, k), noi = h.o[0] || 'khu rừng nọ'
  // Bạn đồng hành: con khác sống cùng nơi.
  const ban = h.o[0] ? kho.toi(kho.khoaCua(h.o[0])).filter((p) => p.qh === 'ở' && dung(p) && p.ct !== k && dsCon.includes(p.ct)).map((p) => p.ct) : []
  const b = ban.length ? chon(ban) : null, B = b ? ten(kho, b) : null, hb = b ? hoSo(kho, b) : null
  const cau = [`Ngày xửa ngày xưa, ở ${noi} có một chú ${X} nhỏ.`]
  if (h.co.length) cau.push(`Chú rất tự hào vì mình có ${h.co.slice(0, 2).join(' và ')}.`)
  if (h.an.length) cau.push(`Một buổi sáng, ${X} thấy đói bụng nên đi tìm ${h.an[0]} để ăn.`)
  else cau.push(`Một buổi sáng, ${X} quyết định đi dạo một vòng quanh ${noi}.`)
  if (B) {
    cau.push(`Đi được một lúc, ${X} gặp bạn ${B}. ${hoa(B)} hỏi: “Bạn đi đâu thế?”`)
    cau.push(h.an.length ? `${hoa(X)} đáp: “Mình đi tìm ${h.an[0]}. Còn bạn?” ${hoa(B)} cười: “Mình thì thích ${hb.an[0] || 'đi chơi'} hơn!”` : `${hoa(X)} đáp: “Mình đi dạo thôi, bạn đi cùng không?”`)
    if (h.lam.length || hb.lam.length) cau.push(`Hai bạn thi xem ai giỏi hơn: ${X} thì ${h.lam[0] || 'chạy thật nhanh'}, còn ${B} thì ${hb.lam[0] || 'nhìn và vỗ tay'}.`)
    cau.push(`Cuối ngày, ${X} và ${B} nhận ra mỗi bạn giỏi một kiểu, và từ đó trở thành đôi bạn thân.`)
  } else cau.push(`Đến chiều, ${X} no bụng trở về nhà, vui vẻ kể cho cả nhà nghe chuyến đi của mình.`)
  cau.push(`(Chuyện mình bịa cho vui, nhưng những điều về ${X}${B ? ' và ' + B : ''} là điều mình đã học thật đó!)`)
  return { chu: cau.join(' '), vat: X, hoiLai: `Bạn thích con vật nào nhất? Mình kể chuyện về nó cho bạn nghe nhé.` }
}

// ---------- Đố vui ----------
export const DO_RE = /^(?:đố vui|câu đố|ra câu đố|đố (?:mình|tớ|tôi|em|anh|chị|con)(?: (?:đi|một câu|1 câu|nhé))?|chơi đố vui|đố mẹo|đố con vật|đố (?:tiếp|nữa|câu khác|câu nữa))(?: (?:đi|nào|nhé|nha|khác|nữa|tiếp))*[.!?]*$/i
// Chọn con vật và 2–3 gợi ý sao cho chỉ con đó khớp tất cả.
export function raDo(kho) {
  const ds = conVat(kho)
  for (let lan = 0; lan < 40 && ds.length; lan++) {
    const k = chon(ds), dk = kho.cua(k).filter((p) => dung(p) && /^(?:là|có|ở|thức ăn)$/.test(p.qh))
    if (dk.length < 3) continue
    const T = (x) => ten(kho, x)
    // Gợi ý hiếm trước (ít con có).
    const hiem = dk.map((p) => ({ p, n: kho.toi(p.dt).filter((q) => q.qh === p.qh && dung(q)).length })).sort((a, b) => a.n - b.n)
    const goi = []
    let con = null
    for (const { p } of hiem) {
      goi.push(p)
      const khop = (c) => goi.every((g) => kho.cua(c).some((q) => q.qh === g.qh && q.dt === g.dt && dung(q)))
      con = ds.filter(khop)
      if (con.length === 1 && goi.length >= 2) break
      if (goi.length >= 3) break
    }
    if (!con || con.length !== 1) continue
    const tg = (p) => (p.qh === 'là' ? `là ${T(p.dt)}` : p.qh === 'ở' ? `sống ở ${T(p.dt)}` : p.qh === 'thức ăn' ? `ăn ${T(p.dt)}` : /^(?:bay|bơi|leo|chạy|gầm|hót|nhảy|đào|bò|lặn|kêu|sủa|gáy|hú|trườn)/.test(T(p.dt)) ? `biết ${T(p.dt)}` : `có ${T(p.dt)}`)
    // Không để lộ tên trong gợi ý ("chim sẻ" có "là chim").
    const X = T(k)
    if (goi.some((p) => X.includes(T(p.dt)) || T(p.dt).includes(X))) continue
    // Gợi ý "là …" phải là loại động vật ("cóc là trái cây" – nghĩa khác của tên – không dùng).
    if (goi.some((p) => (p.qh === 'là' || p.qh === 'là một') && !NHOM['động vật'].test(T(p.dt)) && !/^(?:nhuyễn thể|giáp xác|lưỡng cư|bò sát|gặm nhấm|linh trưởng|thú có túi|chim săn mồi)$/.test(T(p.dt)))) continue
    return { chu: `Đố bạn: con gì ${goi.map(tg).join(', ')}? (Gõ câu trả lời, hoặc “chịu” để mình nói đáp án.)`, dap: X, goiThem: dk.filter((p) => !goi.includes(p)).map(tg) }
  }
  return null
}
// Chấm câu trả lời đố. Trả { chu, xong }.
export function chamDo(kho, cau, d) {
  const c = String(cau || '').toLowerCase().replace(/[.!?]+$/, '').trim()
  if (/^(?:chịu|chịu thua|không biết|thua|đáp án|nói đi|là gì|bó tay)\b/.test(c)) return { chu: `Đáp án là: ${d.dap}! Bạn muốn chơi câu nữa không? Gõ “đố tiếp”.`, xong: true }
  if (c.includes(d.dap.toLowerCase())) return { chu: `Đúng rồi, là ${d.dap}! Bạn giỏi quá. Gõ “đố tiếp” để chơi câu nữa nhé.`, xong: true }
  if (d.lan >= 2 || !d.goiThem.length) return { chu: `Chưa đúng rồi. Đáp án là: ${d.dap}. Gõ “đố tiếp” để chơi câu khác nhé.`, xong: true }
  return { chu: `Chưa đúng. Gợi ý thêm: con này ${d.goiThem[d.lan] || d.goiThem[0]}. Đoán lại nhé!`, xong: false }
}

// ---------- Hỏi lại: "bạn thích con gì" ----------
// Tìm con vật đã biết trong câu trả lời ("mình thích mèo", "con chó").
export function timConVat(kho, cau) {
  const w = String(cau || '').toLowerCase().replace(/[.,!?]/g, ' ').split(/\s+/).filter(Boolean)
  const ds = new Set(conVat(kho))
  for (let n = 3; n >= 1; n--) for (let i = 0; i + n <= w.length; i++) { const t = w.slice(i, i + n).join(' '); if (kho.biet(t) && ds.has(kho.khoaCua(t))) return kho.khoaCua(t) }
  return null
}
export function noiVeThich(kho, k) {
  const h = hoSo(kho, k), X = ten(kho, k)
  const hay = [h.lam[0] && `${X} biết ${h.lam[0]}`, h.co[0] && `${X} có ${h.co[0]}`, h.an[0] && `${X} thích ăn ${h.an[0]}`, h.o[0] && `${X} sống ở ${h.o[0]}`].filter(Boolean)
  return `Ồ, ${X} à! Mình cũng thích ${X}. Bạn có biết ${hay.length ? hay.slice(0, 2).join(' và ') : `${X} là ${h.la[0] || 'một con vật'}`} không? Bạn muốn nghe chuyện về ${X} không? Gõ “kể chuyện về ${X}” nhé.`
}
