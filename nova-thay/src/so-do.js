// Thầy điền SỐ ĐO cho các loài NOVA đã biết (chủ 23/12: "cho thầy điền số đo", "làm khoảng 60% hạn mức thôi").
// Mỗi lô: 10 loài → AI soạn khối lượng / chiều dài / chiều cao / tuổi thọ / tốc độ dạng "A–B đơn vị" (không chắc thì bỏ trống)
// → đổi thành câu chuẩn "Khối lượng của hổ là 100–300 kg." → bộ lọc + giám khảo như bài thường. Hết danh sách thì thôi.
import { DS_SO_DO } from './so-do-ds.js'

export const SO_DO_TOI = 6000 // ~60% hạn mức 10.000 neuron mỗi ngày (theo giờ UTC)
export const LOAI_MOI_LO = 10
const COT = [['khoi_luong', 'Khối lượng', /^(?:kg|g|tấn)$/], ['chieu_dai', 'Chiều dài', /^(?:m|cm|mm)$/], ['chieu_cao', 'Chiều cao', /^(?:m|cm)$/],
  ['tuoi_tho', 'Tuổi thọ', /^(?:năm|tháng|ngày)$/], ['toc_do', 'Tốc độ', /^km\/h$/]]
const HE = `Bạn là nhà sinh học viết dữ liệu cho trẻ em Việt Nam. Với mỗi loài, cho SỐ ĐO PHỔ BIẾN của con TRƯỞNG THÀNH:
khoi_luong (kg, g hoặc tấn), chieu_dai (m, cm hoặc mm; chiều dài thân), chieu_cao (m hoặc cm; chỉ con vật đứng cao như hươu cao cổ, ngựa, voi), tuoi_tho (năm, tháng hoặc ngày; trong tự nhiên), toc_do (km/h; chỉ khi nổi tiếng nhanh hoặc chậm).
Viết dạng "A–B đơn vị" hoặc "A đơn vị", số kiểu Việt Nam (dấu phẩy thập phân: 0,5). Chọn đơn vị để số dễ đọc (con kiến: mg thì dùng g: "0,003–0,005 g"; voi: "4–6 tấn").
Chỉ ghi số bạn CHẮC CHẮN theo sách giáo khoa / bách khoa; không chắc, hoặc tên là cả một nhóm lớn không có số chung (như "cá", "chim") thì để null. Không ghi chữ khác.
Trả về đúng JSON: {"ds":[{"ten":"tên y nguyên","khoi_luong":"…"|null,"chieu_dai":"…"|null,"chieu_cao":"…"|null,"tuoi_tho":"…"|null,"toc_do":"…"|null}]}`
const RE_SO = /^(\d+(?:[.,]\d+)?)(?:\s*[–-]\s*(\d+(?:[.,]\d+)?))?\s*(kg|g|tấn|m|cm|mm|năm|tháng|ngày|km\/h)$/

// Một giá trị AI → "100–300 kg" chuẩn, hoặc null.
export function chuanSo(v, re) {
  const m = String(v ?? '').trim().replace(/\s+/g, ' ').match(RE_SO)
  if (!m || !re.test(m[3])) return null
  const a = Number(m[1].replace(',', '.')), b = m[2] ? Number(m[2].replace(',', '.')) : null
  if (!(a > 0) || (b != null && !(b > a)) || (b != null && b / a > 50)) return null
  return `${m[1].replace('.', ',')}${m[2] ? '–' + m[2].replace('.', ',') : ''} ${m[3]}`
}

export async function motLoSoDo(env, tt, dem, { goiAI, docJSON, hopLe, maCau, cham, AI_SOAN }, ai = env.AI) {
  const i = tt.sd_i || 0
  const ds = DS_SO_DO.slice(i, i + LOAI_MOI_LO)
  tt.sd_i = i + ds.length
  if (!ds.length) return null
  const ra = docJSON(await goiAI(ai, AI_SOAN, { messages: [{ role: 'system', content: HE }, { role: 'user', content: 'Các loài: ' + ds.join('; ') }], max_tokens: 2500, reasoning_effort: 'low', response_format: { type: 'json_object' } }, dem)) || {}
  const biet = tt._biet || (tt._biet = new Set(tt.biet))
  const ung = [], thay = new Set()
  let sinh = 0
  for (const o of Array.isArray(ra.ds) ? ra.ds : []) {
    const ten = String(o?.ten || '').trim().toLowerCase()
    if (!ds.includes(ten)) continue
    for (const [k, qh, re] of COT) {
      if (o[k] == null) continue
      sinh++
      const gt = chuanSo(o[k], re)
      if (!gt) continue
      const s = hopLe(`${qh} của ${ten} là ${gt}.`)
      if (!s) continue
      const m = maCau(s)
      if (biet.has(m) || thay.has(m)) continue
      thay.add(m); ung.push({ cau: s, m })
    }
  }
  const ok = await cham(ai, ung.map((x) => x.cau), dem)
  const nhan = ung.filter((x, j) => ok[j] && !biet.has(x.m))
  for (const x of nhan) { biet.add(x.m); tt.biet.push(x.m) }
  return { sinh, qua_loc: ung.length, nhan: nhan.length, loai: ung.length - nhan.length, hoi_nhan: 0, hoi_xong: 0, so_do: ds.length, bai: { mon: 'Số đo', chu_de: 'số đo các loài', cau: nhan.map((x) => x.cau), tra_loi: [] } }
}
export const conSoDo = (tt) => (tt.sd_i || 0) < DS_SO_DO.length
