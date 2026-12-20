// Kiểm thử NOVA: chạy toàn bộ NOVA Lab (giai đoạn 1–4) + kiểm tra câu trong gói gốc đều đúng mẫu.
import { chayLab } from '../public/loi/lab.js'
import { GOI_GOC } from '../public/loi/goi-goc.js'
import { Kho } from '../public/loi/kho.js'
import { phanTich } from '../public/loi/ngon-ngu.js'
import { napGoi } from '../public/loi/dong-co.js'

let truot = 0
for (const r of chayLab()) {
  const dau = r.ket === 'dat' ? '✓' : r.ket === 'may' ? '·' : '✗'
  if (r.ket === 'truot') truot++
  console.log(`${dau} [GĐ ${r.gd} #${r.so}] ${r.ten} — ${r.ghi}${r.ms != null ? ` (${r.ms} ms)` : ''}`)
}

const k = new Kho()
let sai = 0
const thu = new Kho()
for (const c of GOI_GOC.cau) {
  const pt = phanTich(c, (t) => thu.biet(t))
  if (pt.kieu !== 'day' && pt.kieu !== 'ten_khac') { sai++; console.log('✗ Gói gốc: câu ngoài mẫu:', c, pt.kieu); continue }
  if (pt.kieu === 'day') thu.day(pt.ve, { k: 'goi', ten: 'thử' }, { cau: pt.cau, dk: pt.dk, tg: pt.tg, loai: pt.loai })
}
napGoi(k)
// Nạp lại (máy cũ lên bản gói mới): không thêm mệnh đề nào.
const truoc = k.menhDe().length
k.datCauHinh('goi_ban', 0); napGoi(k)
if (k.menhDe().length !== truoc) { sai++; console.log('✗ Nạp lại gói gốc làm thêm mệnh đề:', truoc, '→', k.menhDe().length) }
const mt = k.tatCa('cx:').length
if (mt) { sai++; console.log('✗ Gói gốc tự mâu thuẫn:', mt, 'chỗ') }
console.log(`${sai ? '✗' : '✓'} Gói gốc: ${GOI_GOC.cau.length} câu, ${k.menhDe().length} mệnh đề, ${k.khaiNiem().length} khái niệm`)
if (truot || sai) { console.log(`\n${truot + sai} bài trượt`); process.exit(1) }
console.log('\nTất cả bài tự chấm đều đạt.')
