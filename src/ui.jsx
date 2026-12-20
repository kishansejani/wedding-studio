// નાના UI ભાગ
import { useEffect, useState } from 'react'
import { getAsset } from './store'

export const Select = ({ value, onChange, options }) => (
  <select value={value} onChange={e => onChange(e.target.value)}>
    {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
  </select>
)

// × વાળું popup (Escape થી પણ બંધ)
export function Modal({ onClose, wide, children }) {
  useEffect(() => {
    const on = e => e.key === 'Escape' && onClose()
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [onClose])
  return (
    <div className="modal" onPointerDown={e => e.target === e.currentTarget && onClose()}>
      <div className={wide ? 'wide' : ''} role="dialog">
        <button className="close" aria-label="બંધ કરો" title="બંધ કરો" onClick={onClose}>×</button>
        {children}
      </div>
    </div>
  )
}

function AssetImg({ id }) {
  const [url, setUrl] = useState('')
  useEffect(() => { let off = false; getAsset(id).then(a => !off && setUrl(a?.url || '')); return () => { off = true } }, [id])
  return url ? <img src={url} alt="" /> : null
}

export const Thumb = ({ page }) => (
  <span className="thumb">
    {page.asset ? <AssetImg id={page.bg} /> : (page.layers || [page.bg]).map((src, i) => <img key={i} src={src} alt="" />)}
  </span>
)
