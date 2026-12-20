// NOVA – Web Worker: chạy động cơ (suy luận, tò mò, lưu) ngoài luồng giao diện.
import { API } from './loi/dong-co.js'

self.onmessage = async (e) => {
  const { id, ten, args } = e.data
  try {
    const kq = await API[ten](...(args || []))
    self.postMessage({ id, kq, tom: ten === 'ping' ? null : API.tomTat() })
  } catch (er) {
    self.postMessage({ id, loi: String((er && er.message) || er) })
  }
}
