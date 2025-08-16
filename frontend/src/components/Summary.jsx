import React, { useEffect, useState } from 'react'
import { getSummary, getAllReceipts } from '../api.js'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import { Pie } from 'react-chartjs-2'
import { makeCSV, download, makePDF, speakSummary } from '../utils.js'

ChartJS.register(ArcElement, Tooltip, Legend)

export default function Summary(){
  const [catData, setCatData] = useState({})
  const [loading, setLoading] = useState(false)

  useEffect(()=>{
    (async ()=>{
      setLoading(true)
      const s = await getSummary()
      setCatData(s.byCategory || {})
      setLoading(false)
    })()
  },[])

  const exportCSV = async ()=>{
    const rows = await getAllReceipts()
    const csv = makeCSV(rows)
    download('receipts.csv', csv, 'text/csv')
  }
  const exportPDF = async ()=>{
    const rows = await getAllReceipts()
    const pdfBlob = await makePDF(rows, catData)
    const url = URL.createObjectURL(pdfBlob)
    const a = document.createElement('a')
    a.href = url; a.download = 'summary.pdf'; a.click()
    URL.revokeObjectURL(url)
  }
  const voice = ()=>{
    speakSummary(catData)
  }

  const data = {
    labels: Object.keys(catData),
    datasets: [{ data: Object.values(catData) }]
  }

  return (
    <>
      <h2>Summary</h2>
      {loading ? <div>Loading...</div> : <Pie data={data} />}
      <div className="row">
        <button onClick={voice}>🔊 Voice Summary</button>
        <button onClick={exportCSV}>Export CSV</button>
        <button onClick={exportPDF}>Export PDF</button>
      </div>
      </>
      )
}
