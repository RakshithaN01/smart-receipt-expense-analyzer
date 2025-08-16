import React, { useEffect, useState } from 'react'
import { getReceipts, removeReceipt } from '../api.js'

export default function ReceiptList(){
  const [rows, setRows] = useState([])

  const load = async ()=> setRows(await getReceipts())
  useEffect(()=>{ load() },[])

  const del = async (id)=>{
    await removeReceipt(id)
    await load()
  }

  return (
    <>
      <h2>Receipts</h2>
      <table>
        <thead><tr><th>Vendor</th><th>Date</th><th>Category</th><th>Amount</th><th></th></tr></thead>
        <tbody>
          {rows.map(r=>(
            <tr key={r.id}>
              <td>{r.vendor}</td>
              <td>{r.date}</td>
              <td>{r.category}</td>
              <td>{r.amount}</td>
              <td><button onClick={()=>del(r.id)}>Delete</button></td>
            </tr>
          ))}
          {!rows.length && <tr><td colSpan="5">No receipts yet.</td></tr>}
        </tbody>
      </table>
      </>
      )
}
