// સગા-વ્હાલા ના નામ વાળી અલગ અલગ PDF
import { useState } from 'react'
import { pdfBuilder } from './pdfname'
import { download, safeName } from './exporters'
import { Modal } from './ui'
import { shareLink } from './share'

const clean = list => list.map(s => String(s ?? '').trim()).filter(s => s && !/^(નામ|name|sr\.?|no\.?|ક્રમ|\d+)$/i.test(s))

export default function Bulk({ project, onClose }) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState('')
  const [msg, setMsg] = useState('')
  const names = clean(text.split('\n'))

  const add = more => setText(t => [t.trim(), ...more].filter(Boolean).join('\n'))

  const fromFile = async file => {
    if (!file) return
    setMsg('')
    try {
      if (/\.xlsx$/i.test(file.name)) {
        const mod = await import('read-excel-file/browser')
        const result = await mod.default(file)
        const rows = Array.isArray(result[0]) ? result : result[0]?.data || []
        // સૌથી વધુ લખાણ વાળી column નામ ની ગણાય
        const cols = Math.max(0, ...rows.map(r => r.length))
        const score = c => rows.filter(r => typeof r[c] === 'string' && r[c].trim().length > 2).length
        const best = [...Array(cols).keys()].sort((a, b) => score(b) - score(a))[0]
        add(clean(rows.map(r => r[best])))
      } else if (/\.(csv|txt)$/i.test(file.name)) {
        add(clean((await file.text()).split(/\r?\n/).map(l => l.split(',')[0].replace(/"/g, ''))))
      } else if (file.type.startsWith('image/')) {
        setBusy('Photo માંથી નામ વંચાય છે... (પહેલી વાર internet જોઈએ)')
        const { createWorker } = await import('tesseract.js')
        const worker = await createWorker('guj+eng')
        const { data } = await worker.recognize(file)
        await worker.terminate()
        add(clean(data.text.split('\n').map(l => l.replace(/^[\s\d૦-૯.)\-|]+/, ''))))
        setMsg('Photo માંથી વાંચેલા નામ માં ભૂલ હોઈ શકે. PDF બનાવતા પહેલા દરેક નામ તપાસો.')
      } else setMsg('.xlsx, .csv, .txt કે photo પસંદ કરો')
    } catch (e) { setMsg('File વંચાઈ નહીં: ' + e.message) }
    setBusy('')
  }

  const all = async () => {
    setMsg('')
    try {
      setBusy('તૈયારી...')
      const make = await pdfBuilder(project)
      // એક જ નામ હોય તો સીધી PDF, ZIP નહીં
      if (names.length === 1) {
        download(await make(names[0]), `${safeName(names[0])}.pdf`)
        setMsg('PDF તૈયાર')
        setBusy('')
        return
      }
      const { default: JSZip } = await import('jszip')
      const zip = new JSZip()
      for (let i = 0; i < names.length; i++) {
        setBusy(`${i + 1} / ${names.length} બને છે`)
        zip.file(`${String(i + 1).padStart(3, '0')} ${safeName(names[i])}.pdf`, await make(names[i]))
      }
      setBusy('ZIP બને છે...')
      download(await zip.generateAsync({ type: 'blob' }), `${safeName(project.name)}-સગા.zip`)
      setMsg(`${names.length} PDF ની ZIP તૈયાર`)
    } catch (e) { setMsg(e.message) }
    setBusy('')
  }

  const one = async name => {
    setBusy(`${name} ની PDF બને છે...`)
    setMsg('')
    try {
      const file = new File([await (await pdfBuilder(project))(name)], `${safeName(name)}.pdf`, { type: 'application/pdf' })
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], text: `${name}, અમારા શુભ પ્રસંગે પધારશો.` })
      else { download(file, file.name); setMsg('PDF download થઈ. WhatsApp Web માં attach કરો.') }
    } catch (e) { if (e.name !== 'AbortError') setMsg(e.message) }
    setBusy('')
  }

  const whatsappLink = async name => {
    const link = `${await shareLink(project)}&to=${encodeURIComponent(name)}`
    window.open(`https://wa.me/?text=${encodeURIComponent(`${name},\nઅમારા શુભ લગ્ન પ્રસંગે પધારવા ભાવભર્યું આમંત્રણ.\n${link}`)}`, '_blank')
  }

  return (
    <Modal onClose={() => !busy && onClose()}>
        <h2>સગા ના નામ વાળી કંકોત્રી</h2>
        <p>એક લીટી માં એક નામ લખો, અથવા Excel / CSV / યાદી નો photo પસંદ કરો. નામ મુખ પૃષ્ઠ પર "પ્રતિ, ..." તરીકે આવશે.</p>
        <label className="btn">Excel / CSV / Photo<input type="file" accept=".xlsx,.csv,.txt,image/*" hidden onChange={e => { fromFile(e.target.files[0]); e.target.value = '' }} /></label>
        <textarea rows={8} value={text} onChange={e => setText(e.target.value)} placeholder={'શ્રી રમેશભાઈ પટેલ\nશ્રી સુરેશભાઈ પટેલ'} />
        <button disabled={!names.length || !!busy} onClick={all}>{names.length === 1 ? 'PDF બનાવો' : `બધી ${names.length} PDF બનાવો (ZIP)`}</button>
        {busy && <p className="busy">{busy}</p>}
        {msg && <p className="msg">{msg}</p>}
        <ul>
          {names.slice(0, 500).map((n, i) => (
            <li key={i}><span>{n}</span>
              <button disabled={!!busy} onClick={() => one(n)}>PDF મોકલો</button>
              <button onClick={() => whatsappLink(n)}>Link WhatsApp</button>
            </li>))}
        </ul>
    </Modal>
  )
}
