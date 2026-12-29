// NOVA – gửi mối "loại" / "trái nghĩa" của LƯỚI TỪ cho thầy AI chấm dần (chủ 29/12).
// Lưới từ (public/luoi-tu.json) chỉ là liên hệ giữa các từ; câu "X là Y." / "X trái với Y." vào hàng chờ giáo án của thầy
// (/nap), mỗi lượt cron thầy chấm một phần, câu đạt mới thành điều NOVA biết.
// Chạy: node cong-cu/nap-luoi.mjs [--gui]   (MA_CHU lấy từ biến môi trường; không có --gui thì chỉ in số câu)
import { readFileSync } from 'fs'
import { hopLe } from '../../nova-thay/src/loc.js'
const P = new URL('../public/', import.meta.url)
const L = JSON.parse(readFileSync(new URL('luoi-tu.json', P), 'utf8'))
// Chỉ gửi mối có loại CỤ THỂ (con vật, cây, đồ vật, bệnh, món ăn…), hoặc loại con của chúng ("chó sói" → "chó" → động vật):
// loại trừu tượng (lời nói, tính chất, kí hiệu…) và tên hành chính viết thường thì thầy chấm cũng phí.
const LOAI_CU_THE = new Set(`cây chim dụng cụ đồ dùng bệnh động vật thực vật bánh món ăn máy thiết bị xe thú cá thuốc áo quần rau cây trồng thức ăn
  nguyên tố bọ vũ khí đá nhạc cụ quả hoa côn trùng bò sát lưỡng cư nấm cỏ gà chó mèo tàu thuyền kim loại giày mũ bộ phận ngôn ngữ trò chơi
  gia cầm gia súc sâu ốc tôm cua rắn khỉ chuột vịt ngựa trâu bò dê lợn heo chim chóc đồ ăn đồ uống rượu trà nước uống vải gỗ`.split(/\s+/).filter(Boolean)
  .concat(['dụng cụ', 'đồ dùng', 'động vật', 'thực vật', 'món ăn', 'thiết bị', 'cây trồng', 'thức ăn', 'nguyên tố', 'vũ khí', 'nhạc cụ', 'côn trùng', 'bò sát', 'lưỡng cư', 'kim loại', 'bộ phận', 'ngôn ngữ', 'trò chơi', 'gia cầm', 'gia súc', 'đồ ăn', 'đồ uống', 'nước uống']))
const SINH_VAT = new Set(['động vật', 'thực vật', 'cây', 'chim', 'cá', 'thú', 'côn trùng', 'bò sát', 'lưỡng cư', 'cây trồng', 'gia cầm', 'gia súc'])
const cuThe = (y) => LOAI_CU_THE.has(y) || ((L[y]?.l || [])[0] && SINH_VAT.has(L[y].l[0]))
const hoa = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const cau = [], thay = new Set()
for (const [x, o] of Object.entries(L)) {
  for (const y of (o.l || []).slice(0, 1)) {
    if (!cuThe(y) || x.split(' ').length > 4 || /-/.test(x)) continue
    const s = hopLe(`${hoa(x)} là ${y}.`)
    if (s && !thay.has(s)) { thay.add(s); cau.push(s) }
  }
  for (const y of o.t || []) {
    const a = [x, y].sort(), s = hopLe(`${hoa(a[0])} trái với ${a[1]}.`)
    if (s && !thay.has(s)) { thay.add(s); cau.push(s) }
  }
}
// Loài vật, cây cối, đồ vật đi trước (thầy chấm theo thứ tự hàng chờ).
const TRUOC = /\s(?:là)\s(?:cá|chim|cây|thú|hoa|rau|quả|trái|côn trùng|động vật|thực vật|bò sát|lưỡng cư|nấm|cỏ|gà|chó|mèo|xe|tàu|thuyền|máy|dụng cụ|bệnh|món ăn|bánh|quần|áo|nhạc cụ|kim loại)\.$/
cau.sort((a, b) => (TRUOC.test(b) ? 1 : 0) - (TRUOC.test(a) ? 1 : 0))
console.log('trong đó loài vật / cây / đồ vật:', cau.filter((c) => TRUOC.test(c)).length)
console.log('số câu:', cau.length, '· ví dụ:', [...cau].sort(() => Math.random() - 0.5).slice(0, 14).join(' | '))
if (process.argv.includes('--gui')) {
  const MA = process.env.MA_CHU
  if (!MA) throw new Error('thiếu MA_CHU')
  let vao = 0
  for (let i = 0; i < cau.length; i += 2000) {
    const r = await fetch('https://nova-thay.nguyenkhoibtd.workers.dev/nap', { method: 'POST', headers: { 'content-type': 'application/json', 'x-ma-chu': MA },
      body: JSON.stringify({ chu_de: 'lưới từ (từ điển)', cau: cau.slice(i, i + 2000) }) }).then((r) => r.json())
    vao += r.vao_hang || 0
    if (r.loi) throw new Error(r.loi)
  }
  console.log('đã vào hàng chờ:', vao)
}
