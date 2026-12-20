// Xây "kho trên mây" của NOVA: một bộ não đã học sẵn gói gốc + MỌI bài thầy AI, ghi thành ảnh chụp ở public/may/.
// Máy mới mở link tải ảnh chụp này một lần là dùng được, không phải học lại từng bài.
// Chạy (GitHub Actions, mỗi 6 giờ và mỗi lần đưa lên): node cong-cu/xay-nao-may.mjs [thư mục ra] [địa chỉ ảnh chụp cũ]
// Có ảnh chụp cũ thì chỉ học thêm bài mới (nhanh); không có thì học từ đầu.
import fs from 'node:fs'
import path from 'node:path'
import { Kho } from '../public/loi/kho.js'
import { napGoi, taiAnhMay } from '../public/loi/dong-co.js'
import { hocBai, THAY_URL } from '../public/loi/thay-ai.js'

const RA = process.argv[2] || 'public/may'
const CU = process.argv[3] || 'https://nova.mvuongweb.online/may/'
const PHAN = 8 * 1024 * 1024 // mỗi phần ≤ 8 MB (tệp tĩnh của Worker tối đa 25 MB)

let kho = null, tu = 'đầu'
const o = await taiAnhMay(CU).catch(() => null)
if (o) { try { kho = Kho.tuAnh(o); tu = 'ảnh chụp cũ (bài ' + kho.cauHinh('thay_tu', 0) + ')' } catch (e) { console.log('Ảnh chụp cũ hỏng, học lại từ đầu:', e.message) } }
if (!kho) kho = new Kho()
napGoi(kho)

let soBai = 0, moi = 0
for (let lan = 0; lan < 1000; lan++) {
  const r = await fetch(THAY_URL + '/bai?tu=' + kho.cauHinh('thay_tu', 0))
  if (!r.ok) throw new Error('Thầy AI trả lỗi ' + r.status)
  const d = await r.json()
  for (const b of d.bai || []) { const k = hocBai(kho, b, true); soBai++; moi += k.moi }
  if (!d.bai || !d.bai.length || d.toi >= d.moi_nhat) break
}

const anh = kho.anhChup()
fs.mkdirSync(RA, { recursive: true })
for (const f of fs.readdirSync(RA)) if (/^nao(-\d+)?\.json$/.test(f)) fs.rmSync(path.join(RA, f))
const phan = []; let lo = [], co = 0
for (const e of anh.S) { const n = JSON.stringify(e).length + 1; if (co + n > PHAN && lo.length) { phan.push(lo); lo = []; co = 0 } lo.push(e); co += n }
if (lo.length) phan.push(lo)
const ten = phan.map((_, i) => `nao-${i}.json`)
phan.forEach((p, i) => fs.writeFileSync(path.join(RA, ten[i]), JSON.stringify(p)))
const { S, ...dau } = anh
fs.writeFileSync(path.join(RA, 'nao.json'), JSON.stringify({ ...dau, phan: ten, so_md: kho.nhom.get('md:')?.size || 0, bai: kho.cauHinh('thay_tu', 0) }))
const co_ = ten.reduce((t, f) => t + fs.statSync(path.join(RA, f)).size, 0)
console.log(`Não trên mây: học từ ${tu}, thêm ${soBai} bài (${moi} câu mới) → ${kho.nhom.get('md:')?.size || 0} mệnh đề, tới bài ${kho.cauHinh('thay_tu', 0)}, ${ten.length} phần, ${(co_ / 1e6).toFixed(1)} MB`)
