// Thầy AI dạy NOVA CÁCH NÓI (chủ 20/12): nhiều câu hỏi một ý nghĩa, nhiều cách trả lời một câu hỏi.
// Một "lô cách nói": gpt-oss soạn khuôn hỏi / khuôn đáp / câu trò chuyện nói khác + câu "phỏng vấn" NOVA →
// kiểm tra bằng chính mã của NOVA (cach-noi.js) → gemma chấm cùng nghĩa → câu phỏng vấn đo tỉ lệ NOVA hiểu.
// Khuôn đã học nằm trong KV 'khuon' (để đo và bỏ trùng); điện thoại nhận qua bài (bai.khuon_hoi, khuon_dap, gv).
import { MAU_DICH_HET as MAU_DICH, LOAI_DAP, khuonHoiHopLe, khuonDapHopLe, apKhuon, chuanKhuon } from '../../nova/public/loi/cach-noi.js'
import { phanTich } from '../../nova/public/loi/ngon-ngu.js'
import { VI_DU, GIAO_TIEP_GOC, traLoiGiaoTiep, chuanGT } from '../../nova/public/loi/giao-tiep.js'

const Y_GT = Object.keys(VI_DU)
const KIEU_HOI = new Set(['co_khong', 'la_gi', 'thuoc_tinh', 'vi_sao', 'phan_thuc', 'o_dau', 'ai', 'cach'])
export async function docKhuon(env) { return (await env.KHO.get('khuon', 'json')) || { hoi: [], dap: [], gv: [] } }

// Kho giả cho phần trò chuyện của NOVA (chỉ đọc câu trò chuyện đã học).
function khoGia(gv) {
  const m = new Map(gv.map((g) => ['gv:' + chuanGT(g.noi), g]))
  return { lay: (k) => m.get(k) || null, cauHinh: (k, d) => d, nk: [{ luc: 0 }], nhom: new Map(), tatCa: () => [], datCauHinh() {}, giaoDich() {}, dat() {} }
}
// NOVA có hiểu câu này không (đọc được thành câu hỏi theo mẫu, câu trò chuyện, hoặc qua khuôn đã học)?
export function novaHieu(cau, K) {
  try { const g = traLoiGiaoTiep(khoGia(K.gv), cau); if (g && !g.hoanTac && !g.con) return true } catch {}
  const s = /\?\s*$/.test(cau) ? cau : cau + '?'
  const pt = phanTich(s, () => true)
  if (KIEU_HOI.has(pt.kieu)) return true
  return apKhuon(K.hoi, s, () => true).some((c) => KIEU_HOI.has(phanTich(c, () => true).kieu))
}

const HE_NOI = `Bạn dạy NOVA (trí tuệ chỉ hiểu tiếng Việt theo mẫu) CÁCH NÓI tự nhiên của người Việt. Chỉ viết tiếng Việt có dấu.
- "khuon_hoi": với mỗi mẫu đích, viết nhiều CÁCH HỎI KHÁC cùng nghĩa, kiểu người thường hay nói (cả kiểu nói tắt: hông, ko, chứ, vậy, hả, được không, biết không…). Dùng đúng chỗ trống {X} {Y} như mẫu đích, mỗi chỗ trống đúng một lần. Khuôn phải CHUNG, không gắn với một vật cụ thể (viết "{X} {Y} được hông", KHÔNG viết "chim bay được hông"). Viết cả cách hỏi có CHỮ PHỤ như người thật (chủ 28/12): lời gọi / nhờ đầu câu (bạn ơi, cho mình hỏi, hãy, kể cho mình nghe), chữ sau tên ({X} nhà mình, {X} thường, {X} hay, {X} thích), đuôi hoàn cảnh sau từ hỏi (hằng ngày, để lớn nhanh, trong cuộc sống, nhất).
- "khuon_dap": với mỗi loại trả lời, viết nhiều cách nói có chỗ trống {cau} (mệnh đề trả lời, ví dụ "sẻ bay"). GIỮ ĐÚNG mức chắc chắn: loại chắc chắn thì KHÔNG dùng "có lẽ / chắc là / hình như / có thể"; loại chưa chắc thì PHẢI có một trong các từ đó. Ngắn, thân thiện.
- "gv": với mỗi ý trò chuyện (câu người dùng nói với NOVA), viết nhiều cách nói khác cùng ý.
- "sua": với mỗi câu NOVA chưa hiểu, viết MỘT khuôn hỏi chung có chỗ trống phủ được câu đó, kèm mẫu đích.
- "phong_van": đóng vai người dùng bình thường, viết các câu hỏi tự nhiên (đa dạng cách nói, có câu nói tắt) về các điều được cho, và vài câu hỏi trò chuyện với NOVA.
Trả về đúng JSON: {"khuon_hoi":[{"y":"mẫu đích","noi":["..."]}],"khuon_dap":[{"loai":"...","khuon":["..."]}],"gv":[{"y":"ý","cau":["..."]}],"sua":[{"cau":"...","noi":"...","y":"mẫu đích"}],"phong_van":["..."]}`

// Một lô cách nói. h = { goiAI, docJSON, AI_SOAN, AI_CHAM }. Trả về số liệu + bài (chỉ có phần cách nói).
export async function motLoNoi(env, tt, dem, ai, h) {
  const K = await docKhuon(env)
  const v = tt.noi_vong = (tt.noi_vong || 0) + 1
  const mau = [MAU_DICH[(v * 2) % MAU_DICH.length], MAU_DICH[(v * 2 + 1) % MAU_DICH.length]]
  const loaiDap = Object.keys(LOAI_DAP)[v % Object.keys(LOAI_DAP).length]
  const yGt = [0, 1, 2].map((i) => Y_GT[(v * 3 + i) % Y_GT.length])
  // Câu người dùng gõ mà NOVA không hiểu (khóa 'chua') đi trước câu phỏng vấn; dùng rồi thì bỏ khỏi hàng chờ.
  const cuaNguoi = env.KHO ? ((await env.KHO.get('chua', 'json')) || []) : []
  const layNguoi = cuaNguoi.slice(0, 8)
  if (layNguoi.length) await env.KHO.put('chua', JSON.stringify(cuaNguoi.slice(layNguoi.length)))
  const chua = [...new Set([...layNguoi, ...(tt.pv_chua || [])])].slice(0, 10)
  const vatLieu = Object.values(tt.gan || {}).flat().sort(() => Math.random() - 0.5).slice(0, 15)
  let yeu = `Mẫu đích cho "khuon_hoi" (mỗi mẫu viết 10 cách hỏi khác):\n${mau.map((m) => `- "${m.y}" (ví dụ: "${m.y.replace('{X}', m.vd.X).replace('{Y}', m.vd.Y || '')}?")`).join('\n')}`
  yeu += `\nLoại cho "khuon_dap" (viết 6 khuôn): "${loaiDap}" = ${LOAI_DAP[loaiDap].mo}. Mặc định NOVA đang nói: "${LOAI_DAP[loaiDap].vd}" với {cau} = "${LOAI_DAP[loaiDap].cau}".`
  yeu += `\nÝ trò chuyện cho "gv" (mỗi ý 6 cách nói khác):\n${yGt.map((y) => `- "${y}": ${VI_DU[y].map((c) => `"${c}"`).join(', ')}`).join('\n')}`
  yeu += chua.length ? `\nCâu NOVA chưa hiểu, cho "sua" (mẫu đích phải là một trong: ${MAU_DICH.map((m) => `"${m.y}"`).join(', ')}):\n${chua.map((c) => '- ' + c).join('\n')}` : '\n"sua": [].'
  yeu += `\nViết 15 câu "phong_van" về các điều sau (và 3 câu hỏi về chính NOVA):\n${vatLieu.join(' ') || 'động vật, thực vật, địa lí Việt Nam'}`
  const ra = h.docJSON(await h.goiAI(ai, h.AI_SOAN, { messages: [{ role: 'system', content: HE_NOI }, { role: 'user', content: yeu }], max_tokens: 4000, reasoning_effort: 'low', response_format: { type: 'json_object' } }, dem)) || {}

  // 1) Phỏng vấn: đo NOVA hiểu bao nhiêu câu, TRƯỚC khi học khuôn mới.
  const pv = (Array.isArray(ra.phong_van) ? ra.phong_van : []).map((c) => String(c || '').trim()).filter((c) => c.length > 3 && c.length < 150).slice(0, 20)
  const khongHieu = pv.filter((c) => !novaHieu(c, K))
  tt.pv_chua = [...new Set([...khongHieu, ...(tt.pv_chua || []).filter((c) => !chua.includes(c))])].slice(0, 20)
  tt.nguoi_sua = (tt.nguoi_sua || 0) + layNguoi.length

  // 2) Lọc bằng mã của NOVA.
  const coHoi = new Set(K.hoi.map((x) => chuanKhuon(x.noi))), coDap = new Set(K.dap.map((x) => x.loai + ':' + x.khuon)), coGv = new Set(K.gv.map((x) => chuanGT(x.noi)))
  const ung = [] // { kieu, x, a, b }
  const themHoi = (noi, y, phu) => {
    const k = khuonHoiHopLe(noi, y); if (!k || coHoi.has(chuanKhuon(k.noi))) return
    if (phu && !apKhuon([k], phu, () => true).length) return // khuôn "sửa" phải phủ được câu NOVA chưa hiểu
    coHoi.add(chuanKhuon(k.noi)); ung.push({ kieu: 'hoi', x: { noi: k.noi, y: k.y }, a: k.dich, b: k.thu })
  }
  for (const g of Array.isArray(ra.khuon_hoi) ? ra.khuon_hoi : []) for (const n of Array.isArray(g?.noi) ? g.noi : []) themHoi(String(n || ''), g.y)
  for (const s of Array.isArray(ra.sua) ? ra.sua : []) if (s && chua.includes(s.cau)) themHoi(String(s.noi || ''), s.y, s.cau)
  for (const g of Array.isArray(ra.khuon_dap) ? ra.khuon_dap : []) for (const kh of Array.isArray(g?.khuon) ? g.khuon : []) {
    const k = khuonDapHopLe(g.loai, String(kh || '')); if (!k || coDap.has(k.loai + ':' + k.khuon)) continue
    coDap.add(k.loai + ':' + k.khuon); ung.push({ kieu: 'dap', x: { loai: k.loai, khuon: k.khuon }, a: LOAI_DAP[k.loai].vd, b: k.thu })
  }
  const kg = khoGia(K.gv)
  for (const g of Array.isArray(ra.gv) ? ra.gv : []) {
    if (!VI_DU[g?.y]) continue
    for (const c of Array.isArray(g.cau) ? g.cau : []) {
      const noi = String(c || '').trim().slice(0, 120), n = chuanGT(noi)
      if (!n || n.split(' ').length > 15 || coGv.has(n)) continue
      let da = null; try { da = traLoiGiaoTiep(kg, noi) } catch {}
      if (da) continue // NOVA đã hiểu (cùng ý thì thừa, khác ý thì không được đè)
      coGv.add(n); ung.push({ kieu: 'gv', x: { noi, y: g.y }, a: VI_DU[g.y][0], b: noi })
    }
  }
  // 3) Giám khảo: hai câu có CÙNG NGHĨA (và cùng mức chắc chắn) không?
  let ok = []
  if (ung.length) {
    const p = `Bạn là giám khảo tiếng Việt khó tính. Mỗi dòng có câu A và câu B. Trả lời "Đ" nếu B nói ĐÚNG CÙNG Ý với A (cùng mức chắc chắn: A chắc thì B cũng chắc, A "có lẽ" thì B cũng chưa chắc), tự nhiên và đúng tiếng Việt; "S" nếu khác ý, sai, lủng củng hoặc không chắc. Chỉ trả về JSON mảng chữ, đúng ${ung.length} phần tử.\n` + ung.map((u, i) => `${i + 1}. A: ${u.a} | B: ${u.b}`).join('\n')
    const kq = h.docJSON(await h.goiAI(ai, h.AI_CHAM, { messages: [{ role: 'user', content: p }], max_tokens: 20 + ung.length * 6, chat_template_kwargs: { enable_thinking: false } }, dem))
    ok = Array.isArray(kq) && kq.length === ung.length ? kq.map((x) => /^đ/i.test(String(x).trim())) : ung.map(() => false)
  }
  const nhan = ung.filter((_, i) => ok[i])
  const bai = { mon: 'Cách nói', chu_de: 'cách nói', cau: [], tra_loi: [], khuon_hoi: [], khuon_dap: [], gv: [] }
  for (const u of nhan) { if (u.kieu === 'hoi') { bai.khuon_hoi.push(u.x); K.hoi.push(u.x) } else if (u.kieu === 'dap') { bai.khuon_dap.push(u.x); K.dap.push(u.x) } else { bai.gv.push(u.x); K.gv.push(u.x) } }
  if (nhan.length) await env.KHO.put('khuon', JSON.stringify(K))
  return { sinh: 0, qua_loc: 0, nhan: 0, loai: 0, hoi_nhan: 0, hoi_xong: 0, bai, noi: { soan: ung.length, nhan: nhan.length, kh: bai.khuon_hoi.length, kd: bai.khuon_dap.length, gv: bai.gv.length, pv_hoi: pv.length, pv_hieu: pv.length - khongHieu.length } }
}
export { GIAO_TIEP_GOC }
