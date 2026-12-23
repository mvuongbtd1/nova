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
const lam = (s) => [...new Set([...s].sort((a, b) => b[1] - a[1]).map(([c]) => String(k.ten(c)).toLowerCase()))].filter((x) => /^[a-zà-ỹđ -]+$/.test(x) && x.split(' ').length <= 4 && !NHOM.has(x))
const ds = lam([...s].filter(([c]) => !NHOM.has(String(k.ten(c)).toLowerCase())))
// Thực vật và đồ vật (chủ 23/12, lô hồ sơ ô chữ). Đồ vật một chữ ít điều (từ cổ, dễ nhầm) thì bỏ.
const tv = new Map(), dd = new Map()
for (const g of ['thực vật', 'cây', 'hoa', 'trái cây', 'rau', 'cây cảnh', 'cây ăn quả']) for (const c of conCua(k, k.khoaCua(g), 5, 10000)) tv.set(c, k.cua(c).length)
for (const g of ['đồ dùng', 'dụng cụ', 'đồ vật', 'vật dụng', 'máy móc']) for (const c of conCua(k, k.khoaCua(g), 5, 10000)) dd.set(c, k.cua(c).length)
const DS_TV = lam([...tv].filter(([c]) => !s.has(c) && !NHOM.has(String(k.ten(c)).toLowerCase()) && !/^(?:thực vật|cây|hoa|trái cây|rau|cây cảnh|cây ăn quả|cỏ)$/.test(String(k.ten(c)).toLowerCase())))
const DS_DD = lam([...dd].filter(([c, n]) => !tv.has(c) && !s.has(c) && (n >= 2 || String(k.ten(c)).includes(' ')) && !/^(?:đồ dùng|dụng cụ|đồ vật|vật dụng|máy móc|máy|khí cụ)$/.test(String(k.ten(c)).toLowerCase())))
writeFileSync(new URL('../../nova-thay/src/so-do-ds.js', import.meta.url), `// Các vật NOVA đã biết (rút từ bộ não chung, vật biết nhiều điều đứng trước) để thầy điền hồ sơ (chủ 23/12).
// Tạo lại: node nova/cong-cu/ds-so-do.mjs. Thầy nhớ vị trí đã làm (tt.sd_i, tt.o): tạo lại thì vật mới nên nằm CUỐI.
export const DS_SO_DO = ${JSON.stringify(ds)}
export const DS_THUC_VAT = ${JSON.stringify(DS_TV)}
export const DS_DO_VAT = ${JSON.stringify(DS_DD)}
`)
console.log(ds.length, 'động vật,', DS_TV.length, 'thực vật,', DS_DD.length, 'đồ vật')
