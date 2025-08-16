import React, { useEffect, useState } from 'react'
import Navbar from './components/Navbar.jsx'
import Login from './components/Login.jsx'
import Vault from './components/Vault.jsx'
import Uploader from './components/Uploader.jsx'
import SMS from './components/SMS.jsx'
import Query from './components/Query.jsx'
import Summary from './components/Summary.jsx'
import ReceiptList from './components/ReceiptList.jsx'
import { useAuth } from './hooks/useAuth.jsx'
import { ensureDB } from './db.js'

export default function App(){
  const { user, token } = useAuth()
  const [unlocked, setUnlocked] = useState(false)

  useEffect(()=>{ ensureDB() },[])

  return (
    <>
      <Navbar unlocked={unlocked} setUnlocked={setUnlocked} />
      <main>
        {!user && <section><Login/></section>}
        {user && (
          <>
            {!unlocked && <section><Vault onUnlock={()=>setUnlocked(true)}/></section>}
            {unlocked && (
              <>
                <section><Uploader/></section>
                <section><SMS/></section>
                <section><Query/></section>
                <section><Summary/></section>
                <section><ReceiptList/></section>
              </>
            )}
          </>
        )}
        <footer>
          <small>Offline-ready • Multilingual OCR • NLP queries • © You</small>
        </footer>
      </main>
      </>
      )
}
