// Thi hiểu câu (chủ 28/12): chạy cả bộ não NOVA trong node (não trên mây ở public/may, tai nơ-ron tự học như trên máy),
// hỏi từng câu trong cong-cu/de-thi-hieu.txt và câu chuẩn của nó; trả lời giống nhau = hiểu.
// Chạy: node cong-cu/thi-hieu.mjs [số câu sai muốn in]; đề khác: DE=./de-thi-hieu-2.txt node cong-cu/thi-hieu.mjs. Không cần mạng (thầy AI bị tắt).
import 'fake-indexeddb/auto'
import { readFileSync } from 'fs'
const P = new URL('../public', import.meta.url).pathname
globalThis.fetch = async (u) => {
  u = String(u)
  if (u.startsWith('file://')) { try { return new Response(readFileSync(new URL(u)), { status: 200 }) } catch (e) { return new Response('', { status: 404 }) } } // từ điển (tu-dien.json)
  if (u.startsWith('/')) { try { return new Response(readFileSync(P + u.split('?')[0]), { status: 200 }) } catch (e) { return new Response('', { status: 404 }) } }
  return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } })
}
Object.defineProperty(globalThis, 'navigator', { value: { onLine: false }, configurable: true })
const { API } = await import(P + '/loi/dong-co.js')
await API.mo({ chu: true })
for (let i = 0; i < 240; i++) { const t = (await API.baoCaoHoc())?.tai_no_ron; if (t?.san && !t.dang_hoc && !t.cu) { console.error('tai học xong: đúng', Math.round(t.dung * 100) + '%,', t.so_mau, 'mẫu'); break } await new Promise((ok) => setTimeout(ok, 1000)) } // chờ tai nơ-ron học xong
const de = readFileSync(new URL(process.env.DE || './de-thi-hieu.txt', import.meta.url), 'utf8').split('\n').filter((d) => d.includes('|') && !d.startsWith('#')).map((d) => d.split('|').map((x) => x.trim()))
const gon = (s) => String(s || '').split('\n').filter((d) => !/^\((?:Hiểu là|Tai|Theo)/.test(d)).join(' ').toLowerCase().replace(/[^\p{L}\p{N} ]+/gu, ' ').replace(/\s+/g, ' ').trim()
const KHONG_HIEU = /ý bạn là|mình chưa hiểu|chưa hiểu câu|chưa biết vật|bạn gõ có dấu/
// Giống = ≥ 40% phần nội dung (bỏ chữ rào đón, chữ đệm) của câu này có trong câu kia, và cùng là khẳng định / phủ định.
const DEM = new Set('mình biết chưa chắc lẽ rõ ràng đúng rồi thật ra thành thực sự nói mà nhé nha đâu đấy đó vậy thế có thể khá c 0 1 2 3 4 5 6 7 8 9 nhưng vì học điều này cả hai đều là và ở dạy ai thầy ngày nghĩ suy thêm nguồn tin độ'.split(' '))
const ndung = (s) => new Set(s.split(' ').filter((x) => x && !DEM.has(x)))
const giong = (a, b) => { if (a === b) return true; const A = ndung(a), B = ndung(b); if (!B.size) return a === b; let c = 0; for (const x of B) if (A.has(x)) c++; const khong = (s) => /(?:^| )(?:không|chưa biết|chưa từng|chịu)(?: |$)/.test(s); let d = 0; for (const x of A) if (B.has(x)) d++; return Math.max(c / B.size, d / Math.max(1, A.size)) >= 0.4 && khong(a) === khong(b) }
let hieu = 0, tinh = 0, hong = 0; const sai = []
for (const [hoi, dich] of de) {
  API.moiChuyen?.(); const a = gon((await API.gui(hoi))?.chu)
  API.moiChuyen?.(); const b = gon((await API.gui(dich))?.chu)
  if (KHONG_HIEU.test(b)) { hong++; continue } // câu chuẩn NOVA cũng chưa hiểu: không tính
  tinh++
  // "Kể về X": NOVA có hai cách kể (kể ngắn / hồ sơ), chữ khác nhau mà cùng ý: chỉ cần nói về đúng X và cùng biết / chưa biết.
  const ke = dich.match(/^Kể về (.+?)\.?$/), khong = (s) => /chưa biết|không biết|chưa từng/.test(s)
  if (!KHONG_HIEU.test(a) && (ke ? a.includes(gon(ke[1])) && khong(a) === khong(b) : giong(a, b))) hieu++
  else sai.push(`✗ ${hoi}  →  ${a.slice(0, 90)}\n    (chuẩn: ${dich} → ${b.slice(0, 70)})`)
}
console.log(sai.slice(0, +(process.argv[2] || 0)).join('\n'))
console.log(`HIỂU ${hieu}/${tinh} = ${Math.round(hieu * 100 / tinh)}% (bỏ ${hong} câu mà câu chuẩn NOVA cũng chưa hiểu)`)
process.exit(0)
