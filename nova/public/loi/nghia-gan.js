// NOVA – Bộ hiểu nghĩa (cách C, chủ 24/12). Mô hình nhỏ paraphrase-multilingual-MiniLM (tệp ở /mh/, tải ~120 MB một lần,
// cất trong bộ nhớ đệm 'nova-mh') đổi câu thành véc-tơ nghĩa; câu gần nghĩa có véc-tơ gần nhau ("bụng mình réo quá" ≈ "bụng réo rồi").
// CHỈ dùng để hiểu ý câu nói (so với câu ví dụ trò chuyện); kiến thức và câu trả lời vẫn là của NOVA.
// Chạy trong Web Worker cùng động cơ. Không có trình duyệt (kiểm thử node) thì không làm gì.
const GOC = '/mh/'
const MH = 'nova/nghia'
const KHO_DEM = 'nova-mh'
let tai = null // Promise<hàm nhúng>
let san = null // hàm nhúng khi đã tải xong
export const trangThai = { dang: false, tien: 0, loi: null, san: false, buoc: '' }

const coTrinhDuyet = () => typeof caches !== 'undefined' && typeof fetch !== 'undefined' && typeof location !== 'undefined' && /^https?:/.test(location.protocol)

// Bộ nhớ đệm riêng: tệp mô hình bị cắt thành phần 24 MB (giới hạn Cloudflare) → ghép lại, cất cả tệp.
const demRieng = {
  async match(k) {
    const c = await caches.open(KHO_DEM), r = await c.match(String(k))
    if (r) return r
    if (!/model_quantized\.onnx$/.test(String(k))) return undefined
    const goc = String(k).replace(/model_quantized\.onnx$/, '')
    trangThai.buoc = 'tải mô hình'
    const rj = await fetch(goc + 'phan.json'); if (!rj.ok) throw new Error('không tải được danh sách phần (' + rj.status + ')')
    const ds = await rj.json()
    // Ghép các phần thành MỘT dòng chảy thẳng vào bộ nhớ đệm (không giữ cả 118 MB trong RAM, điện thoại yếu không bị sập).
    let co = 0
    const dong = new ReadableStream({
      async start(ctrl) {
        try {
          for (const p of ds.phan) {
            let r = null
            for (let lan = 0; lan < 3 && !r?.ok; lan++) { try { r = await fetch(goc + p, { cache: 'no-store' }) } catch (e) { r = null; if (lan === 2) throw e } }
            if (!r?.ok) throw new Error(`không tải được ${p} (${r?.status})`)
            const rd = r.body.getReader()
            for (;;) { const { done, value } = await rd.read(); if (done) break; ctrl.enqueue(value); co += value.length; trangThai.tien = Math.min(99, Math.round((co / ds.co) * 100)) }
          }
          ctrl.close()
        } catch (e) { ctrl.error(e) }
      },
    })
    const dau = { 'content-type': 'application/octet-stream', 'content-length': String(ds.co) }
    try {
      await c.put(String(k), new Response(dong, { headers: dau }))
      const r2 = await c.match(String(k)); if (r2) return r2
    } catch (e) {
      if (co < ds.co * 0.99) throw new Error('mạng ngắt khi đang tải (' + Math.round((co / ds.co) * 100) + '%): ' + (e?.message || e))
      throw new Error('máy hết chỗ lưu (cần ~130 MB trống): ' + (e?.message || e))
    }
    throw new Error('lưu mô hình không được')
  },
  async put(k, r) { try { await (await caches.open(KHO_DEM)).put(String(k), r) } catch {} },
}

export function taiNghia() {
  if (tai) return tai
  if (!coTrinhDuyet()) return Promise.resolve(null)
  trangThai.dang = true; trangThai.loi = null
  tai = (async () => {
    trangThai.buoc = 'tải thư viện'
    const T = await import(GOC + 'transformers.js')
    T.env.allowRemoteModels = false; T.env.allowLocalModels = true; T.env.localModelPath = GOC
    T.env.useBrowserCache = false; T.env.useCustomCache = true; T.env.customCache = demRieng
    T.env.backends.onnx.wasm.wasmPaths = GOC
    T.env.backends.onnx.wasm.numThreads = 1
    trangThai.buoc = 'tải mô hình'
    const f0 = T.pipeline('feature-extraction', MH, { dtype: 'q8', device: 'wasm' })
    const f = await f0
    trangThai.buoc = 'chạy thử'; await f('xin chào', { pooling: 'mean', normalize: true })
    san = async (s) => (await f(s, { pooling: 'mean', normalize: true })).data
    trangThai.dang = false; trangThai.san = true; trangThai.tien = 100
    return san
  })().catch((e) => { trangThai.dang = false; trangThai.loi = (trangThai.buoc ? 'lúc ' + trangThai.buoc + ': ' : '') + String(e?.message || e); tai = null; return null })
  return tai
}
// Đã tải lần nào chưa (có trong bộ nhớ đệm): có thì tự mở lại khi NOVA khởi động.
export async function daCo() {
  if (!coTrinhDuyet()) return false
  try { const c = await caches.open(KHO_DEM); return (await c.keys()).some((r) => /model_quantized\.onnx$/.test(r.url)) } catch { return false }
}
export async function xoaNghia() { san = null; tai = null; Object.assign(trangThai, { san: false, tien: 0, dang: false }); try { await caches.delete(KHO_DEM) } catch {} }

const cos = (a, b) => { let t = 0; for (let i = 0; i < a.length; i++) t += a[i] * b[i]; return t }
const VEC = new Map() // câu ví dụ → véc-tơ

// Đoán ý trò chuyện theo nghĩa: so với các câu ví dụ (vd: [{y, cau}]). Giống nhất ≥ 0.8 và hơn ý khác ≥ 0.04 mới nhận.
export async function doanYNghia(cau, vd) {
  if (!san) return null
  const e = await san(String(cau).toLowerCase())
  let a = null, b = null
  for (const v of vd) {
    let x = VEC.get(v.cau)
    if (!x) { x = await san(String(v.cau).toLowerCase()); VEC.set(v.cau, x) }
    const d = cos(e, x)
    if (!a || d > a.d) { if (a && a.y !== v.y) b = a; a = { ...v, d } } else if (v.y !== a.y && (!b || d > b.d)) b = { ...v, d }
  }
  if (!a || a.d < 0.8 || (b && b.y !== a.y && a.d - b.d < 0.04)) return null
  return a
}
