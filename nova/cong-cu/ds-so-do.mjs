// Tạo danh sách loài để thầy (nova-thay) điền số đo: nova-thay/src/so-do-ds.js (chủ 23/12).
// Chạy: node cong-cu/ds-so-do.mjs   (đọc bộ não chung public/may, loài biết nhiều điều đứng trước)
import { readFileSync, writeFileSync } from 'fs'
const D = new URL('../public/', import.meta.url)
const { Kho } = await import(new URL('loi/kho.js', D))
const { conCua } = await import(new URL('loi/ho-so.js', D))
const o = JSON.parse(readFileSync(new URL('may/nao.json', D)))
if (Array.isArray(o.phan)) { o.S = []; for (const f of o.phan) for (const e of JSON.parse(readFileSync(new URL('may/' + f, D)))) o.S.push(e); delete o.phan }
const k = Kho.tuAnh(o)
const NHOM = new Set(['động vật', 'thú', 'chim', 'cá', 'côn trùng', 'bò sát', 'lưỡng cư', 'gia súc', 'gia cầm', 'động vật có vú', 'thú có vú', 'động vật hoang dã', 'vật nuôi', 'động vật ăn thịt', 'động vật ăn cỏ', 'chim săn mồi', 'giáp xác', 'nhuyễn thể', 'người', 'con người'])
const s = new Map()
for (const g of ['động vật', 'thú', 'chim', 'cá', 'côn trùng', 'bò sát', 'lưỡng cư', 'gia súc', 'gia cầm']) for (const c of conCua(k, k.khoaCua(g), 5, 10000)) s.set(c, k.cua(c).length)
const ds = [...new Set([...s].filter(([c]) => !NHOM.has(String(k.ten(c)).toLowerCase())).sort((a, b) => b[1] - a[1]).map(([c]) => String(k.ten(c)).toLowerCase()))]
  .filter((x) => /^[a-zà-ỹđ -]+$/.test(x) && x.split(' ').length <= 4)
writeFileSync(new URL('../../nova-thay/src/so-do-ds.js', import.meta.url), `// Các loài NOVA đã biết (rút từ bộ não chung, loài biết nhiều điều đứng trước) để thầy điền số đo (chủ 23/12).\n// Tạo lại: node nova/cong-cu/ds-so-do.mjs. Thêm loài vào CUỐI danh sách (thầy nhớ vị trí đã làm: tt.sd_i).\nexport const DS_SO_DO = ${JSON.stringify(ds)}\n`)
console.log(ds.length, 'loài')
