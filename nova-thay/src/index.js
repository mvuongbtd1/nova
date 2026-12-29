// Worker nova-thay: "thầy AI" của NOVA. Dạy NOVA; /tai, /mieng chỉ giúp NOVA nghe và nói lại câu NOVA trả lời.
// Mỗi 15 phút: lấy câu NOVA thắc mắc + soạn bài theo chương trình (gpt-oss-120b), lọc theo tiếng Việt có kiểm soát,
// AI thứ hai (gemma-4) chấm lại, chỉ giữ câu hai AI cùng đồng ý. Điện thoại tải bài khi mở NOVA.
// Dùng hết hạn mức miễn phí mỗi ngày (10.000 neuron), dừng khi gần hết. Xem SO-TAY.md.
import { CHUONG_TRINH, CT_PHIEN, CT_MOI } from './chuong-trinh.js'
import { hopLe, maCau, traLoiCho } from './loc.js'
import { motLoNoi, docKhuon } from './noi.js'
import { motLoHoSo, conHoSo, chonLo, traLaiLo, themUuTien, SO_DO_TOI } from './so-do.js'
import { DS_SO_DO, DS_THUC_VAT, DS_DO_VAT } from './so-do-ds.js'
import { HE_TAI, HE_MIENG } from '../../nova/public/loi/tai-mieng.js'

export const AI_SOAN = '@cf/openai/gpt-oss-120b'
export const AI_CHAM = '@cf/google/gemma-4-26b-a4b-it'
const AI_VEC = '@cf/baai/bge-m3' // tạo vector để NOVA đoán ý câu nói tự nhiên (cách B)
export const GIOI_HAN_NEURON = 10000 // miễn phí mỗi ngày (theo giờ UTC)
// Cloudflare có lúc báo 4006 "hết lượt" khi mới dùng ít (chủ 21/12): nghỉ 2 giờ rồi thử lại, không nghỉ cả ngày.
const THU_LAI = 2 * 3600e3
const hetNay = (tt, hom = ngayUTC()) => tt.het === hom && Date.now() - (tt.het_luc || 0) < THU_LAI
const laHetNgay = (m) => /4006|daily free allocation|neurons? (?:quota|limit)/i.test(m)
const DUNG_TOI_NAP = 9300 // chấm giáo án rẻ: vẫn chấm khi thầy đã ngừng soạn bài
const DUNG_TOI = 8000 // chừa ~2.000 neuron cho "tai / miệng" (người dùng trò chuyện) và cho chắc
const LO_MOI_LAN = 3 // tối đa số lô mỗi lần cron
const CAU_MOI_LO = 40
const HOI_MOI_LO = 8
const GOP_LO_MOI_LAN = 6 // tối đa số lô chạy bằng AI người góp mỗi lần cron (giới hạn CPU / lượt gọi của gói miễn phí)
const GOP_TOI_DA = 50 // tối đa số người góp
const HOI_THU_MOI_LO = 5 // câu hỏi kiểm tra NOVA mỗi lô (chủ 21/12)
const NOI_MOI = 5 // cứ 5 lô của thầy chính thì 1 lô dạy cách nói (~20% hạn mức)

const NGUON_CHO = ['https://nova.mvuongweb.online', 'https://nova.mvuongweb1.workers.dev']
function cors(req) {
  const o = req.headers.get('origin') || ''
  const ok = NGUON_CHO.includes(o) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o)
  return { 'access-control-allow-origin': ok ? o : NGUON_CHO[0], 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'content-type,x-ma-chu', vary: 'origin' }
}
const json = (req, x, st = 200) => new Response(JSON.stringify(x), { status: st, headers: { 'content-type': 'application/json; charset=utf-8', ...cors(req) } })

export const ngayVN = (t = Date.now()) => new Date(t + 7 * 3600e3).toISOString().slice(0, 10)
export const ngayUTC = (t = Date.now()) => new Date(t).toISOString().slice(0, 10)
const so = (n) => String(n).padStart(9, '0')

async function docTT(env) {
  const tt = (await env.KHO.get('tt', 'json')) || {}
  return { seq: 0, chu_de: 0, q_ngay: '', q_neuron: 0, het: '', biet: [], da_hoi: [], gan: {}, ...tt }
}
async function docNgay(env, d) {
  return (await env.KHO.get('ngay:' + d, 'json')) || { lo: 0, sinh: 0, qua_loc: 0, nhan: 0, loai: 0, hoi_nhan: 0, hoi_xong: 0, neuron: 0, loi: 0 }
}

export const HE_SOAN = `Bạn là thầy giáo dạy NOVA, một trí tuệ chỉ hiểu tiếng Việt có kiểm soát. Mỗi câu phải theo ĐÚNG một trong các mẫu sau, có dấu đầy đủ, kết thúc bằng dấu chấm:
- X là Y. (X thuộc loại Y: "Chim sẻ là chim.", "Cá voi là thú.")
- X là một Y. (cá thể / nơi chốn cụ thể: "Hà Nội là một thành phố.")
- X có Y. ("Chim có cánh.") · X không có Y. · X không là Y.
- X có N Y. (đếm, viết số bằng chữ số: "Chim có 2 chân.", "Côn trùng có 6 chân.", "Hình tam giác có 3 cạnh.")
- X ở Y. ("Huế ở Việt Nam.", "Cá mập ở biển.") — viết "ở", KHÔNG viết "sống ở", "nằm ở".
- Q của X là Y. ("Thủ đô của Pháp là Pa-ri.", "Màu của lá cây là màu xanh.")
- Nếu A thì B. (A, B là câu ngắn theo các mẫu trên: "Nếu trời mưa thì đường ướt.")
- A gây ra B. · X giống Y. · X trái với Y. · X lớn hơn Y. · X nhỏ hơn Y. · X dùng để Y.
- Năm N, X P. ("Năm 1945, Việt Nam độc lập.")
- Lý do (để trả lời câu "vì sao / tại sao"): "X V vì Y." hoặc "X V để Y." ("Sư tử gầm to để báo lãnh thổ.", "Gà trống gáy buổi sáng vì nhạy với ánh sáng.", "Gấu ngủ đông vì mùa đông thiếu thức ăn."). Phần trước "vì / để" viết GIỐNG câu hỏi (bỏ "vì sao", "lại").
- X P. với P là MỘT từ chỉ việc làm hoặc tính chất ("Chim bay.", "Băng lạnh.")
- X còn gọi là Y. (tên khác của cùng một vật)
Luật: X, Y là danh từ ngắn 1–4 từ, viết ĐỦ chữ (viết "bò sát", không viết "bò"; "giáp xác", không viết "giáp"). Một vật luôn dùng đúng một tên. Không dấu phẩy trong tên. Tên nước ngoài viết theo kiểu sách giáo khoa Việt Nam (Tô-ky-ô, Pa-ri, Luân Đôn, Bắc Kinh, Oa-sinh-tơn).
Tên nơi chốn LUÔN có chữ chỉ nơi đứng trước: "Núi Con Voi ở Lào Cai.", "Quận Cái Răng ở Cần Thơ.", "Đảo Cái Chiên ở Quảng Ninh.", "Sông Hồng ở miền Bắc." (không viết "Con Voi là dãy núi.", "Cái Răng là quận." – dễ lẫn với con voi, cái răng).
Giống / loại trong một loài: "Gà Đông Tảo là một giống gà.", "Chó Phú Quốc là một giống chó.", rồi 2–4 câu đặc điểm RIÊNG để phân biệt với giống khác, đặc điểm ngắn 1–3 từ: "Gà Đông Tảo có chân to.", "Gà ác có da đen.", "Gà ác có xương đen.", "Chó Phú Quốc có xoáy lưng.", "Mèo Xiêm có mắt xanh.", "Gà Đông Tảo ở Hưng Yên.", "Bò sữa dùng để lấy sữa.", "Gà chọi dùng để đá gà.". Tên giống luôn viết đủ tên loài đứng đầu ("gà ác", không viết "ác"). Không viết đặc điểm chung của cả loài ("Gà ác có lông.", "Gà ri có 2 cánh." là thừa). Chỉ viết quê / nơi nuôi khi biết CHẮC tên tỉnh; không chắc thì bỏ.
Chỉ viết điều CHẮC CHẮN đúng với mọi trường hợp, kiến thức phổ thông tiểu học. Không dùng "thường", "có thể", "một số", "nhiều", "rất". Không ý kiến, không câu dài.
"hoi_thu": câu hỏi KIỂM TRA, hỏi tự nhiên như người dùng hỏi (đa dạng: "… là gì?", "… là con gì?", "… ăn gì?", "Con gì …?", "… ở đâu?", "… có … không?", "…, đúng không?", "… có mấy …?", "Bạn có biết … không?"), mỗi câu hỏi hỏi tới đúng MỘT câu trong "cau" (ghi y nguyên câu đó).
Trả về đúng JSON: {"cau":["...", "..."], "tra_loi":[{"hoi":"câu hỏi y nguyên","cau":["..."]}], "hoi_thu":[{"hoi":"...?","cau":"câu y nguyên trong cau"}]}`

// Gọi AI, cộng neuron đã dùng vào bộ đếm.
export async function goiAI(ai, mo_hinh, dauVao, dem) {
  const r = await ai.run(mo_hinh, dauVao)
  const u = r?.usage || {}
  dem.neuron += Number(u.neurons) || ((u.prompt_tokens || 0) * 0.04 + (u.completion_tokens || 0) * 0.08)
  const m = r?.choices?.[0]?.message || {}
  return String(m.content ?? r?.response ?? '')
}
export function docJSON(s) {
  s = String(s || '').replace(/^\s*```(?:json)?/i, '').replace(/```\s*$/, '').trim()
  try { return JSON.parse(s) } catch {}
  const a = s.indexOf('{'), b = s.lastIndexOf('}'), c = s.indexOf('['), d = s.lastIndexOf(']')
  for (const [i, j] of [[a, b], [c, d]]) if (i >= 0 && j > i) { try { return JSON.parse(s.slice(i, j + 1)) } catch {} }
  return null
}

// AI thứ hai chấm: trả về mảng true/false cùng độ dài.
async function cham(ai, ds, dem) {
  if (!ds.length) return []
  const p = `Bạn là giám khảo khó tính. Với mỗi câu tiếng Việt dưới đây, trả lời "Đ" nếu câu ĐÚNG về sự thật với mọi trường hợp, rõ nghĩa và đủ chữ; trả lời "S" nếu sai, thiếu chữ, vô nghĩa, mơ hồ, chỉ đúng đôi khi, hoặc không chắc. Chỉ trả về JSON mảng chữ, đúng ${ds.length} phần tử.\n` + ds.map((c, i) => `${i + 1}. ${c}`).join('\n')
  const ra = docJSON(await goiAI(ai, AI_CHAM, { messages: [{ role: 'user', content: p }], max_tokens: 20 + ds.length * 6, chat_template_kwargs: { enable_thinking: false } }, dem))
  if (!Array.isArray(ra) || ra.length !== ds.length) return ds.map(() => false)
  return ra.map((x) => /^đ/i.test(String(x).trim()))
}

// Một lô: soạn → lọc → chấm. Trả về số liệu + câu đạt (chayCron gom mọi lô của một lần cron thành MỘT bài).
// ai: env.AI (thầy chính) hoặc AI của người góp. Đề bài, bộ lọc, giám khảo luôn là của thầy chính: người góp chỉ góp "sức AI".
// Các lô có thể chạy song song: chủ đề được nhận ngay đầu lô, câu trùng được bỏ ở cuối lô (không có await xen giữa).
export async function motLo(env, tt, hoiCho, dem, ai = env.AI) {
  if (tt.cd_v !== CT_PHIEN && CT_MOI >= 0) { tt.cd_v = CT_PHIEN; tt.chu_de = CT_MOI }
  const cd = tt.chu_de % CHUONG_TRINH.length
  tt.chu_de = (cd + 1) % CHUONG_TRINH.length
  const [mon, chuDe] = CHUONG_TRINH[cd]
  const gan = (tt.gan[cd] || []).slice(-40)
  const hoi = hoiCho.slice(0, HOI_MOI_LO)
  let yeu = `Môn: ${mon}. Chủ đề: ${chuDe}. Viết ${CAU_MOI_LO} câu MỚI, đa dạng mẫu câu.`
  if (gan.length) yeu += `\nĐã dạy rồi (đừng viết lại, nhưng dùng lại đúng tên các vật này): ${gan.join(' ')}`
  if (hoi.length) yeu += `\nNOVA đang thắc mắc. Trả lời từng câu hỏi bằng 1–3 câu theo mẫu (trả lời "không" thì viết câu phủ định), đưa vào "tra_loi":\n` + hoi.map((h) => '- ' + h.cau).join('\n')
  else yeu += '\nKhông có câu hỏi: "tra_loi": [].'
  yeu += `\nViết ${HOI_THU_MOI_LO} "hoi_thu" về ${HOI_THU_MOI_LO} câu khác nhau trong "cau".`
  const ra = docJSON(await goiAI(ai, AI_SOAN, { messages: [{ role: 'system', content: HE_SOAN }, { role: 'user', content: yeu }], max_tokens: 5000, reasoning_effort: 'low', response_format: { type: 'json_object' } }, dem)) || {}
  const biet = tt._biet || (tt._biet = new Set(tt.biet))
  const ung = [] // { cau, hoi? }
  const thay = new Set()
  const them = (c, h) => { const s = hopLe(c); if (!s) return; const m = maCau(s); if (biet.has(m) || thay.has(m)) return; thay.add(m); ung.push({ cau: s, m, hoi: h }) }
  const goc = Array.isArray(ra.cau) ? ra.cau : []
  for (const c of goc) them(c)
  const traLoi = Array.isArray(ra.tra_loi) ? ra.tra_loi : []
  let soTL = 0
  for (const t of traLoi) { const h = hoi.find((x) => x.cau === t?.hoi) || hoi.find((x) => String(t?.hoi || '').includes(x.cau.slice(0, 12))); if (!h || !Array.isArray(t.cau)) continue; soTL += t.cau.length; for (const c of t.cau) them(c, h.cau) }
  const ok = await cham(ai, ung.map((x) => x.cau), dem)
  const nhan = ung.filter((x, i) => ok[i] && !biet.has(x.m)) // lô khác chạy cùng lúc có thể đã dạy câu này
  for (const x of nhan) biet.add(x.m)
  const bai = { mon, chu_de: chuDe, cau: [], tra_loi: [] }
  const hoiXong = new Set()
  // Thầy hay để câu trả lời lẫn vào danh sách chung: gán lại theo nghĩa.
  for (const x of nhan) if (!x.hoi) { const h = hoi.find((h) => traLoiCho(h.cau, x.cau)); if (h) x.hoi = h.cau }
  bai.cau = nhan.filter((x) => !x.hoi).map((x) => x.cau)
  for (const x of nhan) if (x.hoi) { let t = bai.tra_loi.find((y) => y.hoi === x.hoi); if (!t) bai.tra_loi.push(t = { hoi: x.hoi, cau: [] }); t.cau.push(x.cau); hoiXong.add(x.hoi) }
  // Mỗi câu hỏi chỉ hỏi thầy một lần (không ra câu đạt thì thôi, để khỏi tốn hạn mức).
  for (const h of hoi) tt.da_hoi.push(maCau(h.cau))
  for (const x of nhan) tt.biet.push(x.m)
  tt.gan[cd] = (tt.gan[cd] || []).concat(bai.cau).slice(-40)
  // Câu hỏi kiểm tra (chủ 21/12): chỉ giữ câu hỏi về câu ĐÃ ĐẠT trong bài này, đáp án chính là câu đó.
  const daDat = new Map(bai.cau.map((c) => [maCau(c), c]))
  const kt = []
  for (const h of Array.isArray(ra.hoi_thu) ? ra.hoi_thu : []) {
    const hoiT = String(h?.hoi || '').trim().slice(0, 150), c = hopLe(String(h?.cau || ''))
    if (hoiT.length < 4 || !c || !daDat.has(maCau(c))) continue
    if (!kt.some((x) => x.hoi === hoiT)) kt.push({ hoi: /\?$/.test(hoiT) ? hoiT : hoiT + '?', dap: daDat.get(maCau(c)) })
  }
  if (kt.length) bai.kiem_tra = kt.slice(0, HOI_THU_MOI_LO)
  return { sinh: goc.length + soTL, qua_loc: ung.length, nhan: nhan.length, loai: ung.length - nhan.length, hoi_nhan: hoi.length, hoi_xong: hoiXong.size, bai }
}

// ---------- người góp AI ----------
// Người góp đưa mã khóa Cloudflare CHỈ có quyền Workers AI. Mã được mã hóa (AES-GCM, khóa = secret KHOA_GOP) rồi mới cất vào KV.
// Thầy chính gọi AI của họ qua API Cloudflare, dùng hạn mức miễn phí của TÀI KHOẢN HỌ. Họ không gõ được chữ nào vào não NOVA.
const b64 = (u) => btoa(String.fromCharCode(...new Uint8Array(u)))
const tuB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))
async function khoaGop(env) {
  if (!env.KHOA_GOP) throw new Error('thiếu secret KHOA_GOP')
  return crypto.subtle.importKey('raw', tuB64(env.KHOA_GOP), 'AES-GCM', false, ['encrypt', 'decrypt'])
}
export async function maHoa(env, chu) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  return { iv: b64(iv), ma: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await khoaGop(env), new TextEncoder().encode(chu))) }
}
export async function giaiMa(env, o) {
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: tuB64(o.iv) }, await khoaGop(env), tuB64(o.ma)))
}
const CF = 'https://api.cloudflare.com/client/v4'
// AI của người góp, cùng kiểu với env.AI (run(mô hình, đầu vào)).
export function aiNguoiGop(acc, token, f = fetch) {
  return {
    async run(mo_hinh, dauVao) {
      const r = await f(`${CF}/accounts/${acc}/ai/run/${mo_hinh}`, { method: 'POST', headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' }, body: JSON.stringify(dauVao) })
      const j = await r.json().catch(() => ({}))
      if (!r.ok || !j.success) { const e = new Error((j.errors || []).map((x) => `${x.code} ${x.message}`).join('; ') || 'HTTP ' + r.status); e.status = r.status; throw e }
      return j.result
    },
  }
}
const laMatQuyen = (e) => e?.status === 401 || e?.status === 403 || /\b(10000|9109)\b|invalid api token|authentication/i.test(String(e?.message || e))
const laHetHanMuc = (e) => /neuron|quota|4006|daily|limit/i.test(String(e?.message || e))
const sach = (s) => String(s || '').replace(/[<>&"'`\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30)

async function docGop(env) { return (await env.KHO.get('gop:ds', 'json')) || [] }

// POST /gop {ten, token, acc?}: kiểm mã khóa (chạy được AI, KHÔNG có quyền khác), mã hóa rồi cất.
async function nhanGop(req, env, f = fetch) {
  const b = await req.json().catch(() => ({}))
  const ten = sach(b.ten), token = String(b.token || '').trim()
  let acc = String(b.acc || '').trim().toLowerCase()
  if (!ten) return { loi: 'Hãy ghi tên (hiện trên bảng vinh danh).' }
  if (!/^[A-Za-z0-9_-]{30,80}$/.test(token)) return { loi: 'Mã khóa không đúng dạng (dán nguyên mã Cloudflare vừa tạo).' }
  if (acc && !/^[0-9a-f]{32}$/.test(acc)) return { loi: 'Account ID không đúng dạng (32 chữ số và chữ a–f).' }
  const h = { authorization: 'Bearer ' + token }
  if (!acc) {
    const j = await (await f(`${CF}/accounts?per_page=5`, { headers: h })).json().catch(() => ({}))
    const ds = j?.result || []
    if (ds.length !== 1) return { loi: 'Không tự tìm được tài khoản của mã này. Hãy dán thêm Account ID.', can_acc: true }
    acc = ds[0].id
  }
  // Mã có quyền sửa Worker / KV / tên miền thì từ chối: chỉ nhận mã CHỈ dùng AI (an toàn cho người góp).
  for (const d of [`accounts/${acc}/workers/scripts`, `accounts/${acc}/storage/kv/namespaces`, `zones`, `accounts/${acc}/members`]) {
    const r = await f(`${CF}/${d}?per_page=1`, { headers: h })
    const j = r.ok ? await r.json().catch(() => ({})) : null
    // /zones trả danh sách rỗng cả khi không có quyền: chỉ coi là có quyền khi thấy tên miền.
    if (j?.success && (d !== 'zones' || j.result?.length)) return { loi: 'Mã khóa này có nhiều quyền quá (sửa được Worker / dữ liệu / tên miền). Để an toàn cho bạn, hãy tạo mã CHỈ có quyền "Workers AI".' }
  }
  try { await aiNguoiGop(acc, token, f).run(AI_CHAM, { messages: [{ role: 'user', content: 'Trả lời: Đ' }], max_tokens: 5, chat_template_kwargs: { enable_thinking: false } }) }
  catch (e) { return { loi: laMatQuyen(e) ? 'Mã khóa không chạy được AI. Hãy chọn quyền "Workers AI" (Read và Edit) khi tạo mã.' : 'Chạy thử AI không được: ' + String(e.message).slice(0, 120) } }
  const ds = await docGop(env)
  let c = ds.find((x) => x.acc === acc)
  if (!c) { if (ds.filter((x) => !x.tat).length >= GOP_TOI_DA) return { loi: 'Đã đủ người góp, cảm ơn bạn! Hãy thử lại sau.' }; c = { id: crypto.randomUUID().slice(0, 8), acc, tu: ngayVN(), cau: 0, lo: 0, ngay: '', neuron: 0, het: '' }; ds.push(c) }
  Object.assign(c, { ten, khoa: await maHoa(env, token), tat: false, ly_do: '', loi: 0 })
  await env.KHO.put('gop:ds', JSON.stringify(ds))
  return { ok: true, ten, id: c.id }
}

// Bảng vinh danh: KHÔNG có mã khóa, không có Account ID.
async function vinhDanh(env) {
  const hom = ngayUTC(), dvn = ngayVN()
  const ds = (await docGop(env)).map((c) => ({ ten: c.ten, cau: c.cau, hom_nay: c.ngay_vn === dvn ? c.cau_ngay || 0 : 0, tu: c.tu, dang_gop: !c.tat, nghi: c.het === hom })).sort((a, b) => b.cau - a.cau)
  const tt = await docTT(env)
  return { ds, tong_gop: ds.reduce((s, c) => s + c.cau, 0), tong: tt.biet.length }
}

// Chọn người góp còn hạn mức hôm nay, ít dùng trước; mỗi người một lô, tối đa GOP_LO_MOI_LAN.
function chonGop(ds, hom) {
  for (const c of ds) if (c.ngay !== hom) { c.ngay = hom; c.neuron = 0; if (c.het && c.het !== hom) c.het = '' }
  return ds.filter((c) => !c.tat && c.het !== hom && c.neuron < DUNG_TOI && c.khoa).sort((a, b) => a.neuron - b.neuron).slice(0, GOP_LO_MOI_LAN)
}

export async function chayCron(env, gioiHanLo = LO_MOI_LAN, f = fetch) {
  const tt = await docTT(env)
  const hom = ngayUTC()
  if (tt.q_ngay !== hom) { tt.q_ngay = hom; tt.q_neuron = 0; tt.het = '' }
  const ds = await docGop(env)
  const chon = chonGop(ds, hom)
  const thang = await xuLyThang(env, tt).catch((e) => { console.log('nạp thẳng lỗi', e); return 0 })
  const thayHet = hetNay(tt, hom) || tt.q_neuron >= DUNG_TOI
  const coNap = !hetNay(tt, hom) && tt.q_neuron < DUNG_TOI_NAP && !!env.KHO.list && (await env.KHO.list({ prefix: 'cho:', limit: 1 })).keys.length > 0
  if (thayHet && !chon.length && !coNap) { if (thang) { delete tt._biet; await env.KHO.put('tt', JSON.stringify(tt)) } return { bo_qua: 'het_han_muc', neuron: tt.q_neuron, thang } }
  const daHoi = new Set(tt.da_hoi)
  const hoiCho = ((await env.KHO.get('hoi', 'json')) || []).filter((h) => !daHoi.has(maCau(h.cau)))
  const dvn = ngayVN(), ng = await docNgay(env, dvn)
  const dem = { neuron: 0 }
  const kq = [], baiLo = []
  const giaoAn = await xuLyHang(env, tt, ng, dem, coNap).catch((e) => { console.log('giáo án lỗi', e); return { loi: String(e?.message || e) } })
  const cong = (r) => {
    for (const k of ['sinh', 'qua_loc', 'nhan', 'loai', 'hoi_nhan', 'hoi_xong']) ng[k] += r[k]
    ng.lo++; kq.push(r); baiLo.push(r.bai)
    if (r.noi) { ng.noi = ng.noi || { lo: 0, soan: 0, nhan: 0, kh: 0, kd: 0, gv: 0, pv_hoi: 0, pv_hieu: 0 }; ng.noi.lo++; for (const k of ['soan', 'nhan', 'kh', 'kd', 'gv', 'pv_hoi', 'pv_hieu']) ng.noi[k] += r.noi[k] }
  }
  const conHoi = () => hoiCho.filter((h) => !tt.da_hoi.includes(maCau(h.cau)))
  // Hồ sơ các loài (chủ 23/12: số đo + ô chữ, vật chủ hay hỏi trước): chạy trước bài thường, tối đa SO_DO_TOI (~60%) hạn mức mỗi ngày, 2 lô mỗi lần cron.
  let aiBan = false
  { const utMoi = await env.KHO.get('ut', 'json'); if (Array.isArray(utMoi) && utMoi.length) { themUuTien(tt, utMoi); if (env.KHO.delete) await env.KHO.delete('ut'); else await env.KHO.put('ut', '[]') } }
  if (tt.sd_ngay !== hom) { tt.sd_ngay = hom; tt.sd_neuron = 0 }
  for (let i = 0; !thayHet && i < 2 && conHoSo(tt) && tt.sd_neuron < SO_DO_TOI && tt.q_neuron + dem.neuron < DUNG_TOI; i++) {
    const truoc = dem.neuron
    const lo = chonLo(tt)
    if (!lo) break
    try {
      const r = await motLoHoSo(env, tt, lo, dem, { goiAI, docJSON, hopLe, maCau, cham, AI_SOAN })
      if (r && r.qua_loc) { cong(r); ng.so_do = (ng.so_do || 0) + r.nhan }
    } catch (e) {
      traLaiLo(tt, lo) // lô hỏng: lần sau làm lại
      ng.loi++; kq.push({ so_do: true, loi: String(e?.message || e).slice(0, 200) })
      if (laHetNgay(String(e?.message || e))) { tt.het = hom; tt.het_luc = Date.now() }
      if (/capacity|limit|429|3040|overload|timeout/i.test(String(e?.message || e))) aiBan = true
      tt.sd_neuron += dem.neuron - truoc
      break
    }
    tt.sd_neuron += dem.neuron - truoc
  }
  for (let i = 0; !thayHet && !aiBan && !hetNay(tt, hom) && i < gioiHanLo && tt.q_neuron + dem.neuron < DUNG_TOI; i++) {
    const truoc = dem.neuron
    const laNoi = (tt.dem_lo = (tt.dem_lo || 0) + 1) % NOI_MOI === 0
    try { cong(laNoi ? await motLoNoi(env, tt, dem, env.AI, { goiAI, docJSON, AI_SOAN, AI_CHAM }) : await motLo(env, tt, conHoi(), dem)) } catch (e) {
      ng.loi++; kq.push({ loi: String(e?.message || e).slice(0, 200) })
      // Hết hạn mức (hoặc AI lỗi liên tục): nghỉ tới ngày sau / lần sau.
      const m = String(e?.message || e)
      if (laHetNgay(m)) { tt.het = hom; tt.het_luc = Date.now(); break }
      if (/capacity|limit|429|3040|overload|timeout/i.test(m)) break // AI bận tạm thời: lần cron sau thử lại
      if (dem.neuron === truoc) break
    }
  }
  // AI người góp: chạy song song, mỗi người một lô. Câu hỏi còn lại chia mỗi người một phần riêng.
  if (chon.length) {
    const hoiCon = conHoi()
    ng.gop = ng.gop || { lo: 0, nhan: 0, neuron: 0 }
    await Promise.all(chon.map(async (c, i) => {
      const demC = { neuron: 0 }
      try {
        const ai = aiNguoiGop(c.acc, await giaiMa(env, c.khoa), f)
        const r = await motLo(env, tt, hoiCon.slice(i * HOI_MOI_LO, (i + 1) * HOI_MOI_LO), demC, ai)
        r.bai.gop = c.ten; cong(r)
        c.cau += r.nhan; c.lo++; c.loi = 0; c.luc = Date.now()
        if (c.ngay_vn !== dvn) { c.ngay_vn = dvn; c.cau_ngay = 0 }
        c.cau_ngay += r.nhan; ng.gop.lo++; ng.gop.nhan += r.nhan
      } catch (e) {
        ng.loi++; kq.push({ gop: c.ten, loi: String(e?.message || e).slice(0, 200) })
        if (laMatQuyen(e)) { c.tat = true; c.ly_do = 'mã khóa bị thu hồi'; delete c.khoa } // người góp xóa mã = thôi góp
        else if (laHetHanMuc(e)) c.het = hom
        else if (++c.loi >= 20) { c.tat = true; c.ly_do = 'lỗi liên tục' }
      }
      c.neuron += demC.neuron; ng.gop.neuron += demC.neuron
    }))
    await env.KHO.put('gop:ds', JSON.stringify(ds))
  }
  // Gom mọi lô của lần này thành MỘT bài (tiết kiệm lượt ghi KV miễn phí).
  const coCau = baiLo.filter((b) => b.cau.length || b.tra_loi.length || b.khuon_hoi?.length || b.khuon_dap?.length || b.gv?.length || b.kiem_tra?.length)
  if (coCau.length) {
    const bai = { seq: tt.seq + 1, luc: Date.now(), mon: coCau[0].mon, chu_de: [...new Set(coCau.map((b) => b.chu_de))].join(', ').slice(0, 200), cau: coCau.flatMap((b) => b.cau), tra_loi: [] }
    for (const b of coCau) for (const t of b.tra_loi) { const x = bai.tra_loi.find((y) => y.hoi === t.hoi); if (x) x.cau.push(...t.cau); else bai.tra_loi.push({ hoi: t.hoi, cau: [...t.cau] }) }
    const gop = [...new Set(coCau.map((b) => b.gop).filter(Boolean))]; if (gop.length) bai.gop = gop
    for (const k of ['khuon_hoi', 'khuon_dap', 'gv', 'kiem_tra']) { const ds = coCau.flatMap((b) => b[k] || []); if (ds.length) bai[k] = ds }
    tt.seq = bai.seq
    await env.KHO.put('bai:' + so(bai.seq), JSON.stringify(bai))
  }
  tt.q_neuron += dem.neuron
  ng.neuron += dem.neuron
  if (tt.biet.length > 300000) tt.biet = tt.biet.slice(-300000)
  if (tt.da_hoi.length > 5000) tt.da_hoi = tt.da_hoi.slice(-5000)
  delete tt._biet
  await env.KHO.put('tt', JSON.stringify(tt))
  await env.KHO.put('ngay:' + dvn, JSON.stringify(ng), { expirationTtl: 60 * 86400 })
  return { lo: kq.map(({ bai, ...x }) => x), neuron: Math.round(dem.neuron), hom_nay: Math.round(tt.q_neuron), gop: chon.length, giao_an: giaoAn, thang }
}

const HOI_CUOI = /(?:^|\s)(?:gì|mấy|bao nhiêu|bao nhiu|đâu|sao|ai|nào|chưa|không|hông|ko|hả|chứ|nhỉ|nhể|vậy|thế)$/iu
const HOI_GIUA = /(?:^|\s)(?:gì|mấy|bao nhiêu|ở đâu|tại sao|vì sao|thế nào|như nào|ra sao|là ai|khi nào|lúc nào|cái nào|con nào)(?=\s|$)/iu
export const laCauHoi = (s) => /\?$/.test(s) || HOI_CUOI.test(s) || HOI_GIUA.test(s)
async function nhanHoi(req, env) {
  const b = await req.json().catch(() => ({}))
  // Câu hỏi NOVA hiểu mà chưa biết đáp (thầy trả lời) — gõ trên điện thoại hay thiếu dấu "?", tự thêm.
  const ds = (Array.isArray(b.ds) ? b.ds : []).map((s) => String(s || '').trim().slice(0, 200).replace(/[.!\s]*$/, '')).filter((s) => s.length > 3 && laCauHoi(s)).map((s) => /\?$/.test(s) ? s : s + '?').slice(0, 50)
  // Câu NOVA không hiểu (chủ 20/12): để riêng ở khóa 'chua', lô dạy cách nói lấy ra viết khuôn ("sua").
  // Vật có hồ sơ bị hỏi mà còn trống (chủ 23/12): thầy điền trước ở lô hồ sơ kế tiếp.
  // Ghi vào khóa riêng 'ut' (không đụng 'tt' đang được cron ghi); cron chuyển vào tt.ut rồi xóa khóa.
  if (Array.isArray(b.ut) && b.ut.length) { const cu = (await env.KHO.get('ut', 'json')) || []; await env.KHO.put('ut', JSON.stringify([...cu, ...b.ut.slice(0, 20)].slice(-300))) }
  const chua = (Array.isArray(b.chua) ? b.chua : []).map((s) => String(s || '').trim().slice(0, 150)).filter((s) => s.length > 3 && /\p{L}/u.test(s)).slice(0, 30)
  let themChua = 0
  if (chua.length) {
    const cu = (await env.KHO.get('chua', 'json')) || [], co = new Set(cu.map(maCau))
    for (const s of chua) { const m = maCau(s); if (co.has(m)) continue; co.add(m); cu.push(s); themChua++ }
    if (themChua) await env.KHO.put('chua', JSON.stringify(cu.slice(-100)))
  }
  if (!ds.length) return { them: 0, them_chua: themChua }
  const tt = await docTT(env)
  const daHoi = new Set(tt.da_hoi)
  const cu = ((await env.KHO.get('hoi', 'json')) || []).filter((h) => !daHoi.has(maCau(h.cau)))
  const co = new Set(cu.map((h) => maCau(h.cau)))
  let them = 0
  for (const s of ds) { const m = maCau(s); if (co.has(m) || daHoi.has(m)) continue; co.add(m); cu.push({ cau: s, luc: Date.now() }); them++ }
  if (them || cu.length) await env.KHO.put('hoi', JSON.stringify(cu.slice(-200)))
  return { them, cho: cu.length, them_chua: themChua }
}

// Cách B của NOVA: so NGHĨA câu chủ gõ với các câu NOVA hỏi được. Chỉ trả về điểm giống (cos), không lưu gì.
export const cos = (a, b) => { let s = 0, x = 0, y = 0; for (let i = 0; i < a.length; i++) { s += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i] } return x && y ? s / Math.sqrt(x * y) : 0 }
async function soNghia(req, env) {
  const b = await req.json().catch(() => ({}))
  const cau = String(b.cau || '').trim().slice(0, 200)
  const ds = (Array.isArray(b.ds) ? b.ds : []).map((x) => String(x || '').slice(0, 200)).slice(0, 300)
  if (!cau || !ds.length) return { diem: [] }
  const tt = await docTT(env)
  if (hetNay(tt)) return { loi: 'het_han_muc' }
  const tat = [cau, ...ds], vec = []
  for (let i = 0; i < tat.length; i += 100) { const r = await env.AI.run(AI_VEC, { text: tat.slice(i, i + 100) }); vec.push(...(r?.data || [])) }
  if (vec.length !== tat.length) return { loi: 'thieu_vector' }
  return { diem: ds.map((_, i) => Math.round(cos(vec[0], vec[i + 1]) * 1000) / 1000) }
}

// "Tai" và "miệng" của NOVA (mạng nơ-ron, gemma tắt suy nghĩ cho nhanh ~1 giây). Máy NOVA tự kiểm tra kết quả
// (tai-mieng.js): AI không thêm được điều NOVA không biết. Không ghi KV (gói miễn phí chỉ 1.000 lượt ghi / ngày).
async function taiMieng(req, env, loai) {
  if (env.GIOI_HAN) { const { success } = await env.GIOI_HAN.limit({ key: (req.headers.get('cf-connecting-ip') || 'x') + loai }); if (!success) return { loi: 'qua_nhanh' } }
  const b = await req.json().catch(() => ({}))
  const tt = await docTT(env)
  if (hetNay(tt)) return { loi: 'het_han_muc' }
  const cat = (x, n) => String(x || '').replace(/\s+/g, ' ').trim().slice(0, n)
  const dauVao = loai === 'tai'
    ? [{ role: 'system', content: HE_TAI }, { role: 'user', content: cat(b.cau, 200) }]
    : [{ role: 'system', content: HE_MIENG }, { role: 'user', content: `Câu hỏi: ${cat(b.hoi, 200)}\nCâu trả lời của NOVA: ${cat(b.dap, 400)}` }]
  if (!dauVao[1].content || dauVao[1].content.length < 3) return { loi: 'rong' }
  const ra = await goiAI(env.AI, AI_CHAM, { messages: dauVao, max_tokens: 160, temperature: 0.4, chat_template_kwargs: { enable_thinking: false } }, { neuron: 0 })
  if (loai === 'mieng') return { chu: cat(ra, 400) }
  const j = docJSON(ra)
  return { cau: j && typeof j.cau === 'string' ? cat(j.cau, 150) : null }
}

// Gợi ý khi NOVA nghĩ bí (chủ 28/12 vòng nghĩ, cách C): thầy đưa 1–3 câu theo mẫu; NOVA tự kiểm lại bằng luật của nó
// trước khi tin, và chỉ nhớ khi chủ bấm Đúng. Giới hạn như /tai /mieng (theo IP, hết hạn mức thì thôi).
export const HE_NGHI = `Bạn giúp NOVA, một trí tuệ chỉ hiểu tiếng Việt có kiểm soát, khi nó nghĩ bí. Trả lời câu hỏi bằng 1–3 câu ngắn, mỗi câu theo ĐÚNG một mẫu: "X là Y.", "X không là Y.", "X có Y.", "X không có Y.", "X P." (P là một việc: "Chim bay."), "X không P.", "X ở Y.", "X dùng để Y.", "Thức ăn của X là Y.".
Câu đầu tiên trả lời THẲNG câu hỏi (dùng đúng tên vật trong câu hỏi), các câu sau là lý do. X, Y là danh từ ngắn 1–4 từ. Chỉ viết điều CHẮC CHẮN đúng, kiến thức phổ thông; không chắc thì trả {"cau":[]}.
Trả về đúng JSON: {"cau":["...", "..."]}`
async function goiYNghi(req, env) {
  if (env.GIOI_HAN) { const { success } = await env.GIOI_HAN.limit({ key: (req.headers.get('cf-connecting-ip') || 'x') + 'nghi' }); if (!success) return { loi: 'qua_nhanh' } }
  const b = await req.json().catch(() => ({}))
  const tt = await docTT(env)
  if (hetNay(tt)) return { loi: 'het_han_muc' }
  const cat = (x, n) => String(x || '').replace(/\s+/g, ' ').trim().slice(0, n)
  const hoi = cat(b.hoi, 200)
  if (hoi.length < 4) return { loi: 'rong' }
  const biet = (Array.isArray(b.biet) ? b.biet : []).map((x) => cat(x, 120)).filter(Boolean).slice(0, 12)
  const ra = await goiAI(env.AI, AI_SOAN, { messages: [{ role: 'system', content: HE_NGHI }, { role: 'user', content: `Câu hỏi: ${hoi}` + (biet.length ? `\nNOVA đã biết: ${biet.join(' ')}` : '') }], max_tokens: 800, reasoning_effort: 'low', response_format: { type: 'json_object' } }, { neuron: 0 })
  const j = docJSON(ra)
  return { cau: (Array.isArray(j?.cau) ? j.cau : []).map((c) => cat(c, 160)).filter((c) => c.length > 3).slice(0, 3) }
}

// Giáo án chủ nạp (AI bên ngoài soạn), chủ 20/12: "đưa nhiều thật nhiều câu nhưng xếp NOVA tiếp nhận từ từ".
// /nap chỉ cất câu vào HÀNG CHỜ (KV 'cho:<giờ>', mỗi lần một khóa, không ghi 'tt', không tốn AI).
// Mỗi lần cron lấy tối đa NAP_MOI_LAN câu đầu hàng: lọc như câu thầy viết → gemma chấm → câu đạt thành bài
// (nguồn "AI ngoài") trong não chung; máy nào cũng học dần qua /bai.
const NAP_GOI_TOI_DA = 2000, NAP_MOI_LAN = 200, NAP_LO = 50
let napDem = 0
async function napGiaoAn(req, env) {
  if (!env.MA_CHU || req.headers.get('x-ma-chu') !== env.MA_CHU) return { loi: 'sai_ma' }
  const b = await req.json().catch(() => ({}))
  const chuDe = String(b.chu_de || '').replace(/\s+/g, ' ').trim().slice(0, 100) || 'giáo án'
  const cau = [...new Set((Array.isArray(b.cau) ? b.cau : []).map((c) => String(c || '').replace(/\s+/g, ' ').trim().slice(0, 200)).filter((c) => c.length > 3))].slice(0, NAP_GOI_TOI_DA)
  if (!cau.length) return { vao_hang: 0 }
  // Cùng một mili-giây thì giữ đúng thứ tự gửi (số đếm trước phần ngẫu nhiên).
  await env.KHO.put('cho:' + String(Date.now()).padStart(15, '0') + ':' + String(napDem++ % 1e6).padStart(6, '0') + Math.random().toString(36).slice(2, 6), JSON.stringify({ chu_de: chuDe, cau }), { metadata: { n: cau.length } })
  return { vao_hang: cau.length }
}
// Sao lưu não máy chủ (chủ 29/12, cách A): máy của chủ gửi tệp .nova đã nén gzip, KV 'sl:<ngày>' (mỗi ngày một bản,
// gửi lại trong ngày thì ghi đè), giữ 7 bản. Chỉ mã chủ gửi / xem / tải. Không tốn AI.
const SL_GIU = 7, SL_TOI_DA = 24 * 1024 * 1024
const laNgay = (x) => /^\d{4}-\d{2}-\d{2}$/.test(x || '')
async function saoLuu(req, env, url) {
  if (!env.MA_CHU || req.headers.get('x-ma-chu') !== env.MA_CHU) return json(req, { loi: 'sai_ma' }, 403)
  const ds = async () => (await env.KHO.list({ prefix: 'sl:' })).keys.map((k) => ({ ngay: k.name.slice(3), ...(k.metadata || {}) })).sort((a, b) => (a.ngay < b.ngay ? -1 : 1))
  if (req.method === 'POST') {
    const b = await req.arrayBuffer()
    if (b.byteLength < 20) return json(req, { loi: 'tệp rỗng' }, 400)
    if (b.byteLength > SL_TOI_DA) return json(req, { loi: 'bộ não quá lớn (' + Math.round(b.byteLength / 1048576) + ' MB nén)' }, 413)
    const u8 = new Uint8Array(b, 0, 2)
    if (u8[0] !== 0x1f || u8[1] !== 0x8b) return json(req, { loi: 'phải nén gzip' }, 400)
    const ngay = laNgay(url.searchParams.get('ngay')) ? url.searchParams.get('ngay') : ngayVN(Date.now())
    const meta = { luc: Date.now(), kb: Math.round(b.byteLength / 1024), dong: parseInt(url.searchParams.get('dong') || '0', 10) || 0 }
    await env.KHO.put('sl:' + ngay, b, { metadata: meta })
    let l = await ds()
    for (const x of l.slice(0, Math.max(0, l.length - SL_GIU))) await env.KHO.delete('sl:' + x.ngay)
    l = l.slice(-SL_GIU)
    return json(req, { ok: true, ngay, ...meta, ds: l })
  }
  const ngay = url.searchParams.get('ngay')
  if (!laNgay(ngay)) return json(req, { ds: await ds() })
  const b = await env.KHO.get('sl:' + ngay, 'arrayBuffer')
  if (!b) return json(req, { loi: 'không có bản ngày ' + ngay }, 404)
  return new Response(b, { headers: { 'content-type': 'application/gzip', 'cache-control': 'no-store', ...cors(req) } })
}
// Từ đồng nghĩa chung (chủ 22/12): KV 'dong_nghia' = [{ tu, chuan }]. Ai cũng đọc được (GET /dong-nghia);
// chỉ chủ (x-ma-chu) thêm / bỏ. Máy NOVA tải về khi mở và khi đồng bộ, đổi từ → từ chuẩn trước khi hiểu.
const DN_TOI_DA = 5000
const boDauDN = (x) => String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim()
const tuDN = (x) => String(x || '').replace(/\s+/g, ' ').trim().slice(0, 40)
async function dongNghia(req, env) {
  const ds = (await env.KHO.get('dong_nghia', 'json')) || []
  if (req.method !== 'POST') return { ds }
  if (!env.MA_CHU || req.headers.get('x-ma-chu') !== env.MA_CHU) return { loi: 'sai_ma' }
  const b = await req.json().catch(() => ({}))
  const map = new Map(ds.map((d) => [boDauDN(d.tu), d]))
  for (const t of (Array.isArray(b.xoa) ? b.xoa : []).slice(0, DN_TOI_DA)) map.delete(boDauDN(t))
  let them = 0
  for (const c of (Array.isArray(b.them) ? b.them : []).slice(0, DN_TOI_DA)) {
    const tu = tuDN(c?.tu), chuan = tuDN(c?.chuan)
    if (tu.length < 2 || chuan.length < 2 || boDauDN(tu) === boDauDN(chuan)) continue
    // Không tạo vòng: chuỗi từ chuẩn của "chuan" không được quay về "tu".
    let x = boDauDN(chuan), vong = false
    for (let i = 0; i < 10 && map.has(x); i++) { x = boDauDN(map.get(x).chuan); if (x === boDauDN(tu)) { vong = true; break } }
    if (vong) continue
    if (!map.has(boDauDN(tu)) || map.get(boDauDN(tu)).chuan !== chuan) them++
    map.set(boDauDN(tu), { tu, chuan })
  }
  const moi = [...map.values()].slice(-DN_TOI_DA)
  await env.KHO.put('dong_nghia', JSON.stringify(moi))
  return { ds: moi, them }
}
// Nạp thẳng (chủ 22/12: "không cần thầy chấm"): câu từ nguồn đáng tin (từ điển mở) vào não chung KHÔNG qua AI chấm,
// không tốn hạn mức. /nap-thang chỉ cất vào KV 'thang:<giờ>' (cần mã chủ); cron đầu mỗi lượt biến thành bài
// (lọc hopLe, bỏ câu đã biết), kể cả khi hết hạn mức AI.
async function napThang(req, env) {
  if (!env.MA_CHU || req.headers.get('x-ma-chu') !== env.MA_CHU) return { loi: 'sai_ma' }
  const b = await req.json().catch(() => ({}))
  const nguon = ['tu_dien'].includes(b.nguon) ? b.nguon : 'tu_dien'
  const chuDe = String(b.chu_de || '').replace(/\s+/g, ' ').trim().slice(0, 100) || 'từ điển'
  const cau = [...new Set((Array.isArray(b.cau) ? b.cau : []).map((c) => String(c || '').replace(/\s+/g, ' ').trim().slice(0, 200)).filter((c) => c.length > 3))].slice(0, NAP_GOI_TOI_DA)
  // ep: nạp lại cả câu thầy coi là đã biết (vd sửa chữ hoa: "của Chai" → "của chai", cùng mã câu) (chủ 23/12).
  // bo: câu sai đã dạy, rút lại (NOVA bác bỏ nếu chủ không dạy câu đó) (chủ 23/12).
  const bo = [...new Set((Array.isArray(b.bo) ? b.bo : []).map((c) => String(c || '').replace(/\s+/g, ' ').trim().slice(0, 200)).filter((c) => c.length > 3))].slice(0, 200)
  // Cách nói (chủ 24/12, cách B "học từ ví dụ"): khuôn hỏi {noi, y} và câu trò chuyện nói khác {noi, y}; NOVA tự kiểm lại trên máy.
  const cap = (ds) => (Array.isArray(ds) ? ds : []).filter((x) => x && typeof x.noi === 'string' && typeof x.y === 'string').map((x) => ({ noi: x.noi.slice(0, 120), y: x.y.slice(0, 60) })).slice(0, 1000)
  const khuon_hoi = cap(b.khuon_hoi), gv = cap(b.gv)
  if (!cau.length && !bo.length && !khuon_hoi.length && !gv.length) return { vao_hang: 0 }
  await env.KHO.put('thang:' + String(Date.now()).padStart(15, '0') + ':' + String(napDem++ % 1e6).padStart(6, '0'), JSON.stringify({ chu_de: chuDe, nguon, cau, bo, khuon_hoi, gv, ...(b.ep ? { ep: true } : {}) }))
  return { vao_hang: cau.length, bo: bo.length, khuon_hoi: khuon_hoi.length, gv: gv.length }
}
async function xuLyThang(env, tt) {
  if (!env.KHO.list) return 0
  const { keys } = await env.KHO.list({ prefix: 'thang:' })
  const biet = tt._biet || (tt._biet = new Set(tt.biet))
  let n = 0
  for (const { name } of keys.slice(0, 20)) {
    const g = await env.KHO.get(name, 'json')
    const moi = [], thay = new Set()
    for (const c of g?.cau || []) { const s = hopLe(c); if (!s) continue; const m = maCau(s); if ((!g.ep && biet.has(m)) || thay.has(m)) continue; thay.add(m); moi.push({ cau: s, m }) }
    const bo = Array.isArray(g?.bo) ? g.bo : [], kh = Array.isArray(g?.khuon_hoi) ? g.khuon_hoi : [], gv = Array.isArray(g?.gv) ? g.gv : []
    if (moi.length || bo.length || kh.length || gv.length) {
      tt.seq++
      await env.KHO.put('bai:' + so(tt.seq), JSON.stringify({ seq: tt.seq, luc: Date.now(), mon: 'Từ điển', chu_de: g.chu_de, nguon: g.nguon || 'tu_dien', cau: moi.map((x) => x.cau), ...(bo.length ? { bo } : {}), ...(kh.length ? { khuon_hoi: kh } : {}), ...(gv.length ? { gv } : {}) }))
      for (const x of moi) { biet.add(x.m); tt.biet.push(x.m) }
      n += moi.length + bo.length + kh.length + gv.length // bài chỉ có "bo" / cách nói cũng phải lưu tt (seq)
    }
    await env.KHO.delete(name)
  }
  return n
}
// Cron: chấm một phần hàng chờ. Trả về { nhan, loai, cho } và cộng số liệu vào ngày.
async function xuLyHang(env, tt, ng, dem, coAI) {
  if (!env.KHO.list) return { nhan: 0, loai: 0, cho: 0 }
  const { keys } = await env.KHO.list({ prefix: 'cho:' })
  let cho = keys.reduce((s, k) => s + (k.metadata?.n || 0), 0)
  if (!coAI || !keys.length) { tt.nap_cho = cho; return { nhan: 0, loai: 0, cho } }
  const biet = tt._biet || (tt._biet = new Set(tt.biet))
  let can = NAP_MOI_LAN, soNhan = 0, soLoai = 0
  const loaiMoi = []
  for (const { name, metadata } of keys) {
    if (can <= 0) break
    const g = await env.KHO.get(name, 'json')
    const ds = g?.cau || []
    const lay = ds.slice(0, can), con = ds.slice(can)
    can -= lay.length
    const ung = [], thay = new Set()
    for (const c of lay) { const s = hopLe(c); if (!s) { soLoai++; loaiMoi.push(c); continue } const m = maCau(s); if (biet.has(m) || thay.has(m)) continue; thay.add(m); ung.push({ cau: s, m }) }
    const lo = []
    for (let i = 0; i < ung.length; i += NAP_LO) lo.push(ung.slice(i, i + NAP_LO))
    const kq = await Promise.all(lo.map((l) => cham(env.AI, l.map((x) => x.cau), dem)))
    const nhan = []
    lo.forEach((l, i) => l.forEach((x, j) => { if (kq[i][j]) nhan.push(x); else { soLoai++; loaiMoi.push(x.cau) } }))
    const moi = nhan.filter((x) => !biet.has(x.m))
    for (const x of moi) biet.add(x.m)
    if (moi.length) { tt.seq++; await env.KHO.put('bai:' + so(tt.seq), JSON.stringify({ seq: tt.seq, luc: Date.now(), mon: 'Giáo án', chu_de: g.chu_de, nguon: 'ngoai', cau: moi.map((x) => x.cau) })); tt.biet.push(...moi.map((x) => x.m)) }
    soNhan += moi.length
    cho -= lay.length
    if (con.length) await env.KHO.put(name, JSON.stringify({ ...g, cau: con }), { metadata: { n: con.length } })
    else await env.KHO.delete(name)
  }
  tt.nap_cho = Math.max(0, cho)
  tt.nap_loai = [...loaiMoi, ...(tt.nap_loai || [])].slice(0, 100)
  ng.nap_nhan = (ng.nap_nhan || 0) + soNhan; ng.nap_loai = (ng.nap_loai || 0) + soLoai
  return { nhan: soNhan, loai: soLoai, cho: tt.nap_cho }
}

async function layBai(url, env) {
  const tu = Math.max(0, parseInt(url.searchParams.get('tu') || '0', 10) || 0)
  const tt = await docTT(env)
  const ds = []
  for (let s = tu + 1; s <= tt.seq && ds.length < 40; s++) { const b = await env.KHO.get('bai:' + so(s), 'json'); if (b) ds.push(b) }
  return { toi: ds.length ? ds.at(-1).seq : Math.min(tu, tt.seq), moi_nhat: tt.seq, bai: ds }
}

async function baoCao(env, demHang = false) {
  const tt = await docTT(env)
  // Trang Huấn luyện (chỉ máy chủ mở): đếm hàng chờ ngay, không đợi cron.
  if (demHang && env.KHO.list) { const { keys } = await env.KHO.list({ prefix: 'cho:' }); tt.nap_cho = keys.reduce((s, k) => s + (k.metadata?.n || 0), 0) }
  const ngay = {}
  for (let i = 0; i < 7; i++) { const d = ngayVN(Date.now() - i * 86400e3); const n = await env.KHO.get('ngay:' + d, 'json'); if (n) ngay[d] = n }
  const hom = ngayUTC()
  const daHoi = new Set(tt.da_hoi)
  const cho = ((await env.KHO.get('hoi', 'json')) || []).filter((h) => !daHoi.has(maCau(h.cau))).length
  const K = await docKhuon(env)
  return { giao_an: { cho: tt.nap_cho || 0, loai: (tt.nap_loai || []).slice(0, 30) }, cach_noi: { hoi: K.hoi.length, dap: K.dap.length, gv: K.gv.length, chua_hieu: (tt.pv_chua || []).slice(0, 5), nguoi_cho: ((await env.KHO.get('chua', 'json')) || []).length, nguoi_sua: tt.nguoi_sua || 0 }, ngay, han_muc: { dung: Math.round(tt.q_ngay === hom ? tt.q_neuron : 0), gioi_han: GIOI_HAN_NEURON, het: hetNay(tt, hom) }, so_do: { xong: Math.min(tt.sd_i || 0, DS_SO_DO.length), tong: DS_SO_DO.length, neuron_hom_nay: Math.round(tt.sd_ngay === hom ? tt.sd_neuron || 0 : 0), toi_da: SO_DO_TOI,
      o_chu: { dong_vat: [Math.min(tt.o?.dv || 0, DS_SO_DO.length), DS_SO_DO.length], thuc_vat: [Math.min(tt.o?.tv || 0, DS_THUC_VAT.length), DS_THUC_VAT.length], do_vat: [Math.min(tt.o?.dd || 0, DS_DO_VAT.length), DS_DO_VAT.length] }, uu_tien: (tt.ut || []).length }, so_bai: tt.seq, chu_de_ke: CHUONG_TRINH[tt.chu_de % CHUONG_TRINH.length].join(': '), hoi_cho: cho, tong_cau: tt.biet.length }
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url)
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors(req) })
    try {
      if (url.pathname === '/hoi' && req.method === 'POST') return json(req, await nhanHoi(req, env))
      if (url.pathname === '/bai') return json(req, await layBai(url, env))
      if (url.pathname === '/vec' && req.method === 'POST') return json(req, await soNghia(req, env))
      if (url.pathname === '/nap-thang' && req.method === 'POST') return json(req, await napThang(req, env))
      if (url.pathname === '/dong-nghia') return json(req, await dongNghia(req, env))
      if (url.pathname === '/sao-luu') return await saoLuu(req, env, url)
      if (url.pathname === '/nap' && req.method === 'POST') return json(req, await napGiaoAn(req, env))
      if (url.pathname === '/nghi' && req.method === 'POST') return json(req, await goiYNghi(req, env))
      if ((url.pathname === '/tai' || url.pathname === '/mieng') && req.method === 'POST') return json(req, await taiMieng(req, env, url.pathname.slice(1)))
      if (url.pathname === '/bao-cao') return json(req, await baoCao(env, url.searchParams.get('hang') === '1'))
      if (url.pathname === '/vinh-danh') return json(req, await vinhDanh(env))
      if (url.pathname === '/gop' && req.method === 'POST') return json(req, await nhanGop(req, env, env._fetch || fetch))
      // Chạy một lô ngay (để kiểm tra). Cần mã bí mật MA_CHAY.
      if (url.pathname === '/chay' && req.method === 'POST') {
        if (!env.MA_CHAY || req.headers.get('x-ma') !== env.MA_CHAY) return json(req, { loi: 'không được phép' }, 403)
        return json(req, await chayCron(env, 1))
      }
      if (url.pathname === '/') return new Response('Thầy AI của NOVA: dạy NOVA; /tai và /mieng giúp NOVA nghe và nói (không trả lời thay NOVA).\n', { headers: { 'content-type': 'text/plain; charset=utf-8', ...cors(req) } })
      return json(req, { loi: 'không có' }, 404)
    } catch (e) { return json(req, { loi: String(e?.message || e) }, 500) }
  },
  async scheduled(ev, env, ctx) { ctx.waitUntil(chayCron(env).then((r) => console.log(JSON.stringify(r)))) },
}
