import React, { useState } from 'react'
import { useAuth } from '../hooks/useAuth.jsx'

export default function Login(){
  const { login, register } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')

  const doRegister = async ()=>{
    setErr(''); setLoading(true)
    try{ await register(name, email, password) } 
    catch(e){ setErr(e.message||'Failed')}
    setLoading(false)
  }
  const doLogin = async ()=>{
    setErr(''); setLoading(true)
    try{ await login(email, password) } 
    catch(e){ setErr(e.message||'Failed')}
    setLoading(false)
  }

  return (
    <>
      <h2>Login / Register</h2>
      <input value={name} onChange={e=>setName(e.target.value)} placeholder="Name (for register)" />
      <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" />
      <input value={password} onChange={e=>setPassword(e.target.value)} type="password" placeholder="Password" />
      <div className="row">
        <button onClick={doRegister} disabled={loading}>Register</button>
        <button onClick={doLogin} disabled={loading}>Login</button>
      </div>
      {err && <div style={{color:'#fca5a5'}}>{err}</div>}
      </>
      )
}
