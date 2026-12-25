// NOVA – đoán có ghi rõ (chủ 25/12 "1 và 2": "cái không bịa là cái kìm hãm nova?").
// Không bịa SỰ THẬT, nhưng chưa biết thì ĐOÁN có cơ sở: tìm con giống nhất (cùng loài cha, nhiều điểm chung) đã biết điều được hỏi,
// rồi nói rõ "mình đoán". Chủ bấm Đúng → nhớ (nguồn chủ); bấm Sai → hỏi điều đúng.
import { chaCua, conCua } from './ho-so.js'
import { tv } from './kho.js'
import { hoa } from './ngon-ngu.js'

const dung = (p) => p && p.tt !== 'bi_bac_bo' && !p.dk?.length && tv(p).f > 0.5
const sai = (p) => p && p.tt !== 'bi_bac_bo' && !p.dk?.length && tv(p).f <= 0.5
const LA = new Set(['là', 'là một'])
// [mẫu câu hỏi, quan hệ trong kho, cách viết câu dạy, cách nói câu đoán]
const MAU = [
  [/^(.+?) (?:thường |hay )?ăn (?:gì|những gì|món gì|thức ăn gì|con gì)$/i, 'thức ăn', (x, y) => `Thức ăn của ${x} là ${y}.`, (x, ys) => `${x} ăn ${ys}`],
  [/^thức ăn của (.+?) là gì$/i, 'thức ăn', (x, y) => `Thức ăn của ${x} là ${y}.`, (x, ys) => `${x} ăn ${ys}`],
  [/^(.+?) (?:sống|ở|sinh sống) ở (?:đâu|chỗ nào|nơi nào)$/i, 'ở', (x, y) => `${hoa(x)} ở ${y}.`, (x, ys) => `${x} sống ở ${ys}`],
  [/^(.+?) (?:sống|ở) (?:đâu|chỗ nào)$/i, 'ở', (x, y) => `${hoa(x)} ở ${y}.`, (x, ys) => `${x} sống ở ${ys}`],
  [/^(.+?) dùng để (?:làm )?gì$/i, 'dùng để', (x, y) => `${hoa(x)} dùng để ${y}.`, (x, ys) => `${x} dùng để ${ys}`],
  [/^(.+?) (?:có )?màu gì$/i, 'màu', (x, y) => `Màu của ${x} là ${y}.`, (x, ys) => `${x} có màu ${ys}`],
]
const bo = (s) => String(s || '').replace(/^(?:con|cái|chiếc|cây|quả) /i, '')

// Điểm giống nhau giữa hai khái niệm: điều chung (cùng quan hệ, cùng đối tượng) và loài cha chung.
function giong(kho, a, b) {
  const ky = (k) => new Set(kho.cua(k).filter(dung).map((p) => p.qh + '|' + p.dt))
  const A = ky(a), B = ky(b), chung = [...A].filter((x) => B.has(x))
  // Điểm chung càng hiếm càng nặng ("cùng ăn cỏ" nặng hơn "cùng có đuôi" – điều mà hàng trăm con đều có).
  const nang = (s) => { const [qh, dt] = s.split('|'); const n = kho.toi(dt).filter((p) => p.qh === qh).length; return 1 / Math.log2(2 + n) }
  return { diem: chung.reduce((t, x) => t + nang(x), 0), chung: chung.sort((x, y) => nang(y) - nang(x)) }
}
// Những con "anh em" của k: cùng loài cha gần (tối đa 2 bậc), không phải chính nó.
function anhEm(kho, k, bac = 2) {
  const ra = new Set()
  for (const c of chaCua(kho, k, bac)) for (const x of conCua(kho, c, 2, 400)) if (x !== k) ra.add(x)
  return [...ra]
}
function moTaChung(kho, chung) {
  const T = (x) => kho.ten(x)
  const ds = chung.slice(0, 2).map((s) => s.split('|'))
  return ds.map(([qh, dt]) => (LA.has(qh) ? `cùng là ${T(dt)}` : qh === 'có' ? `cùng có ${T(dt)}` : qh === 'ở' ? `cùng sống ở ${T(dt)}` : qh === 'thức ăn' ? `cùng ăn ${T(dt)}` : `cùng ${qh} ${T(dt)}`)).join(', ')
}

// Trả { chu, day (câu dạy khi chủ bấm Đúng), sai (lời khi bấm Sai) } hoặc null.
export function doanKT(kho, cau) {
  const c = String(cau || '').replace(/[?.!]+\s*$/, '').trim()
  let x = null, qh = null, viet = null, noi = null, co = null
  for (const [re, q, v, n] of MAU) { const m = c.match(re); if (m) { x = m[1]; qh = q; viet = v; noi = n; break } }
  if (!x) { const m = c.match(/^(.+?) có (.+?) không$/i); if (m && !/\bphải\b/.test(m[1])) { x = m[1]; qh = 'có'; co = bo(m[2]) } }
  if (!x) return null
  x = x.replace(/^(?:có phải|liệu) /i, '').trim()
  if (!kho.biet(x)) return null
  const k = kho.khoaCua(x), T = (y) => kho.ten(y), X = T(k)
  // Đã biết điều được hỏi thì không đoán (để phần trả lời thường lo).
  if (co) { const kc = kho.biet(co) ? kho.khoaCua(co) : co; if (kho.cua(k).some((p) => p.qh === 'có' && p.dt === kc)) return null }
  else if (kho.cua(k).some((p) => p.qh === qh && dung(p))) return null
  // Chỉ so với anh em gần (cùng loài cha trực tiếp: sóc so với thú khác, không so với gà).
  const coTin = (s) => (co ? kho.cua(s).some((p) => p.qh === 'có' && p.dt === (kho.biet(co) ? kho.khoaCua(co) : co)) : kho.cua(s).some((p) => p.qh === qh && dung(p)))
  let ung = anhEm(kho, k, 1).map((s) => ({ s, ...giong(kho, k, s) })).filter((o) => o.diem > 0)
  // Không xét xa hơn: khỉ không "giống" thằn lằn chỉ vì cùng là động vật (từng đoán "khỉ có vảy").
  if (!ung.some((o) => coTin(o.s))) return null
  if (co) {
    const kc = kho.biet(co) ? kho.khoaCua(co) : null; if (!kc) return null
    const coC = ung.filter((o) => kho.cua(o.s).some((p) => p.qh === 'có' && p.dt === kc && dung(p))), khong = ung.filter((o) => kho.cua(o.s).some((p) => p.qh === 'có' && p.dt === kc && sai(p)))
    if (!coC.length && !khong.length) return null
    const dCo = coC.reduce((a, o) => a + o.diem, 0), dKhong = khong.reduce((a, o) => a + o.diem, 0)
    const ben = dCo >= dKhong ? coC : khong, top = ben.sort((a, b) => b.diem - a.diem)[0], yes = dCo >= dKhong
    const ve = `${hoa(X)}${yes ? '' : ' không'} có ${T(kc)}`
    return { chu: `Mình chưa học điều này. Nhưng ${X} giống ${T(top.s)} (${moTaChung(kho, top.chung)}), mà ${T(top.s)}${yes ? '' : ' không'} có ${T(kc)}${ben.length > 1 ? ` (${ben.length} con giống nó cũng vậy)` : ''}. Nên mình đoán: ${ve} (mình đoán). Đúng không?`,
      day: ve + '.', sai: `Vậy ${X} có ${T(kc)} không? Bạn dạy mình câu đúng nhé (ví dụ “${hoa(X)}${yes ? ' không' : ''} có ${T(kc)}.”).`, x: X }
  }
  // Câu hỏi mở: con giống phải có ít nhất 2 điểm chung (chỉ "cùng là thú" thì chưa đủ để đoán món ăn); 5 con giống nhất bỏ phiếu.
  const co2 = ung.filter((o) => o.diem >= 0.6 && kho.cua(o.s).some((p) => p.qh === qh && dung(p))).sort((a, b) => b.diem - a.diem).slice(0, 5)
  if (!co2.length) return null
  const phieu = new Map()
  for (const o of co2) for (const p of kho.cua(o.s)) if (p.qh === qh && dung(p)) phieu.set(p.dt, (phieu.get(p.dt) || 0) + o.diem)
  // Đoán khi các con giống ĐỒNG Ý: điều đứng đầu được ít nhất 2 con nói và chiếm ≥ 40% phiếu (vẹt giống đại bàng nhưng gà, vịt ăn khác → không đoán).
  const xep = [...phieu].sort((a, b) => b[1] - a[1]), tong = xep.reduce((a, x) => a + x[1], 0)
  const nguoi = (d) => co2.filter((o) => kho.cua(o.s).some((p) => p.qh === qh && p.dt === d && dung(p))).length
  if (!xep.length || nguoi(xep[0][0]) < 2 || xep[0][1] < 0.4 * tong) return null
  const top = co2[0], ys = xep.filter(([d, v]) => v >= 0.6 * xep[0][1] && nguoi(d) >= 2).slice(0, 2).map(([d]) => T(d))
  const ysChu = ys.length > 1 ? ys.slice(0, -1).join(', ') + ' và ' + ys.at(-1) : ys[0]
  return { chu: `Mình chưa học ${X} ${qh === 'thức ăn' ? 'ăn gì' : qh === 'ở' ? 'sống ở đâu' : qh === 'màu' ? 'màu gì' : 'dùng để làm gì'}. Nhưng ${X} giống ${T(top.s)} (${moTaChung(kho, top.chung)}), mà ${noi(T(top.s), kho.cua(top.s).filter((p) => p.qh === qh && dung(p)).map((p) => T(p.dt)).slice(0, 2).join(' và '))}${co2.length > 1 ? `, ${co2.slice(1, 3).map((o) => T(o.s)).join(', ')} cũng gần giống` : ''}. Nên mình đoán: ${noi(X, ysChu)} (mình đoán). Đúng không?`,
    day: viet(X, ys[0]), sai: `Vậy điều đúng là gì? Bạn dạy mình nhé (ví dụ “${viet(X, '…')}”).`, x: X }
}
