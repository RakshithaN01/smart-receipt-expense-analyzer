import React, { useEffect, useState } from 'react'

export default function Vault({onUnlock}){
  const [pin, setPin] = useState('')
  const [hasPin, setHasPin] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(()=>{
    const saved = localStorage.getItem('vault_pin_hash')
    setHasPin(!!saved)
  },[])

  const sha256 = async (s)=>{
    const enc = new TextEncoder().encode(s)
    const hashBuffer = await crypto.subtle.digest('SHA-256', enc)
    return Array.from(new Uint8Array(hashBuffer)).map(b=>b.toString(16).padStart(2,'0')).join('')
  }

  const setNewPin = async ()=>{
    if (!pin) return setMsg('Enter a PIN first')
    localStorage.setItem('vault_pin_hash', await sha256(pin))
    setMsg('PIN set. Use Unlock.')
    setHasPin(true)
  }

  const unlock = async ()=>{
    const saved = localStorage.getItem('vault_pin_hash')
    if (!saved) return setMsg('No PIN set')
    const ok = (await sha256(pin)) === saved
    if (ok){ setMsg('Unlocked'); onUnlock() } else setMsg('Wrong PIN')
  }

  const tryBiometric = async ()=>{
    try{
      if (!window.PublicKeyCredential) return setMsg('Biometrics not supported')
      const cred = await navigator.credentials.create({
        publicKey: {
          challenge: new Uint8Array([1,2,3,4]),
          rp: { name: "Receipt Vault" },
          user: { id:new Uint8Array([1,2,3,4]), name:"you@example.com", displayName:"You" },
          pubKeyCredParams: [{type:"public-key", alg:-7}],
          authenticatorSelection: { userVerification: "preferred" },
          timeout: 60000
        }
      })
      if (cred) { setMsg('Biometric OK'); onUnlock() }
    }catch(e){ setMsg('Biometric failed / not available') }
  }

  return (
    <>
      <h2>Vault Lock</h2>
      <p>Enable PIN lock (fallback) or use device biometrics via WebAuthn if available.</p>
      <input value={pin} onChange={e=>setPin(e.target.value)} type="password" placeholder="Set/Enter PIN" />
      <div className="row">
        <button onClick={setNewPin}>Set PIN</button>
        <button onClick={unlock}>Unlock</button>
        <button onClick={tryBiometric}>Try Biometric</button>
      </div>
      {msg && <div className="badge">{msg}</div>}
      </>
      )
}
