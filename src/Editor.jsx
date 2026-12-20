import { useCallback, useEffect, useRef, useState } from 'react'
import { FONTS, PAGE_KINDS, THEMES, blocksFor, newProject, uid, variant, registerTheme, showsGuest, themeOf, applyTheme } from './data'
import { W, H, preparePage, prepareAll, drawStatic, drawFrame, videoSeconds, VIDEO_STYLES, TRANSITIONS, TEXT_FX, PARTICLES } from './render'
import { deleteAsset, deleteProject, getAsset, listProjects, listThemes, readDataURL, saveAsset, saveProject } from './store'
import { download, exportImages, exportPDF, exportVideo, makeAudio, safeName } from './exporters'
import { TRACKS } from './music'
import { namedPDF } from './pdfname'
import { Select, Thumb, Modal } from './ui'
import Details from './Details'
import ThemeStudio from './ThemeStudio'
import { fullFile, shareLink } from './share'
import Bulk from './Bulk'
import { Images, FontPanel, SaveTheme } from './Panels'
import { loadFont, removeBackground } from './library'

export default function Editor() {
  const [projects, setProjects] = useState(null)
  const [p, setP] = useState(null)
  const [tab, setTab] = useState('data')
  const [pageId, setPageId] = useState(null)
  const [sel, setSel] = useState(null)
  const [busy, setBusy] = useState('')
  const [msg, setMsg] = useState('')
  const [playing, setPlaying] = useState(false)
  const [bulk, setBulk] = useState(false)
  const [studio, setStudio] = useState(false)
  const [guest, setGuest] = useState('')
  const [newTheme, setNewTheme] = useState(false)
  const [, setThemes] = useState(0)
  const [saved, setSaved] = useState('')
  const canvas = useRef(null)
  const prepared = useRef(null)
  const drag = useRef(null)
  const player = useRef(null)
  const [listening, setListening] = useState(false)

  useEffect(() => {
    // browser data જાતે ન કાઢે
    navigator.storage?.persist?.().catch(() => {})
    listThemes().then(list => { list.forEach(registerTheme); return listProjects() }).then(async all => {
      if (!all.length) { const first = newProject(); await saveProject(first); all = [first] }
      all.sort((a, b) => b.updated - a.updated)
      setProjects(all)
      setP(all[0])
    }).catch(e => setMsg('Storage ખૂલ્યું નહીં: ' + e.message))
  }, [])

  const update = useCallback(fn => setP(old => {
    const next = structuredClone(old)
    fn(next)
    next.updated = Date.now()
    return next
  }), [])

  // auto save: દરેક ફેરફાર તરત
  useEffect(() => {
    if (!p) return
    saveProject(p).then(() => setSaved('✓ સચવાઈ ગયું')).catch(e => setSaved('Save ન થયું: ' + e.message))
    setProjects(all => all.map(x => x.id === p.id ? p : x))
  }, [p])

  const page = p?.pages.find(x => x.id === pageId) || p?.pages[0]

  // પેજ નું preview
  useEffect(() => {
    if (!p || !page || playing) return
    let off = false
    preparePage(p, page, guest.trim()).then(pp => {
      if (off || !canvas.current) return
      prepared.current = pp
      const ctx = canvas.current.getContext('2d')
      drawStatic(ctx, pp)
      const it = pp.items.find(i => i.key === sel)
      if (it) { ctx.strokeStyle = '#1e88ff'; ctx.lineWidth = 4; ctx.setLineDash([14, 10]); ctx.strokeRect(it.x - 10, it.y - 6, it.w + 20, it.h + 12); ctx.setLineDash([]) }
    }).catch(e => setMsg(e.message))
    return () => { off = true }
  }, [p, page, sel, playing, guest])

  // animation preview
  useEffect(() => {
    if (!playing || !p) return
    let raf, off = false, source, audioCtx
    ;(async () => {
      const pages = await prepareAll(p, guest.trim())
      const total = videoSeconds(pages, p.anim)
      if (p.music.mode !== 'none') {
        const buffer = await makeAudio(p, total)
        if (off) return
        audioCtx = new AudioContext()
        source = audioCtx.createBufferSource()
        source.buffer = buffer
        source.connect(audioCtx.destination)
        source.start()
      }
      const start = performance.now()
      const tick = () => {
        if (off) return
        const t = (performance.now() - start) / 1000
        if (t >= total) return setPlaying(false)
        drawFrame(canvas.current.getContext('2d'), pages, t, p.anim)
        raf = requestAnimationFrame(tick)
      }
      tick()
    })().catch(e => { setMsg(e.message); setPlaying(false) })
    return () => { off = true; cancelAnimationFrame(raf); source?.stop(); audioCtx?.close() }
  }, [playing])

  if (!p) return <div className="loading">{msg || 'ખૂલે છે...'}</div>

  const custom = p.custom[page.id] || {}
  const edit = fn => update(d => { d.custom[page.id] ??= {}; fn(d.custom[page.id]) })
  const v = variant(p, page)

  const point = e => {
    const r = canvas.current.getBoundingClientRect()
    return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]
  }
  const down = e => {
    if (playing || !prepared.current) return
    const [x, y] = point(e)
    const hit = [...prepared.current.items].reverse().find(i => x >= i.x - 12 && x <= i.x + i.w + 12 && y >= i.y - 8 && y <= i.y + i.h + 8)
    setSel(hit?.key || null)
    if (!hit) return
    canvas.current.setPointerCapture(e.pointerId)
    const ex = custom.extra?.find(q => q.id === hit.key)
    const o = custom.blocks?.[hit.key]
    drag.current = { key: hit.key, extra: !!ex, x, y, ox: ex ? ex.x : o?.dx || 0, oy: ex ? ex.y : o?.dy || 0 }
  }
  const move = e => {
    const g = drag.current
    if (!g) return
    const [x, y] = point(e)
    if (Math.abs(x - g.x) + Math.abs(y - g.y) < 6 && !g.moved) return
    g.moved = true
    const nx = Math.round(g.ox + x - g.x), ny = Math.round(g.oy + y - g.y)
    edit(c => {
      if (g.extra) Object.assign(c.extra.find(q => q.id === g.key), { x: nx, y: ny })
      else { c.blocks ??= {}; c.blocks[g.key] = { ...c.blocks[g.key], dx: nx, dy: ny } }
    })
  }

  const selExtra = custom.extra?.find(q => q.id === sel)
  const selBlock = blocksFor(page, p, guest.trim()).find(b => b.key === sel)
  const over = custom.blocks?.[sel] || {}
  const setOver = patch => edit(c => { c.blocks ??= {}; c.blocks[sel] = { ...c.blocks[sel], ...patch } })
  const setExtra = patch => edit(c => Object.assign(c.extra.find(q => q.id === sel), patch))

  const addText = () => {
    const id = uid()
    edit(c => { c.extra ??= []; c.extra.push({ id, type: 'text', text: 'નવું લખાણ', x: W / 2, y: H / 2, size: 48 }) })
    setSel(id)
  }
  const upload = async (file, then) => {
    if (!file) return
    try {
      const asset = { id: uid(), name: file.name, url: await readDataURL(file) }
      await saveAsset(asset)
      then(asset.id)
    } catch (e) { setMsg('Upload ન થયું: ' + e.message) }
  }
  const addImage = file => upload(file, asset => {
    const id = uid()
    edit(c => { c.extra ??= []; c.extra.push({ id, type: 'image', asset, x: W / 2, y: 700, w: 420, shape: 'arch' }) })
    setSel(id)
  })

  const job = async (label, fn) => {
    setBusy(label)
    setMsg('')
    try { await fn() } catch (e) { setMsg(e.message) }
    setBusy('')
  }

  const switchTo = next => { setSel(null); setPageId(null); setPlaying(false); setP(next) }
  const create = async (from) => {
    const next = from ? { ...structuredClone(from), id: uid(), name: from.name + ' (નકલ)', updated: Date.now() } : newProject(p.themeId)
    await saveProject(next)
    setProjects(all => [next, ...all])
    switchTo(next)
  }
  const remove = async () => {
    if (!confirm(`"${p.name}" કાયમ માટે કાઢી નાખવી છે?`)) return
    await deleteProject(p.id)
    const rest = projects.filter(x => x.id !== p.id)
    if (!rest.length) { const n = newProject(); await saveProject(n); rest.push(n) }
    setProjects(rest)
    switchTo(rest[0])
  }
  const restore = async file => {
    if (!file) return
    try {
      const { project, assets } = JSON.parse(await file.text())
      if (!project?.pages) throw new Error('આ કંકોત્રી ની backup file નથી')
      for (const a of assets || []) {
        await saveAsset(a)
        if (a.kind === 'theme') registerTheme(a)
        if (a.kind === 'font') await loadFont(a)
      }
      const next = { ...project, id: uid(), updated: Date.now() }
      await saveProject(next)
      setProjects(all => [next, ...all])
      switchTo(next)
    } catch (e) { setMsg(e.message) }
  }
  const changeTheme = id => {
    if (id !== p.themeId) update(d => applyTheme(d, id))
    setPlaying(false)
    setStudio(true)
  }
  // library ની image પેજ પર મૂકો
  const place = (asset, all) => {
    const id = uid()
    update(d => {
      for (const pg of all ? d.pages : [d.pages.find(x => x.id === page.id)]) {
        const c = d.custom[pg.id] ??= {}
        c.extra = [...(c.extra || []), { id: pg.id === page.id ? id : uid(), type: 'image', asset: asset.id, x: W / 2, y: 1700, w: 300, shape: 'none' }]
      }
    })
    setPlaying(false)
    setSel(id)
  }
  const themeSaved = id => {
    update(d => {
      d.themeId = id
      Object.values(d.custom).forEach(c => {
        c.extra?.forEach(e => { if (e.type === 'image') e.fromTheme = true })
        if (c.bg) c.bgFromTheme = true
      })
    })
    setThemes(x => x + 1)
  }
  const cutOut = () => job('Background નીકળે છે...', async () => {
    const source = await getAsset(selExtra.asset)
    const asset = { id: uid(), name: source.name, url: await removeBackground(source.url) }
    await saveAsset(asset)
    // આ image જ્યાં જ્યાં મૂકી છે ત્યાં બધે
    update(d => Object.values(d.custom).forEach(c => c.extra?.forEach(e => { if (e.asset === selExtra.asset) e.asset = asset.id })))
  })
  const createTheme = async files => {
    if (!files.length) return
    await job('થીમ બને છે...', async () => {
      const images = []
      for (const file of files) {
        const asset = { id: uid(), name: file.name, url: await readDataURL(file) }
        await saveAsset(asset)
        images.push(asset.id)
      }
      const theme = { id: 'user:' + uid(), kind: 'theme', label: files[0].name.replace(/\.[^.]+$/, '').slice(0, 20) || 'મારી થીમ', images }
      await saveAsset(theme)
      registerTheme(theme)
      setThemes(x => x + 1)
      setNewTheme(false)
      changeTheme(theme.id)
    })
  }
  const removeTheme = async id => {
    if (projects.some(x => x.themeId === id)) return setMsg('આ થીમ કોઈ કંકોત્રી માં વપરાય છે. પહેલા તેની થીમ બદલો.')
    if (!confirm('આ થીમ કાઢી નાખવી છે?')) return
    // બીજી થીમ વાપરતી હોય તે image રાખો
    const used = Object.entries(THEMES).flatMap(([other, t]) => other === id ? [] : t.images || [])
    if (!THEMES[id].preset) for (const img of THEMES[id].images) if (!used.includes(img)) await deleteAsset(img)
    await deleteAsset(id)
    delete THEMES[id]
    setThemes(x => x + 1)
  }
  const listen = async project => {
    if (player.current) return stopListening()
    const buffer = await makeAudio(project, 20)
    const ac = new AudioContext(), source = ac.createBufferSource()
    source.buffer = buffer
    source.connect(ac.destination)
    source.onended = stopListening
    source.start()
    player.current = { ac, source }
    setListening(true)
  }
  const stopListening = () => {
    const cur = player.current
    player.current = null
    if (cur) { cur.source.onended = null; cur.source.stop(); cur.ac.close() }
    setListening(false)
  }
  const onePDF = () => job('PDF બને છે...', async () => { const file = await namedPDF(p, guest.trim()); download(file, file.name) })
  const movePage = (i, by) => update(d => {
    const j = i + by
    if (j < 0 || j >= d.pages.length) return
    ;[d.pages[i], d.pages[j]] = [d.pages[j], d.pages[i]]
  })

  const folders = [...new Set(projects.map(x => x.folder))]

  return (
    <div className="app">
      <header>
        <b>કંકોત્રી સ્ટુડિયો</b>
        <select value={p.id} onChange={e => switchTo(projects.find(x => x.id === e.target.value))}>
          {folders.map(f => <optgroup key={f} label={f}>{projects.filter(x => x.folder === f).map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</optgroup>)}
        </select>
        <input value={p.name} title="નામ" onChange={e => update(d => { d.name = e.target.value })} />
        <input value={p.folder} title="ફોલ્ડર" list="folders" onChange={e => update(d => { d.folder = e.target.value })} />
        <datalist id="folders">{folders.map(f => <option key={f} value={f} />)}</datalist>
        <button onClick={() => create()}>+ નવી</button>
        <button onClick={() => create(p)}>નકલ</button>
        <button onClick={remove}>કાઢો</button>
        <span className="saved">{saved}</span>
        <button onClick={() => job('Backup...', async () => download(await fullFile(p), `${safeName(p.name)}.json`))}>Backup</button>
        <label className="btn">Backup ખોલો<input type="file" accept=".json" hidden onChange={e => { restore(e.target.files[0]); e.target.value = '' }} /></label>
      </header>

      <aside className="left">
        <nav>
          {[['data', 'વિગત'], ['theme', 'થીમ'], ['images', 'Images'], ['font', 'Font'], ['pages', 'પેજ'], ['anim', 'Animation']].map(([k, l]) =>
            <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
        </nav>

        {tab === 'data' && <Details p={p} update={update} page={page} />}

        {tab === 'images' && <Images onPlace={place} onGod={id => update(d => { d.style = { ...d.style, ganeshAsset: id, hideGanesh: false } })} onError={setMsg} />}
        {tab === 'font' && <><FontPanel p={p} update={update} onError={setMsg} /><SaveTheme p={p} onSaved={themeSaved} onError={setMsg} /></>}

        {tab === 'theme' && <>
          <SaveTheme p={p} onSaved={themeSaved} onError={setMsg} />
          <p className="hint">થીમ પર click કરો: લાગુ થશે અને બદલવાનું ખાનું ખૂલશે.</p>
          <div className="themes">
            {Object.entries(THEMES).map(([id, t]) => (
              <button key={id} className={p.themeId === id ? 'on' : ''} onClick={() => changeTheme(id)}>
                <Thumb page={t.pages[0]} />{t.label}
              </button>))}
          </div>
          <button className="plus" onClick={() => setNewTheme(true)}>+ મારી image થી નવી થીમ</button>
          {themeOf(p).user === undefined ? null : <p className="hint">આ તમારી બનાવેલી થીમ છે.</p>}
          {Object.entries(THEMES).filter(([, t]) => t.user).map(([id, t]) => <button key={id} onClick={() => removeTheme(id)}>"{t.label}" થીમ કાઢો</button>)}
        </>}

        {tab === 'pages' && <>
          {p.pages.map((pg, i) => (
            <div key={pg.id} className={'row' + (pg.id === page.id ? ' on' : '')}>
              <button className="grow" onClick={() => { setPageId(pg.id); setSel(null) }}>{i + 1}. {PAGE_KINDS.find(k => k[0] === pg.kind)?.[1]}{pg.hidden ? ' (છુપું)' : ''}</button>
              <button onClick={() => movePage(i, -1)}>↑</button>
              <button onClick={() => movePage(i, 1)}>↓</button>
              <button title="છુપાવો / બતાવો" onClick={() => update(d => { d.pages[i].hidden = !d.pages[i].hidden })}>👁</button>
              <button disabled={p.pages.length < 2} onClick={() => confirm('આ પેજ કાઢવું છે?') && update(d => { d.pages.splice(i, 1); delete d.custom[pg.id] })}>✕</button>
            </div>))}
          <label className="check"><input type="checkbox" checked={showsGuest(page)} onChange={e => update(d => { d.pages.find(x => x.id === page.id).guest = e.target.checked })} />પસંદ કરેલા પેજ પર મહેમાન નું નામ આવે</label>
          <label>નવું પેજ ઉમેરો
            <Select value="" onChange={kind => kind && update(d => { d.pages.push({ id: uid(), kind }) })} options={[['', 'પસંદ કરો'], ...PAGE_KINDS]} />
          </label>
        </>}

        {tab === 'anim' && <>
          <label>પેજ બદલવાની રીત<Select value={p.anim.transition} onChange={x => update(d => { d.anim.transition = x })} options={TRANSITIONS} /></label>
          <label className="check"><input type="checkbox" checked={p.anim.intro !== false} onChange={e => update(d => { d.anim.intro = e.target.checked })} />શરૂઆત માં 3D દરવાજા</label>
          <label>લખાણ ની animation<Select value={p.anim.text} onChange={x => update(d => { d.anim.text = x })} options={TEXT_FX} /></label>
          <label>ઉડતી વસ્તુ<Select value={p.anim.particles} onChange={x => update(d => { d.anim.particles = x })} options={PARTICLES} /></label>
          <label>દરેક પેજ: {p.anim.seconds} સેકન્ડ<input type="range" min="5" max="12" value={p.anim.seconds} onChange={e => update(d => { d.anim.seconds = Number(e.target.value) })} /></label>
        </>}
      </aside>

      <main>
        <canvas ref={canvas} width={W} height={H} onPointerDown={down} onPointerMove={move} onPointerUp={() => { drag.current = null }} />
        <div className="pager">
          {p.pages.map((pg, i) => <button key={pg.id} className={pg.id === page.id ? 'on' : ''} onClick={() => { setPageId(pg.id); setSel(null); setPlaying(false) }}>{i + 1}</button>)}
          <button className="play" onClick={() => { setSel(null); setPlaying(x => !x) }}>{playing ? '■ બંધ' : '▶ જુઓ'}</button>
        </div>
      </main>

      <aside className="right">
        <h3>ડાઉનલોડ અને મોકલો</h3>
        <div className="group">
          <b>એક નામ વાળી કંકોત્રી</b>
          <input value={guest} placeholder="મહેમાન નું નામ લખો" onChange={e => setGuest(e.target.value)} onKeyDown={e => e.key === 'Enter' && guest.trim() && onePDF()} />
          <button className="plus" disabled={!guest.trim() || !!busy} onClick={onePDF}>આ નામ ની PDF</button>
        </div>
        <button disabled={!!busy} onClick={() => job('PDF બને છે...', () => exportPDF(p))}>PDF (નામ વગર)</button>
        <button disabled={!!busy} onClick={() => job('Image બને છે...', () => exportImages(p))}>બધા પેજ ની image (ZIP)</button>
        <div className="group">
          <b>વિડિયો ની style</b>
          <Select value={p.anim.style || 'pages'} onChange={x => { setPlaying(false); update(d => { d.anim.style = x }) }} options={VIDEO_STYLES} />
          <button onClick={() => { setSel(null); setPlaying(x => !x) }}>{playing ? '■ બંધ' : '▶ પહેલા જોઈ લો'}</button>
        </div>
        <div className="group">
          <b>ગીત / સંગીત</b>
          <Select value={p.music.mode} onChange={x => { setPlaying(false); update(d => { d.music.mode = x }) }} options={[...TRACKS, ...(p.music.asset ? [['file', 'મારું ગીત']] : [])]} />
          <button disabled={p.music.mode === 'none' || !!busy} onClick={() => job('સૂર તૈયાર થાય છે...', () => listen(p))}>{listening ? '■ બંધ' : '♪ સાંભળો'}</button>
          <label className="btn">મારું ગીત upload<input type="file" accept="audio/*" hidden onChange={e => { upload(e.target.files[0], id => update(d => { d.music = { mode: 'file', asset: id } })); e.target.value = '' }} /></label>
          {p.music.mode === 'file' && <label>ગીત કેટલી સેકન્ડ થી શરૂ કરવું<input type="number" min="0" value={p.music.start || 0} onChange={e => update(d => { d.music.start = Math.max(0, Number(e.target.value) || 0) })} /></label>}
        </div>
        {[false, true].map(hd => (
          <button key={String(hd)} disabled={!!busy} onClick={() => job('વિડિયો બને છે... 0%', async () => {
            const r = await exportVideo(p, { hd, guest: guest.trim(), onProgress: x => setBusy(`વિડિયો બને છે... ${Math.round(x * 100)}%`) })
            setMsg(`વિડિયો તૈયાર: ${Math.round(r.seconds)} સેકન્ડ, ${(r.size / 1e6).toFixed(1)} MB${r.audio ? '' : ', સંગીત વગર'}`)
          })}>{hd ? 'વિડિયો HD (મોટી file)' : 'વિડિયો WhatsApp માટે'}</button>))}
        <button disabled={!!busy} onClick={() => setBulk(true)}>ઘણા નામ (Excel) ની PDF</button>
        <button onClick={() => job('Link બને છે...', async () => {
          const link = await shareLink(p)
          await navigator.clipboard?.writeText(link).catch(() => {})
          window.open(link, '_blank')
          setMsg('Web કંકોત્રી ની link copy થઈ. Live (Vercel) પછી જ બીજા ના phone પર ખૂલશે. Upload કરેલા photo link માં નથી આવતા.')
        })}>Web કંકોત્રી link</button>
        {busy && <p className="busy">{busy}</p>}
        {msg && <p className="msg">{msg}</p>}

        <h3>પસંદ કરેલી વસ્તુ</h3>
        <button onClick={addText}>+ લખાણ</button>
        <label className="btn">+ Photo / ભગવાન / ચિત્ર<input type="file" accept="image/*" hidden onChange={e => { addImage(e.target.files[0]); e.target.value = '' }} /></label>

        {!selBlock && !selExtra && <p className="hint">Preview માં કોઈ લખાણ પર click કરો. ખેંચી ને જગ્યા બદલો.</p>}

        {selBlock && <>
          {selBlock.type === 'text' && <label>લખાણ (ફક્ત આ પેજ માટે)<textarea rows={4} value={over.text ?? selBlock.text} onChange={e => setOver({ text: e.target.value })} /></label>}
          {selBlock.type !== 'rule' && <label>સાઈઝ<input type="number" min="10" max="300" value={over.size || ''} placeholder="auto" onChange={e => setOver({ size: Number(e.target.value) || undefined })} /></label>}
          {selBlock.type !== 'ganesh' && <label>રંગ<input type="color" value={over.color || v.ink} onChange={e => setOver({ color: e.target.value })} /></label>}
          {['text', 'cols'].includes(selBlock.type) && <label>Font<Select value={over.font || ''} onChange={x => setOver({ font: x || undefined })} options={[['', 'થીમ મુજબ'], ...FONTS.map(f => [f, f])]} /></label>}
          <button onClick={() => { setOver({ hidden: true }); setSel(null) }}>આ કાઢો</button>
          <button onClick={() => edit(c => { delete c.blocks[sel] })}>મૂળ જેવું કરો</button>
        </>}

        {selExtra && <>
          {selExtra.type === 'text' ? <>
            <label>લખાણ<textarea rows={3} value={selExtra.text} onChange={e => setExtra({ text: e.target.value })} /></label>
            <label>સાઈઝ<input type="number" value={selExtra.size} onChange={e => setExtra({ size: Number(e.target.value) || 20 })} /></label>
            <label>રંગ<input type="color" value={selExtra.color || v.ink} onChange={e => setExtra({ color: e.target.value })} /></label>
            <label>Font<Select value={selExtra.font || p.fonts.body} onChange={x => setExtra({ font: x })} options={FONTS.map(f => [f, f])} /></label>
          </> : <>
            <label>પહોળાઈ<input type="range" min="100" max="1080" value={selExtra.w} onChange={e => setExtra({ w: Number(e.target.value) })} /></label>
            <label>આકાર<Select value={selExtra.shape} onChange={x => setExtra({ shape: x })} options={[['none', 'મૂળ (frame વગર)'], ['rect', 'ચોરસ'], ['circle', 'ગોળ'], ['arch', 'કમાન']]} /></label>
            <label>ફેરવો<input type="range" min="-180" max="180" step="5" value={selExtra.rotate || 0} onChange={e => setExtra({ rotate: Number(e.target.value) })} /></label>
            <label>ઝાંખું - ઘાટું<input type="range" min="10" max="100" step="5" value={selExtra.opacity ?? 100} onChange={e => setExtra({ opacity: Number(e.target.value) })} /></label>
            <label className="check"><input type="checkbox" checked={!!selExtra.flip} onChange={e => setExtra({ flip: e.target.checked })} />ઊલટી બાજુ (mirror)</label>
            <label className="check"><input type="checkbox" checked={!!selExtra.back} onChange={e => setExtra({ back: e.target.checked })} />લખાણ ની પાછળ રાખો</label>
            <button disabled={!!busy} onClick={cutOut}>સાદું background કાઢો</button>
          </>}
          <button onClick={() => { edit(c => { c.extra = c.extra.filter(q => q.id !== sel) }); setSel(null) }}>આ કાઢો</button>
        </>}

        {custom.blocks && Object.values(custom.blocks).some(o => o.hidden) &&
          <button onClick={() => edit(c => Object.values(c.blocks).forEach(o => delete o.hidden))}>કાઢેલું પાછું લાવો</button>}
      </aside>

      {bulk && <Bulk project={p} onClose={() => setBulk(false)} />}
      {studio && <ThemeStudio p={p} update={update} page={page} onClose={() => setStudio(false)} onUpload={upload} onSaved={themeSaved} onError={setMsg} />}
      {newTheme && <Modal onClose={() => setNewTheme(false)}>
        <h2>મારી image થી થીમ</h2>
        <p>ઊભી (9:16) design ની image પસંદ કરો. એક image બધા પેજ પર લાગશે; ઘણી પસંદ કરશો તો દરેક પેજ પર વારાફરતી. વચ્ચે લખાણ માટે ખાલી જગ્યા હોય તેવી image લેજો.</p>
        <p className="hint">ફક્ત તમારી પોતાની કે વાપરવાની છૂટ વાળી image જ વાપરો.</p>
        <label className="btn plus">Image પસંદ કરો<input type="file" accept="image/*" multiple hidden onChange={e => createTheme([...e.target.files])} /></label>
      </Modal>}
    </div>
  )
}
