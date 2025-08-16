import React, { useState } from 'react'
import { analyzeSMS } from '../api.js'

export default function SMS(){
  const [text, setText] = useState('')
  const [out, setOut] = useState('')

  const run = async ()=>{
    const res = await analyzeSMS(text)
    setOut(JSON.stringify(res, null, 2))
  }

  return (
    <>
      <h2>Bank SMS / UPI Text</h2>
      <textarea value={text} onChange={e=>setText(e.target.value)} placeholder="Paste bank SMS text here"></textarea>
      <button onClick={run}>Analyze SMS</button>
      <pre>{out}</pre>
      </>
      )
}