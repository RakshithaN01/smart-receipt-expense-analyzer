import axios from 'axios'
import { addOfflineQueue, receiptsStore } from './db.js'
import { hashRecord } from './utils.js'

export async function saveReceipt(payload){
  const withHash = { ...payload }
  withHash.hash = hashRecord(payload.vendor, payload.date, payload.amount)

  try {
    const { data } = await axios.post('/receipts', withHash)
    return data
  } catch (e) {
    // offline: queue it and store locally
    await receiptsStore.put({ ...withHash, id: Date.now()*-1 })
    await addOfflineQueue({ type:'POST', path:'/receipts', body: withHash })
    return { queued: true }
  }
}
export async function getReceipts(){
  try { const { data } = await axios.get('/receipts'); return data }
  catch {
    // offline: read from idb
    return await receiptsStore.getAll()
  }
}
export async function removeReceipt(id){
  try { await axios.delete(`/receipts/${id}`) }
  catch { /* ignore offline deletes for simplicity */ }
}
export async function getSummary(){
  try { const { data } = await axios.get('/summary'); return data }
  catch {
    // compute locally if offline
    const rows = await receiptsStore.getAll()
    const byCategory = rows.reduce((m,r)=>{ m[r.category]=(m[r.category]||0)+Number(r.amount||0); return m },{})
    return { byCategory, byMonth:{} }
  }
}
export async function analyzeSMS(text){
  try { const { data } = await axios.post('/sms', { text }); return data }
  catch {
    // local parse fallback not implemented here
    return { parsed:false, error:'Offline: cannot analyze' }
  }
}
export async function askQuery(q){
  try { const { data } = await axios.post('/query', { q }); return data }
  catch {
    return { answer: 'Offline: query unavailable' }
  }
}
export async function getAllReceipts(){ return await getReceipts() }
