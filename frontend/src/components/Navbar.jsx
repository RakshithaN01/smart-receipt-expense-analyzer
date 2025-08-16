import React from 'react'
import { useAuth } from '../hooks/useAuth.jsx'

export default function Navbar({unlocked, setUnlocked}){
  const { user, logout } = useAuth()
  return (
    <header>
      <h1>Smart Receipt & Expense Analyzer</h1>
      <div style={{display:'flex', gap:8}}>
        {user && (
          <>
            <button onClick={()=>setUnlocked(u=>!u)} title="Vault Lock">{unlocked ? '🔓' : '🔒'}</button>
            <span className="badge">{user.name}</span>
            <button onClick={logout}>Logout</button>
          </>
        )}
      </div>
   </header>
   )
}