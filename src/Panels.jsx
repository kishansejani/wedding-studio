// Image library, font પસંદગી અને theme save
import { useEffect, useState } from 'react'
import { FONTS, registerTheme, themeFrom } from './data'
import { CATEGORIES, addFont, addImages, listImages } from './library'
import { saveAsset } from './store'
import { Select } from './ui'

export function Images({ onPlace, onGod, onError }) {
  const [list, setList] = useState([])
  const [cat, setCat] = useState('ganpati')
  const [chosen, setChosen] = useState(null)
  const refresh = () => listImages().then(all => setList(all.sort((a, b) => b.added - a.added)))
  useEffect(() => { refresh() }, [])

  const upload = async files => {
    try { await addImages(files, cat); await refresh() } catch (e) { onError('Upload ન થયું: ' + e.message) }
  }
  // library માંથી જ નીકળે; જે કંકોત્રી માં મૂકેલી છે ત્યાં રહે
  const hide = async a => { await saveAsset({ ...a, kind: 'file' }); setChosen(null); refresh() }
  const shown = list.filter(a => a.category === cat)
  const item = shown.find(a => a.id === chosen)

  return (
    <>
      <label>કઈ જાત ની image<Select value={cat} onChange={x => { setCat(x); setChosen(null) }} options={CATEGORIES.map(([k, l]) => [k, `${l} (${list.filter(a => a.category === k).length})`])} /></label>
      <label className="btn plus">+ Image upload કરો (એક કે ઘણી)<input type="file" accept="image/*" multiple hidden onChange={e => { upload([...e.target.files]); e.target.value = '' }} /></label>
      <p className="hint">Image પર click કરો, પછી ક્યાં મૂકવી તે પસંદ કરો. પારદર્શક PNG સૌથી સારી લાગે. ફક્ત પોતાની કે વાપરવાની છૂટ વાળી image વાપરો.</p>
      <div className="stickers">
        {shown.map(a => <button key={a.id} className={chosen === a.id ? 'on' : ''} title={a.name} onClick={() => setChosen(a.id)}><img src={a.url} alt={a.name} /></button>)}
      </div>
      {item && <div className="group">
        <b>{item.name}</b>
        <button onClick={() => onPlace(item, false)}>આ પેજ પર મૂકો</button>
        <button onClick={() => onPlace(item, true)}>બધા પેજ પર મૂકો</button>
        {['ganpati', 'mataji'].includes(item.category) && <button onClick={() => onGod(item.id)}>દરેક પેજ ઉપર ભગવાન તરીકે</button>}
        <button onClick={() => hide(item)}>Library માંથી કાઢો</button>
      </div>}
    </>
  )
}

function FontPick({ label, value, onChange }) {
  return (
    <details className="fontpick">
      <summary>{label}<span style={{ fontFamily: `"${value}"` }}>{value}</span></summary>
      <div>
        {FONTS.map(f => (
          <button key={f} className={f === value ? 'on' : ''} style={{ fontFamily: `"${f}"` }} onClick={e => { onChange(f); e.currentTarget.closest('details').open = false }}>
            શુભ વિવાહ <small>{f}</small>
          </button>))}
      </div>
    </details>
  )
}

const ROLES = [['title', 'મથાળું (heading)'], ['name', 'વર-કન્યા ના નામ'], ['sub', 'પેટા મથાળું (sub heading)'], ['body', 'સાદું લખાણ']]

export function FontPanel({ p, update, onError }) {
  const fallback = { name: p.fonts.title, sub: p.fonts.body }
  const upload = async file => {
    if (!file) return
    try {
      const family = await addFont(file)
      update(d => { d.fonts.title = family })
    } catch (e) { onError('Font ખૂલ્યો નહીં: ' + e.message) }
  }
  return (
    <div className="group">
      <b>Font style અને સાઈઝ</b>
      {ROLES.map(([key, label]) => (
        <div key={key} className="fontrow">
          <FontPick label={label} value={p.fonts[key] || fallback[key]} onChange={f => update(d => { d.fonts[key] = f })} />
          <label>સાઈઝ {p.sizes?.[key] || 100}%<input type="range" min="60" max="160" step="5" value={p.sizes?.[key] || 100} onChange={e => update(d => { d.sizes = { ...d.sizes, [key]: Number(e.target.value) } })} /></label>
        </div>))}
      <label className="btn">+ પોતાનો font upload (.ttf / .otf)<input type="file" accept=".ttf,.otf,.woff,.woff2" hidden onChange={e => { upload(e.target.files[0]); e.target.value = '' }} /></label>
    </div>
  )
}

export function SaveTheme({ p, onSaved, onError }) {
  const [name, setName] = useState('')
  const [done, setDone] = useState('')
  const save = async () => {
    try {
      const theme = themeFrom(p, name.trim())
      await saveAsset(theme)
      registerTheme(theme)
      onSaved(theme.id)
      setDone(`"${theme.label}" થીમ સચવાઈ ગઈ`)
      setName('')
    } catch (e) { onError('થીમ save ન થઈ: ' + e.message) }
  }
  return (
    <div className="group">
      <b>આ design ને મારી થીમ તરીકે save કરો</b>
      <input value={name} placeholder="થીમ નું નામ" onChange={e => { setName(e.target.value); setDone('') }} />
      <button className="plus" disabled={!name.trim()} onClick={save}>થીમ save કરો</button>
      <p className="hint">{done || 'મૂકેલી images, રંગ, font, જગ્યા અને animation સચવાશે. નામ-તારીખ જેવી વિગત નહીં.'}</p>
    </div>
  )
}
