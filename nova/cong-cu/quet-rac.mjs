// Tầng 5 chặn rác (chủ 24/12): quét não tìm điều nghi là rác, in danh sách để Claude xem rồi rút qua thầy (bai.bo).
// Chạy: node cong-cu/quet-rac.mjs [thư mục não, mặc định public/may]. Không sửa gì.
import { readFileSync } from 'fs'
import { Kho, tv } from '../public/loi/kho.js'
import { xungLoai, nhomCua } from '../public/loi/loc-rac.js'
import { themDan } from '../public/loi/ten-noi.js'
const M = (process.argv[2] || new URL('../public/may/', import.meta.url).pathname).replace(/\/?$/, '/')
const o = JSON.parse(readFileSync(M + 'nao.json'))
if (Array.isArray(o.phan)) { o.S = []; for (const f of o.phan) for (const e of JSON.parse(readFileSync(M + f))) o.S.push(e); delete o.phan }
const k = Kho.tuAnh(o), T = (x) => k.ten(x), ra = []
const dung = (p) => p && p.tt !== 'bi_bac_bo' && tv(p).f > 0.5
for (const p of k.menhDe()) {
  if (!dung(p)) continue
  // 1. Xung loại: bỏ điều đang xét ra rồi hỏi "nếu dạy lại thì có xung không".
  if (p.qh === 'là' || p.qh === 'là một') {
    const cu = nhomCua(k, p.ct), moi = nhomCua(k, p.dt)
    const XUNG = [['động vật', 'nơi chốn'], ['động vật', 'đồ vật'], ['thực vật', 'nơi chốn'], ['nơi chốn', 'đồ vật'], ['động vật', 'thực vật']]
    for (const [a, b] of XUNG) if ((cu.has(a) && cu.has(b))) { ra.push(['lẫn loại', `${T(p.ct)}: vừa ${a} vừa ${b}`, p.cau]); break }
  }
  // 2b. Tên nơi thiếu chữ dẫn đầu ("Cái Răng là quận" phải là "quận Cái Răng").
  if ((p.qh === 'là' || p.qh === 'là một') && themDan(T(p.ct), T(p.dt))) ra.push(['tên nơi thiếu chữ dẫn đầu', `${T(p.ct)} là ${T(p.dt)}`, p.cau])
  // 2. Tên riêng bị bỏ chữ loại ("Con Voi" → voi, "Cái Răng" → răng).
  const c = String(p.cau || '')
  const m = c.match(/^(Con|Cái|Hòn|Cù Lao|Bến|Chợ|Núi|Sông|Hồ)\s+(\p{Lu}\S*)/u)
  if (m && T(p.ct).toLowerCase() === m[2].toLowerCase()) ra.push(['tên riêng bị cắt', `${m[1]} ${m[2]} → ${T(p.ct)}`, c])
  // 3. Chữ lạ: dt quá dài hoặc lặp từ.
  const d = T(p.dt)
  if (d.split(' ').length > 8) ra.push(['vị ngữ quá dài', `${T(p.ct)} | ${p.qh} | ${d}`, c])
  if (/(?:^| )(\S+) \1(?: |$)/u.test(d) && !/^(\S+) \1$/u.test(d)) ra.push(['lặp từ', `${T(p.ct)} | ${p.qh} | ${d}`, c])
  if (T(p.ct) === d) ra.push(['tự chỉ mình', `${T(p.ct)} | ${p.qh} | ${d}`, c])
}
const nhom = {}
for (const [l, x, c] of ra) (nhom[l] ||= []).push(`${x}  «${c}»`)
for (const [l, ds] of Object.entries(nhom)) { console.log(`\n== ${l} (${ds.length})`); for (const x of [...new Set(ds)].slice(0, 60)) console.log('  ' + x) }
console.log(`\nTổng nghi rác: ${ra.length}`)
