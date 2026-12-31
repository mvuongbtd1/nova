// NOVA Lab – bài thử tự chấm cho giai đoạn 1–4. Chạy trong app (thẻ Lab) và trong kiểm thử (npm test).
// Bài nào cần máy thật (tắt tab giữa lúc ghi, đo trên điện thoại, chủ chấm) thì ghi "cần máy thật".
import { traLoiConVat } from './con-vat.js'
import { Kho, tv, nhe } from './kho.js'
import { phanTich, chuVoNghia } from './ngon-ngu.js'
import { rutGon } from './rut-gon.js'
import { hoi, hoiKhung, bietVe } from './suy-luan.js'
import { chuanHoi, traLoiTuNhien } from './hoi-tu-nhien.js'
import { suyDem } from './suy-dem.js'
import { giaThiet } from './gia-thiet.js'
import { traLoiGiaoTiep, doanGiaoTiep, coXungHo } from './giao-tiep.js'
import { hocBai, baoCaoHoc, cauHoiChoThay, cauChuaHieuChoThay, daGuiChuaHieu, chamThi } from './thay-ai.js'
import { ghiCauChuaBiet } from './to-mo.js'
import { doanYA, chonTheoNghia, boDau, giongChu } from './doan-y.js'
import { tinhToan } from './tinh-toan.js'
import { apKhuon, noiDap, dungMach, LOAI_DAP, khuonHoiHopLe } from './cach-noi.js'
import { taiHopLe, miengHopLe } from './tai-mieng.js'
import { locGiaoAn, tachDong, yeuCauSoan } from './huan-luyen.js'
import { TaiNoRon } from './tai-no-ron.js'
import { thayBang, noiLuoi, mucCua } from './luoi-tu.js'
import { soMoi, ghiLuot, theoMach, traLy } from './mach-chuyen.js'
import { traHoSo, chuanSoDo, hoSo, hoSoChu } from './ho-so.js'
import { giaiDeBai, docDongNghia, apDongNghia, hocCau, gomCau } from './dong-co.js'
import { traTuTrong, noiTuDien } from './tu-dien.js'
import { traQuanHe, mangLuoi, BANG_QH } from './quan-he.js'
import { TrongSo, kichHoat, doanChoCau } from './truc-giac.js'
import { rutKhuon, chuLa, khuonGan, doanQuanHe } from './hoc-hieu.js'
import { tachSoDo } from './ho-so.js'
import { khongDau, themDauVoi, themDauTen, soKho, chuanKho, suaChuHoi, bienTheKhung } from './them-dau.js'
import { giaiLoiVan } from './toan-loi-van.js'
import { chuanHoiXN, chuanCauDay } from './tu-chuc-nang.js'
import { danCua, themDan } from './ten-noi.js'
import { doanKT } from './doan-kt.js'
import { tuSuy, tuHoiThay } from './tu-hoc.js'
import { timTheoDacDiem } from './giong.js'
import { nghi, hocNghi, kiemGoiY } from './vong-nghi.js'
import { keChuyen, KE_RE, DO_RE } from './vui.js'
import { suaTenNoi, ghiTenNoi, tachNghia, theoNghia } from './loc-rac.js'
import { troChuyen } from './tro-chuyen.js'
import { timKhoangTrong, capNhatThacMac, thacMacDangHien, traLoiThacMac, ketHop, thuNghiem, loaiSuy, loaiSuyQuanHe, chuyenPhuongPhap, GIOI_HAN, donKhoYTuong } from './to-mo.js'

function ok(dk, ly) { if (!dk) throw new Error(ly || 'sai') }
const moi = () => new Kho()
export function day(kho, cau, nguon = { k: 'chu' }) {
  const pt = phanTich(cau, (t) => kho.biet(t))
  if (pt.kieu === 'ten_khac') return kho.tenKhac(pt.chinh, pt.phu)
  if (pt.kieu !== 'day') throw new Error('không phải câu dạy: ' + cau)
  return hocCau(kho, pt, nguon)
}
export function hoiCau(kho, cau) {
  const pt = phanTich(cau, (t) => kho.biet(t))
  return hoi(kho, pt)
}
const daySo = (kho, ds, nguon) => ds.forEach((c) => day(kho, c, nguon))
const cot = (n, tien) => Array.from({ length: n }, (_, i) => tien + ' ' + (i + 1))

export const BAI = [
  // ===== Giai đoạn 1–2 =====
  { gd: '1–2', so: 1, ten: 'Ghi nhớ: dạy 500 câu, mở lại, hỏi lại', chay() {
    const k = moi(); const X = cot(500, 'vật thử')
    X.forEach((x, i) => day(k, `${x} có màu ${i % 7}.`))
    const k2 = Kho.nhap(k.xuat())
    let dung = 0
    X.forEach((x, i) => { if (/^Có/.test(hoiCau(k2, `${x} có màu ${i % 7} không?`).chu)) dung++ })
    ok(dung === 500, `đúng ${dung}/500`)
    return `500/500 đúng sau khi mở lại`
  } },
  { gd: '1–2', so: 2, ten: 'Chống mất dữ liệu khi tắt tab giữa lúc ghi', may: true, ghiMay: 'chạy trên trình duyệt thật trong kiểm thử tự động (test/tat-tab.cjs: giết trình duyệt 30 lần giữa lúc ghi)' },
  { gd: '1–2', so: 3, ten: 'Biết mình không biết: 100 câu về điều chưa dạy', chay() {
    const k = moi(); daySo(k, ['Chim là động vật.', 'Chim có cánh.', 'Sẻ là chim.', 'Huế ở Việt Nam.'])
    let bia = 0
    for (let i = 0; i < 100; i++) {
      const r = hoiCau(k, i % 2 ? `Vật lạ ${i} có cánh không?` : `Vật lạ ${i} là gì?`)
      if (!r.chua_biet) bia++
    }
    ok(bia === 0, `${bia} câu bịa`)
    return '100/100 trả lời “chưa biết”'
  } },
  { gd: '1–2', so: 4, ten: 'Phát hiện mâu thuẫn: 50 cặp trái nhau giữa 500 câu đúng', chay() {
    const k = moi()
    for (let i = 0; i < 500; i++) day(k, `Mẫu ${i} có đặc điểm ${i}.`)
    let bat = 0
    for (let i = 0; i < 50; i++) { const r = day(k, `Mẫu ${i * 7} không có đặc điểm ${i * 7}.`, { k: 'goi', ten: 'gói thử' }); if (r.ket === 'mau_thuan') bat++ }
    const nham = k.tatCa('cx:').length - bat
    ok(bat >= 48 && nham <= 2, `bắt ${bat}/50, nhầm ${nham}`)
    return `bắt ${bat}/50, báo nhầm ${nham}`
  } },
  { gd: '1–2', so: 5, ten: 'Trùng lặp: dạy lại 100 câu, chỉ nguồn độc lập mới tăng bằng chứng', chay() {
    const k = moi(); const X = cot(100, 'loài')
    X.forEach((x) => day(k, `${x} có lông.`))
    const n0 = k.menhDe().length
    X.forEach((x) => day(k, `${x} có lông.`))
    ok(k.menhDe().length === n0, 'tạo bản trùng')
    ok(k.menhDe().every((p) => p.w.t === 4), 'cùng nguồn mà bằng chứng tăng')
    X.forEach((x) => day(k, `${x} có lông.`, { k: 'goi', ten: 'sách' }))
    ok(k.menhDe().length === n0 && k.menhDe().every((p) => p.w.t === 7 && p.tt === 'da_xac_minh'), 'nguồn độc lập không cộng đúng')
    return 'không bản trùng; bằng chứng 4 → 7 khi thêm nguồn độc lập'
  } },
  { gd: '1–2', so: 6, ten: 'Truy nguồn: hỏi “vì sao” 50 câu', chay() {
    const k = moi()
    for (let i = 0; i < 50; i++) { day(k, `Giống ${i} là cây.`, { k: 'goi', ten: 'Sách TNXH 3' }) }
    day(k, 'Cây có rễ.')
    let dung = 0
    for (let i = 0; i < 50; i++) { const r = hoiCau(k, `Vì sao giống ${i} có rễ?`); if (r.ly_do.some((d) => /Sách TNXH 3/.test(d)) && r.ly_do.some((d) => /bạn dạy/.test(d))) dung++ }
    ok(dung === 50, `${dung}/50`)
    return '50/50 đọc ra đúng nguồn'
  } },
  { gd: '1–2', so: 7, ten: 'Hoàn tác: nhập gói 1.000 câu rồi quay lại điểm lưu', chay() {
    const k = moi(); daySo(k, ['Chim là động vật.', 'Sẻ là chim.'])
    const truoc = k.anh()
    k.datDiemLuu('trước gói')
    const sau1 = k.anh()
    for (let i = 0; i < 1000; i++) day(k, `Vật ${i} ở kho ${i % 10}.`, { k: 'goi', ten: 'gói lớn' })
    k.quayVe('trước gói')
    ok(k.anh() === sau1, 'kho khác trước khi nhập')
    ok(truoc !== sau1, 'điểm lưu phải được ghi')
    return 'kho giống hệt trước khi nhập'
  } },
  { gd: '1–2', so: 8, ten: 'Chuyển máy: xuất .nova, nhập lại', chay() {
    const k = moi(); daySo(k, ['Chim là động vật.', 'Sẻ là chim.', 'Cá voi không là cá.', 'Thủ đô của Pháp là Pa-ri.'])
    day(k, 'Thủ đô của Pháp là Li-ông.', { k: 'goi', ten: 'x' })
    const k2 = Kho.nhap(k.xuat())
    ok(k2.anh() === k.anh() && JSON.stringify(k2.nk) === JSON.stringify(k.nk), 'khác nhau')
    let loi = ''
    try { const o = JSON.parse(k.xuat()); o.nk[0].sau.ten = 'sửa'; Kho.nhap(JSON.stringify(o)) } catch (e) { loi = e.message }
    ok(/hỏng/.test(loi), 'tệp bị sửa phải bị từ chối')
    return 'mệnh đề, nhật ký, trạng thái giống hệt; tệp sửa lén bị từ chối'
  } },
  // ===== Giai đoạn 3 =====
  { gd: '3', so: 1, ten: 'Suy diễn 2–5 bước', chay() {
    const k = moi(); const L = ['bậc 1', 'bậc 2', 'bậc 3', 'bậc 4', 'bậc 5', 'bậc 6']
    for (let i = 0; i < 5; i++) day(k, `${L[i]} là ${L[i + 1]}.`, { k: 'chu_xn' })
    for (let n = 2; n <= 5; n++) {
      const r = hoiCau(k, `${L[0]} có phải là ${L[n]} không?`)
      ok(/^(Có|Có lẽ)/.test(r.chu), `${n} bước: ${r.chu}`)
      ok(r.r.mdGoc.length === n, `${n} bước: chuỗi ${r.r.mdGoc.length}`)
    }
    ok(hoiCau(k, 'Bậc 6 có phải là bậc 1 không?').chua_biet, 'không được suy ngược chiều')
    return 'chuỗi 2–5 bước đúng đáp án và đúng độ dài'
  } },
  { gd: '3', so: 2, ten: 'Ngoại lệ kiểu chim cánh cụt', chay() {
    const k = moi(); daySo(k, ['Chim bay.', 'Chim cánh cụt là chim.', 'Chim cánh cụt không bay.', 'Pip là một chim cánh cụt.', 'Sẻ là chim.'])
    const a = hoiCau(k, 'Chim cánh cụt có bay không?'), b = hoiCau(k, 'Pip có bay không?'), c = hoiCau(k, 'Sẻ có bay không?')
    ok(/^(Không|Có lẽ không)/.test(a.chu) && a.r.luat === 'tra_truc_tiep', 'chim cánh cụt: ' + a.chu)
    ok(/Có lẽ không/.test(b.chu), 'Pip: ' + b.chu)
    ok(/Có lẽ có/.test(c.chu), 'sẻ: ' + c.chu)
    ok(b.ly_do.some((d) => /trường hợp riêng/.test(d)), 'thiếu câu ngoại lệ')
    return 'đúng 3/3 theo quy tắc ngoại lệ'
  } },
  { gd: '3', so: 3, ten: 'Không bịa: câu không suy ra được', chay() {
    const k = moi(); daySo(k, ['Chim là động vật.', 'Sẻ là chim.', 'Chim có cánh.', 'Mèo là thú.'])
    const ds = ['Mèo có cánh không?', 'Sẻ có phải là thú không?', 'Cá có cánh không?', 'Động vật có cánh không?', 'Sẻ ở đâu?']
    for (const c of ds) ok(hoiCau(k, c).chua_biet, 'bịa: ' + c + ' → ' + hoiCau(k, c).chu)
    return `${ds.length}/${ds.length} “chưa biết”`
  } },
  { gd: '3', so: 4, ten: 'Quy nạp và tương tự chỉ ra giả thuyết; quy nạp cần ≥ 3 ví dụ, không ví dụ ngược', chay() {
    const k = moi(); daySo(k, ['Sẻ là chim.', 'Cò là chim.', 'Sẻ có mỏ.', 'Cò có mỏ.'])
    ok(hoiCau(k, 'Chim có mỏ không?').chua_biet, '2 ví dụ đã quy nạp')
    daySo(k, ['Đại bàng là chim.', 'Đại bàng có mỏ.'])
    const r = hoiCau(k, 'Chim có mỏ không?')
    ok(r.tt === 'gia_thuyet' && /đoán/.test(r.chu), '3 ví dụ: ' + r.chu)
    daySo(k, ['Gà là chim.', 'Gà không có mỏ.'])
    ok(hoiCau(k, 'Chim có mỏ không?').chua_biet, 'có ví dụ ngược mà vẫn quy nạp')
    daySo(k, ['Mèo giống hổ.', 'Hổ có ria.'])
    const t = hoiCau(k, 'Mèo có ria không?')
    ok(t.tt === 'gia_thuyet', 'tương tự: ' + t.chu)
    return 'quy nạp 2 ví dụ: không; 3 ví dụ: giả thuyết; có ví dụ ngược: không; tương tự: giả thuyết'
  } },
  { gd: '3', so: 5, ten: 'Phản thực không rò rỉ', chay() {
    const k = moi(); daySo(k, ['Nếu trời mưa thì đường ướt.', 'Cá có vây.', 'Nếu cá không có vây thì cá bơi chậm.'])
    const truoc = k.anh(), n = k.nk.length
    const r = hoiCau(k, 'Nếu trời mưa thì sao?')
    ok(/đường có ướt|đường ướt/i.test(r.chu), r.chu)
    const r2 = hoiCau(k, 'Nếu cá không có vây thì sao?')
    ok(/bơi chậm/.test(r2.chu) && r2.ly_do.some((d) => /Cá có vây/i.test(d)), r2.chu)
    ok(k.anh() === truoc && k.nk.length === n, 'kho thật bị đổi')
    ok(/^Có/.test(hoiCau(k, 'Cá có vây không?').chu), 'câu thường bị ảnh hưởng')
    return 'kho thật không đổi một dòng'
  } },
  { gd: '3', so: 6, ten: 'Tính lại đúng khi mệnh đề gốc đổi', chay() {
    const k = moi(); daySo(k, ['Sẻ là chim.', 'Chim là động vật.'])
    ok(/^(Có|Có lẽ)/.test(hoiCau(k, 'Sẻ có phải là động vật không?').chu), 'trước')
    const nhom = k.nhomGanDay(1)[0].nhom
    k.hoanTacNhom(nhom)
    ok(hoiCau(k, 'Sẻ có phải là động vật không?').chua_biet, 'sau hoàn tác vẫn còn kết luận cũ')
    return 'kết luận phản ánh bản sửa'
  } },
  { gd: '3', so: 7, ten: 'Ngân sách: kho 20.000 mệnh đề, câu khó dưới 300 ms', chay() {
    const k = moi()
    for (let i = 0; i < 4000; i++) { day(k, `nút ${i} là nút ${Math.floor(i / 3)}.`); day(k, `nút ${i} có dấu ${i % 50}.`); day(k, `nút ${i} ở vùng ${i % 30}.`); day(k, `nút ${i} có màu ${i % 9}.`); day(k, `nút ${i} giống nút ${(i * 7) % 4000}.`) }
    let max = 0
    for (let i = 0; i < 30; i++) { const t0 = Date.now(); hoiCau(k, `Nút ${3999 - i} có dấu ${(i * 13) % 50} không?`); max = Math.max(max, Date.now() - t0) }
    ok(max < 300, `chậm nhất ${max} ms`)
    return `${k.menhDe().length} mệnh đề, chậm nhất ${max} ms (máy này; điện thoại cần đo thật)`
  } },
  { gd: '3', so: '7b', ten: 'Ngân sách, kho lớn gấp 5: 100.000 mệnh đề, câu khó dưới 300 ms', chay() {
    const k = moi(), N = 20000, t0 = Date.now()
    for (let i = 0; i < N; i++) { day(k, `nút ${i} là nút ${Math.floor(i / 3)}.`); day(k, `nút ${i} có dấu ${i % 50}.`); day(k, `nút ${i} ở vùng ${i % 30}.`); day(k, `nút ${i} có màu ${i % 9}.`); day(k, `nút ${i} giống nút ${(i * 7) % N}.`) }
    const nap = Date.now() - t0
    let max = 0
    for (let i = 0; i < 30; i++) { const t = Date.now(); hoiCau(k, `Nút ${N - 1 - i * 31} có dấu ${(i * 13) % 50} không?`); max = Math.max(max, Date.now() - t) }
    ok(k.menhDe().length >= 5 * N - 5, 'thiếu mệnh đề') // "nút 0 là nút 0" tự chỉ mình: không nhớ (chặn rác 24/12)
    ok(max < 300, `chậm nhất ${max} ms`)
    return `${k.menhDe().length} mệnh đề (dạy hết trong ${(nap / 1000).toFixed(1)} giây), câu khó chậm nhất ${max} ms`
  } },
  { gd: '3', so: 8, ten: 'Giải thích dễ hiểu (chủ chấm 30 chuỗi)', may: true },
  { gd: '3', so: 9, ten: 'Theo điều kiện và giải thích ngược', chay() {
    const k = moi(); daySo(k, ['Nếu trời mưa thì đường ướt.', 'Trời mưa.'])
    const r = hoiCau(k, 'Đường có ướt không?')
    ok(/Có lẽ có/.test(r.chu) && r.ly_do.some((d) => /nếu trời có mưa thì đường có ướt|nếu trời mưa thì đường ướt/i.test(d)), r.chu + ' | ' + r.ly_do[0])
    const k2 = moi(); daySo(k2, ['Nếu trời mưa thì đường ướt.', 'Nếu tuyết tan thì đường ướt.', 'Đường ướt.'])
    const v = hoiCau(k2, 'Vì sao đường ướt?')
    ok(v.ly_do.length === 2 && v.ly_do.every((d) => /Có thể vì/.test(d)), v.chu + ' ' + v.ly_do.join(' / '))
    return 'suy theo điều kiện đúng; “vì sao” liệt kê 2 giải thích có thể'
  } },
  { gd: '3', so: 10, ten: 'Mâu thuẫn ngang hàng: nêu cả hai bên và cho chọn', chay() {
    const k = moi(); day(k, 'Thủ đô của Úc là Xít-ni.'); day(k, 'Thủ đô của Úc là Can-bê-ra.', { k: 'goi', ten: 'sách' })
    const r = hoiCau(k, 'Thủ đô của Úc là gì?')
    ok(r.tt === 'mau_thuan' && r.chon, r.chu)
    k.chonBen(r.chon.cx, [r.chon.a, r.chon.b].find((p) => p.dt === 'can-bê-ra').id)
    const r2 = hoiCau(k, 'Thủ đô của Úc là gì?')
    ok(/Can-bê-ra/.test(r2.chu) && !/Xít-ni/.test(r2.chu), r2.chu)
    return 'nêu 2 bên kèm nguồn; chọn xong chỉ còn bên đúng'
  } },
  // ===== Giai đoạn 4 =====
  { gd: '4', so: 1, ten: 'Dò thiếu thuộc tính (chó, mèo, bò có 4 chân; ngựa?)', chay() {
    const k = moi(); daySo(k, ['Chó là thú.', 'Mèo là thú.', 'Bò là thú.', 'Ngựa là thú.', 'Chó có 4 chân.', 'Mèo có 4 chân.', 'Bò có 4 chân.'])
    capNhatThacMac(k)
    const ds = thacMacDangHien(k)
    ok(ds.some((q) => q.cau === 'Ngựa có 4 chân không?'), ds.map((q) => q.cau).join(' | '))
    return 'sinh đúng câu “Ngựa có 4 chân không?”'
  } },
  { gd: '4', so: 2, ten: 'Xếp hàng tò mò: câu chủ hỏi chưa trả lời được đứng đầu', chay() {
    const k = moi(); daySo(k, ['Sao chổi có đuôi.', 'Chó là thú.', 'Mèo là thú.', 'Bò là thú.', 'Ngựa là thú.', 'Chó có 4 chân.', 'Mèo có 4 chân.', 'Bò có 4 chân.'])
    k.dat('ch:c1', { id: 'c1', cau: 'Vì sao trời mưa?', xong: false, tao: k.gio() }, 'câu chưa trả lời', '')
    capNhatThacMac(k)
    const ds = thacMacDangHien(k)
    ok(ds[0] && /Vì sao trời mưa/.test(ds[0].cau), ds.map((q) => q.cau).join(' | '))
    return 'câu chủ hỏi đứng đầu'
  } },
  { gd: '4', so: 3, ten: 'Loại suy cấu trúc (mèo và hổ giống nhau, hổ ăn thịt → mèo?)', chay() {
    const k = moi(); daySo(k, ['Mèo là thú.', 'Hổ là thú.', 'Mèo có ria.', 'Hổ có ria.', 'Mèo có móng vuốt.', 'Hổ có móng vuốt.', 'Hổ có ăn thịt.'])
    const ds = loaiSuy(k)
    const y = ds.find((u) => u.t.ct === 'mèo' && u.t.dt === 'ăn thịt')
    ok(y, 'không sinh ý tưởng')
    // độ tin theo công thức tương tự: giống = 3/4 (f), 3/4 (c); "hổ ăn thịt" (1; 0,8)
    const mong = { f: 0.75, c: 0.75 * 0.75 * 0.8 }
    ok(Math.abs(y.tv.f - mong.f) < 1e-9 && Math.abs(y.tv.c - mong.c) < 1e-9, JSON.stringify(y.tv))
    return `ý tưởng “mèo có ăn thịt”, f = ${y.tv.f.toFixed(2)}, c = ${y.tv.c.toFixed(2)}`
  } },
  { gd: '4', so: 4, ten: 'Bác ý tưởng trái với điều đã xác minh', chay() {
    const k = moi(); daySo(k, ['Cá là động vật.', 'Ếch là động vật.', 'Cá có vây.', 'Ếch có vây.', 'Cá có mang.', 'Ếch có mang.', 'Ếch có chân.'])
    day(k, 'Cá không có chân.', { k: 'chu_xn' })
    ketHop(k, { phep: 'loai_suy' })
    ok(!k.tatCa('yt:').some((y) => y.t && y.t.ct === 'cá' && y.t.dt === 'chân'), 'ý tưởng trái điều đã xác minh vẫn vào kho ý tưởng')
    return 'bị loại ngay, không vào kho ý tưởng'
  } },
  { gd: '4', so: 5, ten: 'Cách ly: ý tưởng chưa kiểm chứng không lọt vào câu trả lời', chay() {
    const k = moi(); daySo(k, ['Mèo là thú.', 'Hổ là thú.', 'Mèo có ria.', 'Hổ có ria.', 'Mèo có móng vuốt.', 'Hổ có móng vuốt.', 'Hổ có ăn thịt.'])
    ketHop(k, { phep: 'loai_suy' })
    ok(k.tatCa('yt:').some((y) => y.t && y.t.ct === 'mèo'), 'chưa có ý tưởng')
    ok(hoiCau(k, 'Mèo có ăn thịt không?').chua_biet, 'ý tưởng lọt vào câu trả lời')
    return 'câu trả lời không dùng ý tưởng'
  } },
  { gd: '4', so: 6, ten: 'Ý tưởng xác nhận nhờ hệ quả: dùng được, ghi “NOVA suy ra”', chay() {
    const k = moi(); daySo(k, ['Mèo là thú.', 'Hổ là thú.', 'Mèo có ria.', 'Hổ có ria.', 'Mèo có móng vuốt.', 'Hổ có móng vuốt.', 'Hổ có ăn thịt.', 'Mèo mướp là một mèo.', 'Mèo mướp có ăn thịt.'])
    ketHop(k, { phep: 'loai_suy' })
    const y = k.tatCa('yt:').find((x) => x.t && x.t.ct === 'mèo' && x.t.dt === 'ăn thịt')
    ok(y, 'chưa có ý tưởng')
    ok(thuNghiem(k, y.id) === 'xac_nhan', 'không xác nhận')
    const r = hoiCau(k, 'Mèo có ăn thịt không?')
    ok(/NOVA suy ra, chưa ai xác nhận/.test(r.chu) && r.tt === 'gia_thuyet', r.chu)
    return r.chu
  } },
  { gd: '4', so: 7, ten: 'Chống tràn: ép sinh ý tưởng 250 lượt trong hơn 300 ngày', chay() {
    const k = moi(); let gio = Date.UTC(2026, 11, 20, 8); k.gio = () => gio
    for (let i = 0; i < 60; i++) daySo(k, [`loài ${i} là nhóm.`, `loài ${i} có a.`, `loài ${i} có b.`, `loài ${i} có riêng ${i}.`])
    for (let n = 0; n < 1000; n++) { if (n % 3 === 0) gio += 864e5; if (n % 4) continue; ketHop(k, { phep: 'loai_suy' }); if (n % 5 === 0) capNhatThacMac(k) }
    const yt = k.tatCa('yt:').length
    const theoNgay = new Map(); for (const q of k.tatCa('tm:')) { const d = Math.floor(q.tao / 864e5); theoNgay.set(d, (theoNgay.get(d) || 0) + 1) }
    const maxNgay = Math.max(0, ...theoNgay.values())
    ok(yt <= GIOI_HAN.y_tuong, `kho ý tưởng ${yt}`)
    ok(maxNgay <= GIOI_HAN.cau_moi_ngay + GIOI_HAN.y_moi_lan * 3, `một ngày ${maxNgay} câu`)
    ok(thacMacDangHien(k).length <= 5, 'hiện quá 5 câu')
    return `kho ý tưởng ${yt} ≤ 200; hiện ≤ 5 câu`
  } },
  { gd: '4', so: 8, ten: 'Ngân sách chạy ngầm trên điện thoại (≤ 50 ms mỗi lát, ≤ 5%)', may: true },
  { gd: '4', so: 9, ten: 'Hoàn tác: xác nhận một ý tưởng rồi hoàn tác', chay() {
    const k = moi(); daySo(k, ['Mèo là thú.', 'Hổ là thú.', 'Mèo có ria.', 'Hổ có ria.', 'Mèo có móng vuốt.', 'Hổ có móng vuốt.', 'Hổ có ăn thịt.'])
    ketHop(k, { phep: 'loai_suy' })
    const truoc = k.anh()
    const y = k.tatCa('yt:').find((x) => x.t && x.t.ct === 'mèo')
    thuNghiem(k, y.id)
    const q = thacMacDangHien(k).find((x) => x.y_tuong === y.id)
    ok(q, 'không hỏi chủ để thử ý tưởng')
    traLoiThacMac(k, q.id, 'co')
    ok(/^Có lẽ có|^Có/.test(hoiCau(k, 'Mèo có ăn thịt không?').chu), 'trả lời Có mà chưa học')
    for (const g of k.nhomGanDay(2)) k.hoanTacNhom(g.nhom)
    ok(k.anh() === truoc, 'kho không về như trước')
    return 'kho và ý tưởng về đúng như trước'
  } },
  { gd: '4', so: 10, ten: 'Bỏ qua 2 lần thì thôi hỏi; câu trả lời đi vào kho như một lần dạy', chay() {
    const k = moi(); let gio = Date.UTC(2026, 11, 20); k.gio = () => gio
    daySo(k, ['Chó là thú.', 'Mèo là thú.', 'Bò là thú.', 'Ngựa là thú.', 'Dê là thú.', 'Chó có 4 chân.', 'Mèo có 4 chân.', 'Bò có 4 chân.'])
    capNhatThacMac(k)
    const q = thacMacDangHien(k).find((x) => /4 chân/.test(x.cau))
    traLoiThacMac(k, q.id, 'bo_qua'); gio += 31 * 864e5; capNhatThacMac(k)
    ok(thacMacDangHien(k).some((x) => x.id === q.id), 'hết 30 ngày phải hỏi lại')
    traLoiThacMac(k, q.id, 'bo_qua'); gio += 61 * 864e5; capNhatThacMac(k)
    ok(!thacMacDangHien(k).some((x) => x.id === q.id), 'bỏ qua 2 lần vẫn hỏi')
    const q2 = thacMacDangHien(k).find((x) => /4 chân/.test(x.cau) && x.id !== q.id)
    ok(q2, 'không hỏi con vật còn lại')
    traLoiThacMac(k, q2.id, 'co')
    const p = k.cua(q2.t.ct).find((x) => x.dt === '4 chân')
    ok(p && p.nguon[0].k === 'chu' && tv(p).f === 1, 'câu trả lời không vào kho')
    return 'bỏ qua 2 lần thì thôi; trả lời Có thành mệnh đề nguồn “chủ”'
  } },
  // ===== Phần thêm (sau giai đoạn 4) =====
  { gd: 'thêm', so: 1, ten: 'Bộ nhớ đệm kết luận: hỏi lại dùng đệm, dạy điều mới thì không trả lời cũ', chay() {
    const k = moi(); daySo(k, ['Chim là động vật.', 'Chim có bay.', 'Sẻ là chim.', 'Sáo là chim.'])
    const a = hoiCau(k, 'Sẻ có bay không?').chu, t0 = k.demTrung
    ok(hoiCau(k, 'Sẻ có bay không?').chu === a && k.demTrung === t0 + 1, 'lần hỏi thứ hai không dùng đệm')
    day(k, 'Sẻ không bay.')
    ok(/không/.test(hoiCau(k, 'Sẻ có bay không?').chu), 'vẫn trả lời theo kết luận cũ sau khi dạy ngoại lệ')
    ok(/^Có lẽ có/.test(hoiCau(k, 'Sáo có bay không?').chu), 'xóa đệm nhầm chỗ')
    day(k, 'Chim không bay.')
    ok(!/^Có lẽ có/.test(hoiCau(k, 'Sáo có bay không?').chu), 'đệm không xóa khi loại cha đổi')
    return 'trúng đệm khi hỏi lại; ngoại lệ mới và loại cha đổi đều làm mới câu trả lời'
  } },
  { gd: 'thêm', so: 2, ten: 'Tên khác: “X còn gọi là Y” gộp hai khái niệm, hoàn tác được', chay() {
    const k = moi(); daySo(k, ['Thành phố Hồ Chí Minh ở Việt Nam.', 'Việt Nam ở châu Á.', 'Sài Gòn có chợ Bến Thành.'])
    const truoc = k.anh()
    const r = day(k, 'Thành phố Hồ Chí Minh còn gọi là Sài Gòn.')
    ok(r.ket === 'gop', 'không gộp')
    ok(/^Có/.test(hoiCau(k, 'Thành phố Hồ Chí Minh có chợ Bến Thành không?').chu), 'tên chính không nhận điều đã biết về tên khác')
    ok(/Việt Nam/.test(hoiCau(k, 'Sài Gòn ở đâu?').chu), 'tên khác không tra được')
    ok(/^Có/.test(hoiCau(k, 'Sài Gòn ở châu Á không?').chu), 'tên khác không suy luận được')
    k.hoanTacNhom(k.nk.at(-1).nhom)
    ok(k.anh() === truoc, 'hoàn tác không về như cũ')
    return 'gộp xong hỏi bằng tên nào cũng được; hoàn tác về như cũ'
  } },
  { gd: 'thêm', so: 3, ten: 'Tự phát hiện hai tên có thể là một, hỏi chủ', chay() {
    const k = moi()
    daySo(k, ['Mèo mun là thú.', 'Mèo mun có 4 chân.', 'Mèo mun có đuôi.', 'Mun là thú.', 'Mun có 4 chân.', 'Mun có đuôi.', 'Mun có mắt xanh.',
      'Mèo vàng là thú.', 'Mèo vàng có 4 chân.', 'Mèo vàng có đuôi.', 'Mèo vàng có lông vàng.', 'Vàng là thú.', 'Vàng có 4 chân.', 'Vàng có đuôi.', 'Vàng có lông vàng.', 'Chó là thú.', 'Chó có 4 chân.'])
    capNhatThacMac(k)
    const ds = thacMacDangHien(k).filter((q) => q.kieu === 'gop')
    ok(ds.length === 1 && /vàng/i.test(ds[0].cau), 'không hỏi đúng cặp trùng (' + ds.map((q) => q.cau).join('; ') + ')')
    traLoiThacMac(k, ds[0].id, 'khong'); capNhatThacMac(k)
    ok(!thacMacDangHien(k).some((q) => q.kieu === 'gop'), 'trả lời Không rồi vẫn hỏi lại')
    day(k, 'Mèo mun có mắt xanh.'); capNhatThacMac(k)
    const q = thacMacDangHien(k).find((x) => x.kieu === 'gop')
    ok(q, 'không hỏi cặp mun / mèo mun')
    traLoiThacMac(k, q.id, 'co')
    ok(k.khoaCua('mun') === k.khoaCua('mèo mun'), 'trả lời Có mà không gộp')
    return 'hỏi “' + q.cau + '”; Không thì thôi hỏi, Có thì gộp'
  } },
  { gd: 'thêm', so: 4, ten: 'Trí nhớ phương pháp: “Cách V X: …”, mượn cách của loại cha hoặc vật giống', chay() {
    const k = moi(); daySo(k, ['Cây là thực vật.', 'Cây xoài là cây.', 'Cách chăm sóc cây: tưới nước, bón phân.', 'Cam là quả.', 'Bưởi giống cam.', 'Cách bóc cam: bóc vỏ, tách múi.'])
    const a = hoiCau(k, 'Cách chăm sóc cây là gì?')
    ok(/tưới nước/.test(a.chu) && a.tt !== 'chua_biet', 'không nhớ cách đã dạy')
    const b = hoiCau(k, 'Cách chăm sóc cây xoài là gì?')
    ok(/tưới nước/.test(b.chu) && b.tt === 'chua_chac', 'không mượn cách của loại cha: ' + b.chu)
    const c = hoiCau(k, 'Làm sao để bóc bưởi?')
    ok(/tách múi/.test(c.chu) && c.tt === 'gia_thuyet', 'không mượn cách của vật giống: ' + c.chu)
    ok(hoiCau(k, 'Cách tưới cam là gì?').chua_biet, 'bịa ra cách chưa ai dạy')
    return 'cây xoài mượn của cây (chưa chắc); bưởi mượn của cam (giả thuyết)'
  } },
  { gd: 'thêm', so: 5, ten: 'Chuyển phương pháp thành ý tưởng, hỏi chủ, trả lời Có thì vào kho', chay() {
    const k = moi(); daySo(k, ['Chó là thú.', 'Mèo là thú.', 'Chó có 4 chân.', 'Mèo có 4 chân.', 'Chó có lông.', 'Mèo có lông.', 'Cách chăm sóc chó: cho ăn, tắm.'])
    const u = chuyenPhuongPhap(k)
    ok(u.length === 1 && u[0].t.ct === 'mèo', 'không đề xuất cho mèo')
    ketHop(k, { phep: 'chuyen_pp' })
    const y = k.tatCa('yt:').find((x) => x.phep === 'chuyen_pp')
    ok(thuNghiem(k, y.id) === 'cho', 'không hỏi chủ')
    const q = thacMacDangHien(k).find((x) => x.y_tuong === y.id)
    traLoiThacMac(k, q.id, 'co')
    ok(/cho ăn/.test(hoiCau(k, 'Cách chăm sóc mèo là gì?').chu), 'trả lời Có mà không vào kho')
    return 'hỏi “' + q.cau + '”'
  } },
  { gd: 'thêm', so: 6, ten: 'Loại suy quan hệ: thủ đô của A là B, B ở A (2 cặp mẫu) → Pa-ri ở Pháp', chay() {
    const k = moi(); daySo(k, ['Việt Nam là một quốc gia.', 'Nhật Bản là một quốc gia.', 'Pháp là một quốc gia.', 'Thủ đô của Việt Nam là Hà Nội.', 'Hà Nội ở Việt Nam.',
      'Thủ đô của Nhật Bản là Tô-ky-ô.', 'Tô-ky-ô ở Nhật Bản.', 'Thủ đô của Pháp là Pa-ri.', 'Huế ở Việt Nam.', 'Ai Cập ở châu Phi.', 'Cá voi ở biển.'])
    const ra = loaiSuyQuanHe(k).map((x) => `${x.t.ct} ${x.t.qh} ${x.t.dt}`)
    ok(ra.includes('pa-ri ở pháp'), 'không ra “Pa-ri ở Pháp”')
    ok(ra.length === 1, 'ra ý tưởng thừa: ' + ra.join('; '))
    return 'chỉ ra “Pa-ri ở Pháp”, không ra thủ đô của châu Phi hay biển'
  } },
  { gd: 'thêm', so: 7, ten: 'So sánh giả thuyết trong thế giới tạm: hệ quả trái thực tế thì xếp sau', chay() {
    const k = moi(); daySo(k, ['Nếu trời mưa thì đường ướt.', 'Nếu trời mưa thì đất ướt.', 'Nếu tuyết tan thì đường ướt.', 'Nếu tuyết tan thì suối đầy.', 'Đất không ướt.', 'Suối đầy.'])
    const truoc = k.anh()
    const r = hoiCau(k, 'Vì sao đường ướt?')
    const i1 = r.ly_do.findIndex((x) => /tuyết tan/.test(x)), i2 = r.ly_do.findIndex((x) => /Có thể vì trời mưa/.test(x))
    ok(i1 >= 0 && i2 > i1, 'xếp hạng sai: ' + r.ly_do.join(' | '))
    ok(r.ly_do.some((x) => /thực tế không phải/.test(x)) && r.ly_do.some((x) => /đúng là vậy/.test(x)), 'không nêu hệ quả')
    ok(k.anh() === truoc, 'thử giả thuyết làm đổi kho thật')
    return 'tuyết tan (suối đầy: khớp) xếp trên trời mưa (đất ướt: trái); kho không đổi'
  } },
  { gd: 'thêm', so: 8, ten: 'Chào hỏi, trò chuyện: hiểu câu giao tiếp thường gặp, không lẫn với tri thức', chay() {
    const k = moi(); daySo(k, ['Chim là động vật.', 'Chim có bay.', 'Sẻ là chim.'])
    const truoc = k.menhDe().length
    const ngay = new Date(2026, 11, 20, 8, 5)
    const thu = { 'Xin chào!': /^(Chào|Xin chào)/, 'chào NOVA': /^(Chào|Xin chào)/, 'Hello': /^(Chào|Xin chào)/, 'Bạn khỏe không?': /[Kk]hỏe|ổn/, 'NOVA ơi, bạn là ai?': /Mình là NOVA/,
      'Cảm ơn bạn nhiều nhé': /Không có gì|vui/, 'Tạm biệt': /Tạm biệt|Hẹn gặp/, 'Bạn làm được gì?': /Dạy mình/, 'Mấy giờ rồi?': /8 giờ 05, chủ nhật, ngày 20 tháng 12/, 'Giỏi quá!': /Cảm ơn|Hihi|khen/, 'Tôi tên gì?': /chưa biết tên/,
      'Chào buổi sáng': /[Bb]uổi sáng/, 'Bạn ăn cơm chưa?': /ăn/, 'Tôi mệt quá': /[Nn]ghỉ/, 'Ai tạo ra bạn?': /Claude/, 'Bạn mấy tuổi?': /tuổi/,
      'Bạn có cần mạng không?': /mất mạng vẫn/, 'Kể chuyện cười đi': /./, 'Đố vui đi': /Đáp án/, 'Chúc mừng năm mới': /năm mới/, 'Thời tiết hôm nay thế nào?': /không lên mạng/ }
    for (const [c, r] of Object.entries(thu)) { const t = traLoiGiaoTiep(k, c, ngay); ok(t && r.test(t.chu), `“${c}” → ${t ? t.chu : 'không hiểu'}`) }
    for (const c of ['Sẻ có bay không?', 'Chim là động vật.', 'Bạn bè là người thân.', 'Chào mào là chim.', 'Tôi có hai con mèo.', 'Không khí có ô-xi.', 'Thời tiết là trạng thái của khí quyển.', 'Mèo vui.'])
      ok(!traLoiGiaoTiep(k, c, ngay), `câu tri thức bị coi là giao tiếp: ${c}`)
    // Câu ghép: đáp phần chào, phần sau để hiểu như tri thức; "Không, …" chỉ là lời đệm.
    const g = traLoiGiaoTiep(k, 'Chào NOVA, sẻ có bay không?', ngay)
    ok(g && /hào/.test(g.chu) && g.con === 'sẻ có bay không?', 'không tách câu ghép')
    ok(/Có lẽ có/.test(hoiCau(k, g.con).chu), 'phần sau câu ghép không hiểu được')
    const g2 = traLoiGiaoTiep(k, 'Không, sẻ không bay.', ngay)
    ok(g2 && g2.chu === '' && g2.con === 'sẻ không bay.', 'lời đệm “Không,” bị đáp riêng')
    ok(/Có lẽ có/.test(hoiCau(k, 'NOVA ơi, sẻ có bay không ạ?').chu), 'không bỏ được lời gọi và từ đệm')
    ok(k.menhDe().length === truoc, 'giao tiếp làm thêm mệnh đề')
    return `hiểu ${Object.keys(thu).length} kiểu câu giao tiếp và câu ghép; câu tri thức vẫn đi đúng đường`
  } },
  { gd: 'thêm', so: 9, ten: 'Dạy NOVA cách đáp và tên của chủ; hoàn tác được', chay() {
    const k = moi(); const truoc = k.anh()
    const a = traLoiGiaoTiep(k, 'Tôi tên là dương.')
    ok(/Dương/.test(a.chu), 'không nhớ tên')
    for (let i = 0; i < 10; i++) ok(/chào Dương/i.test(traLoiGiaoTiep(k, 'Xin chào', new Date(2026, 0, 1, 9)).chu), 'chào không gọi tên')
    ok(/Dương/.test(traLoiGiaoTiep(k, 'Bạn có nhớ tên tôi không?').chu), 'không nhắc lại được tên')
    const b = traLoiGiaoTiep(k, 'Khi tôi nói “Chúc mừng năm mới” thì trả lời “Chúc Dương năm mới vui vẻ!”')
    ok(/Đã nhớ/.test(b.chu), 'không dạy được câu đáp')
    ok(traLoiGiaoTiep(k, 'chúc mừng năm mới!!').chu === 'Chúc Dương năm mới vui vẻ!', 'không đáp đúng câu đã dạy')
    traLoiGiaoTiep(k, 'Khi tôi nói xin chào thì trả lời Chào chủ nhân!')
    ok(traLoiGiaoTiep(k, 'Xin chào').chu === 'Chào chủ nhân!', 'câu chủ dạy không được ưu tiên hơn câu gốc')
    const k2 = Kho.nhap(k.xuat())
    ok(traLoiGiaoTiep(k2, 'Chúc mừng năm mới').chu === 'Chúc Dương năm mới vui vẻ!', 'xuất / nhập mất câu giao tiếp')
    for (const g of k.nhomGanDay(3)) k.hoanTacNhom(g.nhom)
    ok(k.anh() === truoc, 'hoàn tác không về như cũ')
    return 'nhớ tên, đáp đúng câu đã dạy (ưu tiên hơn câu gốc), giữ khi xuất / nhập, hoàn tác về như cũ'
  } },
  { gd: 'thêm', so: 10, ten: 'Thầy AI: câu hai AI cùng đồng ý là “đã xác minh”, trả lời thắc mắc, học lại không cộng thêm', chay() {
    const k = moi(); daySo(k, ['Chim có cánh.'])
    ghiCauChuaBiet(k, 'Cá heo có mang không?')
    ok(cauHoiChoThay(k).includes('Cá heo có mang không?'), 'không gửi câu chưa trả lời được cho thầy')
    ghiCauChuaBiet(k, 'Mèo ăn gì'); ghiCauChuaBiet(k, 'con mèo nhà ai mà dễ thương dị', 'chua_hieu')
    ok(cauHoiChoThay(k).includes('Mèo ăn gì?'), 'câu hỏi gõ thiếu "?" không gửi thầy')
    ok(!cauHoiChoThay(k).some((c) => /dễ thương/.test(c)) && cauChuaHieuChoThay(k).includes('con mèo nhà ai mà dễ thương dị'), 'câu chưa hiểu không gửi thầy riêng')
    daGuiChuaHieu(k, ['con mèo nhà ai mà dễ thương dị'])
    ok(!cauChuaHieuChoThay(k).length, 'câu chưa hiểu gửi rồi vẫn gửi lại')
    const bai = { seq: 1, chu_de: 'thử', cau: ['Cá heo là thú.', 'Chim có cánh.', 'Câu này không theo mẫu nào cả hết'], tra_loi: [{ hoi: 'Cá heo có mang không?', cau: ['Cá heo không có mang.'] }] }
    const r = hocBai(k, bai)
    ok(r.moi === 2 && r.them === 1 && r.khong_hieu === 1 && r.tra_loi === 1, 'đếm sai: ' + JSON.stringify(r))
    const p = k.cua(k.khoaCua('cá heo')).find((x) => x.qh === 'là')
    ok(p && p.tt === 'da_xac_minh' && p.nguon.length === 2, 'câu thầy dạy chưa là “đã xác minh”')
    ok(/^Không/.test(hoiCau(k, 'Cá heo có mang không?').chu), 'không trả lời được câu thầy đã dạy')
    ok(k.tatCa('ch:').filter((c) => c.cau === 'Cá heo có mang không?').every((c) => c.xong), 'câu chưa trả lời không được đánh dấu xong')
    ok(k.cauHinh('thay_tu', 0) === 1, 'không nhớ đã học tới bài nào')
    const n = k.nk.length; const r2 = hocBai(k, bai)
    ok(r2.moi === 0 && r2.them === 0, 'học lại bài cũ vẫn cộng bằng chứng')
    ok(k.nk.length - n <= 1, 'học lại bài cũ ghi thêm nhật ký')
    return 'câu thầy dạy: 2 nguồn, đã xác minh; giải thắc mắc; học lại không cộng thêm'
  } },
  { gd: 'thêm', so: 11, ten: 'Đang huấn luyện: khác ý thì theo thầy; tắt huấn luyện thì theo chủ', chay() {
    const k = moi(); day(k, 'Dơi là chim.'); day(k, 'Dơi không là thú.')
    hocBai(k, { seq: 1, cau: ['Dơi không là chim.'] }, true)
    const cuaDoi = () => k.menhDe().filter((x) => x.ct === k.khoaCua('dơi'))
    const ds = cuaDoi().filter((x) => x.qh === 'là' && x.dt === k.khoaCua('chim'))
    ok(ds.find((x) => tv(x).f < 0.5)?.tt === 'da_xac_minh' && ds.find((x) => tv(x).f > 0.5)?.tt === 'bi_bac_bo', 'đang huấn luyện mà không theo thầy')
    hocBai(k, { seq: 2, cau: ['Dơi là thú.'] }, false)
    const ds2 = cuaDoi().filter((x) => x.dt === k.khoaCua('thú'))
    ok(ds2.find((x) => tv(x).f < 0.5)?.tt !== 'bi_bac_bo' && ds2.find((x) => tv(x).f > 0.5)?.tt === 'bi_bac_bo', 'tắt huấn luyện mà không theo chủ')
    ok(/thầy AI/.test(hoiCau(k, 'Dơi có phải là chim không?').ly_do.join(' ')), '“Vì sao” không ghi nguồn thầy AI')
    return 'huấn luyện bật → bên thầy thắng; tắt → bên chủ thắng; lý do ghi “thầy AI dạy”'
  } },
  { gd: 'thêm', so: 12, ten: 'Báo cáo học tập: đếm câu mới mỗi ngày theo nguồn', chay() {
    const k = moi(); let bay = new Date(2026, 11, 18, 9).getTime(); k.gio = () => bay
    day(k, 'Chim có cánh.'); hocBai(k, { seq: 1, cau: ['Cá heo là thú.', 'Cá mập là cá.'] })
    bay += 86400e3; hocBai(k, { seq: 2, cau: ['Mèo là thú.'] }); day(k, 'Mèo có ria.')
    const bc = baoCaoHoc(k, 7, null, bay)
    const h = bc.ngay.at(-1), q = bc.ngay.at(-2)
    ok(bc.ngay.length === 7 && h.thay === 1 && h.chu === 1 && q.thay === 2 && q.chu === 1, 'đếm sai: ' + JSON.stringify([q, h]))
    ok(bc.cau.length === 2 && bc.cau.some((c) => c.nguon === 'thay' && /Mèo là thú/.test(c.cau)), 'danh sách câu trong ngày sai')
    return 'đếm đúng theo ngày và nguồn, có danh sách câu từng ngày'
  } },
  { gd: 'thêm', so: 13, ten: 'Đoán ý câu nói tự nhiên (cách A, trên máy): sửa về mẫu, tên gõ khác kiểu, nhớ cách nói đã xác nhận', chay() {
    const k = moi(); daySo(k, ['Cá mập là cá.', 'Cá có vây.', 'Sẻ là chim.', 'Chim có cánh.', 'Chim bay.', 'Hà Nội ở Việt Nam.', 'Cá voi là thú.', 'Thủ đô của Nhật Bản là Tô-ky-ô.', 'Tô-ky-ô ở Nhật Bản.'])
    const cap = [['Con cá mập có cái vây hông?', 'Cá mập có vây không?'], ['Hà Nội nằm chỗ nào?', 'Hà Nội ở đâu?'], ['Sẻ bay được không', 'Sẻ có bay không?'],
      ['Tại sao sẻ có cánh?', 'Vì sao sẻ có cánh?'], ['Cá voi là cá phải không?', 'Cá voi có phải là cá không?'], ['Mình muốn biết cá voi là con gì', 'Cá voi là gì?'], ['Cá mập sống ở đâu vậy?', 'Cá mập ở đâu?']]
    for (const [noi, mau] of cap) { const d = doanYA(k, noi); ok(d.cau && d.cach === 'A' && hoiCau(k, d.cau).chu === hoiCau(k, mau).chu, `“${noi}” → ${JSON.stringify(d.cau)}, cần nghĩa như “${mau}”`) }
    ok(doanYA(k, 'Tokyo ở đâu?', true).cau === 'Tô-ky-ô ở đâu?', 'không nhận ra Tokyo là Tô-ky-ô')
    ok(!doanYA(k, 'Sao Hỏa ở đâu?', true).cau, 'đoán bừa tên chưa biết')
    ok(doanYA(k, 'Cá mập có vây?').cau === 'Cá mập có vây không?', 'không ra câu kế thừa từ loại cha')
    day(k, 'Chó có bốn chân.')
    const lo = doanYA(k, 'Con cún có mấy chân?')
    ok(!lo.cau || !/chó/i.test(lo.cau), 'cách A không được đoán chữ đồng nghĩa (cún = chó), phải để cách B so nghĩa')
    ok(chonTheoNghia(['A?', 'B?'], [0.79, 0.5])?.ds.join() === 'A?' && chonTheoNghia(['A?', 'B?', 'C?'], [0.72, 0.7, 0.6]).ds.join() === 'A?,B?' && !chonTheoNghia(['A?'], [0.6]), 'cách B chọn sai ngưỡng')
    k.dat('dy:' + boDau('Cá mập có mấy cái vây?'), { noi: 'Cá mập có mấy cái vây?', cau: 'Cá mập có vây không?' }, 'đoán ý', '', 'chu')
    ok(doanYA(k, 'cá mập có mấy cái vây').cach === 'nho', 'không nhớ cách nói chủ đã xác nhận')
    return '7 cách nói thường gặp về đúng mẫu, Tokyo = Tô-ky-ô, không đoán bừa, nhớ cách nói đã xác nhận'
  } },
  { gd: 'thêm', so: 14, ten: 'Tò mò hỏi hai tên gần giống (bỏ dấu giống hệt) có phải là một không', chay() {
    const k = moi(); daySo(k, ['Tô-ky-ô ở Nhật Bản.', 'Tokyo là một thành phố.', 'Cá heo là thú.', 'Cá hồi là cá.'])
    const g = timKhoangTrong(k).filter((x) => x.loai === 'ten_gan')
    ok(g.length === 1 && [g[0].a, g[0].b].sort().join('|') === [k.khoaCua('Tô-ky-ô'), k.khoaCua('Tokyo')].sort().join('|'), 'không thấy / thấy sai cặp tên gần giống: ' + JSON.stringify(g))
    capNhatThacMac(k)
    const q = thacMacDangHien(k).find((x) => x.kieu === 'gop')
    ok(q && /có phải là một không/.test(q.cau), 'không hỏi chủ')
    traLoiThacMac(k, q.id, 'co')
    ok(k.khoaCua('Tokyo') === k.khoaCua('Tô-ky-ô'), 'trả lời Có mà không gộp')
    return 'hỏi “… có phải là một không?”; Có thì gộp; cá heo / cá hồi không bị hỏi'
  } },
  { gd: 'thêm', so: 15, ten: 'Kho trên mây: ảnh chụp bộ não nạp lại y hệt, học tiếp không trùng số, không hoàn tác mất ảnh chụp', chay() {
    const k = moi(); daySo(k, ['Chim là động vật.', 'Chim có cánh.', 'Sẻ là chim.', 'Nếu trời mưa thì đường ướt.', 'Thành phố Hồ Chí Minh ở Việt Nam.', 'Thành phố Hồ Chí Minh còn gọi là Sài Gòn.'])
    hocBai(k, { seq: 7, chu_de: 'thử', cau: ['Cá heo là thú.', 'Cá heo không có mang.'] })
    const anh = JSON.parse(JSON.stringify(k.anhChup()))
    const k2 = Kho.tuAnh(anh)
    ok(k2.anh() === k.anh(), 'nạp ảnh chụp không ra bộ não y hệt')
    ok(hoiCau(k2, 'Sẻ có cánh không?').chu === hoiCau(k, 'Sẻ có cánh không?').chu && /Việt Nam/.test(hoiCau(k2, 'Sài Gòn ở đâu?').chu), 'não nạp từ ảnh chụp trả lời khác')
    ok(k2.cauHinh('thay_tu', 0) === 7, 'không nhớ đã học tới bài nào của thầy')
    const truocId = new Set(k2.menhDe().map((p) => p.id))
    day(k2, 'Cá voi là thú.')
    const moiP = k2.menhDe().find((p) => p.cau === 'Cá voi là thú.')
    ok(moiP && !truocId.has(moiP.id) && k2.nk.at(-1).seq > anh.seq, 'học tiếp bị trùng số với ảnh chụp')
    ok(!k2.nhomGanDay(20).some((g) => g.nhom.startsWith('anh')) && !k2.hoanTacNhom('anh' + anh.seq), 'hoàn tác được ảnh chụp')
    for (const g of k2.nhomGanDay(1)) k2.hoanTacNhom(g.nhom)
    const k3 = Kho.nhap(k2.xuat())
    ok(k3.anh() === k2.anh(), 'xuất / nhập não có ảnh chụp bị sai')
    let loi = ''; try { const h = JSON.parse(JSON.stringify(anh)); h.S[0][1] = 'sửa'; Kho.tuAnh(h) } catch (e) { loi = e.message }
    ok(/hỏng/.test(loi), 'không phát hiện ảnh chụp bị sửa')
    return 'nạp lại y hệt, trả lời như cũ, học tiếp không trùng số, xuất / nhập được, ảnh chụp hỏng bị từ chối'
  } },
  { gd: 'thêm', so: 16, ten: 'Bộ tính toán: phép tính, số bằng chữ, phân số, đổi đơn vị, so sánh, chẵn lẻ, nguyên tố; không bắt nhầm câu tri thức', chay() {
    const DUNG = [
      ['15 nhân 7 bằng mấy?', '15 × 7 = 105.'], ['(3 + 5) x 2 = ?', '(3 + 5) × 2 = 16.'], ['Tính 2 + 3 * 4', '2 + 3 × 4 = 14.'],
      ['17 chia 5', '17 : 5 = 3 (dư 2)'], ['20% của 150', '= 30.'], ['căn bậc hai của 81', '√81 = 9.'], ['căn 2', '√2 ≈ 1,414214.'],
      ['mười lăm cộng hai mươi mốt', '15 + 21 = 36.'], ['một trăm lẻ năm trừ 5', '105 − 5 = 100.'], ['hai triệu ba trăm nghìn cộng 1', '= 2.300.001.'],
      ['1/2 + 1/3', '1/2 + 1/3 = 5/6.'], ['2 mũ 10', '= 1.024.'], ['5 bình phương', '= 25.'], ['2,5 + 1,25', '= 3,75.'], ['1.000.000 : 4', '= 250.000.'],
      ['0,1 + 0,2', '= 0,3.'], ['1 chia 3', '1/3 (≈ 0,333)'], ['-5 + 3', '−5 + 3 = −2.'], ['10 chia 0', 'Không chia được cho 0.'], ['căn -4', 'số âm'],
      ['3 km bằng bao nhiêu m?', '3 km = 3.000 m.'], ['500 g bằng bao nhiêu kg', '500 g = 0,5 kg.'], ['2 giờ 30 phút bằng bao nhiêu phút', '= 150 phút.'],
      ['1 giờ rưỡi bằng bao nhiêu phút', '= 90 phút.'], ['2 lạng bằng bao nhiêu g', '= 200 g.'], ['1 ngày có bao nhiêu giờ', '1 ngày = 24 giờ.'], ['2 kg bằng bao nhiêu m', 'khác loại đo'],
      ['7 là số chẵn hay lẻ', '7 là số lẻ.'], ['7 có phải số chẵn không', 'Không. 7 là số lẻ.'], ['97 có phải là số nguyên tố không', 'Có.'], ['91 có phải số nguyên tố không', 'Không.'],
      ['3/4 lớn hơn 2/3 không', 'Có. 3/4 > 2/3.'], ['12 và 21 số nào lớn hơn', '21 lớn hơn.'],
      ['Số nào lớn hơn, 7 hay 12?', '12 lớn hơn.'], ['Số lớn nhất trong 3, 9, 5 là số nào?', '9 lớn nhất.'], ['Số bé nhất: 4, 8, 1', '1 nhỏ nhất.'],
      ['Sắp xếp 5, 2, 9 từ bé đến lớn', 'Từ bé đến lớn: 2, 5, 9.'], ['Sắp xếp 5; 2; 9 từ lớn đến bé', 'Từ lớn đến bé: 9, 5, 2.'], ['So sánh 15 và 51', '15 < 51'], ['So sánh 1/2 và 0,5', 'bằng nhau'],
    ]
    for (const [c, mong] of DUNG) { const r = tinhToan(c); ok(r && r.tt === 'tinh' && r.chu.includes(mong), `“${c}” → ${r && r.chu} (mong: ${mong})`) }
    const vs = tinhToan('2 + 3 x 4').ly_do.join('\n')
    ok(/Nhân, chia trước/.test(vs) && /3 × 4 = 12/.test(vs) && /Nguồn:/.test(vs), 'Vì sao? không có các bước')
    ok(/Quy đồng/.test(tinhToan('1/2 + 1/3').ly_do.join(' ')), 'phân số không quy đồng')
    for (const c of ['Năm 1945, Việt Nam độc lập.', 'Chó có 4 chân không?', 'Hai con mèo có mấy chân?', 'Có mấy con mèo?', 'Một con chó', 'Việt Nam có bao nhiêu tỉnh?', 'Sài Gòn ở đâu?', 'Tôi có 5 quả táo', '3 km là gì', 'mấy giờ rồi', 'Xin chào!', 'So sánh gà và vịt', 'Số lớn nhất có 2 chữ số là số nào?'])
      ok(tinhToan(c) === null, `bắt nhầm câu thường “${c}”: ${JSON.stringify(tinhToan(c))}`)
    return `${DUNG.length} phép đúng, có các bước “Vì sao?”, 11 câu thường không bị bắt nhầm`
  } },
  { gd: 'thêm', so: 17, ten: 'Câu hỏi về NOVA: hiểu tiếng Việt không, học thế nào, có phải ChatGPT; nói khác mẫu vẫn hiểu; khách không thấy gợi ý dạy', chay() {
    const k = moi()
    const thu = { 'bạn hiểu tiếng Việt không?': /hiểu tiếng Việt/, 'Bạn có hiểu tôi nói không': /hiểu tiếng Việt/, 'Bạn biết tiếng Anh không?': /chỉ hiểu tiếng Việt/,
      'Ai dạy bạn?': /thầy AI/, 'Bạn học bằng cách nào?': /ba nguồn/, 'Bạn biết bao nhiêu điều?': /\d+ điều/, 'Bạn biết làm toán không?': /tính chính xác/,
      'Bạn có phải ChatGPT không?': /không phải ChatGPT/, 'Bạn khác ChatGPT thế nào?': /mạng nơ-ron/, 'Bạn có bao giờ sai không?': /không bịa/, 'Bạn là mã nguồn mở không?': /github/ }
    for (const [c, r] of Object.entries(thu)) { const t = traLoiGiaoTiep(k, c); ok(t && r.test(t.chu), `“${c}” → ${t ? t.chu : 'không hiểu'}`) }
    for (const [c, y] of [['bạn rành tiếng việt hông', 'tieng_viet'], ['bạn hiểu được tiếng việt chứ', 'tieng_viet'], ['bạn biết tiếng việt ko', 'tieng_viet']]) {
      const g = doanGiaoTiep(k, c, giongChu); ok(g && g.giao_tiep === y, `đoán sai “${c}” → ${g && g.giao_tiep}`)
    }
    for (const [c, r] of [['bạn biết làm thơ không', /sáng tác thơ/], ['Làm một bài thơ đi', /sáng tác thơ/]]) { const t = traLoiGiaoTiep(k, c); ok(t && r.test(t.chu), `“${c}” → ${t ? t.chu : 'không hiểu'}`) }
    for (const c of ['bạn biết làm thơ ko', 'bạn biết làm bánh không', 'bạn biết làm vườn không']) { const g = doanGiaoTiep(k, c, giongChu); ok(!g || g.giao_tiep !== 'tinh_toan_hoi', `“${c}” bị hiểu là hỏi tính toán`) }
    { const g = doanGiaoTiep(k, 'bạn biết lam toán hông', giongChu); ok(g && g.giao_tiep === 'tinh_toan_hoi', 'gõ thiếu dấu “lam toán” phải vẫn hiểu') }
    for (const c of ['Cá voi có hiểu tiếng người không?', 'bạn có biết hà nội không', 'Chó có biết bơi không?', 'tôi có nên đi học không'])
      ok(!doanGiaoTiep(k, c, giongChu), `bắt nhầm “${c}”`)
    ok(coXungHo('Bạn ơi') && !coXungHo('Sẻ có bay không?'), 'nhận xưng hô sai')
    ok(/Dạy mình/.test(traLoiGiaoTiep(k, 'Bạn làm được gì?').chu), 'máy chủ không thấy cách dạy')
    k.datCauHinh('vai', 'khach')
    ok(!/Dạy mình|Khi tôi nói/.test(traLoiGiaoTiep(k, 'Bạn làm được gì?').chu), 'máy khách vẫn thấy gợi ý dạy')
    return `${Object.keys(thu).length} câu hỏi về NOVA, 3 cách nói khác mẫu đoán đúng, 4 câu kiến thức không bị bắt nhầm, khách không thấy gợi ý dạy`
  } },
  { gd: 'thêm', so: 18, ten: 'Cách nói: thầy dạy khuôn hỏi, khuôn đáp, câu trò chuyện; khuôn sai bị loại; trả lời giữ mức chắc chắn; nhớ mạch chuyện (nó, còn X thì sao)', chay() {
    const k = moi()
    const r = hocBai(k, { seq: 1, cau: [], khuon_hoi: [{ noi: '{X} {Y} được hông', y: '{X} có {Y} không' }, { noi: '{X} nằm chỗ nào', y: '{X} ở đâu' }, { noi: '{X} hông', y: '{X} có {Y} không' }, { noi: '{X} có {Y} không', y: '{X} có {Y} không' }],
      khuon_dap: [{ loai: 'co', khuon: 'Đúng vậy, {cau} đó' }, { loai: 'co', khuon: 'Có lẽ {cau}' }, { loai: 'co_le', khuon: 'Chắc chắn {cau}' }, { loai: 'co_le', khuon: 'Đúng vậy, có lẽ {cau}' }, { loai: 'co_le', khuon: 'Hình như {cau}' }],
      gv: [{ noi: 'bạn có rành tiếng Việt chứ', y: 'tieng_viet' }, { noi: 'linh tinh', y: 'khong_co_y' }] }, true)
    ok(r.cach_noi === 5, `nhớ ${r.cach_noi} cách nói (mong 5: 2 khuôn hỏi, 2 khuôn đáp, 1 câu trò chuyện; còn lại sai phải bị loại)`)
    ok(k.tatCa('kh:').length === 2 && k.tatCa('kd:').length === 2 && k.tatCa('gv:').length === 1, 'số khuôn trong kho sai')
    const biet = (x) => ['chim cánh cụt', 'huế'].includes(x)
    ok(apKhuon(k.tatCa('kh:'), 'Chim cánh cụt bơi được hông?', biet)[0] === 'Chim cánh cụt có bơi không?', 'khuôn hỏi không dịch được câu')
    ok(apKhuon(k.tatCa('kh:'), 'Huế nằm chỗ nào ạ', biet)[0] === 'Huế ở đâu?', 'khuôn “nằm chỗ nào” sai')
    ok(!apKhuon(k.tatCa('kh:'), 'Sẻ có bay không?', biet).length, 'câu mẫu gốc bị dịch thừa')
    const dap = new Set(); for (let i = 0; i < 40; i++) dap.add(noiDap(k, 'co', 'sẻ có cánh', 'Có. Sẻ có cánh.'))
    ok(dap.has('Đúng vậy, sẻ có cánh đó.') && dap.has('Có. Sẻ có cánh.'), 'không có nhiều cách trả lời: ' + [...dap].join(' | '))
    for (let i = 0; i < 20; i++) ok(!/hình như|có lẽ/i.test(noiDap(k, 'co', 'sẻ có cánh', 'Có. Sẻ có cánh.')), 'câu chắc chắn lại rào đón')
    ok(/Hình như/.test([...new Set(Array.from({ length: 40 }, () => noiDap(k, 'co_le', 'dơi có cánh', 'Có lẽ có: dơi có cánh')))].join('|')), 'câu chưa chắc không dùng khuôn rào đón')
    ok(Object.keys(LOAI_DAP).length === 5, 'thiếu loại đáp')
    const t = traLoiGiaoTiep(k, 'bạn có rành tiếng Việt chứ')
    ok(t && /hiểu tiếng Việt/.test(t.chu), 'câu trò chuyện thầy dạy không hiểu: ' + (t && t.chu))
    const mach = { ct: 'sẻ', cau: 'Sẻ có bay không?' }
    const MC = [['Còn gà thì sao?', 'Gà có bay không?'], ['Thế còn đà điểu?', 'Đà điểu có bay không?'], ['Nó có cánh không?', 'Sẻ có cánh không?'], ['Thế giới là gì?', 'Thế giới là gì?'], ['Chúng ta là gì?', 'Chúng ta là gì?'], ['Họ hàng là gì?', 'Họ hàng là gì?'], ['Con mèo nó có râu không?', 'Con mèo nó có râu không?'], ['Mèo có bắt nó không?', 'Mèo có bắt nó không?'], ['Thế nó ăn gì?', 'Sẻ ăn gì?']]
    for (const [c, mong] of MC) ok(dungMach(c, mach) === mong, `mạch chuyện “${c}” → ${dungMach(c, mach)} (mong: ${mong})`)
    return '2 khuôn hỏi + 2 khuôn đáp + 1 câu trò chuyện nhớ được, 6 khuôn sai bị loại, câu chắc không rào đón, ' + MC.length + ' câu mạch chuyện đúng'
  } },
  { gd: 'thêm', so: 19, ten: 'Tai & miệng AI: nhận câu AI viết lại chỉ khi không thêm vật mới, không đổi có / không, giữ mức chắc chắn, không thêm điều NOVA không biết', chay() {
    const H = 'con chim cánh cụt nó bay được hông dạ'
    ok(taiHopLe(H, 'Chim cánh cụt có bay không?') === 'Chim cánh cụt có bay không?', 'tai: câu đúng bị loại')
    ok(taiHopLe('thủ đô nước pháp tên gì', 'Thủ đô của Pháp là gì?'), 'tai: “Thủ đô của Pháp là gì?” bị loại')
    for (const x of ['Chim cánh cụt có biết bơi không?', 'Chim sẻ có bay không?', 'Chim cánh cụt có bay không', '', null]) ok(!taiHopLe(H, x), `tai nhận nhầm “${x}”`)
    const G = 'Có lẽ không: chim cánh cụt không bay (khá chắc, c = 0.75).'
    ok(miengHopLe(G, 'Hình như là không đâu, chim cánh cụt không biết bay đâu nè.', 'chua_chac', H), 'miệng: câu đúng bị loại')
    ok(miengHopLe('Có. Sẻ có cánh.', 'Có chứ, sẻ có cánh nhé!', 'da_xac_minh'), 'miệng: câu chắc chắn bị loại')
    ok(miengHopLe('Mình chưa biết cá voi có hát hay không.', 'Cái này mình chưa biết nha, cá voi có hát hay không thì chưa ai dạy mình.', 'chua_biet'), 'miệng: câu chưa biết bị loại')
    const SAI = [[G, 'Không, chim cánh cụt không bay.', 'chua_chac', 'bỏ mất “có lẽ”'], [G, 'Chắc chắn là có lẽ chim cánh cụt không bay.', 'chua_chac', 'nói “chắc chắn”'], [G, 'Có lẽ không, chim cánh cụt không bay vì cánh ngắn.', 'chua_chac', 'thêm lý do'],
      ['Có. Sẻ có cánh.', 'Có lẽ sẻ có cánh.', 'da_xac_minh', 'thêm “có lẽ”'], ['Có. Sẻ có cánh.', 'Không, sẻ không có cánh.', 'da_xac_minh', 'đổi có thành không'], ['Có. Nhện có 8 chân.', 'Có, nhện có 6 chân.', 'da_xac_minh', 'đổi số'],
      ['Mình chưa biết cá voi có hát hay không.', 'Cá voi có hát đó.', 'chua_biet', 'bịa khi chưa biết']]
    for (const [g, m, tt, vi] of SAI) ok(!miengHopLe(g, m, tt), `miệng nhận nhầm câu ${vi}: “${m}”`)
    return `tai: 2 câu đúng nhận, 5 câu sai loại; miệng: 3 câu đúng nhận, ${SAI.length} câu sai loại (bỏ / thêm “có lẽ”, đổi có / không, đổi số, thêm lý do, bịa)`
  } },
  { gd: 'thêm', so: 20, ten: 'Từ chỉ loại: “con gà” = “gà”, “cái bàn” = “bàn”, “quyển sách” = “sách”; từ ghép (con người, trái đất) giữ nguyên', chay() {
    const k = moi()
    daySo(k, ['Gà là gia cầm.', 'Con chó là thú.', 'Cái bàn có chân.', 'Con thằn lằn là bò sát.', 'Quyển sách có trang.', 'Con người là thú.', 'Trái đất là một hành tinh.'])
    const DUNG = [['Con gà là gì?', /gia cầm/], ['Chó là gì?', /thú/], ['Bàn có chân không?', /^Có/], ['Chiếc bàn có chân không?', /^Có/], ['Thằn lằn là gì?', /bò sát/], ['Sách có trang không?', /^Có/], ['Cuốn sách có trang không?', /^Có/]]
    for (const [c, r] of DUNG) { const t = hoiCau(k, c); ok(r.test(t.chu), `“${c}” → ${t.chu}`) }
    ok(k.khoaCua('con gà') === k.khoaCua('gà') && k.khoaCua('cái bàn') === k.khoaCua('bàn'), 'không gộp tên')
    ok(k.khoaCua('con người') !== k.khoaCua('người') && k.khoaCua('trái đất') !== k.khoaCua('đất'), 'gộp nhầm từ ghép')
    ok(!/hành tinh/.test(hoiCau(k, 'Đất là gì?').chu), 'đất bị hiểu là trái đất')
    return `${DUNG.length} câu hỏi có / không có từ chỉ loại đều hiểu; con người, trái đất không bị gộp`
  } },
  { gd: 'thêm', so: 21, ten: 'Chỉ ghi nhớ câu có nghĩa: chữ không đọc được thành âm tiết tiếng Việt (bla, xyz, Paris) thì không nhớ', chay() {
    const k = moi()
    const la = (c) => chuVoNghia(phanTich(c, (t) => k.biet(t)), (t) => k.biet(t))
    for (const c of ['Bla bla xyz.', 'Xyz là bla.', 'Mèo có qwerty.', 'Paris là thành phố.', 'Nếu trời blo thì đường ướt.']) ok(la(c), `nhớ nhầm câu vô nghĩa “${c}”`)
    for (const c of ['Gà là gia cầm.', 'Tivi là đồ điện.', 'Pa-ri là một thành phố.', 'Năm 1945, Việt Nam độc lập.', 'Nếu trời mưa thì đường ướt.', 'Thằn lằn là bò sát.', 'Chim bay.', 'Khí oxy giúp thở.']) ok(!la(c), `không nhớ câu có nghĩa “${c}” (chữ lạ: ${la(c)})`)
    return '5 câu vô nghĩa không nhớ, 8 câu có nghĩa vẫn nhớ'
  } },
  { gd: 'thêm', so: 22, ten: 'Giáo án: tách dòng (bỏ số thứ tự, gạch đầu dòng), lọc câu sai mẫu / vô nghĩa / đã biết trên máy; yêu cầu soạn có chủ đề', chay() {
    const k = moi(); daySo(k, ['Gà là gia cầm.', 'Gà có cánh.'])
    ok(tachDong('1. Vịt là gia cầm.\n- Ngỗng là gia cầm\n\n**Bò là gia súc.** Trâu là gia súc.').join('|') === 'Vịt là gia cầm.|Ngỗng là gia cầm.|Bò là gia súc.|Trâu là gia súc.', 'tách dòng sai: ' + tachDong('1. Vịt là gia cầm.\n- Ngỗng là gia cầm\n\n**Bò là gia súc.** Trâu là gia súc.').join('|'))
    const l = locGiaoAn(k, 'Gà là gia cầm.\nCon gà có cánh.\nVịt là gia cầm.\nVịt là gia cầm.\nBla bla xyz.\nGà có bay không?\nĐây là giáo án về gia cầm:\nNgỗng có lông.')
    ok(l.moi.join('|') === 'Vịt là gia cầm.|Ngỗng có lông.', 'câu mới sai: ' + l.moi.join('|'))
    ok(l.da_biet === 2 && l.sai.length === 2, `đã biết ${l.da_biet}, sai ${l.sai.join(' / ')}`)
    ok(/Chủ đề: động vật có vú/.test(yeuCauSoan('động vật có vú', 500)) && /Viết 500 câu/.test(yeuCauSoan('động vật có vú', 500)) && /MỖI DÒNG MỘT CÂU/.test(yeuCauSoan()), 'yêu cầu soạn thiếu chủ đề / số câu')
    return 'tách 4 dòng đúng; 2 câu mới, 2 đã biết, 2 sai mẫu, bỏ dòng tiêu đề; yêu cầu có chủ đề và số câu'
  } },
  { gd: 'thêm', so: 23, ten: 'Số chân: X có mấy chân (kế thừa từ loài, có ngoại lệ), con gì có N chân, so nhiều / ít chân, "hai chân" = "2 chân"', chay() {
    const k = moi(); daySo(k, ['Chim là động vật.', 'Thú là động vật.', 'Côn trùng là động vật.', 'Gà là chim.', 'Sẻ là chim.', 'Chó là thú.', 'Mèo là thú.', 'Dơi là thú.', 'Cá voi là thú.',
      'Ong là côn trùng.', 'Kiến là côn trùng.', 'Chim có hai chân.', 'Thú có 4 chân.', 'Côn trùng có 6 chân.', 'Dơi có 2 chân.', 'Cá voi không có chân.', 'Rắn không có chân.', 'Nhện có 8 chân.'])
    const h = (c) => hoiCau(k, c).chu
    ok(/gà có 2 chân/.test(h('Gà có mấy chân?')), 'gà: ' + h('Gà có mấy chân?'))
    ok(/ong có 6 chân/.test(h('Con ong có bao nhiêu chân?')), 'ong: ' + h('Con ong có bao nhiêu chân?'))
    ok(/dơi có 2 chân/.test(h('Dơi có mấy chân?')) && /cá voi không có chân/.test(h('Cá voi có mấy chân?')), 'ngoại lệ dơi / cá voi bị sai')
    ok(/không.*gà có 2 chân/i.test(h('Gà có 4 chân không?')) && /có.*chó có 4 chân/i.test(h('Chó có bốn chân không?')), 'hỏi có / không về số chân sai')
    ok(/^Có 6 chân: côn trùng \(ong, kiến\)/.test(h('Con gì có 6 chân?')), 'con gì có 6 chân: ' + h('Con gì có 6 chân?'))
    const bon = h('Kể tên con vật có 4 chân'); ok(/thú \(chó, mèo\)/.test(bon) && !/dơi|cá voi/.test(bon), '4 chân: ' + bon)
    ok(/cá voi/.test(h('Con gì không có chân?')) && /rắn/.test(h('Con gì không có chân?')), 'không có chân: ' + h('Con gì không có chân?'))
    ok(/không.*gà có 2 chân, chó có 4 chân/i.test(h('Gà có nhiều chân hơn chó không?')) && /có.*nhện có 8 chân/i.test(h('Kiến có ít chân hơn nhện không?')), 'so số chân sai')
    ok(/chưa biết/.test(h('Mèo có mấy cánh?')), 'đoán bừa số cánh của mèo')
    ok(!tinhToan('Gà có 4 chân không?') && !tinhToan('Gà có mấy chân?'), 'bộ tính toán bắt nhầm câu số chân')
    return 'kế thừa đúng từ loài, dơi / cá voi là ngoại lệ, liệt kê theo loài, so được, không đoán bừa'
  } },
  { gd: 'thêm', so: 24, ten: 'Tai nơ-ron trên trình duyệt: tự học trên máy, nghe câu nói tự nhiên ra đúng mẫu, không bịa chữ, bỏ qua câu trò chuyện, lưu / nạp trọng số', chay() {
    const k = moi(); daySo(k, ['Cá mập là cá.', 'Cá có vây.', 'Sẻ là chim.', 'Chim có cánh.', 'Chim bay.', 'Chim có 2 chân.', 'Gà là chim.', 'Hà Nội ở Việt Nam.', 'Cá voi là thú.', 'Thủ đô của Nhật Bản là Tô-ky-ô.', 'Nếu cây thiếu nước thì cây héo.', 'Cách chăm sóc cây: tưới nước, bón phân.'])
    const t = new TaiNoRon(); t.chuanBi(k); t.hocHet()
    ok(t.san && t.dung >= 0.8, 'nghe đúng câu thử quá ít: ' + t.dung)
    const biet = (x) => k.biet(x)
    const CAP = [['con cá mập sống chỗ nào vậy', 'Cá mập ở đâu?'], ['gà mấy chân', 'Gà có mấy chân?'], ['tại sao chim bay', 'Vì sao chim bay?'], ['cá voi là con gì thế', 'Cá voi là gì?'],
      ['sẻ bay được hông', 'Sẻ có bay không?'], ['giả sử cây thiếu nước thì sao', 'Nếu cây thiếu nước thì sao?'], ['tại sao cá có vây', 'Vì sao cá có vây?']]
    let dung = 0
    for (const [noi, mau] of CAP) { const r = t.nghe(noi, biet); if (r && hoiCau(k, r.cau).chu === hoiCau(k, mau).chu) dung++ }
    ok(dung >= 6, `nghe đúng ${dung}/${CAP.length} câu nói tự nhiên`)
    for (const c of ['cảm ơn nha', 'chào bạn', 'haha', 'Chó là thú']) { const r = t.nghe(c, biet); ok(!r || r.loai === 'khac', `“${c}” không phải câu hỏi mà tai nghe thành “${r && r.cau}”`) }
    for (const [noi] of CAP) { const r = t.nghe(noi, biet); ok(!r || taiHopLe(noi, r.cau), `tai nơ-ron thêm chữ mới: “${noi}” → “${r && r.cau}”`) }
    const t2 = TaiNoRon.nap(JSON.parse(JSON.stringify(t.xuat(), (key, v) => (v instanceof Float32Array ? Array.from(v) : v))))
    ok(JSON.stringify(t2.nghe('gà mấy chân', biet)) === JSON.stringify(t.nghe('gà mấy chân', biet)), 'nạp lại trọng số nghe khác')
    ok(TaiNoRon.dauDuLieu(k) === t.dau, 'dấu dữ liệu sai')
    k.dat('kh:thu', { noi: '{X} cư trú ở đâu', y: '{X} ở đâu' }, 'khuôn', '', 'thay')
    ok(TaiNoRon.dauDuLieu(k) !== t.dau, 'có khuôn mới mà không học lại')
    // Chủ bấm "Sai": học lại thì không nghe câu đó thành câu hỏi nữa; bấm "Đúng" (dy:) thì nghe đúng câu đó.
    const dau2 = TaiNoRon.dauDuLieu(k)
    k.dat('ts:' + boDau('gà mấy chân'), { noi: 'gà mấy chân', cau: 'Gà có mấy chân?' }, 'tai nơ-ron nghe sai', '', 'chu')
    k.dat('dy:' + boDau('tại sao chim bay'), { noi: 'tại sao chim bay', cau: 'Vì sao chim bay?', tu: 'tai' }, 'tai nơ-ron nghe đúng', '', 'chu')
    ok(TaiNoRon.dauDuLieu(k) !== dau2, 'bấm Sai mà tai không học lại')
    const t3 = new TaiNoRon(); t3.chuanBi(k); t3.hocHet()
    ok(!t3.nghe('gà mấy chân', biet), 'bấm Sai rồi mà tai vẫn nghe: ' + JSON.stringify(t3.nghe('gà mấy chân', biet)))
    ok(t3.nghe('tại sao chim bay', biet)?.cau === 'Vì sao chim bay?', 'bấm Đúng rồi mà tai nghe khác: ' + JSON.stringify(t3.nghe('tại sao chim bay', biet)))
    return `nghe đúng ${Math.round(t.dung * 100)}% câu thử, ${dung}/${CAP.length} câu tự nhiên, ${t.coKB} KB trọng số`
  } },
  { gd: 'thêm', so: 25, ten: 'Bài toán đố: "10 con bò có mấy chân?" (số con × số chân), cộng nhiều nhóm, đề bài viết trước câu hỏi (có hoặc không có dấu chấm), đề không ghi vào não', chay() {
    const k = moi(); daySo(k, ['Chim có 2 chân.', 'Gà là chim.', 'Chó có 4 chân.', 'Rắn không có chân.'])
    const h = (c) => hoiCau(k, c).chu
    ok(/2 con gà có 4 chân \(2 × 2 = 4\)/.test(h('Hai con gà có mấy chân?')), h('Hai con gà có mấy chân?'))
    ok(/2 con gà và 3 con chó có 16 chân \(2 × 2 \+ 3 × 4 = 16\)/.test(h('2 con gà và 3 con chó có bao nhiêu chân?')), h('2 con gà và 3 con chó có bao nhiêu chân?'))
    ok(/không có chân nào/.test(h('3 con rắn có mấy chân?')), h('3 con rắn có mấy chân?'))
    const truoc = k.menhDe().length
    for (const c of ['con bò có 4 chân 10 con bò có mấy chân', 'Con bò có 4 chân. 10 con bò có mấy chân?']) {
      const r = giaiDeBai(k, c); ok(r && /Theo đề bài: con bò có 4 chân/.test(r.chu) && /10 con bò có 40 chân \(10 × 4 = 40\)/.test(r.chu), `“${c}” → ${r && r.chu}`)
    }
    const x = giaiDeBai(k, 'xe đạp có 2 bánh 5 xe đạp có mấy bánh'); ok(x && /5 xe đạp có 10 bánh/.test(x.chu), x && x.chu)
    ok(k.menhDe().length === truoc && !k.biet('bò'), 'đề bài bị ghi vào não')
    ok(!giaiDeBai(k, 'con gà mấy chân') && !giaiDeBai(k, 'Hà Nội ở Việt Nam'), 'bắt nhầm câu không phải bài toán')
    return 'nhân, cộng nhiều nhóm, đọc được đề viết liền, đề chỉ là giả sử'
  } },
  { gd: 'thêm', so: 26, ten: 'Toán có lời văn cộng, trừ: thêm / bớt, cho nhau, tất cả, nhiều hơn / ít hơn, hơn kém, tìm số lúc đầu, tuổi; không bắt nhầm câu khác', chay() {
    const DUNG = [
      ['Lan có 5 quả táo, mẹ cho thêm 3 quả. Hỏi Lan có bao nhiêu quả táo?', 'Lan có 8 quả táo (5 + 3 = 8).'],
      ['Lan có 10 cái kẹo, Lan cho bạn 4 cái. Hỏi Lan còn lại mấy cái kẹo?', 'Lan còn lại 6 cái kẹo'],
      ['Lớp 2A có 20 bạn nam và 15 bạn nữ. Hỏi lớp 2A có tất cả bao nhiêu bạn?', 'Lớp 2A có tất cả 35 bạn'],
      ['Trên cây có 12 con chim, 5 con bay đi. Hỏi trên cây còn mấy con chim?', 'Trên cây còn 7 con chim'],
      ['An có 7 viên bi, Bình có nhiều hơn An 3 viên. Hỏi Bình có mấy viên bi?', 'Bình có 10 viên bi'],
      ['An có 7 viên bi, Bình có ít hơn An 2 viên bi. Hỏi Bình có mấy viên bi?', 'Bình có 5 viên bi'],
      ['An có 9 viên bi, Bình có 5 viên bi. Hỏi An nhiều hơn Bình mấy viên bi?', 'An nhiều hơn Bình 4 viên bi'],
      ['An có 9 viên bi, Bình có 5 viên bi. Hỏi cả hai bạn có bao nhiêu viên bi?', 'có tất cả 14 viên bi'],
      ['Mai có một số kẹo, Mai cho em 3 cái thì còn 5 cái. Hỏi lúc đầu Mai có mấy cái kẹo?', 'Lúc đầu Mai có 8 cái kẹo'],
      ['Nhà Hoa có 10 quả cam, ăn 2 quả, sau đó mua thêm 5 quả. Hỏi nhà Hoa còn bao nhiêu quả cam?', 'Nhà Hoa còn 13 quả cam (10 − 2 + 5 = 13).'],
      ['Hùng có 8 quyển vở, mẹ mua cho Hùng 6 quyển nữa. Hỏi Hùng có bao nhiêu quyển vở?', 'Hùng có 14 quyển vở'],
      ['Một cửa hàng có 50 kg gạo, đã bán 20 kg. Hỏi cửa hàng còn lại bao nhiêu ki-lô-gam gạo?', 'còn lại 30 ki-lô-gam gạo'],
      ['Lan có năm quả táo, Lan ăn hai quả. Hỏi Lan còn mấy quả táo?', 'Lan còn 3 quả táo'],
      ['Năm nay mẹ 35 tuổi, con kém mẹ 28 tuổi. Hỏi năm nay con bao nhiêu tuổi?', 'Năm nay con 7 tuổi'],
      ['Quyển sách có 40 trang, Lan đã đọc 15 trang. Hỏi Lan còn bao nhiêu trang chưa đọc?', '25 trang chưa đọc'],
      ['Bố có 20 cây bút, bố cho An 5 cây, cho Bình 3 cây. Hỏi bố còn mấy cây bút?', 'Bố còn 12 cây bút'],
      ['Lan có 3 quả táo, Lan ăn 5 quả. Hỏi Lan còn mấy quả?', 'chưa hợp lý'],
    ]
    for (const [c, mong] of DUNG) { const r = giaiLoiVan(c); ok(r && r.chu.includes(mong), `“${c}” → ${r && r.chu} (mong: ${mong})`) }
    ok(/Bài giải/.test(giaiLoiVan(DUNG[0][0]).ly_do[0]) && /Đáp số: 8 quả táo/.test(giaiLoiVan(DUNG[0][0]).ly_do.join(' ')), 'thiếu bài giải / đáp số')
    for (const c of ['con bò có 4 chân 10 con bò có mấy chân', 'Gà có mấy chân?', '2 giờ 30 phút bằng bao nhiêu phút', 'Hôm nay trời nắng. Hỏi Lan có mấy quả táo?', 'Việt Nam có bao nhiêu tỉnh?', '15 nhân 7 bằng mấy?'])
      ok(!giaiLoiVan(c), `bắt nhầm “${c}”: ${giaiLoiVan(c)?.chu}`)
    return `${DUNG.length} dạng bài giải đúng, có bài giải và đáp số, không bắt nhầm`
  } },
  { gd: 'thêm', so: 27, ten: 'Hỏi xác nhận (“…, đúng không?”) và khung hỏi chung: mọi điều đã biết hỏi lại được bằng gì / con gì / ai / đâu, mượn của loài khi chưa biết', chay() {
    const k = moi(); daySo(k, ['Mèo là thú.', 'Chó là thú.', 'Chim là động vật.', 'Cá là động vật.', 'Rắn là bò sát.', 'Lớn trái với bé.', 'Cây trắc dùng để làm đồ nội thất.', 'Mèo ăn chuột.', 'Cá voi là thú.', 'Cá voi không phải là cá.', 'Chim ăn sâu.', 'Sẻ là chim.', 'Cá thở bằng mang.', 'Cá mập là cá.', 'Gà có 2 chân.'])
    const h = (c) => hoiCau(k, c).chu
    ok(/^(?:Có lẽ )?đúng\. Rắn là bò sát\.$/i.test(h('Rắn là bò sát, đúng chứ?')), h('Rắn là bò sát, đúng chứ?'))
    ok(/đúng\. Lớn trái với bé/i.test(h('Lớn trái với bé, đúng không?')), h('Lớn trái với bé, đúng không?'))
    ok(/không đúng\. Cá voi không phải là cá/i.test(h('Cá voi là cá phải không?')), h('Cá voi là cá phải không?'))
    ok(/^(?:Có lẽ )?đúng/i.test(h('Cá voi không phải là cá, đúng không?')), h('Cá voi không phải là cá, đúng không?'))
    ok(/không đúng\. Gà có 2 chân/i.test(h('Gà có 4 chân đúng không?')), h('Gà có 4 chân đúng không?'))
    ok(/đúng/i.test(h('Có phải rắn là bò sát không?')) && /đúng/i.test(h('Cá voi là thú à?')), 'có phải … không / … à')
    ok(phanTich('Sẻ có bay không hả?', () => true).xac_nhan !== true, '“không hả” là câu hỏi có/không thường')
    const kh = (c) => hoiKhung(k, c)?.chu || ''
    ok(/đồ nội thất/.test(kh('Cây trắc dùng để làm gì?')), kh('Cây trắc dùng để làm gì?'))
    { const k2 = moi(); daySo(k2, ['Ấm dùng để đun nước.']); ok(/đun nước/.test(hoiKhung(k2, 'Ấm dùng làm gì?')?.chu || ''), 'dùng làm gì') }
    ok(kh('Con gì ăn chuột?') === 'Mèo ăn chuột.', kh('Con gì ăn chuột?'))
    ok(/cá voi là thú/i.test(kh('Cá voi là con gì?')), kh('Cá voi là con gì?'))
    ok(/^Có lẽ sẻ ăn sâu/.test(kh('Sẻ ăn gì?')), 'mượn của loài: ' + kh('Sẻ ăn gì?'))
    ok(/^Có lẽ cá mập thở bằng mang/.test(kh('Cá mập thở bằng gì?')), kh('Cá mập thở bằng gì?'))
    ok(/mèo.*chó.*cá voi.* là thú/i.test(kh('Con gì là thú?')), kh('Con gì là thú?'))
    const cv = hoiKhung(k, 'Cá voi thở bằng gì?')
    ok(cv && cv.chua_biet && cv.hieu, 'không có thì nói chưa biết (và biết là mình hiểu câu hỏi)')
    ok(!hoiKhung(k, 'Chó là thú.'), 'câu không có từ hỏi không phải khung hỏi')
    // Chấm bài thầy kiểm tra
    ok(chamThi('Mèo ăn chuột.', { chu: 'Mèo ăn chuột (chưa chắc).', tt: 'tra_cuu' }).dung, 'chấm: trả lời đúng mà chấm sai')
    ok(chamThi('Cá heo không có mang.', { chu: 'Không. Cá heo không có mang.', tt: 'da_xac_minh' }).dung, 'chấm: phủ định đúng')
    ok(chamThi('Gà có 2 chân.', { chu: 'Không đúng. Gà có 2 chân.', tt: 'chua_chac' }).dung, 'chấm: "Không đúng." rồi nói đúng sự thật')
    ok(!chamThi('Cá heo không có mang.', { chu: 'Có. Cá heo có mang.', tt: 'chua_chac' }).dung, 'chấm: ngược nghĩa mà chấm đúng')
    const c1 = chamThi('Mèo ăn chuột.', { chu: 'Mình chưa hiểu câu này.' }), c2 = chamThi('Mèo ăn chuột.', { chu: 'Mình chưa biết mèo ăn gì.', tt: 'chua_biet' })
    ok(!c1.hieu && !c1.dung && c2.hieu && !c2.dung, 'chấm: chưa hiểu / chưa biết')
    // "Bạn có biết X không?"
    const pb = (c) => phanTich(c, (t) => k.biet(t))
    ok(pb('Bạn có biết cá voi không?').kieu === 'co_biet' && pb('Bạn có biết cá voi không?').x === 'cá voi', 'có biết: vật')
    ok(pb('Bạn có biết mèo ăn gì không?').x === 'mèo ăn gì' && pb('Bạn biết gì về Huế?').x === 'Huế' && pb('Mèo, bạn biết không?').x === 'Mèo', 'có biết: các kiểu nói')
    ok(pb('Chim có biết bay không?').kieu === 'co_khong', '“Chim có biết bay không” vẫn là hỏi có / không về chim')
    const bv = bietVe(k, 'cá voi')
    ok(bv.n >= 2 && bv.cau[0] === 'cá voi là thú' && bv.cau.includes('cá voi không phải là cá'), 'điều biết về cá voi: ' + JSON.stringify(bv.cau))
    ok(bietVe(k, 'thú').cau.some((c) => /mèo là thú/.test(c)), 'biết về thú: kể cả loại con')
    ok(!bietVe(k, 'khủng long').n, 'không biết thì không bịa')
    // Rút gọn câu hỏi: cùng nghĩa thì cùng câu gọn
    const gon = (c) => rutGon(c).gon
    for (const c of ['bạn biết xe ô tô chứ ?', 'bạn có biết xe ô tô ?', 'bạn biết xe ô tô không ?', 'xe ô tô bạn biết hông', 'bạn có rành về xe ô tô ko', 'bạn từng nghe về xe ô tô chưa', 'Bạn ơi, bạn có biết xe ô tô không vậy?'])
      ok(gon(c) === 'Bạn có biết xe ô tô không?', `rút gọn “${c}” → “${gon(c)}”`)
    ok(gon('cho mình hỏi huế nằm ở đâu thế') === 'Huế ở đâu?' && gon('mèo ăn j') === 'Mèo ăn gì?' && gon('gà mấy chân z') === 'Gà có mấy chân?', 'rút gọn: lời mở đầu, viết tắt, chữ đệm')
    ok(gon('Sẻ có bay không hả?') === 'Sẻ có bay không?' && gon('Rắn là bò sát, đúng chứ?') === 'Rắn là bò sát, đúng không?', 'rút gọn: giữ ý có / không, xác nhận')
    ok(!rutGon('Chim có cánh.').hoi && !rutGon('Sao Hỏa là hành tinh.').hoi, 'câu dạy không bị tưởng là câu hỏi')
    ok(rutGon('bạn biết xe ô tô chứ').loi === rutGon('bạn có biết xe ô tô ko').loi, 'cùng lõi để so với kho')
    // Câu hỏi thiếu "?" không bao giờ là câu dạy (chủ 22/12: "gà là gì" từng thành “gà là Gì”)
    for (const c of ['gà là gì', 'Gà là Gì', 'gà là j', 'gà là con gì', 'gà là gì vậy bạn', 'gà là gì hả', 'mèo ăn gì nhỉ', 'gà là ai'])
      ok(!['day', 'ten_khac'].includes(phanTich(c, () => false).kieu), `“${c}” không phải câu dạy`)
    for (const c of ['Ai Cập ở châu Phi.', 'Sao Hỏa là hành tinh.', 'Gà là gia cầm.'])
      ok(phanTich(c, () => false).kieu === 'day', `“${c}” vẫn là câu dạy`)
    // Từ đồng nghĩa dán lộn xộn (chủ 22/12)
    const bk = (t) => ['ô tô', 'lợn', 'biết', 'tàu hỏa', 'xe lửa'].includes(t)
    const dn = docDongNghia('Đây là danh sách:\n1. **Rành** = biết\n- xe hơi = ô tô, xe con\nlợn = heo , xe lửa = tàu hỏa\nba = bố\nthạo => biết (kỹ năng)', bk, bk)
    const dnS = dn.cap.map((c) => c.tu + '=' + c.chuan).join(',')
    ok(dnS === 'rành=biết,thạo=biết,xe hơi=ô tô,xe con=ô tô,heo=lợn,xe lửa=tàu hỏa', 'đọc từ đồng nghĩa: ' + dnS)
    ok(dn.ten.length === 1 && dn.ten[0] === 'Tàu hỏa còn gọi là xe lửa.', 'hai tên đã biết → câu gộp tên')
    ok(dn.bo.length === 2, 'bỏ tiêu đề và từ nhiều nghĩa')
    // Tên cụt một chữ (chủ 23/12: "anh trai còn gọi là anh" gộp nước Anh vào anh trai).
    { const kc = new Kho(); kc.day({ ct: 'Anh', qh: 'là', dt: 'quốc gia', ctDau: true }, { k: 'thay', cau: 'Anh là quốc gia.' })
      kc.day({ ct: 'Anh trai', qh: 'là', dt: 'người con trai', ctDau: true }, { k: 'thay', cau: 'Anh trai là người con trai.' })
      ok(kc.tenKhac('anh trai', 'anh').ket === 'mo_ho' && kc.khoaCua('anh') === 'anh', 'không nhận tên cụt một chữ')
      ok(kc.tenKhac('quả chanh', 'chanh').ket !== 'mo_ho' && kc.tenKhac('thiên văn học', 'thiên văn').ket !== 'mo_ho', 'tên bỏ chữ loại / tên hai chữ vẫn nhận')
      // Máy đã lỡ gộp: tách lại, điều nói bằng tên đầy đủ ở lại.
      const kg = new Kho(); kg.day({ ct: 'Anh trai', qh: 'là', dt: 'người con trai', ctDau: true }, { k: 'thay', cau: 'Anh trai là người con trai.' })
      kg.day({ ct: 'em gái', qh: 'nhỏ hơn', dt: 'anh trai' }, { k: 'thay', cau: 'Em gái nhỏ hơn anh trai.' })
      kg.dat('bd:anh', { k: 'anh', ve: 'anh trai' }, 'thử', '', 'chu')
      kg.day({ ct: 'Anh', qh: 'là', dt: 'quốc gia', ctDau: true }, { k: 'thay', cau: 'Anh là quốc gia.' })
      ok(kg.suaTenKhac() === 1 && kg.cua('anh').some((p) => p.dt === 'quốc gia') && kg.cua('anh trai').every((p) => p.dt !== 'quốc gia') && kg.toi('anh trai').length === 1, 'tách tên cụt đã gộp')
      const kq = new Kho(); kq.day({ ct: 'Dứa', qh: 'là', dt: 'trái cây', ctDau: true }, { k: 'thay', cau: 'Dứa là trái cây.' }); kq.day({ ct: 'Hoa nhài', qh: 'có', dt: 'thơm', ctDau: true }, { k: 'thay', cau: 'Hoa nhài có mùi thơm.' })
      ok(kq.tenKhac('dứa', 'trái thơm').ket === 'ten_khac' && kq.khoaCua('trái thơm') === 'dứa' && kq.khoaCua('thơm') === 'thơm', 'tên khác một chữ giữ chữ loại (trái thơm ≠ thơm)')
      ok(kq.tenKhac('từ “nhờ vào”', 'do').ket === 'mo_ho' && kq.tenKhac('Năm 2044, đảo X', 'Côn Sơn').ket === 'mo_ho', 'không gộp tên có ngoặc kép / dấu phẩy')
      const kb = new Kho(); kb.day({ ct: 'Sao Thủy', qh: 'là', dt: 'hành tinh', ctDau: true }, { k: 'thay', cau: 'Sao Thủy là hành tinh.' })
      kb.day({ ct: 'Thủy tinh', qh: 'dễ', dt: 'vỡ', ctDau: true }, { k: 'thay', cau: 'Thủy tinh dễ vỡ.' }); kb.tenKhac('Sao Thủy', 'thủy tinh')
      const rb = hocBai(kb, { seq: 1, cau: [], bo: ['Sao Thủy còn gọi là thủy tinh.'] }, true)
      ok(rb.bo === 1 && kb.khoaCua('thủy tinh') === 'thủy tinh' && kb.cua('thủy tinh').length === 1 && kb.cua('sao thủy').length === 1, 'thầy rút lại câu tên khác → tách lại')
      { const kd = new Kho(); kd.day({ ct: 'Dứa', qh: 'có', dt: 'gai', ctDau: true }, { k: 'thay', cau: 'Dứa có gai.' }); kd.day({ ct: 'Quả dừa', qh: 'có', dt: 'nước', ctDau: true }, { k: 'thay', cau: 'Quả dừa có nước.' })
        ok(chuanKho(kd, 'quả dứa có gai không?')?.cau !== 'quả dừa có gai không?', 'giữ “quả dứa” gõ đúng dấu, không đổi thành “quả dừa”') }
      // Từ vựng (chủ 23/12): chữ gõ đủ dấu giữ nguyên; "trái nghĩa của"; quan hệ hai chiều; mạch không ghép vào "Chạy là gì".
      { const kv = new Kho(); kv.day({ ct: 'Nông trại', qh: 'có', dt: 'bò', ctDau: true }, { k: 'thay', cau: 'Nông trại có bò.' }); kv.day({ ct: 'Mét', qh: 'là', dt: 'đơn vị', ctDau: true }, { k: 'thay', cau: 'Mét là đơn vị.' })
        kv.day({ ct: 'Sóc Trăng', qh: 'ở', dt: 'Việt Nam', ctDau: true }, { k: 'thay', cau: 'Sóc Trăng ở Việt Nam.' })
        ok(chuanKho(kv, 'Nóng trái với lạnh.')?.cau === 'Nóng trái với lạnh.' && chuanKho(kv, 'Đói gây ra mệt.')?.cau === 'Đói gây ra mệt.' && chuanKho(kv, 'sóc trang ở đâu?')?.cau === 'Sóc Trăng ở đâu?', 'chữ đủ dấu giữ nguyên, thiếu dấu theo kho: ' + chuanKho(kv, 'Nóng trái với lạnh.')?.cau + ' / ' + chuanKho(kv, 'sóc trang ở đâu?')?.cau)
        kv.day({ ct: 'Nóng', qh: 'trái với', dt: 'lạnh', ctDau: true }, { k: 'thay', cau: 'Nóng trái với lạnh.' })
        ok(/nóng/i.test(hoiKhung(kv, 'Lạnh trái với gì?')?.chu || '') && chuanHoi('trái nghĩa của nóng là gì?') === 'Nóng trái với gì?' && chuanHoi('từ trái nghĩa với cao?') === 'Cao trái với gì?', 'trái nghĩa hai chiều: ' + hoiKhung(kv, 'Lạnh trái với gì?')?.chu) }
      ok(/^\s*(?:quên|xóa điều)/i.test('Quên: hổ may chân') && !/\?\s*$/.test('Quên: hổ may chân'), 'lệnh quên')
      const kt = new Kho(); kt.day({ ct: 'Chai', qh: 'chất liệu', dt: 'thủy tinh' }, { k: 'thay', cau: 'Chất liệu của Chai là thủy tinh.' })
      kt.day({ ct: 'chai', qh: 'màu', dt: 'xanh' }, { k: 'thay', cau: 'Màu của chai là xanh.' })
      kt.day({ ct: 'Huế', qh: 'ở', dt: 'miền Trung' }, { k: 'thay', cau: 'Huế ở miền Trung.' }); kt.day({ ct: 'huế', qh: 'có', dt: 'sông Hương' }, { k: 'thay', cau: 'x' })
      ok(kt.ten('chai') === 'chai' && kt.ten('huế') === 'Huế', 'tên lỡ viết hoa giữa câu đổi về thường, tên nơi giữ hoa: ' + kt.ten('chai') + ' ' + kt.ten('huế')) }
    // Nạp thêm (chủ 23/12): không gộp nhầm từ khác dấu, vế phải biết thì làm chuẩn.
    const bk2 = (t) => ['lợn', 'heo', 'lớn', 'quả dứa', 'quả dừa', 'trái dừa'].includes(t)
    const dn3 = docDongNghia('heo = lợn\nto lớn = lớn\ntrái thơm = quả dứa\ntrái dừa = quả dừa', bk2, bk2)
    ok(dn3.cap.map((c) => c.tu + '=' + c.chuan).join(',') === 'heo=lợn,to lớn=lớn,trái thơm=quả dứa,trái dừa=quả dừa', 'không gộp lợn/lớn, dứa/dừa: ' + JSON.stringify(dn3.cap))
    const kdn = { tatCa: () => [{ tu: 'rành', chuan: 'biết' }, { tu: 'biết', chuan: 'hiểu' }, { tu: 'xe hơi', chuan: 'ô tô' }] }
    ok(apDongNghia(kdn, 'Bạn rành xe hơi không?') === 'Bạn hiểu ô tô không?' && apDongNghia(kdn, 'Xe hơi chạy.') === 'Ô tô chạy.', 'đổi từ theo chuỗi, giữ hoa đầu câu')
    const dn2 = docDongNghia('Đẹp là tính từ.\nĐẹp có nét chung.\nĐẹp giống xinh.\nVui đồng nghĩa với mừng\nđẹp, xinh, tươi')
    ok(dn2.cap.map((c) => c.tu + '=' + c.chuan).join(',') === 'đẹp=xinh,tươi=xinh,vui=mừng' && dn2.bo.length === 2, 'từ đồng nghĩa viết kiểu câu: ' + JSON.stringify(dn2.cap))
    ok(/X giống Y\./.test(yeuCauSoan('từ gần nghĩa')) && /X trái với Y\./.test(yeuCauSoan('từ trái nghĩa')), 'chủ đề từ ngữ: yêu cầu đúng một mẫu câu')
    const kl = new Kho(); const lg = locGiaoAn(kl, 'Đẹp có nét chung.\nĐẹp giống xinh.')
    ok(lg.sai.includes('Đẹp có nét chung.') && lg.moi.includes('Đẹp giống xinh.'), 'giáo án: bỏ câu mơ hồ "có nét chung"')
    // Tra từ điển mở (chủ 22/12)
    const TDT = { 'gà': [['N', 'Loài chim nuôi để lấy thịt và trứng.'], ['V', 'Mách nước.']], 'ô tô': [['N', 'Xe bốn bánh chạy bằng động cơ.']] }
    const tdg = traTuTrong(TDT, 'con gà'), tdo = traTuTrong(TDT, 'Ô tô?')
    ok(tdg && tdg.tu === 'gà' && tdo && tdo.tu === 'ô tô' && !traTuTrong(TDT, 'khủng long bay'), 'tra từ điển: bỏ "con", bỏ hoa / dấu hỏi')
    const nd = noiTuDien(tdg)
    ok(nd.chu === 'Theo từ điển, “gà” (danh từ): loài chim nuôi để lấy thịt và trứng.' && nd.ly_do.some((l) => /CC BY-SA/.test(l)) && nd.ly_do.some((l) => /động từ/.test(l)), 'câu trả lời từ điển ghi loại từ, nghĩa khác, nguồn: ' + nd.chu)
    // Câu không dấu (chủ 22/12): thêm dấu bằng tên trong kho + cụm hỏi thường gặp (không cần từ điển)
    ok(khongDau('con ga co may chan') && !khongDau('con gà có mấy chân') && !khongDau('15 + 7'), 'nhận ra câu không dấu')
    const kd = new Kho(); for (const c of ['Gà có 2 chân.', 'Huế ở Việt Nam.', 'Mèo bắt chuột.', 'Cá voi là thú.']) hocCau(kd, phanTich(c, (t) => kd.biet(t)), { k: 'chu', cau: c })
    const tdau = (c) => themDauVoi({ 'cá voi': [['N', 'Loài thú sống ở biển.']] }, kd, c)?.cau
    ok(tdau('con ga co may chan') === 'Con gà có mấy chân' && tdau('hue o dau') === 'Huế ở đâu' && tdau('ca voi la thu khong') === 'Cá voi là thú không', 'thêm dấu: ' + [tdau('con ga co may chan'), tdau('hue o dau'), tdau('ca voi la thu khong')].join(' | '))
    ok(themDauTen(null, kd, 'hue ở đâu') === 'Huế ở đâu' && themDauTen(null, kd, 'cá voi ở đâu') === null, 'câu nửa có dấu: ' + themDauTen(null, kd, 'hue ở đâu'))
    hocCau(kd, phanTich('Rạch Giá ở Kiên Giang.', (t) => kd.biet(t)), { k: 'chu', cau: 'Rạch Giá ở Kiên Giang.' })
    const s1 = soKho(kd, 'rạch gía ở đâu'), s2 = soKho(kd, 'Rạc Gi ở đâu'), s3 = soKho(kd, 'con mèo ăn gì')
    ok(s1?.chac && s1.cau === 'Rạch Giá ở đâu' && s2 && !s2.chac && s2.diem >= 0.5 && s2.diem < 0.8 && s2.cau === 'Rạch Giá ở đâu' && !s3, 'so chữ với kho (80% khớp, 50–79% hỏi lại): ' + JSON.stringify([s1, s2, s3]))
    hocCau(kd, phanTich('Cần Thơ ở Việt Nam.', (t) => kd.biet(t)), { k: 'chu', cau: 'Cần Thơ ở Việt Nam.' })
    const ck1 = chuanKho(kd, 'cần tho ở đâu'), ck2 = chuanKho(kd, 'can tho'), ck3 = chuanKho(kd, 'cái bàn có 4 chân', { 'bàn': [] }), ck4 = chuanKho(kd, 'Tây Nguyên là cao nguyên.')
    ok(ck1.cau === 'Cần Thơ ở đâu' && ck2.cau === 'Cần Thơ' && !ck3.doi && !ck4.doi, 'kho là nguồn chính xác (bỏ dấu tra kho): ' + JSON.stringify([ck1, ck2, ck3, ck4]))
    hocCau(kd, phanTich('Chì là kim loại.', (t) => kd.biet(t)), { k: 'chu', cau: 'Chì là kim loại.' })
    { const tdc = { chi: [['N', 'Chân hoặc tay.']], 'chì': [['N', 'Kim loại.']] }, a = chuanKho(kd, 'chi là gì?', tdc), b = chuanKho(kd, 'chi la gi', tdc); ok(a.cau === 'chi là gì?' && !a.doi && !a.mo && b.mo && b.moTu.includes('chi'), 'chi (tay chân) không bị đổi thành chì: ' + JSON.stringify([a, b])) }
    { const c = (x) => chuanHoi(x); ok(c('Huế nằm chỗ nào?') === 'Huế ở đâu?' && c('chuồn chuồn bao nhiêu cái chân vậy?') === 'Chuồn chuồn có mấy chân?' && c('nhện thì có mấy chân hả?') === 'Nhện có mấy chân?' && c('kể tên vài loài chim') === 'Những gì là chim?' && c('gà nghĩa là gì?') === 'Gà là gì?' && c('Gà là chim.') === 'Gà là chim.', 'câu hỏi tự nhiên → khuôn chuẩn') }
    { const k3 = moi(); daySo(k3, ['Gà là chim.', 'Vịt là chim.', 'Gà có mào.', 'Nhện có 8 chân.', 'Gà có 2 chân.']); const a = traLoiTuNhien(k3, 'gà với vịt khác nhau chỗ nào'), b = traLoiTuNhien(k3, 'con nào nhiều chân nhất'); ok(/cả hai đều là chim/.test(a?.chu) && /Gà có mào/.test(a?.chu) && /^Nhện/.test(b?.chu), 'so sánh, nhiều nhất: ' + a?.chu + ' | ' + b?.chu) }
    { const k4 = moi(); daySo(k4, ['Mèo có 4 chân.', 'Gà có 2 chân.', 'Chó có 4 chân.']); const a = suyDem(k4, '3 mèo 2 con gà tổng cộng có 10 chân'), b = suyDem(k4, '4 con chó 2 con gà có mấy chân'), c = suyDem(k4, 'Gà và chó có 10 con, 28 chân. Hỏi mấy gà, mấy chó?'), d = suyDem(k4, 'Có 5 con gà và một số con mèo, tổng cộng 22 chân. Hỏi có mấy con mèo?'); ok(/chưa đúng/i.test(a?.chu) && /16 chân/.test(a?.chu) && /20 chân/.test(b?.chu) && /6 con gà và 4 con chó/.test(c?.chu) && /3 con mèo/.test(d?.chu), 'suy luận đếm: ' + [a, b, c, d].map((x) => x?.chu.split('\n')[0]).join(' | ')) }
    { const k5 = moi(); daySo(k5, ['Mèo có 4 chân.', 'Cá ở dưới nước.', 'Cá chép là cá.']); const g = (c) => giaThiet(k5, c)?.chu || ''; const a = g('Nếu Một chiếc xe có 6 bánh, vậy 4 chiếc xe có mấy bánh?'), b = g('Nếu A lớn hơn B và B lớn hơn C thì A có lớn hơn C không?'), c = g('Nếu A lớn hơn B và A lớn hơn C thì B có lớn hơn C không?'), d = g('Nếu An cao hơn Bình, Chi cao hơn An thì ai cao nhất?'), e = g('Nếu không con cá nào có chân và Y là cá thì Y có chân không?'), f = g('Nếu mèo có 5 chân thì 2 con mèo có mấy chân?'); ok(/24 bánh/.test(a) && /Có\. A lớn hơn C/.test(b) && /Chưa biết được/.test(c) && /Chi cao nhất/.test(d) && /Không\. Y không có chân/.test(e) && /10 chân/.test(f) && /Thật ra/.test(f) && !k5.biet('xe'), 'giả thiết: ' + [a, b, c, d, e, f].join(' | ')); ok(/dưới nước/.test(hoi(k5, phanTich('Cá chép ở đâu?', (t) => k5.biet(t))).chu), 'ở kế thừa theo loài') }
    const gc = gomCau('Rạch Giá', ['Rạch Giá là thành phố', 'Rạch Giá ở Kiên Giang', 'Rạch Giá ở Việt Nam'])
    const gc2 = gomCau('Hà Nội', ['Hà Nội ở Việt Nam', 'Hà Nội là một thành phố', 'Hà Nội là thủ đô của Việt Nam'])
    ok(gc === 'Rạch Giá là thành phố ở Kiên Giang, Việt Nam.' && gc2 === 'Hà Nội là thành phố và thủ đô của Việt Nam.' && gomCau('chó', ['chó là thú', 'chó có 4 chân']) === 'Chó là thú, có 4 chân.' && gomCau('Cần Thơ', ['Cần Thơ là thành phố', 'Cần Thơ là một thành phố', 'Cần Thơ ở Việt Nam']) === 'Cần Thơ là thành phố ở Việt Nam.', 'gộp câu: ' + gc + ' | ' + gc2)
    // Tai lai mạnh hơn (chủ 23/12): hỏi chung "X … gì" / "con gì …" học từ chính điều đã biết; tên gõ khác tên kho vẫn khớp.
    { const k6 = moi(); daySo(k6, ['Quả sấu là trái cây.', 'Quả sấu có vị chua.', 'Mít có vị ngọt.', 'Mít có gai.', 'Bưởi có vị chua.', 'Bưởi có múi.', 'Nhãn có vị ngọt.', 'Cá có vây.', 'Cá chép là cá.', 'Chổi dùng để quét.', 'Thanh long có vỏ màu đỏ.', 'Mận có vỏ màu đỏ.', 'Quả nhãn có ruột màu trắng.', 'Chim có cánh.', 'Gà là chim.', 'Mắt dùng để nhìn.', 'Tai dùng để nghe.'])
      ok(/chua/.test(hoiKhung(k6, 'Sấu có vị gì?')?.chu || '') && /chua/.test(hoiKhung(k6, 'Trái sấu có vị gì?')?.chu || ''), 'tên gõ khác tên kho: ' + hoiKhung(k6, 'Sấu có vị gì?')?.chu)
      const t6 = new TaiNoRon(); t6.chuanBi(k6); t6.hocHet()
      const biet6 = (x) => k6.biet(x), so6 = (x) => (k6.biet(x) ? k6.cua(k6.khoaCua(x)).length + 1 : 0)
      const CAP6 = [['mít vị gì vậy', /mít có vị gì\?/i], ['thanh long có vỏ màu gì thế', /thanh long có vỏ màu gì\?/i], ['con gì mà có vây', /^con gì có vây\?/i], ['quả nào có vị chua vậy ta', /^quả gì có vị chua\?/i], ['cái chổi dùng để làm gì', /chổi dùng để (?:làm )?gì\?/i]]
      let d6 = 0; const lai = []
      for (const [noi, re] of CAP6) { const r = t6.nghe(noi, biet6, 0.7, so6); if (r && re.test(r.cau) && taiHopLe(noi, r.cau)) d6++; else lai.push(noi + ' → ' + (r && r.cau)) }
      ok(d6 >= 4, `tai hỏi chung nghe đúng ${d6}/${CAP6.length}: ${lai.join('; ')}`)
      const r7 = t6.nghe('quả nào có vị chua vậy ta', biet6, 0.7, so6); if (r7) ok(/sấu|bưởi/i.test(hoiKhung(k6, r7.cau)?.chu || ''), 'quả gì chua: ' + hoiKhung(k6, r7.cau)?.chu)
      for (const c of ['mít có vị ngọt', 'cảm ơn nha']) { const r = t6.nghe(c, biet6, 0.7, so6); ok(!r || r.loai === 'khac', `“${c}” không phải câu hỏi mà tai nghe thành “${r && r.cau}”`) } }
    // Sổ mạch chuyện (chủ 23/12): đại từ, câu cụt, "còn …", danh sách, "tại sao", câu dạy có "nó"; chữ khung không bị nhập vào tên.
    { const k7 = moi(); daySo(k7, ['Gà là chim.', 'Vịt là chim.', 'Gà có 2 chân.', 'Cá cờ là cá.', 'Cá có vây.'])
      const o = { biet: (t) => k7.biet(t), coVat: (x) => k7.biet(x) && k7.cua(k7.khoaCua(x)).some((p) => p.qh === 'là'), laHoi: (c) => /\?$/.test(c) || /(?:^|\s)(?:gì|mấy|không|nào|đâu|sao)(?:\s|$)/.test(c) }
      const so = soMoi(); ghiLuot(so, { hoi: 'Gà có mấy chân?', cts: ['gà'], chu: 'Gà có 2 chân.', ly: ['• gà có 2 chân: chủ dạy'], tt: 'da_xac_minh' })
      const t = (c) => theoMach(c, so, o)
      ok(t('vậy nó có bay không?')?.cau === 'Gà có bay không?', 'nó: ' + JSON.stringify(t('vậy nó có bay không?')))
      ok(t('còn cánh?')?.cau === 'Gà có mấy cánh?', 'còn cánh: ' + JSON.stringify(t('còn cánh?')))
      ok(t('còn vịt thì sao?')?.cau === 'Vịt có mấy chân?', 'còn vịt: ' + JSON.stringify(t('còn vịt thì sao?')))
      ok(t('vậy mấy cánh?')?.cau === 'Gà mấy cánh?', 'câu cụt: ' + JSON.stringify(t('vậy mấy cánh?')))
      ok(t('tại sao?')?.ly && /chủ dạy/.test(traLy(t('tại sao?').ly).chu), 'tại sao: ' + JSON.stringify(t('tại sao?')))
      ok(t('Nó 3 tuổi.')?.day === 'Gà 3 tuổi.', 'câu dạy có nó: ' + JSON.stringify(t('Nó 3 tuổi.')))
      ok(!t('Cá có vây không?') && !t('cảm ơn'), 'câu đủ ý mà vẫn tra sổ: ' + JSON.stringify(t('Cá có vây không?')))
      ghiLuot(so, { hoi: 'Quả gì có vị chua?', cts: [], ds: ['quả sấu', 'bưởi', 'mận'], chu: 'Quả sấu, bưởi, mận có vị chua.' })
      ok(t('quả thứ hai vị gì?')?.cau === 'Bưởi vị gì?', 'thứ hai: ' + JSON.stringify(t('quả thứ hai vị gì?')))
      ok(t('trong đó quả nào có múi?')?.loc?.vi_ngu === 'có múi', 'trong đó: ' + JSON.stringify(t('trong đó quả nào có múi?')))
      ghiLuot(so, { hoi: 'So sánh gà và vịt', cts: ['gà', 'vịt'], chu: 'Giống nhau…' })
      ok(t('nó có mào không?')?.hoiLai?.length === 2, 'hai vật mà không hỏi lại: ' + JSON.stringify(t('nó có mào không?')))
      ok(t('cả hai có bay không?')?.nhieu?.join('|') === 'Gà có bay không?|Vịt có bay không?', 'cả hai: ' + JSON.stringify(t('cả hai có bay không?')))
      ok(t('con kia có mào không?')?.cau === 'Vịt có mào không?', 'con kia: ' + JSON.stringify(t('con kia có mào không?')))
      so.luc = Date.now() - 31 * 60000; ok(!t('nó có mào không?'), 'quá 30 phút mà chưa quên')
      ok(chuanKho(k7, 'Cá có vây không?').cau.toLowerCase() === 'cá có vây không?', 'chữ “có” bị nhập vào tên cá cờ: ' + chuanKho(k7, 'Cá có vây không?').cau) }
    // Hồ sơ theo cột (chủ 23/12): số đo, đổi đơn vị, kể hết, họ, nhiều điều kiện, phủ định; "kg" không phải "không".
    { const k8 = moi(); daySo(k8, ['Thú là động vật.', 'Thú có lông mao.', 'Hổ là thú.', 'Báo là thú.', 'Mèo là thú.', 'Bò là thú.', 'Trâu là thú.', 'Khối lượng của hổ là 100–300 kg.',
        'Họ của hổ là họ mèo.', 'Họ của báo là họ mèo.', 'Họ của mèo là họ mèo.', 'Bò ăn cỏ.', 'Trâu ăn cỏ.', 'Trâu có sừng.', 'Hổ có lông màu vàng.'])
      const h = (c) => traHoSo(k8, c)?.chu || ''
      ok(h('hổ nặng bao nhiêu kg?') === 'Hổ nặng khoảng 100–300 kg.', 'số đo: ' + h('hổ nặng bao nhiêu kg?'))
      ok(/0,1–0,3 tấn \(100–300 kg\)/.test(h('Hổ khoảng mấy tấn?')), 'đổi đơn vị: ' + h('Hổ khoảng mấy tấn?'))
      ok(traHoSo(k8, 'báo nặng bao nhiêu?')?.hoiThay === 'Khối lượng của báo là gì?', 'chưa biết số đo mà không hỏi thầy')
      ok(!traHoSo(k8, 'Hổ nặng 200 kg.') && chuanSoDo('Hổ nặng khoảng 100-300 kg.') === 'Khối lượng của hổ là 100–300 kg.', 'câu dạy số đo')
      ok(/Họ: mèo/.test(h('kể hết về hổ')) && /lông màu vàng/.test(h('kể hết về hổ')) && /Có: lông mao/.test(h('kể hết về hổ')) && !/vì là/.test(h('kể hết về hổ')) && /Vì hổ là thú/.test((traHoSo(k8, 'kể hết về hổ')?.ly_do || []).join(' ')), 'hồ sơ: ' + h('kể hết về hổ').replace(/\n/g, ' / '))
      ok(hoSo(k8, 'hổ').thieu.includes('tuoi_tho') && !hoSo(k8, 'hổ').thieu.includes('khoi_luong'), 'hồ sơ không biết mình thiếu gì')
      ok(/hổ/.test(h('loài nào thuộc họ mèo?')) && /báo/.test(h('loài nào thuộc họ mèo?')) && /mèo/.test(h('loài nào thuộc họ mèo?')), 'họ: ' + h('loài nào thuộc họ mèo?'))
      ok(/^Mình biết 3 loài/.test(h('có bao nhiêu loài họ mèo?')), 'đếm họ: ' + h('có bao nhiêu loài họ mèo?'))
      ok(h('hổ thuộc họ gì?') === 'Hổ thuộc họ mèo.', 'thuộc họ gì: ' + h('hổ thuộc họ gì?'))
      ok(/^Trâu vừa ăn cỏ vừa có sừng/.test(h('con gì vừa ăn cỏ vừa có sừng?')), 'hai điều kiện: ' + h('con gì vừa ăn cỏ vừa có sừng?'))
      ok(rutGon('Khối lượng của hổ là 100–300 kg.').hoi === false, '“kg” bị hiểu là “không”')
      day(k8, 'Khối lượng của báo là 30–90 kg.'); day(k8, 'Khối lượng của mèo là 3–5 kg.')
      ok(h('con nào nặng hơn, hổ hay báo?') === 'Hổ nặng hơn báo.', 'so nặng: ' + h('con nào nặng hơn, hổ hay báo?'))
      ok(h('mèo nặng hơn báo không?') === 'Báo nặng hơn mèo.', 'so nặng 2: ' + h('mèo nặng hơn báo không?'))
      ok(/mèo nhẹ nhất/.test(h('con gì nhẹ nhất?')), 'nhẹ nhất: ' + h('con gì nhẹ nhất?'))
      ok(traHoSo(k8, 'con nào nặng hơn, hổ hay trâu?')?.hoiThay === 'Khối lượng của trâu là gì?', 'so khi thiếu số đo')
      // Thầy rút lại câu sai (bai.bo): bác bỏ điều chỉ thầy / từ điển dạy, điều chủ dạy thì giữ.
      const k9 = moi(); hocBai(k9, { seq: 1, nguon: 'tu_dien', cau: ['Vòng hoa là hoa.', 'Quốc hoa là hoa.'] }); day(k9, 'Quốc hoa là hoa.')
      hocBai(k9, { seq: 2, nguon: 'tu_dien', cau: [], bo: ['Vòng hoa là hoa.', 'Quốc hoa là hoa.'] })
      const con = (t) => k9.cua(k9.khoaCua(t)).some((p) => p.qh === 'là')
      ok(!con('vòng hoa') && con('quốc hoa'), 'rút lại câu sai: ' + con('vòng hoa') + ' / ' + con('quốc hoa'))
      ok(/Mùa: hoa: mùa xuân/.test(hoSoChu(hoSo((daySo(k9, ['Hoa đào là hoa.', 'Mùa hoa của hoa đào là mùa xuân.']), k9), 'hoa đào')).chu), 'cột mùa') }
      // Chữ hỏi sót dấu / câu không dấu theo khung hỏi (chủ 23/12: "hổ may chân" bị ghi nhớ, "ho may chan" không hiểu).
    // Bộ máy quan hệ (chủ 23/12): hỏi ngược, bộ phận hai chiều, chuỗi nhân quả, liên quan, mạng lưới.
    { const kQ = moi(); daySo(kQ, ['Mèo là thú.', 'Hổ là thú.', 'Hổ thuộc họ mèo.', 'Mèo thuộc họ mèo.', 'Mèo có bắt chuột.', 'Chuột là thú.', 'Xe đạp có bánh xe.', 'Xe đạp có bàn đạp.', 'Bão gây ra lũ lụt.', 'Lũ lụt gây ra ngập úng.', 'Mưa lớn gây ra lũ.'])
      const q = (c) => traQuanHe(kQ, c)?.chu || ''
      ok(/mèo/.test(q('chuột bị con gì bắt?')), 'hỏi ngược ăn – bị ăn: ' + q('chuột bị con gì bắt?'))
      ok(/xe đạp/.test(q('bánh xe là bộ phận của cái gì?')) && /bánh xe.*bàn đạp|bàn đạp.*bánh xe/.test(q('xe đạp có những bộ phận gì?')), 'bộ phận hai chiều: ' + q('xe đạp có những bộ phận gì?'))
      ok(/lũ lụt → .*ngập úng/i.test(q('vì sao bão gây ngập?')) && /ngập úng/.test(q('bão dẫn đến gì?')), 'chuỗi nhân quả: ' + q('vì sao bão gây ngập?'))
      ok(/bão|mưa lớn/.test(q('lũ do đâu')), 'nguyên nhân: ' + q('lũ do đâu'))
      ok(/cùng họ mèo/.test(q('hổ và mèo liên quan thế nào?')) && /đều là thú/.test(q('hổ và mèo liên quan thế nào?')), 'liên quan: ' + q('hổ và mèo liên quan thế nào?'))
      const ml = mangLuoi(kQ, 'mèo'); ok(ml && ml.nut.some((n) => n.ten === 'chuột' && n.qh === 'ăn') && ml.nut.some((n) => n.ten === 'thú'), 'mạng lưới mèo')
      ok(BANG_QH['lớn hơn'].bac_cau && BANG_QH['lớn hơn'].nghich === 'nhỏ hơn' && BANG_QH['giống'].doi_xung, 'bảng tính chất quan hệ') }
    // Trực giác (chủ 23/12): kích hoạt lan truyền, trọng số Hebb, đoán theo hàng xóm.
    { const kT = moi(); daySo(kT, ['Hổ là thú.', 'Báo là thú.', 'Sư tử là thú.', 'Linh miêu là thú.', 'Hổ thuộc họ mèo.', 'Báo thuộc họ mèo.', 'Sư tử thuộc họ mèo.', 'Linh miêu thuộc họ mèo.',
        'Hổ ăn thịt.', 'Báo ăn thịt.', 'Sư tử ăn thịt.', 'Hổ có đuôi.', 'Báo có đuôi.', 'Sư tử có đuôi.', 'Bò là thú.', 'Bò ăn cỏ.'])
      const ts = new TrongSo()
      const kh = kichHoat(kT, ts, [kT.khoaCua('hổ')]); ok(kh.length && kh[0].sang === 1 && kh.some((x) => x.ten === 'báo' || x.ten === 'sư tử'), 'kích hoạt lan truyền: ' + kh.slice(0, 5).map((x) => x.ten).join(', '))
      ts.doiW('a', 'b', 0.3); ts.doiW('a', 'b', 5); ok(ts.lay('b', 'a') === 3 && new TrongSo(ts.xuat()).lay('a', 'b') === 3, 'trọng số Hebb (chặn 0.2–3, lưu được)')
      const d1 = doanChoCau(kT, ts, 'linh miêu ăn gì?', tachSoDo); ok(d1 && /đoán linh miêu ăn thịt/.test(d1.chu) && d1.tt === 'gia_thuyet', 'đoán theo hàng xóm: ' + d1?.chu)
      const d2 = doanChoCau(kT, ts, 'linh miêu có đuôi không?', tachSoDo); ok(d2 && /đoán có/.test(d2.chu), 'đoán có / không: ' + d2?.chu)
      ok(!doanChoCau(kT, ts, 'bò có cánh không?', tachSoDo), 'không đủ hàng xóm thì không đoán') }
    // Tự học cách hiểu câu hỏi (chủ 23/12): rút khuôn, khuôn gần, đoán quan hệ từ chữ lạ, mẫu đích mới cho thầy.
    { const bt = (t) => ['chuột', 'ếch', 'mèo', 'chó', 'lạc đà', 'bão', 'hậu quả'].includes(t)
      const kh = rutKhuon('chuột sợ con gì?', 'Con gì ăn chuột?', bt)
      ok(kh && kh.noi === '{X} sợ con gì' && kh.y === 'con gì ăn {X}' && chuLa(kh).includes('sợ'), 'rút khuôn: ' + JSON.stringify(kh))
      ok(apKhuon([kh], 'ếch sợ con gì vậy?', bt)[0] === 'Con gì ăn ếch?', 'khuôn tự học dùng cho vật khác')
      ok(!rutKhuon('mèo ăn gì?', 'Mèo ăn gì?', bt) && !rutKhuon('chuột sợ con gì?', 'Bão là gì?', bt), 'không rút khuôn rỗng / không cùng vật')
      const kg = khuonGan([{ noi: '{X} thích ăn món gì', y: '{X} ăn gì' }], 'mèo thích ăn những món gì', bt)
      ok(kg[0]?.cau === 'Mèo ăn gì?', 'khuôn gần: ' + JSON.stringify(kg[0]))
      const dq = doanQuanHe('lạc đà trú chỗ nào', bt, new Map())
      ok(dq[0]?.cau === 'Lạc đà ở đâu?', 'đoán quan hệ từ chữ lạ: ' + dq.map((x) => x.cau).join(' | '))
      ok(doanQuanHe('bão gây hậu quả gì', bt, new Map())[0]?.cau === 'Bão gây ra gì?', 'vật đầu câu, tên khác coi như chữ')
      const hoc = new Map([['khiếp', new Map([['con gì ăn {X}', 2]])]])
      ok(doanQuanHe('chó khiếp con gì', bt, hoc)[0]?.cau === 'Con gì ăn chó?', 'liên tưởng chữ đã học')
      ok(khuonHoiHopLe('{X} sợ con gì', 'con gì ăn {X}')?.loai === 'bi_an' && khuonHoiHopLe('{X} với {Y} dính dáng gì', '{X} và {Y} liên quan thế nào'), 'mẫu đích mới cho thầy') }
    ok(suaChuHoi('hổ may chân') === 'hổ mấy chân' && suaChuHoi('hổ có may chân') === 'hổ có mấy chân' && !suaChuHoi('Hôm nay trời đẹp'), 'sửa chữ hỏi sót dấu')
    { const kA = moi(); daySo(kA, ['Hổ là thú.', 'Hổ có lông.'])
      ok(bienTheKhung(kA, 'ho may chan').includes('Hổ mấy chân') && bienTheKhung(kA, 'con ho co long khong').includes('Con hổ có lông không'), 'khung hỏi không dấu: ' + bienTheKhung(kA, 'ho may chan').join(' | ')) }
    return 'đúng / không đúng theo điều đã biết; gì / con gì / ai trả lời từ mọi quan hệ, mượn của loài; chấm bài kiểm tra; có biết … không; rút gọn câu hỏi; câu hỏi thiếu dấu ? không bị ghi nhớ; từ đồng nghĩa; tra từ điển; câu không dấu; hỏi một cái tên'
  } },
  { gd: 'thêm', so: 28, ten: 'Con vật: “hổ” = “con hổ” với mọi loài, “con vật” = động vật', chay() {
    const k = moi(); daySo(k, ['Thú là động vật.', 'Hổ là thú.', 'Dơi là thú.', 'Khỉ là thú.', 'Cò là chim.', 'Chim là động vật.', 'Con đội là máy.', 'Cồn Cỏ là đảo.', 'Khí khổng là lỗ.', 'Bàn là đồ vật.', 'Hổ còn gọi là cọp.', 'Vật có khối lượng.'])
    const td = { 'yểng': [['N', 'Chim cùng họ với sáo, lông đen.']], 'cá nhân': [['N', 'Cá nhân riêng lẻ.']], 'rồng': [['N', 'Động vật tưởng tượng theo truyền thuyết.']] }
    const t = (c) => traLoiConVat(k, td, c)?.chu || null
    for (const x of ['hổ', 'dơi', 'khỉ', 'cò', 'cọp', 'yểng']) {
      const X = x[0].toUpperCase() + x.slice(1)
      for (const c of [`${x} là con ${x}`, `${x} là con ${x}?`, `con ${x} có phải là con ${x} không?`]) ok(t(c) === `Đúng. ${X} chính là con ${x}.`, `“${c}” → ${t(c)}`)
      for (const c of [`${x} là con vật`, `${x} là con vật phải không?`, `${x} là loài vật?`, `${x} có phải là động vật không?`]) ok(t(c) === `Đúng. ${X} là con vật.`, `“${c}” → ${t(c)}`)
    }
    ok(t('hổ là con cọp?') === 'Đúng. Hổ còn gọi là con cọp.', 'tên khác: ' + t('hổ là con cọp?'))
    for (const c of ['bàn là con bàn?', 'bàn là con vật?', 'cá nhân là con vật?', 'rồng là con vật?', 'hổ là con dơi?', 'hổ là con gì?', 'hổ không là con hổ', 'Hổ là thú.']) ok(t(c) === null, `không được bắt “${c}”: ${t(c)}`)
    ok(k.khoaCua('con vật') === 'động vật' && k.khoaCua('con hổ') === 'hổ' && k.khoaCua('vật') === 'vật', 'con vật ≠ vật')
    ok(chuanHoi('hổ là con vật gì?') === 'Hổ là con gì?' && chuanHoi('kể về con hổ') === 'Bạn có biết con hổ không?' && chuanHoi('kể về bạn đi') !== 'Bạn có biết bạn đi không?' && chuanHoi('hổ là thú?') === 'Hổ là thú, đúng không?' && !/đúng không/.test(chuanHoi('bạn là robot?')), 'các cách hỏi')
    for (const c of ['con dơi là gì?', 'con cò là gì?', 'bạn biết con khỉ không?']) ok(!chuanKho(k, c, td).doi, `“${c}” bị sửa thành “${chuanKho(k, c, td).cau}”`)
    return '6 loài × 7 cách nói đều đúng; bàn, cá nhân, rồng không bị nhận là con vật; con dơi / con cò không bị sửa chữ'
  } },
  { gd: 'thêm', so: 29, ten: 'Trò chuyện: ý người nói (cảm giác, muốn), đáp lại lượt trước, kể ngắn, điều nên làm, “X vì Y”', chay() {
    const k = moi(); daySo(k, ['Chó là thú.', 'Chó ăn xương.', 'Chó ở nhà.', 'Chó có đuôi.', 'Chó có 4 chân.', 'Đói là một cảm giác.', 'Đói gây ra ăn.',
      'Phở là món ăn.', 'Cơm là món ăn.', 'Bún là món ăn.', 'Buồn trái với vui.', 'Hát gây ra vui.', 'Trời mưa thì nên mang ô.', 'Trời mưa không nên chạy nhanh.', 'Gà gáy vì trời sáng.'])
    let truoc = null
    const t = (c) => { const r = troChuyen(k, c, truoc); if (r) truoc = { cau: c, chu: r.chu, vat: r.vat }; return r?.chu || '' }
    ok(/Ăn (?:phở|cơm|bún)/.test(t('mình đói rồi ăn gì giờ')), 'đói: ' + t('mình đói'))
    ok(/hát giúp vui/i.test(t('hôm nay mình buồn quá')), 'buồn: ' + t('hôm nay mình buồn quá'))
    ok(/Nuôi chó/i.test(t('mình muốn nuôi một con chó')) && /xương/.test(truoc.chu), 'muốn nuôi: ' + truoc?.chu)
    const a = t('kể mình nghe về chó đi'), b = t('kể tiếp')
    ok(/^Chó là thú/i.test(a) && b && !b.split('. ').some((c) => a.includes(c) && c.length > 12), 'kể ngắn / kể tiếp lặp: ' + a + ' | ' + b)
    ok(/^Đúng vậy/.test(t('ủa vậy hả')), 'ủa vậy hả: ' + t('ủa vậy hả'))
    ok(/nên mang ô/.test(t('trời mưa thì nên làm gì')) && /Không nên chạy nhanh/.test(t('trời mưa thì nên làm gì')), 'nên: ' + t('trời mưa thì nên làm gì'))
    ok(troChuyen(k, 'Trời mưa thì nên mang ô.', null) === null, 'câu dạy không bị trò chuyện bắt')
    ok(k.cua(k.khoaCua('trời sáng')).some((p) => p.qh === 'gây ra' && k.ten(p.dt) === 'gà gáy'), '“Gà gáy vì trời sáng” phải thành “trời sáng gây ra gà gáy”')
    ok(phanTich('Núi Ba Vì có rừng.', () => false).ve?.qh === 'có' && phanTich('Kính thiên văn dùng để nhìn các vì sao.', () => false).ve?.qh === 'dùng để', '“vì” trong tên / “các vì sao” bị đọc nhầm')
    return 'đói → gợi món; buồn → điều gây ra vui; muốn nuôi chó; kể ngắn + kể tiếp không lặp; ủa vậy hả; nên / không nên; X vì Y'
  } },
  { gd: 'thêm', so: 30, ten: 'Cấu trúc câu: động từ, bị / được, câu ghép, trạng ngữ, mức độ – so sánh', chay() {
    const P = (c) => { const p = phanTich(c, () => false); return p.ve ? [p.ve, ...(p.them || [])].map((v) => `${v.ct}|${v.qh}|${v.dt}`).join(' + ') : p.kieu }
    const mong = {
      'Nam châm hút sắt.': 'Nam châm|có|hút sắt', 'Thỏ ăn cà rốt.': 'Thỏ|có|ăn cà rốt', 'Con bò ăn cỏ.': 'Con bò|có|ăn cỏ', 'Rùa bò rất chậm.': 'Rùa|có|bò rất chậm',
      'Mèo thường bắt chuột.': 'Mèo|có|bắt chuột', 'Chuột bị mèo bắt.': 'mèo|có|bắt chuột', 'Cây được tưới nước.': 'Cây|có|được tưới nước',
      'Sư tử và hổ là thú.': 'Sư tử|là|thú + hổ|là|thú', 'Mèo có đuôi và có râu.': 'Mèo|có|đuôi + Mèo|có|râu', 'Voi to nhưng hiền.': 'Voi|có|to + Voi|có|hiền',
      'Cờ có màu đỏ và vàng.': 'Cờ|có|màu đỏ + Cờ|có|màu vàng', 'Buổi sáng, gà gáy.': 'gà|có|gáy buổi sáng', 'Ở biển, cá heo bơi.': 'cá heo|có|bơi ở biển',
      'Voi to hơn ngựa nhiều.': 'Voi|lớn hơn|ngựa', 'Hươu cao hơn ngựa.': 'Hươu|có|cao hơn ngựa', 'Voi rất to.': 'Voi|có|to',
      'Học sinh đi học.': 'Học sinh|có|đi học', 'Máy tính chạy nhanh.': 'Máy tính|có|chạy nhanh', 'Thành phần của sữa là protein và lactose.': 'sữa|thành phần|protein và lactose',
      'Đầy là không còn chỗ trống.': 'Đầy|là|không còn chỗ trống', 'Núi Ba Vì có rừng.': 'Núi Ba Vì|có|rừng',
    }
    for (const [c, m] of Object.entries(mong)) ok(P(c) === m, `“${c}” → ${P(c)} (mong ${m})`)
    const k = moi(); daySo(k, ['Sư tử và hổ là thú.', 'Chuột bị mèo bắt.'])
    ok(k.cua(k.khoaCua('hổ')).some((p) => p.qh === 'là' && k.ten(p.dt) === 'thú') && k.cua(k.khoaCua('mèo')).some((p) => /bắt chuột/.test(k.ten(p.dt))), 'câu ghép / bị phải học đủ các vế')
    const kn = moi(); daySo(kn, ['Pháp là quốc gia.', 'Thủ đô của Pháp là Pa-ri.', 'Cam là quả.', 'Nước cam là đồ uống.', 'Hồng là hoa.'])
    ok(kn.khoaCua('nước Pháp') === kn.khoaCua('Pháp') && kn.khoaCua('nước cam') !== kn.khoaCua('cam') && kn.khoaCua('sông Hồng') !== kn.khoaCua('hồng'), '“nước Pháp” = Pháp; “nước cam”, “sông Hồng” giữ nguyên')
    return Object.keys(mong).length + ' câu đọc đúng cấu trúc; câu ghép học đủ vế'
  } },
  { gd: 'thêm', so: 39, ten: 'Lưới từ: liên hệ giữa các từ (loại, loại con, đồng / trái nghĩa, liên quan); từ lạ mượn từ đồng nghĩa hoặc loại cha đã biết', chay() {
    const lt = { 'mô-bi-lét': { l: ['xe đạp'] }, 'xe đạp': { l: ['xe'], c: ['mô-bi-lét'] }, 'xe hơi': { d: ['ô tô', 'xế hộp'] }, 'đẹp': { t: ['xấu'], g: ['xinh xắn'] }, 'chó lài': { l: ['chó'] }, 'cá lạ': { l: ['cá vây tia'] }, 'cá vây tia': { l: ['cá'] } }
    const biet = (w) => ['xe đạp', 'ô tô', 'chó', 'cá'].includes(w)
    ok(thayBang(lt, 'mô-bi-lét', biet)?.thay === 'xe đạp', 'loại cha')
    ok(thayBang(lt, 'xe hơi', biet)?.thay === 'ô tô' && thayBang(lt, 'xe hơi', biet).cach === 'dong', 'đồng nghĩa (đúng một từ đã biết)')
    ok(thayBang(lt, 'con chó lài', biet)?.thay === 'chó', 'bỏ chữ “con”')
    { const t = thayBang(lt, 'cá lạ', biet); ok(t?.thay === 'cá' && t.chuoi.join('>') === 'cá lạ>cá vây tia>cá', 'leo hai bậc: ' + JSON.stringify(t)) }
    ok(thayBang(lt, 'đẹp', biet) === null && thayBang(lt, 'không có', biet) === null, 'không có đường tới từ đã biết')
    const o = noiLuoi(lt, 'đẹp'), d = noiLuoi(lt, 'xe hơi', ['d'])
    ok(/Trái nghĩa: xấu/.test(o.chu) && /Liên quan: xinh xắn/.test(o.chu) && o.luoi.nhom.t[0] === 'xấu', o.chu)
    ok(/Đồng nghĩa: ô tô, xế hộp/.test(d.chu) && !/Trái nghĩa/.test(d.chu), d.chu)
    ok(noiLuoi(lt, 'đẹp', ['c']) === null && mucCua(null, 'đẹp') === null, 'không có nhóm thì null')
    return 'loại / đồng nghĩa / leo bậc / câu nói lưới đúng'
  } },
  { gd: 'thêm', so: 38, ten: 'Câu "vì sao" theo vai từng chữ: bỏ chữ đệm "lại", tách hoàn cảnh, hiểu mà chưa biết thì nói rõ, trả lời bằng lý do đã dạy (vì / để)', chay() {
    const k = moi(); daySo(k, ['Sư tử là thú.', 'Sư tử gầm.', 'Chó là thú.', 'Gấu ngủ đông vì mùa đông thiếu thức ăn.', 'Mèo ngủ ban ngày để đi săn ban đêm.'])
    const h = (c) => hoiCau(k, c).chu
    const p = phanTich('Vì sao sư tử lại gầm to?', (x) => k.biet(x))
    ok(p.kieu === 'vi_sao' && p.vai.vat === 'sư tử' && p.vai.viec === 'gầm' && p.vai.cach === 'to' && p.dem.includes('lại'), JSON.stringify(p))
    const p2 = phanTich('Vì sao chó hay sủa khi có người lạ?', (x) => k.biet(x))
    ok(p2.kieu === 'vi_sao' && p2.hc === 'khi có người lạ' && p2.vai.viec === 'sủa', JSON.stringify(p2))
    ok(phanTich('Tại sao sư tử lại gầm to?', (x) => k.biet(x)).kieu === 'vi_sao' && phanTich('Sao con chó sủa?', (x) => k.biet(x)).kieu === 'vi_sao', 'tại sao / sao')
    ok(phanTich('Sao Hỏa là gì?', (x) => k.biet(x)).kieu !== 'vi_sao', '“Sao Hỏa” không phải hỏi lý do')
    ok(/^Mình biết sư tử gầm .*nhưng chưa có dữ liệu vì sao sư tử gầm to/.test(h('Vì sao sư tử lại gầm to?')), h('Vì sao sư tử lại gầm to?'))
    ok(/^Mình hiểu bạn hỏi lý do chó sủa khi có người lạ/.test(h('Vì sao chó hay sủa khi có người lạ?')), h('Vì sao chó hay sủa khi có người lạ?'))
    ok(h('Tại sao con gấu lại ngủ đông?') === 'Gấu ngủ đông vì mùa đông thiếu thức ăn.', h('Tại sao con gấu lại ngủ đông?'))
    ok(h('Vì sao mèo hay ngủ vào ban ngày?') === 'Mèo ngủ ban ngày để đi săn ban đêm.', h('Vì sao mèo hay ngủ vào ban ngày?'))
    return 'phân vai đúng, nói rõ đã hiểu gì, trả lời bằng lý do đã dạy'
  } },
  { gd: 'thêm', so: 37, ten: 'Hiểu câu theo vai, học từ dữ liệu: ý mới (ăn gì, kể về, dùng để, liệt kê, khác nhau…), chữ phụ, đuôi hoàn cảnh, viết tắt', chay() {
    const k = moi(); daySo(k, ['Mèo là thú.', 'Chó là thú.', 'Gà trống là gà.', 'Gà là chim.', 'Mèo ăn chuột.', 'Cái kéo dùng để cắt.', 'Điện thoại dùng để gọi.', 'Cây cần nước.', 'Chó Phú Quốc là chó.', 'Hổ là thú.', 'Sư tử là thú.', 'Ếch là lưỡng cư.', 'Bò sát là động vật.'])
    const t = new TaiNoRon(); t.chuanBi(k); t.hocHet()
    const biet = (x) => k.biet(x)
    const CAP = [['Mèo thích ăn gì nhất?', 'Mèo ăn gì?'], ['Hãy miêu tả con gà trống', 'Kể về gà trống?'], ['cái kéo để làm j', 'Kéo dùng để làm gì?'], ['Điện thoại dùng để làm gì trong cuộc sống?', 'Điện thoại dùng để làm gì?'],
      ['kể tên vài loại chó đi', 'Có những loại chó nào?'], ['hổ với sư tử khác nhau sao', 'Hổ và sư tử khác nhau thế nào?'], ['cây cần gì để lớn nhanh', 'Cây cần gì?'], ['mèo nhà mình hay ăn gì vậy', 'Mèo ăn gì?'],
      ['ếch có phải bò sát ko', 'Ếch có phải là bò sát không?'], ['con gì ăn chuột vậy bạn', 'Con gì ăn chuột?']]
    let dung = 0; const sai = []
    for (const [noi, mau] of CAP) { const r = t.nghe(noi, biet); if (r && boDau(r.cau.replace(/^cái /i, '')) === boDau(mau)) dung++; else sai.push(`${noi} → ${r ? r.cau : t.vi}`) }
    ok(dung >= 8, `nghe đúng ${dung}/${CAP.length}: ${sai.join('; ')}`)
    for (const c of ['cảm ơn nha', 'Chó là thú', 'Mèo ăn chuột']) { const r = t.nghe(c, biet); ok(!r || r.loai === 'khac', `“${c}” không phải câu hỏi mà tai nghe thành “${r && r.cau}”`) }
    return `nghe đúng ${dung}/${CAP.length} câu có chữ phụ`
  } },
  { gd: 'thêm', so: 36, ten: 'Vòng nghĩ: hai loại rời nhau, ngoại lệ, loại trừ, "vừa … vừa …", rút kinh nghiệm', chay() {
    const k = moi(); daySo(k, ['Cá là động vật.', 'Thú là động vật.', 'Chim là động vật.', 'Cá mập là cá.', 'Mèo là thú.', 'Chim cánh cụt là chim.', 'Sẻ là chim.', 'Vịt là chim.', 'Thú đẻ con.', 'Chim đẻ trứng.', 'Cá đẻ trứng.', 'Rùa đẻ trứng.', 'Chim bay.', 'Chim cánh cụt không bay.', 'Vịt bơi.', 'Cá bơi.'])
    const a = nghi(k, 'Cá mập có phải là thú không?'); ok(a && /không phải là thú/i.test(a.chu) && a.nghi.luat.some((l) => l.startsWith('roi:')), a?.chu)
    const b = nghi(k, 'Chim cánh cụt có bay không?'); ok(b && /không bay/i.test(b.chu) && b.nghi.buoc.some((x) => /ngoại lệ/.test(x)), b?.chu)
    const c = nghi(k, 'Mèo có đẻ trứng không?'); ok(c && /không đẻ trứng/i.test(c.chu), c?.chu)
    const d = nghi(k, 'Con gì vừa biết bay vừa biết bơi?'); ok(d && /vịt/i.test(d.chu) && !/chim cánh cụt|sẻ/i.test(d.chu), d?.chu)
    const e = nghi(k, 'Con gì là chim mà không biết bay?'); ok(e && /chim cánh cụt/i.test(e.chu) && !/vịt|sẻ/i.test(e.chu), e?.chu)
    hocNghi(k, a.nghi.luat, false); hocNghi(k, a.nghi.luat, false)
    const a2 = nghi(k, 'Cá mập có phải là thú không?'); ok(!a2 || !a2.nghi.luat.some((l) => l.startsWith('roi:')), 'luật sai 2 lần thì bỏ')
    // C: gợi ý của thầy trái với điều đã biết thì bỏ; câu đầu phải nói về đúng vật.
    const k3 = moi(); daySo(k3, ['Cá là động vật.', 'Thú là động vật.', 'Cá mập là cá.', 'Mèo là thú.'])
    const g = kiemGoiY(k3, 'Cá mập có vây không?', ['Cá mập là thú.', 'Cá mập có vây.'])
    ok(g === null || !/là thú/.test(g.cau), 'bỏ "cá mập là thú"')
    const g2 = kiemGoiY(k3, 'Mèo có râu không?', ['Mèo có râu.', 'Mèo là thú.'])
    ok(g2 && g2.cau === 'Mèo có râu.' && /mình cũng biết: mèo là thú/i.test(g2.chu), g2?.chu)
    ok(!kiemGoiY(k3, 'Mèo có râu không?', ['Chó có râu.']), 'không nói về đúng vật thì bỏ')
    return d.chu
  } },
  { gd: 'thêm', so: 35, ten: 'Phân biệt giống: "là một giống gà", gà nào có…, con gà có … là gà gì', chay() {
    const k = moi(); daySo(k, ['Gà là gia cầm.', 'Gà có lông.', 'Gà ri là một giống gà.', 'Gà Đông Tảo là một giống gà.', 'Gà ác là một loại gà.', 'Gà Đông Tảo có chân to.', 'Gà ác có da đen.', 'Gà ác có xương đen.', 'Gà ác được dùng để hầm thuốc bắc.', 'Hổ là một loài thú.', 'Thú có lông.'])
    const la = (x, y) => k.cua(k.khoaCua(x)).some((p) => p.qh === 'là' && p.dt === k.khoaCua(y))
    ok(la('gà ri', 'gà') && la('gà ác', 'gà') && la('hổ', 'thú') && k.khoaCua('giống gà') === k.khoaCua('gà'), 'giống gà / loài thú = gà / thú')
    ok(k.cua(k.khoaCua('gà ác')).some((p) => p.qh === 'dùng để'), '"được dùng để" không dính vào tên')
    const a1 = timTheoDacDiem(k, 'Gà nào có chân to?'); ok(a1 && /Đông Tảo/i.test(a1.chu) && !/gà ác/i.test(a1.chu), a1?.chu)
    const a2 = timTheoDacDiem(k, 'Con gà có da đen và xương đen là gà gì?'); ok(a2 && /^Đó là gà ác/i.test(a2.chu), a2?.chu)
    const a3 = timTheoDacDiem(k, 'Gà nào có mào xanh?'); ok(a3 && a3.tt === 'chua_biet', a3?.chu)
    ok(!timTheoDacDiem(k, 'Con nào có 8 chân?') && !timTheoDacDiem(k, 'Gà nào có mấy chân?'), 'không giành câu hỏi khác')
    return a2.chu
  } },
  { gd: 'thêm', so: 34, ten: 'Tự học lúc rảnh: tự suy từ loài cha đã xác minh, tự tìm câu hỏi gửi thầy', chay() {
    const k = moi(); daySo(k, ['Cá là động vật.', 'Cá chép là cá.', 'Cá voi là cá.', 'Cá voi là thú.', 'Thú là động vật.', 'Mèo là thú.', 'Mèo có lông.'])
    for (const c of ['Cá có vây.', 'Cá có mang.', 'Thú không có mang.', 'Thú có lông.']) { hocCau(k, phanTich(c, (t) => k.biet(t)), { k: 'thay', cau: c }); hocCau(k, phanTich(c, (t) => k.biet(t)), { k: 'goi', cau: c }) }
    const n = tuSuy(k, { xet: 50 })
    const co = (x, y) => k.cua(k.khoaCua(x)).find((p) => p.qh === 'có' && p.dt === k.khoaCua(y))
    ok(co('cá chép', 'vây') && co('cá chép', 'vây').nguon[0].k === 'suy', 'cá chép có vây (tự suy)')
    ok(!co('cá voi', 'mang'), 'cá voi: cá có mang nhưng thú không có mang → không suy')
    ok(co('cá chép', 'vây') && nhe(co('cá chép', 'vây')), 'điều tự suy là điều nhẹ (không làm tiền đề)')
    daySo(k, ['Mèo là động vật.', 'Mèo có 4 chân.', 'Mèo ăn cá.'])
    const h = tuHoiThay(k, { han: 5 }); ok(h >= 1 && k.tatCa('tm:').some((q) => q.tu_hoc && /^Mèo sống ở đâu\?$/.test(q.cau)), 'tự hỏi thầy: mèo sống ở đâu')
    return `tự suy ${n} điều, tự hỏi ${h} câu`
  } },
  { gd: 'thêm', so: 33, ten: 'Đoán có ghi rõ (con giống nhất) và trò chuyện vui (kể chuyện, đố vui)', chay() {
    const k = moi(); daySo(k, ['Chó là thú.', 'Mèo là thú.', 'Hổ là thú.', 'Sóc là thú.', 'Gà là chim.', 'Chó có lông.', 'Mèo có lông.', 'Hổ có lông.', 'Gà có cánh.',
      'Chó không có cánh.', 'Mèo không có cánh.', 'Chó có 4 chân.', 'Sóc có 4 chân.', 'Mèo có 4 chân.', 'Chó ở trong nhà.', 'Mèo ở trong nhà.', 'Hổ ở rừng.', 'Sóc ở rừng.', 'Thú là động vật.', 'Chim là động vật.'])
    const d = doanKT(k, 'Sóc có lông không?')
    ok(d && /mình đoán/.test(d.chu) && d.day === 'Sóc có lông.', 'đoán sóc có lông: ' + d?.chu)
    const d2 = doanKT(k, 'Sóc có cánh không?'); ok(d2 && d2.day === 'Sóc không có cánh.', 'đoán sóc không có cánh (so với thú, không so với gà): ' + d2?.day)
    ok(doanKT(k, 'Chó có lông không?') === null, 'đã biết thì không đoán')
    ok(doanKT(k, 'Gà có lông không?') === null, 'không có anh em gần biết điều đó thì không đoán')
    const c = keChuyen(k, 'hổ'); ok(c && /hổ/i.test(c.chu) && /bịa cho vui/.test(c.chu), 'kể chuyện về hổ: ' + c?.chu)
    ok(KE_RE.test('kể chuyện về con mèo đi') && DO_RE.test('đố vui đi') && DO_RE.test('đố tiếp') && !KE_RE.test('mèo kể gì'), 'nhận lệnh kể / đố')
    return 'đoán: ' + d.day + ' / ' + d2.day
  } },
  { gd: 'thêm', so: 32, ten: 'Tên nơi có chữ dẫn đầu: núi Con Voi, quận Cái Răng (không dựa vào chữ hoa)', chay() {
    ok(danCua('dãy núi') === 'núi' && danCua('một quận') === 'quận' && danCua('động vật') === null && danCua('cầu thủ') === null, 'danCua')
    ok(themDan('Cái Răng', 'quận') === 'quận Cái Răng' && themDan('cái răng', 'quận') === 'quận cái răng' && themDan('Hà Nội', 'thành phố') === null && themDan('Con mèo', 'động vật') === null && themDan('Núi Con Voi', 'dãy núi') === null, 'themDan')
    const k = moi(); day(k, 'Răng dùng để nhai.'); day(k, 'Răng là bộ phận cơ thể.'); day(k, 'Voi là động vật.')
    const bai = ['Cái Răng là quận.', 'Cái Răng ở Cần Thơ.', 'Con Voi là dãy núi.', 'Con Voi ở Lào Cai.', 'Hà Nội là thành phố.']
    for (const c of bai) { const s = suaTenNoi(k, c, true); if (s) ghiTenNoi(k, s.ct, s.ten) }
    const moiC = bai.map((c) => suaTenNoi(k, c, true)?.cau || c)
    ok(moiC.join('|') === 'Quận Cái Răng là quận.|Quận Cái Răng ở Cần Thơ.|Núi Con Voi là dãy núi.|Núi Con Voi ở Lào Cai.|Hà Nội là thành phố.', 'viết lại: ' + moiC.join('|'))
    ok(k.khoaCua('con voi') === k.khoaCua('voi') && k.khoaCua('Con Voi') === k.khoaCua('voi'), '"con voi" (hoa hay thường) luôn là con vật')
    ok(suaTenNoi(k, 'Con voi ở rừng.', false) === null, 'chủ nói "con voi ở rừng" không đổi')
    // Từ nhiều nghĩa: sáo (chim) / cây sáo (nhạc cụ); Áo (quốc gia) có trước → dời sang nước Áo, "áo" cho cái áo.
    const k2 = moi(); day(k2, 'Sáo là chim.'); day(k2, 'Áo là quốc gia.'); day(k2, 'Thủ đô của Áo là Viên.')
    ok(tachNghia(k2, 'Sáo là nhạc cụ.') === 'Cây sáo là nhạc cụ.', 'tách nghĩa sáo')
    ok(theoNghia(k2, 'Sáo dùng để thổi.') === 'Cây sáo dùng để thổi.', 'câu sau đi theo nghĩa đồ vật')
    ok(tachNghia(k2, 'Áo là quần áo.') === null && k2.cua(k2.khoaCua('nước Áo')).length >= 2 && !k2.cua(k2.khoaCua('áo')).length, 'Áo quốc gia dời sang nước Áo')
    ok(k2.khoaCua('cái bè') !== k2.khoaCua('huyện Cái Bè'), 'tên lạ giữ nguyên'); day(k2, 'Sông Tiền là sông.'); day(k2, 'Tiền dùng để mua hàng.'); ok(k2.ten(k2.khoaCua('sông Tiền')) === 'Sông Tiền' && k2.khoaCua('tiền') !== k2.khoaCua('sông Tiền'), 'tiền không gộp vào sông Tiền')
    return moiC.join(' / ')
  } },
  { gd: 'thêm', so: 31, ten: 'Từ chức năng: có phải / à / hả, phủ định, hình như, mọi / không phải … nào cũng, ở … có, của', chay() {
    const H = { 'Có phải hổ ăn thịt không?': 'Hổ ăn thịt, đúng không?', 'Liệu cá voi có đẻ con không?': 'Cá voi có đẻ con không?', 'Hổ ăn thịt à?': 'Hổ ăn thịt, đúng không?',
      'Chẳng lẽ gà biết bay?': 'Gà biết bay, đúng không?', 'Phải chăng rắn không có chân?': 'Rắn không có chân, đúng không?', 'Có phải chim nào cũng biết bay không?': 'Chim nào cũng biết bay, đúng không?',
      'Vì sao trời mưa?': null, 'thật à': null, 'Mèo có mấy chân hả?': null }
    for (const [c, m] of Object.entries(H)) ok(chuanHoiXN(c) === m, `hỏi “${c}” → ${chuanHoiXN(c)} (mong ${m})`)
    const D = { 'Cá chẳng có phổi.': 'Cá không có phổi.', 'Rắn đâu có chân.': 'Rắn không có chân.', 'Làm gì có con mèo nào biết bay.': 'Mèo không biết bay.', 'Hình như mèo sợ nước.': 'Mèo sợ nước.|0.4',
      'Tất cả các loài chim đều đẻ trứng.': 'Chim đẻ trứng.', 'Thú đều có lông.': 'Thú có lông.', 'Chim nào cũng có cánh.': 'Chim có cánh.', 'Không con cá nào biết bay.': 'Cá không biết bay.',
      'Không phải chim nào cũng biết bay.': 'Không phải chim nào cũng biết bay.|mot_so', 'Ở biển có cá mập.': 'Cá mập ở biển.', 'Đuôi của mèo dài.': 'Mèo có đuôi dài.',
      'Chỉ dơi là thú biết bay.': 'Dơi là thú biết bay.', 'Mèo ăn chuột.': null, 'Thủ đô của Pháp là Pa-ri.': null, 'Chả giò là món ăn.': null, 'Mèo có thể leo cây.': null }
    for (const [c, m] of Object.entries(D)) { const r = chuanCauDay(c); const v = r ? r.cau + (r.mot_so ? '|mot_so' : r.tin < 1 ? '|' + r.tin : '') : null; ok(v === m, `dạy “${c}” → ${v} (mong ${m})`) }
    ok(phanTich('Gấu thường ngủ đông.', () => false).ve?.dt === 'ngủ đông', 'bỏ "thường" trước động từ')
    const k = moi(); hocCau(k, { ...phanTich('Mèo sợ nước.', () => false), tin: 0.4 }, { k: 'chu', cau: 'x' })
    const p = k.cua(k.khoaCua('mèo'))[0]; const k2 = moi(); hocCau(k2, phanTich('Mèo sợ nước.', () => false), { k: 'chu', cau: 'x' }); const p2 = k2.cua(k2.khoaCua('mèo'))[0]
    ok(p && p2 && p.w.t < p2.w.t * 0.5, 'hình như → bằng chứng nhẹ: ' + JSON.stringify(p?.w))
    return 'hỏi có / không, phủ định, mức chắc chắn, số lượng, ở … có, của'
  } },
]

export function chayLab() {
  const ra = []
  for (const b of BAI) {
    if (b.may) { ra.push({ ...b, ket: 'may', ghi: b.ghiMay || 'cần máy thật' }); continue }
    const t0 = Date.now()
    try { const ghi = b.chay(); ra.push({ ...b, ket: 'dat', ghi, ms: Date.now() - t0 }) } catch (e) { ra.push({ ...b, ket: 'truot', ghi: e.message, ms: Date.now() - t0 }) }
  }
  return ra
}
