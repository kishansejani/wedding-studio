// થીમ પર click કરો એટલે ખૂલે: રંગ, font, જગ્યા, ભગવાન, background, animation બધું બદલાય
import { useEffect, useRef, useState } from 'react'
import { FONTS, themeOf, themePages, variant } from './data'
import { ART_THEMES, PALETTE_NAMES } from './art'
import { W, H, preparePage, drawFrame, drawStatic, TRANSITIONS, TEXT_FX, PARTICLES, FADE } from './render'
import { Modal, Select, Thumb } from './ui'

export default function ThemeStudio({ p, update, page, onClose, onUpload }) {
  const canvas = useRef(null)
  const [play, setPlay] = useState(0)
  const theme = themeOf(p)
  const v = variant(p, page)
  const st = p.style || {}
  const style = patch => update(d => { d.style = { ...d.style, ...patch } })
  const pal = theme.art ? { ...ART_THEMES[p.themeId].palette, ...st.palette } : null

  useEffect(() => {
    let off = false, raf
    preparePage(p, page).then(pp => {
      if (off || !canvas.current) return
      const ctx = canvas.current.getContext('2d')
      if (!play) return drawStatic(ctx, pp)
      const start = performance.now()
      const tick = () => {
        const t = (performance.now() - start) / 1000
        // એ જ પેજ બે વાર: પેજ બદલવાની animation પણ દેખાય
        drawFrame(ctx, [pp, pp], t, p.anim)
        if (t < p.anim.seconds * 2 - FADE) raf = requestAnimationFrame(tick)
        else setPlay(0)
      }
      tick()
    })
    return () => { off = true; cancelAnimationFrame(raf) }
  }, [p, page, play])

  const color = (label, value, onChange) => <label key={label}>{label}<input type="color" value={value} onChange={e => onChange(e.target.value)} /></label>
  const slider = (label, key, min, max) => (
    <label>{label}<input type="range" min={min} max={max} step="10" value={st[key] || 0} onChange={e => style({ [key]: Number(e.target.value) })} /></label>)
  const anim = (label, key, options) => <label>{label}<Select value={p.anim[key]} onChange={x => update(d => { d.anim[key] = x })} options={options} /></label>
  const check = (label, key) => (
    <label className="check"><input type="checkbox" checked={p.anim[key] !== false} onChange={e => update(d => { d.anim[key] = e.target.checked })} />{label}</label>)

  return (
    <Modal wide onClose={onClose}>
      <h2>{theme.label}: પોતાની રીતે બદલો</h2>
      <div className="studio">
        <div>
          <canvas ref={canvas} width={W} height={H} />
          <button className="plus" style={{ width: '100%' }} onClick={() => setPlay(x => x + 1)}>▶ Animation જુઓ</button>
        </div>
        <div className="controls">
          <div className="group">
            <b>લખાણ ના રંગ અને font</b>
            <div className="colors">
              {color('મથાળું', v.head, x => style({ head: x }))}
              {color('નામ', v.name, x => style({ name: x }))}
              {color('લખાણ', v.ink, x => style({ ink: x }))}
            </div>
            <label>મથાળા નો font<Select value={p.fonts.title} onChange={x => update(d => { d.fonts.title = x })} options={FONTS.map(f => [f, f])} /></label>
            <label>લખાણ નો font<Select value={p.fonts.body} onChange={x => update(d => { d.fonts.body = x })} options={FONTS.map(f => [f, f])} /></label>
          </div>
          {pal && <div className="group">
            <b>Design ના રંગ</b>
            <div className="colors">{PALETTE_NAMES.map(([k, l]) => color(l, pal[k], x => style({ palette: { ...st.palette, [k]: x } })))}</div>
          </div>}
          {theme.parts && <div className="group">
            <b>રાજમહેલ ના ભાગ (પોતાના PNG મૂકો)</b>
            <p className="hint">પારદર્શક PNG મૂકશો તો દોરેલા ભાગ ની જગ્યાએ આવશે અને એ જ animation થશે. ફક્ત પોતાના કે વાપરવાની છૂટ વાળા ચિત્ર વાપરો.</p>
            {[['couple', 'વર-કન્યા / રાધા-કૃષ્ણ નું ચિત્ર'], ['sky', 'પાછળ નું આકાશ'], ['top', 'ઉપર ની કમાન'], ['bottom', 'નીચે નો મહેલ'], ['left', 'ડાબી બાજુ નું ઝાડ'], ['right', 'જમણી બાજુ નું ઝાડ']].map(([slot, label]) => {
              const put = id => style(slot === 'couple' ? { couple: id } : { parts: { ...st.parts, [slot]: id } })
              const has = slot === 'couple' ? st.couple : st.parts?.[slot]
              return (
                <div className="item" key={slot}>
                  <label className="btn" style={{ flex: 1 }}>{has ? '✓ ' : ''}{label}<input type="file" accept="image/*" hidden onChange={e => { onUpload(e.target.files[0], put); e.target.value = '' }} /></label>
                  {has && <button title="કાઢો" onClick={() => put(undefined)}>×</button>}
                </div>)
            })}
          </div>}
          <div className="group">
            <b>આ પેજ ની design</b>
            <div className="thumbs">
              {themePages(p).map((t, i) => (
                <button key={i} onClick={() => update(d => { d.pages.find(x => x.id === page.id).variant = i; if (d.custom[page.id]) delete d.custom[page.id].bg })}><Thumb page={t} /></button>))}
            </div>
            <label className="btn">આ પેજ માટે પોતાની image<input type="file" accept="image/*" hidden onChange={e => { onUpload(e.target.files[0], id => update(d => { d.custom[page.id] = { ...d.custom[page.id], bg: id } })); e.target.value = '' }} /></label>
          </div>
          <div className="group">
            <b>લખાણ ની જગ્યા</b>
            {slider('ઉપર થી', 'top', -200, 600)}
            {slider('નીચે થી', 'bottom', -200, 600)}
            {slider('બાજુ થી', 'side', -80, 200)}
          </div>
          <div className="group">
            <b>ગણેશ / ભગવાન</b>
            <label className="check"><input type="checkbox" checked={!st.hideGanesh} onChange={e => style({ hideGanesh: !e.target.checked })} />ઉપર ચિત્ર બતાવો</label>
            <label className="btn">પોતાના ભગવાન નું ચિત્ર<input type="file" accept="image/*" hidden onChange={e => { onUpload(e.target.files[0], id => style({ ganeshAsset: id })); e.target.value = '' }} /></label>
            {st.ganeshAsset && <button onClick={() => style({ ganeshAsset: undefined })}>ગણેશજી પાછા લાવો</button>}
          </div>
          <div className="group">
            <b>Animation</b>
            {anim('પેજ બદલવાની રીત', 'transition', TRANSITIONS)}
            {anim('લખાણ ની animation', 'text', TEXT_FX)}
            {anim('ઉડતી વસ્તુ', 'particles', PARTICLES)}
            {check('શરૂઆત માં 3D દરવાજા ખુલે', 'intro')}
            {check('Cinematic પ્રકાશ', 'cinema')}
            {check('નામ પર સોનેરી ચમક', 'shine')}
          </div>
          <button onClick={() => update(d => { d.style = {} })}>થીમ ના રંગ અને જગ્યા મૂળ જેવા કરો</button>
        </div>
      </div>
    </Modal>
  )
}
