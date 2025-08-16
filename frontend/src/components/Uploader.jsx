import React, { useRef, useState } from 'react'
import Tesseract from 'tesseract.js'
import { saveReceipt } from '../api.js'
import { categorizeFromText, isoToday } from '../utils.js'

export default function Uploader(){
  const fileRef = useRef()
  const [status, setStatus] = useState('')

  const handleUpload = async ()=>{
    const f = fileRef.current.files?.[0]
    if(!f){ setStatus('Select an image'); return }
    setStatus('Preprocessing...')
    // client-side cleanup is minimal; real OpenCV could be added later

    setStatus('OCR running (English + Hindi/Tamil/Kannada if detected)...')
    const { data } = await Tesseract.recognize(f, 'eng+hin+tam+kan', { logger: m => {/* you can log m.progress */} })
    const text = data.text || ''
    setStatus('Parsing...')
    const { vendor, amount, date, category } = categorizeFromText(text)

    const payload = {
      vendor: vendor || 'Unknown',
      amount: amount || 0,
      date: date || isoToday(),
      category: category || 'Uncategorized',
      currency: 'INR',
      raw_text: text,
      source: 'ocr'
    }
    const res = await saveReceipt(payload)
    if (res.duplicate) setStatus('Duplicate skipped (matched SMS/UPI or previous).')
    else setStatus('Saved 🎉')
    fileRef.current.value = ''
    setTimeout(()=>setStatus(''), 3000)
  }

  return (
    <>
      <h2>Upload Receipt</h2>
      <input type="file" ref={fileRef} accept="image/*" />
      <button onClick={handleUpload}>Upload & Scan</button>
      <p>{status}</p>
      </>
      )
}
