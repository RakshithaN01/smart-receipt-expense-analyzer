import React, { useState } from 'react'
import { askQuery } from '../api.js'

export default function Query(){
  const [q, setQ] = useState('How much did I spend on food last month?')
  const [out, setOut] = useState('')

  const run = async ()=>{
    const res = await askQuery(q)
    setOut(JSON.stringify(res, null, 2))
  }

  return (
    <>
      <h2>NLP Query</h2>
      <input value={q} onChange={e=>setQ(e.target.value)} />
      <button onClick={run}>Run</button>
      <pre>{out}</pre>
      </>
      )
}