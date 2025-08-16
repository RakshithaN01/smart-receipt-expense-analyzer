import { openDB } from 'idb'

let dbPromise
export async function ensureDB(){
  dbPromise = openDB('receipt-db', 1, {
    upgrade(db){
      db.createObjectStore('receipts', { keyPath:'id', autoIncrement: true })
      db.createObjectStore('queue', { keyPath:'id', autoIncrement: true })
    }
  })
  return dbPromise
}
const getDB = async ()=> dbPromise || ensureDB()

export const receiptsStore = {
  async put(obj){ const db = await getDB(); return db.put('receipts', obj) },
  async getAll(){ const db = await getDB(); return db.getAll('receipts') }
}
export async function addOfflineQueue(item){
  const db = await getDB(); await db.add('queue', item)
}

export async function flushQueue(send){
  const db = await getDB()
  const tx = db.transaction('queue', 'readwrite')
  const all = await tx.store.getAll()
  for (const q of all){
    try{
      await send(q)
      await tx.store.delete(q.id)
    }catch(e){ /* stop at first failure */ break }
  }
 await tx.done
}
