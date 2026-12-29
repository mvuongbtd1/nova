// Kiểm thử thầy AI với AI giả và KV giả (không tốn hạn mức).
import assert from 'node:assert/strict'
import W, { chayCron, docJSON, maHoa, giaiMa, goiAI, AI_SOAN, AI_CHAM } from '../src/index.js'
import { motLoNoi, novaHieu } from '../src/noi.js'
import { hopLe, traLoiCho } from '../src/loc.js'

let ok = 0
const t = (ten, fn) => Promise.resolve(fn()).then(() => { ok++; console.log('✓', ten) })

// Bộ lọc
await t('lọc câu', () => {
  assert.equal(hopLe('Cá mập sống ở biển.'), 'Cá mập ở biển.')
  assert.equal(hopLe('Chim có cánh'), 'Chim có cánh.')
  assert.equal(hopLe('Hươu là một loài động vật.'), 'Hươu là động vật.')
  assert.equal(hopLe('Voi là một động vật.'), 'Voi là động vật.')
  assert.equal(hopLe('Hà Nội là một thành phố.'), 'Hà Nội là một thành phố.')
  assert.equal(hopLe('Chim cánh cụt còn gọi là chim cánh cụt.'), null)
  assert.equal(hopLe('Bò sát bò.'), null)
  assert.equal(hopLe('Chim bay.'), 'Chim bay.')
  assert.equal(hopLe('Nếu trời mưa thì đường ướt.'), 'Nếu trời mưa thì đường ướt.')
  for (const x of ['Cá heo thở bằng phổi qua lỗ trên đầu.', 'Mèo thường ăn cá.', 'Chim co canh.', 'Cá có bay không?', 'Một số chim không bay.', 'Ca heo la thu.'])
    assert.equal(hopLe(x), null, x)
})
await t('khớp câu trả lời với câu hỏi', () => {
  assert.ok(traLoiCho('Chim cánh cụt có bay không?', 'Chim cánh cụt không bay.'))
  assert.ok(traLoiCho('Thủ đô của Nhật Bản là gì?', 'Thủ đô của Nhật Bản là Tô-ky-ô.'))
  assert.ok(traLoiCho('Cá heo có mang không?', 'Cá heo không có mang.'))
  assert.ok(!traLoiCho('Cá heo có mang không?', 'Cá heo có vây.'))
})
await t('đọc JSON có rào', () => { assert.deepEqual(docJSON('```json\n["Đ","S"]\n```'), ['Đ', 'S']); assert.equal(docJSON('xx {"a":1} yy').a, 1) })

// KV + AI giả
const kv = new Map()
const KHO = { async get(k, kieu) { const v = kv.get(k); return v == null ? null : kieu === 'json' ? JSON.parse(v) : v }, async put(k, v) { kv.set(k, v) } }
let lanSoan = 0
const AI_CAU = []
const AI = {
  async run(m, x) {
    if (m.includes('gpt') && /Danh sách: /.test(x.messages[1]?.content || '')) return { usage: { neurons: 0 }, choices: [{ message: { content: '{"ds":[]}' } }] }
    if (m.includes('gpt')) {
      lanSoan++
      const hoi = [...x.messages[1].content.matchAll(/^- (.+\?)$/gm)].map((a) => a[1])
      return { usage: { neurons: 90 }, choices: [{ message: { content: JSON.stringify({ cau: ['Chó là thú.', 'Rùa là bò.', 'Mèo có ria.', 'Cá mập sống ở biển.', 'Chó là thú.', 'Mèo thường ngủ.', ...AI_CAU], tra_loi: hoi.map((h) => ({ hoi: h, cau: ['Cá heo không có mang.'] })), hoi_thu: [{ hoi: 'Cá mập sống ở đâu', cau: 'Cá mập sống ở biển.' }, { hoi: 'Rùa là con gì?', cau: 'Rùa là bò.' }, { hoi: 'Chó là con gì?', cau: 'Chó là thú.' }] }) } }] }
    }
    if (m.includes('bge')) return { data: x.text.map((t) => [t.includes('vây') ? 1 : 0, t.includes('chân') ? 1 : 0, 0.1]) }
    const ds = [...x.messages[0].content.matchAll(/^\d+\. (.+)$/gm)].map((a) => a[1])
    return { usage: { neurons: 8 }, choices: [{ message: { content: JSON.stringify(ds.map((c) => (/bò\./.test(c) ? 'S' : 'Đ'))) } }] }
  },
}
const env = { KHO, AI, MA_CHAY: 'bi-mat', KHOA_GOP: btoa(String.fromCharCode(...new Uint8Array(32).fill(7))) }
const goi = (duong, o = {}) => W.fetch(new Request('https://x' + duong, { headers: { origin: 'https://nova.mvuongweb.online', 'content-type': 'application/json', ...(o.headers || {}) }, method: o.method || 'GET', body: o.body }), env, {})

await t('nhận câu hỏi, bỏ trùng', async () => {
  const r = await (await goi('/hoi', { method: 'POST', body: JSON.stringify({ ds: ['Cá heo có mang không?', 'Cá heo có mang không?', 'không phải câu hỏi'] }) })).json()
  assert.equal(r.them, 1)
})
await t('một lần cron: lọc, chấm, lưu bài, trả lời thắc mắc', async () => {
  const r = await chayCron(env, 1)
  assert.equal(r.lo.length, 1)
  const b = await (await goi('/bai?tu=0')).json()
  assert.equal(b.bai.length, 1)
  assert.deepEqual(b.bai[0].cau, ['Chó là thú.', 'Mèo có ria.', 'Cá mập ở biển.'])
  assert.deepEqual(b.bai[0].tra_loi, [{ hoi: 'Cá heo có mang không?', cau: ['Cá heo không có mang.'] }])
  // câu hỏi kiểm tra chỉ về câu đã đạt ("Rùa là bò." bị loại), đáp án là câu đã đạt
  assert.deepEqual(b.bai[0].kiem_tra, [{ hoi: 'Cá mập sống ở đâu?', dap: 'Cá mập ở biển.' }, { hoi: 'Chó là con gì?', dap: 'Chó là thú.' }])
  const bc = await (await goi('/bao-cao')).json()
  const n = Object.values(bc.ngay)[0]
  assert.equal(n.nhan, 4); assert.equal(n.loai, 1); assert.equal(n.hoi_xong, 1)
  assert.equal(bc.han_muc.dung, 98)
})
await t('lần sau không lặp câu đã dạy, câu hỏi đã trả lời không hỏi lại', async () => {
  await chayCron(env, 1)
  const b = await (await goi('/bai?tu=1')).json()
  assert.equal(b.bai.length, 0)
  const r = await (await goi('/hoi', { method: 'POST', body: JSON.stringify({ ds: ['Cá heo có mang không?'] }) })).json()
  assert.equal(r.them, 0)
})
await t('dừng khi gần hết hạn mức', async () => {
  const tt = JSON.parse(kv.get('tt')); tt.q_neuron = 9000; kv.set('tt', JSON.stringify(tt))
  const n = lanSoan; const r = await chayCron(env)
  assert.equal(r.bo_qua, 'het_han_muc'); assert.equal(lanSoan, n)
})
await t('AI báo 4006 thì nghỉ 2 giờ rồi thử lại (không nghỉ cả ngày); AI bận tạm thời thì không nghỉ', async () => {
  const W2 = await import('../src/index.js')
  const kv5 = new Map(), env5 = { KHO: { async get(k, kieu) { const v = kv5.get(k); return v == null ? null : kieu === 'json' ? JSON.parse(v) : v }, async put(k, v) { kv5.set(k, v) }, async list() { return { keys: [] } } } }
  let loi = '4006: you have used up your daily free allocation of 10,000 neurons', goi5 = 0
  env5.AI = { async run() { goi5++; throw new Error(loi) } }
  await W2.chayCron(env5, 1)
  let tt = JSON.parse(kv5.get('tt')); assert.equal(tt.het, W2.ngayUTC()); assert.ok(tt.het_luc)
  const n = goi5; assert.equal((await W2.chayCron(env5, 1)).bo_qua, 'het_han_muc'); assert.equal(goi5, n)
  tt.het_luc = Date.now() - 3 * 3600e3; kv5.set('tt', JSON.stringify(tt))
  loi = '3040: Capacity temporarily exceeded'
  await W2.chayCron(env5, 1); assert.equal(goi5, n + 1, 'quá 2 giờ mà không thử lại')
  tt = JSON.parse(kv5.get('tt')); assert.ok(Date.now() - tt.het_luc > 2 * 3600e3, 'AI bận tạm thời mà bị coi là hết lượt')
})
await t('/vec trả điểm giống theo nghĩa', async () => {
  const r = await (await goi('/vec', { method: 'POST', body: JSON.stringify({ cau: 'cá mập có cái vây hông', ds: ['Cá mập có vây không?', 'Chó có bốn chân không?'] }) })).json()
  assert.equal(r.diem.length, 2); assert.ok(r.diem[0] > 0.9 && r.diem[1] < 0.2)
})
await t('/chay cần mã', async () => { assert.equal((await goi('/chay', { method: 'POST' })).status, 403) })
await t('CORS cho trang NOVA', async () => { assert.equal((await goi('/bao-cao')).headers.get('access-control-allow-origin'), 'https://nova.mvuongweb.online') })

// ---------- người góp AI ----------
const ACC_A = 'a'.repeat(32), ACC_B = 'b'.repeat(32), MA_TOT = 'T'.repeat(40), MA_NHIEU = 'N'.repeat(40), MA_HET = 'H'.repeat(40)
let thuHoi = false, goiGop = 0
const traJSON = (x, st = 200) => new Response(JSON.stringify(x), { status: st })
async function fetchGia(url, o = {}) {
  const ma = (o.headers?.authorization || '').slice(7)
  if (ma === MA_TOT && thuHoi) return traJSON({ success: false, errors: [{ code: 10000, message: 'Authentication error' }] }, 403)
  if (/\/accounts\?/.test(url)) return traJSON({ success: true, result: [{ id: ma === MA_HET ? ACC_B : ACC_A }] })
  if (/workers\/scripts|kv\/namespaces|zones|members/.test(url)) return ma === MA_NHIEU ? traJSON({ success: true, result: [] }) : traJSON({ success: false, errors: [{ code: 10000 }] }, 403)
  const m = url.match(/ai\/run\/(.+)$/)
  if (m) {
    if (ma === MA_HET && JSON.parse(o.body).max_tokens > 5) return traJSON({ success: false, errors: [{ code: 4006, message: 'you have used up your daily free allocation of 10,000 neurons' }] }, 429)
    goiGop++
    return traJSON({ success: true, result: await AI.run(m[1], JSON.parse(o.body)) })
  }
  return traJSON({ success: false }, 404)
}
env._fetch = fetchGia
const gop = (o) => goi('/gop', { method: 'POST', body: JSON.stringify(o) }).then((r) => r.json())
await t('mã hóa mã khóa người góp', async () => { const o = await maHoa(env, MA_TOT); assert.ok(!o.ma.includes('TTTT')); assert.equal(await giaiMa(env, o), MA_TOT) })
await t('nhận người góp: chỉ mã CHỈ dùng AI, cất đã mã hóa', async () => {
  assert.match((await gop({ ten: 'An', token: MA_NHIEU })).loi, /nhiều quyền/)
  assert.match((await gop({ ten: '', token: MA_TOT })).loi, /tên/)
  assert.match((await gop({ ten: 'An', token: 'ngan' })).loi, /dạng/)
  const r = await gop({ ten: 'An <b>', token: MA_TOT }); assert.ok(r.ok); assert.equal(r.ten, 'An b')
  assert.ok((await gop({ ten: 'Bình', token: MA_HET })).ok)
  const luu = kv.get('gop:ds'); assert.ok(!luu.includes(MA_TOT) && !luu.includes(MA_HET), 'mã khóa lưu chữ thường')
})
await t('cron dùng AI người góp, gom thành một bài, ghi công lên bảng vinh danh', async () => {
  // thầy chính đã hết hạn mức (bài trước) → chỉ người góp dạy
  AI_CAU.push('Voi là thú.', 'Hổ có vằn.')
  const truoc = JSON.parse(kv.get('tt')).seq, n0 = goiGop
  const r = await chayCron(env, 3, fetchGia)
  assert.equal(r.gop, 2); assert.ok(goiGop > n0, 'không gọi AI người góp')
  const tt = JSON.parse(kv.get('tt')); assert.equal(tt.seq, truoc + 1, 'phải gom thành MỘT bài')
  const b = JSON.parse(kv.get('bai:' + String(tt.seq).padStart(9, '0')))
  assert.deepEqual(b.cau, ['Voi là thú.', 'Hổ có vằn.']); assert.deepEqual(b.gop, ['An b'])
  const v = await (await goi('/vinh-danh')).json()
  assert.equal(v.ds[0].ten, 'An b'); assert.equal(v.ds[0].cau, 2); assert.equal(v.ds[0].hom_nay, 2)
  assert.equal(v.ds[1].ten, 'Bình'); assert.equal(v.ds[1].nghi, true)
  assert.ok(!JSON.stringify(v).includes(ACC_A) && !JSON.stringify(v).includes('khoa'), 'lộ tài khoản / mã')
})
await t('người góp xóa mã khóa = thôi góp, vẫn còn tên trên bảng', async () => {
  thuHoi = true
  await chayCron(env, 3, fetchGia)
  const c = JSON.parse(kv.get('gop:ds')).find((x) => x.ten === 'An b')
  assert.equal(c.tat, true); assert.ok(!c.khoa)
  const v = await (await goi('/vinh-danh')).json(); assert.equal(v.ds[0].dang_gop, false); assert.equal(v.ds[0].cau, 2)
  const r = await chayCron(env, 3, fetchGia); assert.equal(r.bo_qua, 'het_han_muc')
})

// ---------- dạy cách nói ----------
await t('lô cách nói: lọc khuôn bằng mã NOVA, giám khảo chấm, phỏng vấn đo tỉ lệ hiểu', async () => {
  const kv2 = new Map()
  const env2 = { KHO: { async get(k, kieu) { const v = kv2.get(k); return v == null ? null : kieu === 'json' ? JSON.parse(v) : v }, async put(k, v) { kv2.set(k, v) } } }
  const AI2 = { async run(m, x) {
    if (m.includes('gpt')) return { usage: { neurons: 60 }, choices: [{ message: { content: JSON.stringify({
      khuon_hoi: [{ y: '{X} có {Y} không', noi: ['{X} {Y} được hông', '{X} biết {Y} không', 'chim bay được hông', '{X} {Y}', '{X} sai {Y} không'] }, { y: '{X} ở đâu', noi: ['{X} nằm chỗ nào'] }],
      khuon_dap: [{ loai: 'co', khuon: ['Đúng vậy, {cau} đó', 'Có lẽ {cau}', 'Có chứ, {cau}'] }],
      gv: [{ y: 'tieng_viet', cau: ['bạn có rành tiếng Việt chứ', 'bạn hiểu tiếng Việt không'] }],
      sua: [], phong_van: ['Sẻ có bay không?', 'Con sẻ bay được hông?', 'Huế nằm chỗ nào?', 'Bạn khỏe không?'] }) } }] }
    const ds = [...x.messages[0].content.matchAll(/^\d+\. A: .+ \| B: (.+)$/gm)].map((a) => a[1])
    return { usage: { neurons: 5 }, choices: [{ message: { content: JSON.stringify(ds.map((c) => (/sai/.test(c) ? 'S' : 'Đ'))) } }] }
  } }
  const tt = { gan: { 0: ['Sẻ là chim.'] } }, dem = { neuron: 0 }
  const r = await motLoNoi(env2, tt, dem, AI2, { goiAI, docJSON, AI_SOAN, AI_CHAM })
  assert.deepEqual(r.bai.khuon_hoi.map((x) => x.noi), ['{X} {Y} được hông', '{X} biết {Y} không', '{X} nằm chỗ nào'])
  assert.deepEqual(r.bai.khuon_dap.map((x) => x.khuon), ['Đúng vậy, {cau} đó', 'Có chứ, {cau}'])
  assert.deepEqual(r.bai.gv.map((x) => x.noi), ['bạn có rành tiếng Việt chứ'])
  assert.equal(r.noi.pv_hoi, 4); assert.equal(r.noi.pv_hieu, 2) // "Con sẻ bay được hông?", "Huế nằm chỗ nào?" chưa hiểu
  assert.deepEqual(tt.pv_chua.sort(), ['Con sẻ bay được hông?', 'Huế nằm chỗ nào?'])
  const K = JSON.parse(kv2.get('khuon'))
  assert.ok(novaHieu('Con sẻ bay được hông?', K) && novaHieu('Huế nằm chỗ nào?', K), 'học khuôn rồi vẫn chưa hiểu')
  // lần sau không lặp khuôn cũ
  const r2 = await motLoNoi(env2, tt, dem, AI2, { goiAI, docJSON, AI_SOAN, AI_CHAM })
  assert.equal(r2.bai.khuon_hoi.length + r2.bai.khuon_dap.length + r2.bai.gv.length, 0)
  assert.equal(r2.noi.pv_hieu, 4)
})
await t('câu người dùng: hỏi thiếu "?" vẫn nhận, câu NOVA không hiểu vào hàng "chua" rồi lô cách nói đem ra sửa', async () => {
  const r = await (await goi('/hoi', { method: 'POST', body: JSON.stringify({ ds: ['Mèo ăn gì', 'chào buổi sáng'], chua: ['con mèo nhà ai mà dễ thương dị', 'con mèo nhà ai mà dễ thương dị', 'ok'] }) })).json()
  assert.equal(r.them, 1); assert.equal(r.them_chua, 1)
  const kv3 = new Map([['chua', JSON.stringify(['con mèo nhà ai mà dễ thương dị'])]])
  const env3 = { KHO: { async get(k, kieu) { const v = kv3.get(k); return v == null ? null : kieu === 'json' ? JSON.parse(v) : v }, async put(k, v) { kv3.set(k, v) } } }
  let yeu = ''
  const AI3 = { async run(m, x) { if (m.includes('gpt')) { yeu = x.messages[1].content; return { usage: { neurons: 1 }, choices: [{ message: { content: '{}' } }] } } return { usage: { neurons: 1 }, choices: [{ message: { content: '[]' } }] } } }
  const tt = { gan: {} }
  await motLoNoi(env3, tt, { neuron: 0 }, AI3, { goiAI, docJSON, AI_SOAN, AI_CHAM })
  assert.ok(yeu.includes('- con mèo nhà ai mà dễ thương dị'), 'thầy không được đưa câu chưa hiểu')
  assert.deepEqual(JSON.parse(kv3.get('chua')), []); assert.equal(tt.nguoi_sua, 1)
})
await t('/tai và /mieng: gemma tắt suy nghĩ, giới hạn lượt, không ghi KV', async () => {
  const goiAIx = []
  let cho = true
  const env3 = { KHO: { async get() { return null }, async put() { throw new Error('không được ghi KV') } },
    GIOI_HAN: { async limit() { return { success: cho } } },
    AI: { async run(m, x) { goiAIx.push([m, x]); return { usage: { neurons: 2 }, choices: [{ message: { content: x.messages[0].content.includes('"tai"') ? '{"cau":"Chim cánh cụt có bay không?"}' : 'Hình như chim cánh cụt không bay đâu.' } }] } } } }
  const g = (d, b) => W.fetch(new Request('https://x' + d, { method: 'POST', headers: { origin: 'https://nova.mvuongweb.online', 'content-type': 'application/json' }, body: JSON.stringify(b) }), env3, {}).then((r) => r.json())
  assert.equal((await g('/tai', { cau: 'con chim cánh cụt nó bay được hông dạ' })).cau, 'Chim cánh cụt có bay không?')
  assert.equal((await g('/mieng', { hoi: 'chim cánh cụt bay được hông', dap: 'Có lẽ không: chim cánh cụt không bay (khá chắc).' })).chu, 'Hình như chim cánh cụt không bay đâu.')
  assert.ok(goiAIx.every(([m, x]) => m === AI_CHAM && x.chat_template_kwargs.enable_thinking === false))
  cho = false
  assert.equal((await g('/tai', { cau: 'xin chào bạn nhé' })).loi, 'qua_nhanh')
})
await t('/nap: cần mã chủ, vào hàng chờ; cron chấm từ từ (200 câu / lần), câu đạt vào não chung', async () => {
  const kv4 = new Map(), meta = new Map()
  const KHO4 = { async get(k, kieu) { const v = kv4.get(k); return v == null ? null : kieu === 'json' ? JSON.parse(v) : v }, async put(k, v, o) { kv4.set(k, v); meta.set(k, o?.metadata) }, async delete(k) { kv4.delete(k) },
    async list({ prefix }) { return { keys: [...kv4.keys()].filter((k) => k.startsWith(prefix)).sort().map((name) => ({ name, metadata: meta.get(name) })) } } }
  let goiCham = 0
  const AI4 = { async run(m, x) {
    if (m.includes('gpt')) throw new Error('không soạn trong bài thử này')
    goiCham++
    const ds = [...x.messages[0].content.matchAll(/^\d+\. (.+)$/gm)].map((a) => a[1])
    return { usage: { neurons: 3 }, choices: [{ message: { content: JSON.stringify(ds.map((c) => (/Cá voi là cá/.test(c) ? 'S' : 'Đ'))) } }] }
  } }
  const env4 = { KHO: KHO4, AI: AI4, MA_CHU: 'ma-chu-thu' }
  kv4.set('tt', JSON.stringify({ seq: 5, biet: [], q_ngay: '', gan: {} }))
  const g = (b, ma) => W.fetch(new Request('https://x/nap', { method: 'POST', headers: { origin: 'https://nova.mvuongweb.online', 'content-type': 'application/json', ...(ma ? { 'x-ma-chu': ma } : {}) }, body: JSON.stringify(b) }), env4, {}).then((r) => r.json())
  assert.equal((await g({ cau: ['Gà là gia cầm.'] })).loi, 'sai_ma')
  assert.equal((await g({ cau: ['Gà là gia cầm.'] }, 'sai')).loi, 'sai_ma')
  const nhieu = Array.from({ length: 300 }, (_, i) => `Vật số ${i + 1} là đồ vật.`)
  assert.equal((await g({ chu_de: 'gia cầm', cau: ['Gà là gia cầm.', 'Cá voi là cá.', 'Gà là gia cầm.', 'Mèo thường ngủ.'] }, 'ma-chu-thu')).vao_hang, 3)
  assert.equal((await g({ chu_de: 'đồ vật', cau: nhieu }, 'ma-chu-thu')).vao_hang, 300)
  assert.equal(JSON.parse(kv4.get('tt')).seq, 5, '/nap không được ghi tt')
  assert.equal(goiCham, 0, '/nap không được gọi AI')
  const chay = () => chayCron(env4, 0)
  const c1 = await chay()
  assert.equal(c1.giao_an.nhan, 1 + 197); assert.equal(c1.giao_an.loai, 2); assert.equal(c1.giao_an.cho, 103)
  const b6 = JSON.parse(kv4.get('bai:000000006')), b7 = JSON.parse(kv4.get('bai:000000007'))
  assert.equal(b6.nguon, 'ngoai'); assert.deepEqual(b6.cau, ['Gà là gia cầm.']); assert.equal(b6.chu_de, 'gia cầm'); assert.equal(b7.cau.length, 197)
  const c2 = await chay()
  assert.equal(c2.giao_an.nhan, 103); assert.equal(c2.giao_an.cho, 0)
  assert.ok(![...kv4.keys()].some((k) => k.startsWith('cho:')), 'chưa xóa hàng chờ')
  const bc = await (await W.fetch(new Request('https://x/bao-cao', { headers: { origin: 'https://nova.mvuongweb.online' } }), env4, {})).json()
  assert.equal(bc.giao_an.cho, 0); assert.ok(bc.giao_an.loai.includes('Cá voi là cá.'))
  await g({ cau: ['Gà là gia cầm.'] }, 'ma-chu-thu'); const c3 = await chay()
  assert.equal(c3.giao_an.nhan, 0, 'câu đã biết lại được nhận')
})

await t('/dong-nghia: ai cũng đọc, chỉ chủ thêm / bỏ, không tạo vòng', async () => {
  const kv5 = new Map(), env5 = { KHO: { get: async (k, ki) => { const v = kv5.get(k); return v == null ? null : ki === 'json' ? JSON.parse(v) : v }, put: async (k, v) => { kv5.set(k, v) }, delete: async (k) => { kv5.delete(k) } }, MA_CHU: 'mk' }
  const g = (b, ma) => W.fetch(new Request('https://x/dong-nghia', { method: b ? 'POST' : 'GET', headers: { origin: 'https://nova.mvuongweb.online', 'content-type': 'application/json', ...(ma ? { 'x-ma-chu': ma } : {}) }, ...(b ? { body: JSON.stringify(b) } : {}) }), env5, {}).then((r) => r.json())
  assert.deepEqual((await g()).ds, [])
  assert.equal((await g({ them: [{ tu: 'xe hơi', chuan: 'ô tô' }] }, 'sai')).loi, 'sai_ma')
  let r = await g({ them: [{ tu: 'xe hơi', chuan: 'ô tô' }, { tu: 'rành', chuan: 'biết' }, { tu: 'biết', chuan: 'rành' }, { tu: 'a', chuan: 'b' }] }, 'mk')
  assert.equal(r.them, 2, 'vòng và từ quá ngắn bị bỏ')
  r = await g({ xoa: ['Xe hơi'] }, 'mk')
  assert.deepEqual((await g()).ds, [{ tu: 'rành', chuan: 'biết' }])
})

await t('/nap-thang: cần mã chủ, cron biến thành bài không qua AI chấm (kể cả hết hạn mức)', async () => {
  const kv6 = new Map(); let goiAI = 0
  const env6 = { KHO: { get: async (k, ki) => { const v = kv6.get(k); return v == null ? null : ki === 'json' ? JSON.parse(v) : v }, put: async (k, v) => { kv6.set(k, v) }, delete: async (k) => { kv6.delete(k) },
    list: async ({ prefix }) => ({ keys: [...kv6.keys()].filter((k) => k.startsWith(prefix)).sort().map((name) => ({ name, metadata: {} })) }) },
    MA_CHU: 'mk', AI: { run: async () => { goiAI++; throw new Error('không được gọi AI') } } }
  const g = (b, ma) => W.fetch(new Request('https://x/nap-thang', { method: 'POST', headers: { origin: 'https://nova.mvuongweb.online', 'content-type': 'application/json', ...(ma ? { 'x-ma-chu': ma } : {}) }, body: JSON.stringify(b) }), env6, {}).then((r) => r.json())
  assert.equal((await g({ cau: ['Bàng là cây.'] }, 'sai')).loi, 'sai_ma')
  assert.equal((await g({ chu_de: 'từ điển', nguon: 'tu_dien', cau: ['Bàng là cây.', 'Nhạn là chim.', 'Bàng là cây.'] }, 'mk')).vao_hang, 2)
  kv6.set('tt', JSON.stringify({ seq: 0, biet: [], q_ngay: new Date().toISOString().slice(0, 10), q_neuron: 0, het: new Date().toISOString().slice(0, 10), het_luc: Date.now() }))
  const r = await chayCron(env6)
  assert.equal(r.thang, 2)
  const bai = JSON.parse(kv6.get('bai:' + '1'.padStart(8, '0')) || kv6.get([...kv6.keys()].find((k) => k.startsWith('bai:'))))
  assert.equal(bai.nguon, 'tu_dien'); assert.deepEqual(bai.cau, ['Bàng là cây.', 'Nhạn là chim.'])
  assert.equal(goiAI, 0)
  assert.ok(![...kv6.keys()].some((k) => k.startsWith('thang:')))
  assert.ok(!('_biet' in JSON.parse(kv6.get('tt'))))
})
await t('thầy điền số đo: chuẩn hóa số, lọc, chấm, dừng ở ~60% hạn mức', async () => {
  const { chuanSo, SO_DO_TOI } = await import('../src/so-do.js')
  const { DS_SO_DO } = await import('../src/so-do-ds.js')
  assert.equal(chuanSo('100-300 kg', /^(?:kg|g|tấn)$/), '100–300 kg')
  assert.equal(chuanSo('0.5 kg', /^(?:kg|g|tấn)$/), '0,5 kg')
  assert.equal(chuanSo('300–100 kg', /^kg$/), null)
  assert.equal(chuanSo('khoảng 2 m', /^m$/), null)
  assert.equal(chuanSo('2 kg', /^m$/), null)
  const kv7 = new Map(), KHO7 = { async get(k, kieu) { const v = kv7.get(k); return v == null ? null : kieu === 'json' ? JSON.parse(v) : v }, async put(k, v) { kv7.set(k, v) }, async list() { return { keys: [] } } }
  let soan = 0
  const AI7 = { async run(m, x) {
    if (m.includes('gpt')) {
      soan++
      if (!/^Danh sách: /.test(x.messages[1].content)) return { usage: { neurons: 10 }, choices: [{ message: { content: '{"cau":[]}' } }] }
      const ds = x.messages[1].content.replace(/^Danh sách: /, '').split('; '), he = x.messages[0].content
      if (/SỐ ĐO/.test(he)) return { usage: { neurons: 1000 }, choices: [{ message: { content: JSON.stringify({ ds: ds.map((t, i) => ({ ten: t, khoi_luong: i % 2 ? '1-2 kg' : 'nặng lắm', chieu_dai: '10–5 m', tuoi_tho: '3 năm', toc_do: null })) }) } }] }
      if (/con vật/.test(he)) return { usage: { neurons: 1000 }, choices: [{ message: { content: JSON.stringify({ ds: ds.map((t) => ({ ten: t, noi_song: ['rừng', 'Rừng rậm nhiệt đới ẩm ướt quanh năm'], thuc_an: 'thịt', mau: { bo_phan: 'lông', mau: ['vàng', 'kẻ sọc'] }, tieng_keu: null })) }) } }] }
      return { usage: { neurons: 1000 }, choices: [{ message: { content: JSON.stringify({ ds: ds.map((t) => ({ ten: t, cong_dung: ['làm cảnh'], chat_lieu: ['gỗ'], mua_hoa: 'mùa xuân', vi: ['ngọt', 'thơm'] })) }) } }] }
    }
    const ds = [...x.messages[0].content.matchAll(/^\d+\. (.+)$/gm)].map((a) => a[1])
    return { usage: { neurons: 100 }, choices: [{ message: { content: JSON.stringify(ds.map(() => 'Đ')) } }] }
  } }
  const env7 = { KHO: KHO7, AI: AI7 }
  await chayCron(env7, 0)
  let tt = JSON.parse(kv7.get('tt'))
  assert.equal(tt.sd_i, 10); assert.equal(tt.o.dv, 10)
  const b = JSON.parse(kv7.get('bai:000000001'))
  assert.ok(b.cau.includes(`${DS_SO_DO[0][0].toUpperCase() + DS_SO_DO[0].slice(1)} ở rừng.`) && b.cau.includes(`Thức ăn của ${DS_SO_DO[0]} là thịt.`) && b.cau.some((c) => / có lông màu vàng\.$/.test(c)), b.cau.join(' | '))
  assert.ok(!b.cau.some((c) => /rậm|kẻ sọc/.test(c)))
  assert.ok(b.cau.includes(`Khối lượng của ${DS_SO_DO[1]} là 1–2 kg.`), b.cau.join(' | '))
  assert.ok(b.cau.includes(`Tuổi thọ của ${DS_SO_DO[0]} là 3 năm.`))
  assert.ok(!b.cau.some((c) => /nặng lắm|10–5/.test(c)))
  // Vật chủ hay hỏi (NOVA gửi kèm /hoi) được điền trước ở lần cron sau.
  await W.fetch(new Request('https://x/hoi', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ut: [{ ten: 'hoa xyz', nhom: 'tv' }, { ten: 'bậy', nhom: 'zz' }] }) }), env7)
  const truoc = (await KHO7.list?.()) && soan
  await chayCron(env7, 0)
  const b2 = JSON.parse(kv7.get('bai:000000002'))
  assert.ok(b2.chu_de.includes('chủ hỏi') && b2.cau.includes('Mùa hoa của hoa xyz là mùa xuân.') && b2.cau.includes('Hoa xyz có vị ngọt.') && !b2.cau.some((c) => /vị thơm/.test(c)), JSON.stringify(b2))
  for (let i = 0; i < 6; i++) await chayCron(env7, 0)
  tt = JSON.parse(kv7.get('tt'))
  assert.ok(tt.sd_neuron >= SO_DO_TOI && tt.sd_neuron < SO_DO_TOI + 2500, 'số đo vượt ~60% hạn mức: ' + tt.sd_neuron)
  const bc = await (await W.fetch(new Request('https://x/bao-cao'), env7)).json()
  assert.equal(bc.so_do.xong, tt.sd_i); assert.equal(bc.so_do.tong, DS_SO_DO.length)
})
await t('rút lại câu sai (bo) qua /nap-thang', async () => {
  const kv8 = new Map(), KHO8 = { async get(k, kieu) { const v = kv8.get(k); return v == null ? null : kieu === 'json' ? JSON.parse(v) : v }, async put(k, v) { kv8.set(k, v) }, async delete(k) { kv8.delete(k) }, async list({ prefix }) { return { keys: [...kv8.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })) } } }
  const env8 = { KHO: KHO8, AI: { async run() { throw new Error('4006: daily free allocation') } }, MA_CHU: 'chu' }
  const r = await (await W.fetch(new Request('https://x/nap-thang', { method: 'POST', headers: { 'content-type': 'application/json', 'x-ma-chu': 'chu' }, body: JSON.stringify({ chu_de: 'dọn', bo: ['Vòng hoa là hoa.'] }) }), env8)).json()
  assert.equal(r.bo, 1)
  await chayCron(env8, 0)
  assert.deepEqual(JSON.parse(kv8.get('bai:000000001')).bo, ['Vòng hoa là hoa.'])
  assert.equal(JSON.parse(kv8.get('tt')).seq, 1, 'bài chỉ có bo mà không lưu seq')
})
await t('sao lưu não: chỉ mã chủ, gzip, giữ 7 bản, tải lại đúng', async () => {
  const kv = new Map()
  const KHO = { async get(k, kieu) { const v = kv.get(k); return v == null ? null : kieu === 'arrayBuffer' ? v.v : kieu === 'json' ? JSON.parse(v.v) : v.v },
    async put(k, v, o) { kv.set(k, { v, m: o?.metadata }) }, async delete(k) { kv.delete(k) },
    async list({ prefix }) { return { keys: [...kv.keys()].filter((k) => k.startsWith(prefix)).sort().map((name) => ({ name, metadata: kv.get(name).m })) } } }
  const env = { KHO, MA_CHU: 'ma-chu-thu' }
  const { gzipSync, gunzipSync } = await import('node:zlib')
  const goi = (path, o = {}) => W.fetch(new Request('https://x' + path, { ...o, headers: { origin: 'https://nova.mvuongweb.online', ...(o.headers || {}) } }), env)
  const nen = gzipSync(Buffer.from('{"dinh_dang":"nova","nk":[1,2,3]}'))
  assert.equal((await goi('/sao-luu', { method: 'POST', body: nen })).status, 403)
  assert.equal((await goi('/sao-luu', { method: 'POST', body: nen, headers: { 'x-ma-chu': 'sai' } })).status, 403)
  assert.equal((await goi('/sao-luu', { method: 'POST', body: 'không nén gì cả, chữ thường thôi', headers: { 'x-ma-chu': 'ma-chu-thu' } })).status, 400)
  for (let d = 1; d <= 9; d++) { const r = await goi('/sao-luu?dong=3&ngay=2026-12-0' + d, { method: 'POST', body: nen, headers: { 'x-ma-chu': 'ma-chu-thu' } }); assert.equal(r.status, 200) }
  const l = await (await goi('/sao-luu', { headers: { 'x-ma-chu': 'ma-chu-thu' } })).json()
  assert.deepEqual(l.ds.map((x) => x.ngay), ['2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09'])
  assert.equal(l.ds[0].dong, 3)
  const t = await goi('/sao-luu?ngay=2026-12-09', { headers: { 'x-ma-chu': 'ma-chu-thu' } })
  assert.equal(t.headers.get('access-control-allow-origin'), 'https://nova.mvuongweb.online')
  assert.equal(gunzipSync(Buffer.from(await t.arrayBuffer())).toString(), '{"dinh_dang":"nova","nk":[1,2,3]}')
  assert.equal((await goi('/sao-luu?ngay=2026-12-01', { headers: { 'x-ma-chu': 'ma-chu-thu' } })).status, 404)
  assert.equal((await goi('/sao-luu?ngay=2026-12-09')).status, 403, 'không mã thì không tải')
})
console.log(`Xong: ${ok} bài đạt`)
