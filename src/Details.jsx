// વિગત નું form: + થી નામ, પ્રસંગ કે નવી વિગત ઉમેરાય
import { PAGE_KINDS, guDate, guDigits, uid } from './data'

const rows = s => (s ? s.split('\n') : [])

function List({ label, value, onChange, placeholder }) {
  const list = rows(value)
  const set = next => onChange(next.join('\n'))
  return (
    <div className="group">
      <b>{label}</b>
      {list.map((v, i) => (
        <div className="item" key={i}>
          <input value={v} placeholder={placeholder} onChange={e => set(list.map((x, j) => j === i ? e.target.value : x))} />
          <button title="કાઢો" onClick={() => set(list.filter((_, j) => j !== i))}>×</button>
        </div>))}
      <button className="plus" onClick={() => set([...list, placeholder || 'નવું'])}>+ ઉમેરો</button>
    </div>
  )
}

function Events({ label, value, onChange }) {
  const list = rows(value).map(r => { const [name = '', date = '', time = ''] = r.split('|').map(x => x.trim()); return { name, date, time } })
  const set = next => onChange(next.map(e => `${e.name} | ${e.date} | ${e.time}`).join('\n'))
  const patch = (i, p) => set(list.map((e, j) => j === i ? { ...e, ...p } : e))
  const clock = t => {
    const [h, m] = t.split(':').map(Number)
    const part = h < 12 ? 'સવારે' : h < 16 ? 'બપોરે' : h < 20 ? 'સાંજે' : 'રાત્રે'
    return `${part} ${guDigits(`${h % 12 || 12}:${String(m).padStart(2, '0')}`)} કલાકે`
  }
  return (
    <div className="group">
      <b>{label}</b>
      {list.map((e, i) => (
        <div className="group" key={i}>
          <div className="item">
            <input value={e.name} placeholder="પ્રસંગ નું નામ" onChange={x => patch(i, { name: x.target.value })} />
            <button title="કાઢો" onClick={() => set(list.filter((_, j) => j !== i))}>×</button>
          </div>
          <div className="item">
            <input value={e.date} placeholder="તારીખ" onChange={x => patch(i, { date: x.target.value })} />
            <input type="date" title="calendar માંથી તારીખ" style={{ width: 46 }} onChange={x => x.target.value && patch(i, { date: guDate(x.target.value) })} />
          </div>
          <div className="item">
            <input value={e.time} placeholder="સમય" onChange={x => patch(i, { time: x.target.value })} />
            <input type="time" title="ઘડિયાળ માંથી સમય" style={{ width: 46 }} onChange={x => x.target.value && patch(i, { time: clock(x.target.value) })} />
          </div>
        </div>))}
      <button className="plus" onClick={() => set([...list, { name: 'નવો પ્રસંગ', date: '', time: '' }])}>+ પ્રસંગ ઉમેરો</button>
    </div>
  )
}

export default function Details({ p, update, page }) {
  const d = p.data
  const set = key => v => update(x => { x.data[key] = v })
  const field = (key, label, type = 'text') => (
    <label key={key}>{label}
      {type === 'area'
        ? <textarea rows={4} value={d[key]} onChange={e => set(key)(e.target.value)} />
        : <input type={type} value={d[key]} onChange={e => set(key)(e.target.value)} />}
    </label>)
  const pageOptions = p.pages.map((pg, i) => <option key={pg.id} value={pg.id}>{i + 1}. {PAGE_KINDS.find(k => k[0] === pg.kind)?.[1]}</option>)
  const extra = (id, patch) => update(x => Object.assign(x.extras.find(e => e.id === id), patch))

  return <>
    <div className="group">
      <b>નવી વિગત (તારીખ કે લખાણ)</b>
      {(p.extras || []).map(e => (
        <div className="group" key={e.id}>
          <div className="item">
            <input value={e.label} placeholder="મથાળું (જેમ કે રિસેપ્શન)" onChange={x => extra(e.id, { label: x.target.value })} />
            <button title="કાઢો" onClick={() => update(x => { x.extras = x.extras.filter(q => q.id !== e.id) })}>×</button>
          </div>
          {e.type === 'date'
            ? <input type="date" value={e.value} onChange={x => extra(e.id, { value: x.target.value })} />
            : <textarea rows={2} value={e.value} placeholder="વિગત લખો" onChange={x => extra(e.id, { value: x.target.value })} />}
          <label>ક્યા પેજ પર<select value={e.pageId} onChange={x => extra(e.id, { pageId: x.target.value })}>{pageOptions}</select></label>
        </div>))}
      <div className="item">
        {[['text', '+ લખાણ વિગત'], ['date', '+ તારીખ']].map(([type, label]) => (
          <button key={type} className="plus" onClick={() => update(x => { x.extras ??= []; x.extras.push({ id: uid(), type, label: type === 'date' ? 'તારીખ' : 'નવી વિગત', value: '', pageId: page.id }) })}>{label}</button>))}
      </div>
    </div>

    {field('groom', 'વર')}
    {field('bride', 'કન્યા')}
    {field('dateLine', 'તારીખ (મુખ પૃષ્ઠ પર)')}
    {field('weddingDate', 'લગ્ન તારીખ-સમય (countdown માટે)', 'datetime-local')}
    {field('venue', 'સ્થળ')}
    {field('mapQuery', 'Google Map માં શોધવાનું નામ')}
    {field('contact', 'RSVP WhatsApp નંબર (91 સાથે)')}
    {field('mantra', 'મંત્ર')}
    {field('mata', 'કુળદેવી')}
    <List label="નિમંત્રક" value={d.nimantrak} onChange={set('nimantrak')} placeholder="શ્રી " />
    {field('groomIntro', 'વર પક્ષ નું લખાણ', 'area')}
    {field('brideIntro', 'કન્યા પક્ષ નું લખાણ', 'area')}
    {field('inviteNote', 'આમંત્રણ', 'area')}
    <Events label="માંગલિક પ્રસંગો" value={d.events1} onChange={set('events1')} />
    <Events label="લગ્ન ના પ્રસંગો" value={d.events2} onChange={set('events2')} />
    {field('tahuko', 'ટહુકો', 'area')}
    {field('tahukoBy', 'ટહુકો કોના તરફથી')}
    <List label="સ્નેહાધીન" value={d.snehadhin} onChange={set('snehadhin')} placeholder="શ્રી " />
    <List label="દર્શનાભિલાષી" value={d.darshan} onChange={set('darshan')} placeholder="અ.સૌ. " />
    <List label="મોસાળ પક્ષ" value={d.mosal} onChange={set('mosal')} placeholder="શ્રી " />
    <List label="ભાણેજ પક્ષ" value={d.bhanej} onChange={set('bhanej')} placeholder="શ્રી " />
    {field('shubhechhak', 'શુભેચ્છક', 'area')}
    {field('aangan', 'અવસરનું આંગણું', 'area')}
    {field('eAmantran', 'ઈ-આમંત્રણ', 'area')}
    {field('family', 'પરિવાર')}
  </>
}
