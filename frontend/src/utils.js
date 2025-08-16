import jsPDF from 'jspdf'

export const isoToday = ()=> new Date().toISOString().slice(0,10)

export function categorizeFromText(text){
  const t = (text||'').toLowerCase()

  const amountMatch = t.match(/(?:inr|rs\.?)\s*([0-9]+(?:\.[0-9]{1,2})?)/) || t.match(/([0-9]+(?:\.[0-9]{1,2})?)\s*(inr|rs\.?)/)
  const amount = amountMatch ? parseFloat(amountMatch[1]) : null

  const dateMatch = t.match(/(20\d{2}[-/]\d{2}[-/]\d{2})/) || t.match(/(\d{2}[-/]\d{2}[-/](20\d{2}))/)
  const date = dateMatch ? dateMatch[1].replace(/\//g,'-') : null

  let vendor = 'Unknown'
  const vendMatch = t.match(/(?:at|from)\s+([a-z0-9 &._-]{2,40})/)
  if (vendMatch) vendor = vendMatch[1].toUpperCase()

  let category = 'Uncategorized'
  if (/swiggy|zomato|hotel|restaurant|food|bakery/.test(t)) category='food'
  else if (/uber|ola|bus|train|flight|airlines|fuel|petrol|diesel|transport/.test(t)) category='travel'
  else if (/amazon|flipkart|store|mart|mall|bazaar|shopping/.test(t)) category='shopping'
  else if (/electric|water|gas|internet|mobile|recharge|utility|bill/.test(t)) category='utilities'
  else if (/medical|pharmacy|hospital|clinic|lab|health/.test(t)) category='health'

  return { amount, date, vendor, category }
}

export function makeCSV(rows){
  const headers = ['Vendor','Date','Category','Amount','Currency','Source']
  const lines = [headers.join(',')]
  rows.forEach(r=>{
    lines.push([r.vendor, r.date, r.category, r.amount, r.currency||'INR', r.source||'ocr']
      .map(v=>`${String(v??'').replaceAll('"','""')}`).join(','))
  })
  return lines.join('\n')
}
export function download(filename, content, type){
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = filename; a.click()
  URL.revokeObjectURL(url)
}

export async function makePDF(rows, catData){
  const doc = new jsPDF()
  doc.setFontSize(16)
  doc.text('Expense Summary', 14, 20)
  doc.setFontSize(12)
  let y = 30
  doc.text('By Category:', 14, y); y += 8
  Object.entries(catData).forEach(([k,v])=>{
    doc.text(`${k}: ${v}`, 18, y); y += 6
  })
  y += 6; doc.text('Receipts:', 14, y); y+=8
  rows.slice(0,50).forEach(r=>{
    doc.text(`${r.date}  ${r.vendor}  ${r.category}  INR ${r.amount}`, 18, y)
    y += 6; if (y > 280){ doc.addPage(); y = 20 }
  })
  return doc.output('blob')
}

export function speakSummary(catData){
  const synth = window.speechSynthesis
  if (!synth) return
  const parts = Object.entries(catData).map(([k,v])=>`${k}: ${v} rupees`).join(', ')
  const utter = new SpeechSynthesisUtterance(`Your spending by category is: ${parts}`)
  synth.speak(utter)
}

export function hashRecord(vendor, date, amount){
  const s = `${vendor}|${date}|${amount}`
  // simple hash for client-side dedupe key
  let h = 0, i, chr
  for (i = 0; i < s.length; i++) { chr = s.charCodeAt(i); h = ((h << 5) - h) + chr; h |= 0 }
  return String(h)
}
