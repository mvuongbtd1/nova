// NOVA – lưu bền trên máy: nhật ký trong IndexedDB (mỗi lần ghi là một giao dịch: xong hẳn hoặc không có gì),
// sao lưu mỗi ngày vào OPFS (giữ 7 bản). Bộ não = nhật ký; mở app là đọc lại nhật ký.
import { Kho } from './kho.js'

const TEN_DB = 'nova', BANG = 'nk'

function moDb() {
  return new Promise((ok, loi) => {
    const r = indexedDB.open(TEN_DB, 1)
    r.onupgradeneeded = () => r.result.createObjectStore(BANG, { keyPath: 'seq' })
    r.onsuccess = () => ok(r.result)
    r.onerror = () => loi(r.error)
  })
}
const xong = (tx) => new Promise((ok, loi) => { tx.oncomplete = ok; tx.onerror = () => loi(tx.error); tx.onabort = () => loi(tx.error) })

export async function moKho() {
  try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist() } catch (e) {}
  const db = await moDb()
  const nk = await new Promise((ok, loi) => { const r = db.transaction(BANG).objectStore(BANG).getAll(); r.onsuccess = () => ok(r.result); r.onerror = () => loi(r.error) })
  nk.sort((a, b) => a.seq - b.seq)
  const kho = Kho.tuNhatKy(nk)
  let hang = Promise.resolve()
  kho.nghe = (dong) => {
    hang = hang.then(async () => { const tx = db.transaction(BANG, 'readwrite'); const st = tx.objectStore(BANG); for (const d of dong) st.put(d); await xong(tx) })
      .catch((e) => { console.error('Lưu lỗi', e); kho.loiLuu = String(e) })
  }
  kho.choLuu = () => hang
  return { kho, db, thayNao: (moi) => thayNao(db, moi) }
}

// Thay toàn bộ bộ não (nhập tệp .nova): xóa nhật ký cũ, ghi nhật ký mới trong một giao dịch.
async function thayNao(db, khoMoi) {
  const tx = db.transaction(BANG, 'readwrite'); const st = tx.objectStore(BANG)
  st.clear(); for (const d of khoMoi.nk) st.put(d)
  await xong(tx)
}

export async function daBenVung() { try { return !!(navigator.storage && (await navigator.storage.persisted())) } catch (e) { return false } }

// Sao lưu mỗi ngày một bản vào OPFS, giữ 7 bản gần nhất.
export async function saoLuuNgay(kho) {
  try {
    if (!navigator.storage || !navigator.storage.getDirectory) return null
    const goc = await navigator.storage.getDirectory()
    const ngay = new Date().toISOString().slice(0, 10)
    const ten = `sao-luu-${ngay}.nova`
    const ds = []
    for await (const [t] of goc.entries()) if (/^sao-luu-.*\.nova$/.test(t)) ds.push(t)
    if (!ds.includes(ten)) {
      const f = await goc.getFileHandle(ten, { create: true })
      const w = await f.createWritable(); await w.write(kho.xuat()); await w.close()
      ds.push(ten)
    }
    ds.sort()
    for (const t of ds.slice(0, Math.max(0, ds.length - 7))) await goc.removeEntry(t)
    return ds.slice(-7)
  } catch (e) { return null }
}

// Trọng số tai nơ-ron: cơ sở dữ liệu riêng (không vào nhật ký bộ não; mất thì học lại vài giây).
function moDbTai() {
  return new Promise((ok, loi) => {
    const r = indexedDB.open('nova-tai', 1)
    r.onupgradeneeded = () => r.result.createObjectStore('tn')
    r.onsuccess = () => ok(r.result)
    r.onerror = () => loi(r.error)
  })
}
export async function docTai() {
  try { const db = await moDbTai(); return await new Promise((ok) => { const r = db.transaction('tn').objectStore('tn').get('mo_hinh'); r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null) }) } catch (e) { return null }
}
// Sổ mạch chuyện (mach-chuyen.js): cùng cơ sở dữ liệu riêng, không vào nhật ký bộ não.
export async function docMach() {
  try { const db = await moDbTai(); return await new Promise((ok) => { const r = db.transaction('tn').objectStore('tn').get('mach'); r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null) }) } catch (e) { return null }
}
export async function luuMach(o) {
  try { const db = await moDbTai(); const tx = db.transaction('tn', 'readwrite'); tx.objectStore('tn').put(o, 'mach'); await xong(tx); return true } catch (e) { return false }
}
// Trọng số học kiểu Hebb (truc-giac.js): lưu riêng, không ghi vào Kho.
export async function docTrongSo() {
  try { const db = await moDbTai(); return await new Promise((ok) => { const r = db.transaction('tn').objectStore('tn').get('trong_so'); r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null) }) } catch (e) { return null }
}
export async function luuTrongSo(o) {
  try { const db = await moDbTai(); const tx = db.transaction('tn', 'readwrite'); tx.objectStore('tn').put(o, 'trong_so'); await xong(tx); return true } catch (e) { return false }
}
export async function luuTai(o) {
  try { const db = await moDbTai(); const tx = db.transaction('tn', 'readwrite'); tx.objectStore('tn').put(o, 'mo_hinh'); await xong(tx); return true } catch (e) { return false }
}
