// Scroll વાળી web કંકોત્રી: cover ખૂલે, save the date, countdown, પ્રસંગો, map, RSVP
import { useEffect, useRef, useState } from 'react'
import { newProject, variant, registerTheme } from './data'
import { preparePage } from './render'
import { pageImage, makeAudio } from './exporters'
import { saveAsset } from './store'
import { readLink } from './share'

const gu = n => String(n).replace(/\d/g, d => '૦૧૨૩૪૫૬૭૮૯'[d])
const MONTHS = ['જાન્યુઆરી', 'ફેબ્રુઆરી', 'માર્ચ', 'એપ્રિલ', 'મે', 'જૂન', 'જુલાઈ', 'ઓગસ્ટ', 'સપ્ટેમ્બર', 'ઓક્ટોબર', 'નવેમ્બર', 'ડિસેમ્બર']

function Reveal({ children, className = '' }) {
  const ref = useRef(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setOn(true), { threshold: .12 })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return <section ref={ref} className={`reveal ${className} ${on ? 'in' : ''}`}>{children}</section>
}

function Countdown({ to }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  const left = Math.max(0, new Date(to).getTime() - now) / 1000
  const parts = [['દિવસ', left / 86400], ['કલાક', (left / 3600) % 24], ['મિનિટ', (left / 60) % 60], ['સેકન્ડ', left % 60]]
  return <div className="count">{parts.map(([l, v]) => <div key={l}><b>{gu(Math.floor(v))}</b>{l}</div>)}</div>
}

function Calendar({ date }) {
  const d = new Date(date)
  if (isNaN(d)) return null
  const first = new Date(d.getFullYear(), d.getMonth(), 1).getDay()
  const days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
  return (
    <div className="cal">
      <h3>{MONTHS[d.getMonth()]} {gu(d.getFullYear())}</h3>
      {['રવિ', 'સોમ', 'મંગળ', 'બુધ', 'ગુરુ', 'શુક્ર', 'શનિ'].map(x => <i key={x}>{x}</i>)}
      {Array.from({ length: first }, (_, i) => <span key={'e' + i} />)}
      {Array.from({ length: days }, (_, i) => <span key={i} className={i + 1 === d.getDate() ? 'big' : ''}>{gu(i + 1)}</span>)}
    </div>
  )
}

async function loadProject(hash) {
  const params = new URLSearchParams(hash.slice(1))
  const guest = params.get('to') || ''
  if (params.get('v')) return { project: { ...newProject(), ...await readLink(params.get('v')) }, guest }
  const slug = params.get('k').replace(/[^\w-]/g, '')
  const res = await fetch(`/kankotri/${slug}.json`)
  if (!res.ok) throw new Error('not found')
  const { project, assets } = await res.json()
  for (const a of assets || []) { await saveAsset(a); if (a.kind === 'theme') registerTheme(a) }
  return { project, guest }
}

export default function WebView({ hash }) {
  const [state, setState] = useState(null)
  const [images, setImages] = useState([])
  const [error, setError] = useState('')
  const [open, setOpen] = useState(false)
  const [gone, setGone] = useState(false)
  const [rsvp, setRsvp] = useState({ name: '', count: 2, coming: 'હા, આવીશું' })
  const audio = useRef(null)

  useEffect(() => {
    let off = false
    ;(async () => {
      const s = await loadProject(hash)
      if (off) return
      setState(s)
      setRsvp(r => ({ ...r, name: s.guest }))
      const out = []
      for (const page of s.project.pages.filter(p => !p.hidden)) {
        out.push(pageImage(await preparePage(s.project, page, s.guest), .75, .85))
        if (off) return
        setImages([...out])
      }
    })().catch(() => !off && setError('આ કંકોત્રી ની link ખૂલી નહીં. મોકલનાર પાસે ફરી link મંગાવો.'))
    return () => { off = true; audio.current?.close() }
  }, [hash])

  if (error) return <div className="loading">{error}</div>
  if (!state) return <div className="loading">કંકોત્રી ખૂલે છે...</div>
  const { project: p, guest } = state
  const d = p.data
  const theme = variant(p, p.pages[0])
  // થીમ ના layer પાછળ દેખાય
  const backdrop = theme.layers ? theme.layers.slice().reverse().map(u => `url("${u}")`).join(',') : theme.asset ? undefined : `url("${theme.bg}")`

  const start = async () => {
    setOpen(true)
    setTimeout(() => setGone(true), 1500)
    if (p.music.mode === 'none') return
    try {
      const ac = new AudioContext()
      audio.current = ac
      const src = ac.createBufferSource()
      src.buffer = await makeAudio(p, 60)
      src.loop = true
      src.connect(ac.destination)
      src.start()
    } catch { /* સંગીત ન વાગે તો કંકોત્રી તો દેખાય જ */ }
  }
  const toggle = () => audio.current && (audio.current.state === 'running' ? audio.current.suspend() : audio.current.resume())
  const events = [d.events1, d.events2].join('\n').split('\n').map(r => r.split('|').map(x => x.trim())).filter(r => r[0])
  const phone = d.contact.replace(/\D/g, '')
  const reply = `${rsvp.name || 'મહેમાન'}: ${rsvp.coming}${rsvp.coming.startsWith('હા') ? ` (${rsvp.count} વ્યક્તિ)` : ''} - ${d.groom} સંગ ${d.bride}`

  return (
    <div className="web" style={{ backgroundImage: backdrop, fontFamily: `"${p.fonts.body}", serif` }}>
      {!gone && (
        <div className={open ? 'gate out' : 'gate'} onClick={open ? undefined : start}>
          <div className="gateSide l" /><div className="gateSide r" />
          <div className="seal">
            <img src={`/themes/ganesh-gold.svg`} alt="" />
            {guest && <p>{guest}</p>}
            <h1 style={{ fontFamily: `"${p.fonts.title}"` }}>{d.groom} સંગ {d.bride}</h1>
            <button>કંકોત્રી ખોલો</button>
          </div>
        </div>)}

      {open && <>
        <div className="petals">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ left: `${(i * 57) % 100}%`, animationDelay: `${-i * 1.3}s`, animationDuration: `${9 + (i % 5) * 2}s` }} />)}</div>
        <button className="music" onClick={toggle}>♪</button>
        {images[0] && <Reveal><img className="pageimg" src={images[0]} alt="મુખ પૃષ્ઠ" /></Reveal>}

        <Reveal className="card">
          <h2>Save the Date</h2>
          <p>{d.dateLine}</p>
          <Calendar date={d.weddingDate} />
          <Countdown to={d.weddingDate} />
        </Reveal>

        <Reveal className="card">
          <h2>પ્રસંગો</h2>
          <ol className="timeline">{events.map((e, i) => <li key={i}><b>{e[0]}</b><br />{e.slice(1).join(' • ')}</li>)}</ol>
        </Reveal>

        {images.slice(1).map((src, i) => <Reveal key={i}><img className="pageimg" src={src} alt={`પેજ ${i + 2}`} /></Reveal>)}

        <Reveal className="card">
          <h2>સ્થળ</h2>
          <p>{d.venue}</p>
          <iframe title="map" loading="lazy" src={`https://maps.google.com/maps?q=${encodeURIComponent(d.mapQuery || d.venue)}&output=embed`} />
          <a className="cta" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.mapQuery || d.venue)}`}>રસ્તો જુઓ</a>
        </Reveal>

        <Reveal className="card">
          <h2>આપ પધારશો ને?</h2>
          <input placeholder="આપનું નામ" value={rsvp.name} onChange={e => setRsvp({ ...rsvp, name: e.target.value })} />
          <select value={rsvp.coming} onChange={e => setRsvp({ ...rsvp, coming: e.target.value })}><option>હા, આવીશું</option><option>માફ કરશો, નહીં આવી શકીએ</option></select>
          <input type="number" min="1" max="30" value={rsvp.count} onChange={e => setRsvp({ ...rsvp, count: e.target.value })} />
          <a className="cta" target="_blank" rel="noreferrer" href={`https://wa.me/${phone}?text=${encodeURIComponent(reply)}`}>WhatsApp પર જવાબ મોકલો</a>
        </Reveal>

        <Reveal className="card">
          <h2 style={{ fontFamily: `"${p.fonts.title}"` }}>{d.family}</h2>
          <p>આપના આગમનની પ્રતીક્ષામાં...</p>
          <a className="cta" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(location.href)}`}>આ કંકોત્રી Forward કરો</a>
        </Reveal>
      </>}
    </div>
  )
}
