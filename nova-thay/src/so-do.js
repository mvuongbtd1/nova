// Thầy điền HỒ SƠ các loài NOVA đã biết (chủ 23/12: "cho thầy điền số đo", "làm khoảng 60% hạn mức thôi",
// rồi "làm hết 4 đề xuất": điền cả ô chữ – nơi sống, thức ăn, màu, mùi, vị, mùa, chất liệu, công dụng; vật chủ hay hỏi điền trước).
// Mỗi lô: 10 vật → AI soạn JSON theo khung của nhóm (động vật / thực vật / đồ vật / số đo) → câu chuẩn → bộ lọc + giám khảo như bài thường.
import { DS_SO_DO, DS_THUC_VAT, DS_DO_VAT } from './so-do-ds.js'

export const SO_DO_TOI = 6000 // ~60% hạn mức 10.000 neuron mỗi ngày (theo giờ UTC), chung cho mọi lô hồ sơ
export const LOAI_MOI_LO = 10
export const NHOM_HS = ['so_do', 'dv', 'tv', 'dd']
const DS = { so_do: DS_SO_DO, dv: DS_SO_DO, tv: DS_THUC_VAT, dd: DS_DO_VAT }

const COT_SO = [['khoi_luong', 'Khối lượng', /^(?:kg|g|tấn)$/], ['chieu_dai', 'Chiều dài', /^(?:m|cm|mm)$/], ['chieu_cao', 'Chiều cao', /^(?:m|cm)$/],
  ['tuoi_tho', 'Tuổi thọ', /^(?:năm|tháng|ngày)$/], ['toc_do', 'Tốc độ', /^km\/h$/]]
const CHUNG = `Chỉ ghi điều bạn CHẮC CHẮN theo sách giáo khoa / bách khoa, đúng với hầu hết cá thể; không chắc, hoặc tên là cả một nhóm lớn, hoặc tên không phải vật thật thì để null / [].
Mỗi giá trị là cụm danh từ NGẮN 1–3 chữ tiếng Việt, không dấu phẩy, không giải thích. Trả về đúng JSON {"ds":[{"ten":"tên y nguyên", …}]}.`
const HE = {
  so_do: `Bạn là nhà sinh học viết dữ liệu cho trẻ em Việt Nam. Với mỗi loài, cho SỐ ĐO PHỔ BIẾN của con TRƯỞNG THÀNH:
khoi_luong (kg, g hoặc tấn), chieu_dai (m, cm hoặc mm; chiều dài thân), chieu_cao (m hoặc cm; chỉ con vật đứng cao như hươu cao cổ, ngựa, voi), tuoi_tho (năm, tháng hoặc ngày; trong tự nhiên), toc_do (km/h; chỉ khi nổi tiếng nhanh hoặc chậm).
Viết dạng "A–B đơn vị" hoặc "A đơn vị", số kiểu Việt Nam (dấu phẩy thập phân: 0,5). Chọn đơn vị để số dễ đọc (con kiến: "0,003–0,005 g"; voi: "4–6 tấn").
Chỉ ghi số bạn CHẮC CHẮN theo sách giáo khoa / bách khoa; không chắc, hoặc tên là cả một nhóm lớn không có số chung (như "cá", "chim") thì để null. Không ghi chữ khác.
Trả về đúng JSON: {"ds":[{"ten":"tên y nguyên","khoi_luong":"…"|null,"chieu_dai":"…"|null,"chieu_cao":"…"|null,"tuoi_tho":"…"|null,"toc_do":"…"|null}]}`,
  dv: `Bạn là nhà sinh học viết dữ liệu cho trẻ em Việt Nam. Với mỗi con vật cho:
"noi_song": nơi sống, tối đa 3 (vd "rừng", "biển", "ao hồ", "sa mạc", "đồng cỏ", "trong nhà");
"thuc_an": thức ăn chính, tối đa 3 (vd "thịt", "cỏ", "cá", "sâu bọ", "hạt", "lá cây");
"mau": {"bo_phan": "lông" | "da" | "vảy" | "lông vũ" | "vỏ" | "mai", "mau": tối đa 2 màu chính (đỏ, vàng, xanh, đen, trắng, nâu, xám, hồng, cam, tím)} hoặc null;
"tieng_keu": tiếng kêu 1–2 chữ (vd "gâu gâu", "meo meo") hoặc null.
${CHUNG}`,
  tv: `Bạn là nhà thực vật học viết dữ liệu cho trẻ em Việt Nam. Với mỗi cây / hoa / quả / rau cho:
"mau": tối đa 2 mục {"bo_phan": "hoa" | "quả" | "vỏ" | "ruột" | "lá" | "củ", "mau": tối đa 2 màu};
"vi": vị khi ăn, tối đa 2 (ngọt, chua, đắng, cay, chát, bùi, béo, nhạt) – chỉ khi ăn được, không thì [];
"mui": mùi 1 chữ (thơm, hắc, nồng) hoặc null; "mua_hoa": mùa ra hoa ("mùa xuân", "mùa hạ", "mùa thu", "mùa đông") hoặc null; "mua_qua": mùa chín hoặc null;
"noi_song": nơi mọc, tối đa 2 (vd "vườn", "ruộng", "ao hồ", "rừng", "ven biển"); "cong_dung": dùng để …, tối đa 2 (vd "ăn", "làm cảnh", "làm thuốc", "lấy gỗ").
${CHUNG}`,
  dd: `Bạn viết dữ liệu về đồ vật cho trẻ em Việt Nam. Với mỗi đồ vật cho:
"chat_lieu": làm bằng, tối đa 3 (vd "gỗ", "nhựa", "sắt", "nhôm", "thủy tinh", "vải", "giấy");
"cong_dung": dùng để …, tối đa 2, bắt đầu bằng động từ (vd "nấu ăn", "quét nhà", "viết");
"noi": thường để ở đâu, tối đa 2 (vd "bếp", "phòng khách", "lớp học", "phòng tắm");
"bo_phan": bộ phận chính, tối đa 4 (vd "cán", "lưỡi", "nắp", "chân").
${CHUNG}`,
}
const RE_SO = /^(\d+(?:[.,]\d+)?)(?:\s*[–-]\s*(\d+(?:[.,]\d+)?))?\s*(kg|g|tấn|m|cm|mm|năm|tháng|ngày|km\/h)$/
const MAU = /^(?:đỏ|vàng|xanh|xanh lá|xanh lục|xanh lam|đen|trắng|nâu|xám|hồng|cam|tím|vàng nâu|nâu đỏ)$/
const BP_DV = /^(?:lông|da|vảy|lông vũ|vỏ|mai)$/, BP_TV = /^(?:hoa|quả|vỏ|ruột|lá|củ)$/
const MUA = /^mùa (?:xuân|hạ|hè|thu|đông)$/
const ngan = (v) => { const s = String(v ?? '').trim().toLowerCase().replace(/[.。]+$/, ''); return /^[a-zà-ỹđ]+(?: [a-zà-ỹđ]+){0,2}$/.test(s) ? s : null }
const ds3 = (v, n) => (Array.isArray(v) ? v : v == null ? [] : [v]).map(ngan).filter(Boolean).slice(0, n)

// Một giá trị số AI → "100–300 kg" chuẩn, hoặc null.
export function chuanSo(v, re) {
  const m = String(v ?? '').trim().replace(/\s+/g, ' ').match(RE_SO)
  if (!m || !re.test(m[3])) return null
  const a = Number(m[1].replace(',', '.')), b = m[2] ? Number(m[2].replace(',', '.')) : null
  if (!(a > 0) || (b != null && !(b > a)) || (b != null && b / a > 50)) return null
  return `${m[1].replace('.', ',')}${m[2] ? '–' + m[2].replace('.', ',') : ''} ${m[3]}`
}
// Một mục JSON của AI → các câu (chưa lọc).
export function cauTu(nhom, ten, o) {
  const X = ten[0].toUpperCase() + ten.slice(1), ra = []
  const mau = (bpRe) => { for (const m of (Array.isArray(o.mau) ? o.mau : o.mau ? [o.mau] : []).slice(0, 2)) { const bp = ngan(m?.bo_phan); if (!bp || !bpRe.test(bp)) continue; for (const c of ds3(m.mau, 2)) if (MAU.test(c)) ra.push(`${X} có ${bp} màu ${c}.`) } }
  if (nhom === 'so_do') { for (const [k, qh, re] of COT_SO) { const gt = o[k] == null ? null : chuanSo(o[k], re); if (gt) ra.push(`${qh} của ${ten} là ${gt}.`) } }
  if (nhom === 'dv') {
    for (const n of ds3(o.noi_song, 3)) ra.push(`${X} ở ${n}.`)
    for (const t of ds3(o.thuc_an, 3)) ra.push(`Thức ăn của ${ten} là ${t}.`)
    mau(BP_DV)
    const k = ngan(o.tieng_keu); if (k && k.split(' ').length <= 2) ra.push(`Tiếng kêu của ${ten} là ${k}.`)
  }
  if (nhom === 'tv') {
    mau(BP_TV)
    for (const v of ds3(o.vi, 2)) if (/^(?:ngọt|chua|đắng|cay|chát|bùi|béo|nhạt|mặn)$/.test(v)) ra.push(`${X} có vị ${v}.`)
    const m = ngan(o.mui); if (m && /^(?:thơm|hắc|nồng|thơm ngát|thơm nhẹ)$/.test(m)) ra.push(`${X} có mùi ${m}.`)
    const mh = ngan(o.mua_hoa); if (mh && MUA.test(mh)) ra.push(`Mùa hoa của ${ten} là ${mh}.`)
    const mq = ngan(o.mua_qua); if (mq && MUA.test(mq)) ra.push(`Mùa quả của ${ten} là ${mq}.`)
    for (const n of ds3(o.noi_song, 2)) ra.push(`${X} ở ${n}.`)
    for (const c of ds3(o.cong_dung, 2)) ra.push(`${X} dùng để ${c}.`)
  }
  if (nhom === 'dd') {
    for (const c of ds3(o.chat_lieu, 3)) ra.push(`Chất liệu của ${ten} là ${c}.`)
    for (const c of ds3(o.cong_dung, 2)) ra.push(`${X} dùng để ${c}.`)
    for (const n of ds3(o.noi, 2)) ra.push(`${X} ở ${n}.`)
    for (const b of ds3(o.bo_phan, 4)) ra.push(`${X} có ${b}.`)
  }
  return ra
}

// Chọn lô kế tiếp: vật chủ hay hỏi (tt.ut, từ NOVA) trước, rồi lần lượt số đo → động vật → thực vật → đồ vật.
export function chonLo(tt) {
  tt.o = tt.o || {}
  if ((tt.ut || []).length) {
    const nhom = tt.ut[0].nhom, lay = tt.ut.filter((x) => x.nhom === nhom).slice(0, LOAI_MOI_LO)
    tt.ut = tt.ut.filter((x) => !lay.includes(x))
    return { nhom, ds: lay.map((x) => x.ten), ut: true }
  }
  for (let j = 0; j < NHOM_HS.length; j++) {
    const nhom = NHOM_HS[((tt.o_luot || 0) + j) % NHOM_HS.length]
    const i = nhom === 'so_do' ? tt.sd_i || 0 : tt.o[nhom] || 0
    if (i >= DS[nhom].length) continue
    tt.o_luot = ((tt.o_luot || 0) + j + 1) % NHOM_HS.length
    const ds = DS[nhom].slice(i, i + LOAI_MOI_LO)
    if (nhom === 'so_do') tt.sd_i = i + ds.length; else tt.o[nhom] = i + ds.length
    return { nhom, ds }
  }
  return null
}
export function traLaiLo(tt, lo) {
  if (lo.ut) tt.ut = [...lo.ds.map((ten) => ({ ten, nhom: lo.nhom })), ...(tt.ut || [])]
  else if (lo.nhom === 'so_do') tt.sd_i = Math.max(0, (tt.sd_i || 0) - lo.ds.length)
  else tt.o[lo.nhom] = Math.max(0, (tt.o[lo.nhom] || 0) - lo.ds.length)
}

export async function motLoHoSo(env, tt, lo, dem, { goiAI, docJSON, hopLe, maCau, cham, AI_SOAN }, ai = env.AI) {
  const ra = docJSON(await goiAI(ai, AI_SOAN, { messages: [{ role: 'system', content: HE[lo.nhom] }, { role: 'user', content: 'Danh sách: ' + lo.ds.join('; ') }], max_tokens: 3000, reasoning_effort: 'low', response_format: { type: 'json_object' } }, dem)) || {}
  const biet = tt._biet || (tt._biet = new Set(tt.biet))
  const ung = [], thay = new Set()
  let sinh = 0
  for (const o of Array.isArray(ra.ds) ? ra.ds : []) {
    const ten = String(o?.ten || '').trim().toLowerCase()
    if (!lo.ds.includes(ten)) continue
    for (const c of cauTu(lo.nhom, ten, o)) {
      sinh++
      const s = hopLe(c)
      if (!s) continue
      const m = maCau(s)
      if (biet.has(m) || thay.has(m)) continue
      thay.add(m); ung.push({ cau: s, m })
    }
  }
  const ok = await cham(ai, ung.map((x) => x.cau), dem)
  const nhan = ung.filter((x, j) => ok[j] && !biet.has(x.m))
  for (const x of nhan) { biet.add(x.m); tt.biet.push(x.m) }
  const TEN = { so_do: 'số đo các loài', dv: 'hồ sơ động vật', tv: 'hồ sơ cây, hoa, quả', dd: 'hồ sơ đồ vật' }
  return { sinh, qua_loc: ung.length, nhan: nhan.length, loai: ung.length - nhan.length, hoi_nhan: 0, hoi_xong: 0, bai: { mon: 'Hồ sơ', chu_de: TEN[lo.nhom] + (lo.ut ? ' (chủ hỏi)' : ''), cau: nhan.map((x) => x.cau), tra_loi: [] } }
}
export const conHoSo = (tt) => (tt.ut || []).length > 0 || NHOM_HS.some((n) => (n === 'so_do' ? tt.sd_i || 0 : (tt.o || {})[n] || 0) < DS[n].length)
// Vật NOVA gửi lên (hồ sơ bị hỏi mà còn trống): thêm vào đầu hàng ưu tiên, bỏ trùng, tối đa 200.
export function themUuTien(tt, ds) {
  const cu = tt.ut || [], co = new Set(cu.map((x) => x.nhom + '|' + x.ten)), daLam = new Set(tt.ut_xong || [])
  let n = 0
  for (const x of ds) {
    const ten = ngan(x?.ten), nhom = ['dv', 'tv', 'dd'].includes(x?.nhom) ? x.nhom : null
    if (!ten || !nhom || co.has(nhom + '|' + ten) || daLam.has(nhom + '|' + ten)) continue
    co.add(nhom + '|' + ten); cu.push({ ten, nhom }); (tt.ut_xong = tt.ut_xong || []).push(nhom + '|' + ten); n++
  }
  tt.ut = cu.slice(0, 200); tt.ut_xong = (tt.ut_xong || []).slice(-2000)
  return n
}
