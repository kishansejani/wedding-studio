// કંકોત્રી ની વિગત, થીમ અને પેજ ની રચના
import { ART_THEMES, artPages } from './art'
import { mahalPages } from './mahal'
import { pastelPages } from './pastel'
import { harithaPages } from './haritha'
import { vrindavanPages } from './vrindavan'

export const FONTS = ['Noto Serif Gujarati', 'Rasa', 'Farsan', 'Kumar One', 'Shrikhand', 'Baloo Bhai 2', 'Anek Gujarati', 'Hind Vadodara', 'Mogra', 'Mukta Vaani', 'Noto Sans Gujarati', 'Kumar One Outline']

const lines = (...a) => a.join('\n')
const D1 = 'ગુરુવાર, તા. ૧૮-૦૨-૨૦૨૭'
const D2 = 'શુક્રવાર, તા. ૧૯-૦૨-૨૦૨૭'

export const DEFAULT_DATA = {
  mantra: '॥ શ્રી ગણેશાય નમઃ ॥',
  mata: '॥ શ્રી ઉમિયા માતાજી ॥',
  groom: 'વૈભવ',
  bride: 'આયુષી',
  dateLine: '૧૮ - ૧૯ ફેબ્રુઆરી ૨૦૨૭',
  weddingDate: '2027-02-19T19:30',
  venue: 'પટેલ સમાજ, કેશોદ',
  mapQuery: 'Patel Samaj Keshod',
  contact: '',
  nimantrak: lines('શ્રી દિનેશભાઈ શંભુભાઈ શેખાત', 'શ્રી મહેશભાઈ શંભુભાઈ શેખાત', 'શ્રી જગદીશભાઈ શંભુભાઈ શેખાત', '૨૭, શિવમ વિલા, સાંઈનાથ સોસાયટી, કેશોદ', 'મો. ૯૮XXX XXXXX'),
  groomIntro: lines('સહર્ષ ખુશાલી સાથે જણાવવાનું કે અમારા કુળદેવી', 'શ્રી ઉમિયા માતાજીની અસીમ કૃપાથી', 'કેશોદ નિવાસી અ.સૌ. જયશ્રીબેન તથા', 'શ્રી દિનેશભાઈ શંભુભાઈ શેખાતના સુપુત્ર'),
  brideIntro: lines('કેશોદ નિવાસી અ.સૌ. હિનાબેન તથા', 'શ્રી વિપુલભાઈ શામજીભાઈ ભીમાણીના સુપુત્રી', 'સાથે સંવત ૨૦૮૩, મહા સુદ ૧૩ ને', 'શુક્રવાર તા. ૧૯-૦૨-૨૦૨૭ ના શુભદિને નિર્ધાર્યા છે.'),
  inviteNote: lines('તો આ શુભ પ્રસંગે હાજર રહી, સ્નેહના સ્મિત રેલાવી', 'નવદંપતીને રૂડા આશીર્વાદ આપવા અમારું ભાવભર્યું આમંત્રણ છે.'),
  events1: lines(`સાંજીના ગીત | ${D1} | બપોરે ૧:૦૦ કલાકે`, `મંડપ મુહૂર્ત | ${D1} | બપોરે ૧:૩૦ કલાકે`, `મામેરું | ${D1} | બપોરે ૩:૦૦ કલાકે`, `પીઠી | ${D1} | બપોરે ૪:૦૦ કલાકે`, `સંગીત સંધ્યા | ${D1} | સાંજે ૭:૦૦ કલાકે`),
  events2: lines(`જાન પ્રસ્થાન | ${D2} | સાંજે ૫:૦૦ કલાકે`, `હસ્ત મેળાપ | ${D2} | સાંજે ૭:૩૦ કલાકે`),
  tahuko: lines('કંકુ છાંટણા પાઠવી કંકોત્રી, આપ સ્નેહથી સ્વીકારજો,', 'પ્રસંગ આપનો સમજી અમ આંગણું દીપાવજો,', 'અમારા કાકા તથા મામાના લગ્નમાં', 'જરૂર ને જરૂર આવજો...'),
  tahukoBy: '— જીયાન, દેવમ, હર્ષિવ, મંત્ર, ક્રિશા',
  snehadhin: ['રમણભાઈ કરશનભાઈ', 'મહેશભાઈ રણછોડભાઈ', 'નરેશભાઈ દેવજીભાઈ', 'હિતેશભાઈ માવજીભાઈ', 'રમેશભાઈ કાનજીભાઈ', 'વિજયભાઈ અમરશીભાઈ', 'પ્રકાશભાઈ વીરજીભાઈ', 'સંજયભાઈ પરબતભાઈ'].map(n => `શ્રી ${n} શેખાત`).join('\n'),
  darshan: ['રીટાબેન રમણભાઈ', 'નીતાબેન મહેશભાઈ', 'ગીતાબેન નરેશભાઈ', 'રીનાબેન હિતેશભાઈ', 'રેખાબેન વિજયભાઈ', 'રીનાબેન પ્રકાશભાઈ'].map(n => `અ.સૌ. ${n} શેખાત`).join('\n'),
  mosal: lines('શ્રી રાજેશભાઈ મનસુખભાઈ સવાણી', 'શ્રી મિતેશભાઈ નરેશભાઈ સવાણી', 'શ્રી ધ્રુવેશભાઈ કનૈયાલાલભાઈ સવાણી'),
  bhanej: lines('શ્રી રાજ રણછોડભાઈ ભીમાણી', 'શ્રી મિહિર વીરજીભાઈ ભીમાણી', 'શ્રી રોમિત ખીમજીભાઈ ભીમાણી'),
  shubhechhak: lines('આપનો વ્યવસાય - કેશોદ'),
  aangan: lines('શ્રી દિનેશભાઈ શંભુભાઈ શેખાત', 'શ્રી રાજ દિનેશભાઈ શેખાત', '૨૭, શિવમ વિલા, સાંઈનાથ સોસાયટી, કેશોદ'),
  eAmantran: lines('અમારા પરિવારના શુભ પ્રસંગની આ ડિજિટલ કંકોત્રીને', 'રૂબરૂ આમંત્રણ તુલ્ય સમજી અમારા આંગણે', 'આવેલ શુભ લગ્ન પ્રસંગમાં જરૂર પધારશોજી.'),
  family: 'શેખાત પરિવાર',
}

// ફોર્મ માં દેખાતા ખાના
export const FIELDS = [
  ['mantra', 'મંત્ર'], ['mata', 'કુળદેવી'], ['groom', 'વર'], ['bride', 'કન્યા'], ['dateLine', 'તારીખ (cover પર)'],
  ['weddingDate', 'લગ્ન તારીખ-સમય (countdown માટે)', 'datetime-local'], ['venue', 'સ્થળ'], ['mapQuery', 'Google Map માં શોધવાનું નામ'],
  ['contact', 'RSVP WhatsApp નંબર (91 સાથે)'], ['nimantrak', 'નિમંત્રક', 'area'], ['groomIntro', 'વર પક્ષ નું લખાણ', 'area'],
  ['brideIntro', 'કન્યા પક્ષ નું લખાણ', 'area'], ['inviteNote', 'આમંત્રણ', 'area'],
  ['events1', 'પ્રસંગો ૧ (નામ | તારીખ | સમય)', 'area'], ['events2', 'લગ્ન પ્રસંગો (નામ | તારીખ | સમય)', 'area'],
  ['tahuko', 'ટહુકો', 'area'], ['tahukoBy', 'ટહુકો કોના તરફથી'], ['snehadhin', 'સ્નેહાધીન', 'area'], ['darshan', 'દર્શનાભિલાષી', 'area'],
  ['mosal', 'મોસાળ પક્ષ', 'area'], ['bhanej', 'ભાણેજ પક્ષ', 'area'], ['shubhechhak', 'શુભેચ્છક', 'area'],
  ['aangan', 'અવસરનું આંગણું', 'area'], ['eAmantran', 'ઈ-આમંત્રણ', 'area'], ['family', 'પરિવાર'],
]

export const PAGE_KINDS = [
  ['cover', 'મુખ પૃષ્ઠ'], ['nimantrak', 'નિમંત્રક'], ['parinay', 'મંગલ પરિણય'], ['prasango', 'માંગલિક પ્રસંગો'], ['lagn', 'શુભ લગ્ન'],
  ['sneh', 'સ્નેહાધીન'], ['mosal', 'મોસાળ'], ['aangan', 'અવસરનું આંગણું'], ['blank', 'ખાલી પેજ'],
]

// ---------------- થીમ ----------------
const svg = (n) => `/themes/${n}.svg`
const box = (x, y, w, h) => ({ x, y, w, h })

const garden = Array.from({ length: 8 }, (_, i) => ({
  bg: svg(`garden-${i}`), layers: ['back', 'mid', 'front'].map(part => svg(`garden-${i}-${part}`)), area: box(120, 236, 840, 1120), ink: '#3c2a20', head: '#1f5c57', name: '#a8324f', ganesh: 'red',
}))

const K = [
  ['#fff3d4', '#ffd978', '#ffffff', box(90, 1090, 900, 560)],
  ['#33241c', '#0e5a63', '#9b1d45', box(150, 370, 780, 1100)],
  ['#2e2a22', '#1d4e89', '#a02b52', box(160, 300, 760, 1130)],
  ['#33241c', '#175c43', '#a3281f', box(150, 270, 780, 1170)],
  ['#3a2316', '#8a1f16', '#0e5a63', box(150, 260, 780, 1200)],
  ['#1c2440', '#14307a', '#8a1f4f', box(130, 250, 820, 1220)],
  ['#3a1c24', '#7c1740', '#14606e', box(150, 370, 780, 1100)],
  ['#fff3d4', '#ffd978', '#ffffff', box(160, 300, 760, 1120)],
]
const krishna = K.map(([ink, head, name, area], i) => ({
  bg: svg(`krishna-${i}`), area, ink, head, name, ganesh: i === 7 || i === 0 ? 'gold' : 'red', noCoverGanesh: true,
}))

const royal = Array.from({ length: 6 }, (_, i) => ({
  bg: svg(`royal-${i}`), area: box(110, 240, 860, 1190), ink: '#fff4d8', head: '#ffd97e', name: '#ffe9ad', ganesh: 'gold', shadow: true,
}))

export const THEMES = {
  garden: { label: 'પેસ્ટલ બગીચો', pages: garden, title: 'Kumar One', body: 'Rasa', particles: 'petals' },
  krishna: { label: 'શ્રીનાથજી - મોરપીંછ', pages: krishna, title: 'Shrikhand', body: 'Noto Serif Gujarati', particles: 'feathers' },
  royal: { label: 'રજવાડી રાત', pages: royal, title: 'Farsan', body: 'Rasa', particles: 'sparkle' },
}

for (const [id, t] of Object.entries(ART_THEMES)) THEMES[id] = { ...t, art: true, get pages() { return artPages(id) } }

THEMES.mahal = { label: 'રાજમહેલ (layer animation)', title: 'Shrikhand', body: 'Noto Serif Gujarati', particles: 'petals', parts: true, get pages() { return mahalPages() } }

THEMES.moti = { label: 'મોતી મહેલ (દરેક પેજ નવું દૃશ્ય)', title: 'Kumar One', body: 'Rasa', particles: 'petals', text: 'lines', parts: true, get pages() { return pastelPages() } }

THEMES.haritha = { label: 'હરિત મહેલ (લીલો - સોનેરી)', title: 'Kumar One', body: 'Noto Serif Gujarati', particles: 'sparkle', text: 'fade', transition: 'fade', parts: true, get pages() { return harithaPages() } }

THEMES.vrindavan = { label: 'વૃંદાવન (સોનેરી)', title: 'Kumar One', body: 'Rasa', particles: 'petals', text: 'lines', parts: true, get pages() { return vrindavanPages() } }

// AI થી બનાવેલા watercolor ચિત્ર ની થીમ
const phool = [{ layers: ['sky', 'top', 'left', 'right', 'bottom'].map(n => `/themes/phool/${n}.webp`), parts: true, noMonogram: true, area: box(215, 500, 650, 940), ink: '#4f3b35', head: '#8d3f55', name: '#a84562', ganesh: 'gold' }]
THEMES.phool = { label: 'ફૂલ મહેલ (watercolor ચિત્ર)', title: 'Kumar One', body: 'Rasa', particles: 'petals', text: 'lines', transition: 'fade', parts: true, pages: phool }

// પોતાના photo થી બનાવેલી થીમ
export function registerTheme(t) {
  // save કરેલી થીમ: મૂળ થીમ + user ના બદલાવ
  if (t.preset && !t.images) {
    const base = THEMES[t.base] || THEMES.garden
    const copy = Object.defineProperties({}, Object.getOwnPropertyDescriptors(base))
    THEMES[t.id] = Object.assign(copy, { label: t.label, user: true, base: t.base, preset: t.preset, artId: base.art ? t.base : undefined })
    return
  }
  const look = { area: { x: 150, y: 420, w: 780, h: 1150 }, ink: '#3c2a20', head: '#7a1f35', name: '#a8324f', ganesh: 'red' }
  THEMES[t.id] = { label: t.label, title: 'Rasa', body: 'Noto Serif Gujarati', particles: 'petals', user: true, images: t.images, pages: t.images.map(id => ({ ...look, bg: id, asset: true })), preset: t.preset }
}

// થીમ લાગુ કરો: font, રંગ, animation અને થીમ સાથે સચવાયેલી images
export function applyTheme(d, id) {
  const t = THEMES[id], preset = t.preset || {}
  d.themeId = id
  d.fonts = { title: t.title, body: t.body, ...preset.fonts }
  d.sizes = { ...preset.sizes }
  d.anim = { ...d.anim, particles: t.particles, text: t.text || 'depth', transition: t.transition || 'mix', ...preset.anim }
  d.style = structuredClone(preset.style || {})
  if (preset.music) d.music = { ...preset.music }
  for (const page of d.pages) {
    const saved = preset.pages?.[page.kind]
    delete page.variant
    if (saved?.variant != null) page.variant = saved.variant
    const c = d.custom[page.id] ??= {}
    c.extra = (c.extra || []).filter(e => !e.fromTheme)
    if (c.bgFromTheme) { delete c.bg; delete c.bgFromTheme }
    // નવી theme માં લખાણ ની ખસેડેલી જગ્યા અને રંગ બંધ ન બેસે
    Object.values(c.blocks || {}).forEach(o => { delete o.dx; delete o.dy; delete o.color })
    if (!saved) continue
    c.extra.push(...saved.extra.map(e => ({ ...e, id: uid(), fromTheme: true })))
    if (saved.bg && !c.bg) { c.bg = saved.bg; c.bgFromTheme = true }
    for (const [key, o] of Object.entries(saved.blocks || {})) c.blocks = { ...c.blocks, [key]: { ...c.blocks?.[key], ...o } }
  }
}

// હાલ ની કંકોત્રી ની design (વિગત વગર) થીમ તરીકે
export function themeFrom(project, label) {
  const current = themeOf(project)
  const pages = {}
  for (const page of project.pages) {
    if (pages[page.kind]) continue
    const c = project.custom[page.id] || {}
    pages[page.kind] = {
      variant: page.variant, bg: c.bg,
      extra: (c.extra || []).filter(e => e.type === 'image').map(({ id, fromTheme, ...e }) => e),
      blocks: Object.fromEntries(Object.entries(c.blocks || {}).map(([k, { text, ...o }]) => [k, o])),
    }
  }
  return structuredClone({
    id: 'user:' + uid(), kind: 'theme', label,
    base: current.base || (current.user ? undefined : project.themeId), images: current.images,
    preset: { style: project.style, fonts: project.fonts, sizes: project.sizes, anim: project.anim, music: project.music, pages },
  })
}

export const themeOf = project => THEMES[project.themeId] || THEMES.garden
export function themePages(project) {
  const t = themeOf(project)
  return t.art ? artPages(t.artId || project.themeId, project.style?.palette) : t.pages
}

const KIND_INDEX = { cover: 0, nimantrak: 1, parinay: 2, prasango: 3, lagn: 4, sneh: 5, mosal: 6, aangan: 7, blank: 1 }

// પેજ ની design + user ના બદલાવ
export function variant(project, page) {
  const list = themePages(project)
  const i = page.variant ?? KIND_INDEX[page.kind] ?? 0
  const v = { ...list[i % list.length] }
  const st = project.style || {}
  for (const k of ['ink', 'head', 'name']) if (st[k]) v[k] = st[k]
  const top = st.top || 0, bottom = st.bottom || 0, side = st.side || 0
  v.area = { x: v.area.x + side, w: v.area.w - side * 2, y: v.area.y + top, h: v.area.h - top - bottom }
  if (st.hideGanesh) v.hideGanesh = true
  if (st.ganeshAsset) v.ganeshAsset = st.ganeshAsset
  if (v.parts) { v.own = st.parts || {}; v.couple = st.couple }
  return v
}

// ---------------- પેજ ના બ્લોક ----------------
const list = (s) => (s || '').split('\n').map(v => v.trim()).filter(Boolean)
const events = (s) => list(s).map(row => { const [name, ...rest] = row.split('|').map(v => v.trim()); return { name, lines: rest } })
const T = (key, role, text) => ({ key, type: 'text', role, text })

const GU_DAYS = ['રવિવાર', 'સોમવાર', 'મંગળવાર', 'બુધવાર', 'ગુરુવાર', 'શુક્રવાર', 'શનિવાર']
export const guDigits = s => String(s).replace(/\d/g, d => '૦૧૨૩૪૫૬૭૮૯'[d])
export function guDate(iso) {
  const [y, m, d] = String(iso).split('-').map(Number)
  if (!y || !m || !d) return ''
  const two = v => String(v).padStart(2, '0')
  return `${GU_DAYS[new Date(y, m - 1, d).getDay()]}, તા. ${guDigits(`${two(d)}-${two(m)}-${y}`)}`
}

// ક્યા પેજ પર મહેમાન નું નામ આવે
export const showsGuest = page => page.guest ?? ['cover', 'aangan'].includes(page.kind)

export function blocksFor(page, project, guest) {
  const d = project.data
  const om = [{ key: 'ganesh', type: 'ganesh' }, T('mantra', 'mantra', d.mantra), T('mata', 'mata', d.mata)]
  const sub = (key, text) => T(key, 'sub', `◆  ${text}  ◆`)
  const rule = (key) => ({ key, type: 'rule' })
  const invite = !guest || !showsGuest(page) ? []
    : page.kind === 'cover' ? [T('guest', 'sub', `પ્રતિ, ${guest}`)]
      : [T('guest', 'sub', guest), T('guestLine', 'small', 'આપને સહપરિવાર પધારવા અમારું હાર્દિક આમંત્રણ છે.')]
  // + થી ઉમેરેલી વિગત
  const extras = (project.extras || []).filter(x => x.pageId === page.id).flatMap(x => {
    const value = x.type === 'date' ? guDate(x.value) : x.value
    return [...(x.label ? [sub(`xh-${x.id}`, x.label)] : []), ...(value ? [T(`x-${x.id}`, 'body', value)] : [])]
  })
  const base = () => {
  switch (page.kind) {
    case 'cover': return [...om, T('title', 'title', 'શુભ વિવાહ'), T('names', 'name', `${d.groom} સંગ ${d.bride}`), T('date', 'date', d.dateLine), T('venue', 'sub2', d.venue)]
    case 'nimantrak': return [...om, sub('h1', 'નિમંત્રક'), T('nimantrak', 'body', d.nimantrak), rule('r1'), sub('h2', 'શુભ સ્થળ'), T('venue', 'body', d.venue)]
    case 'parinay': return [...om, T('title', 'title', 'મંગલ પરિણય'), T('groomIntro', 'body', d.groomIntro), T('groom', 'name', `ચિ. ${d.groom}`), T('and', 'small', '✦ ના શુભ લગ્ન ✦'), T('bride', 'name', `ચિ. ${d.bride}`), T('brideIntro', 'body', d.brideIntro), T('note', 'small', d.inviteNote)]
    case 'prasango': return [...om, T('title', 'title', 'માંગલિક પ્રસંગો'), { key: 'events', type: 'events', items: events(d.events1) }, T('venue', 'date', `સ્થળ : ${d.venue}`)]
    case 'lagn': return [...om, T('title', 'title', 'શુભ લગ્ન'), { key: 'events', type: 'events', items: events(d.events2) }, sub('h1', 'શુભ લગ્ન સ્થળ'), T('venue', 'body', d.venue), sub('h2', 'મધુર ટહુકો'), T('tahuko', 'body', d.tahuko), T('tahukoBy', 'small', d.tahukoBy)]
    case 'sneh': return [...om, sub('h1', 'સ્નેહાધીન'), { key: 'snehadhin', type: 'cols', items: list(d.snehadhin) }, rule('r1'), sub('h2', 'દર્શનાભિલાષી'), { key: 'darshan', type: 'cols', items: list(d.darshan) }]
    case 'mosal': return [...om, sub('h1', 'મોસાળ પક્ષ'), T('mosal', 'body', d.mosal), rule('r1'), sub('h2', 'ભાણેજ પક્ષ'), T('bhanej', 'body', d.bhanej), rule('r2'), sub('h3', 'શુભેચ્છક'), T('shubhechhak', 'body', d.shubhechhak)]
    case 'aangan': return [...om, sub('h1', 'અવસરનું આંગણું'), T('aangan', 'body', d.aangan), rule('r1'), sub('h2', 'ઈ - આમંત્રણ'), T('eAmantran', 'body', d.eAmantran), T('family', 'title', d.family), T('wait', 'small', 'આપના આગમનની પ્રતીક્ષામાં...')]
    default: return []
  }
  }
  const blocks = base()
  return [...(blocks.length ? blocks : om), ...extras, ...invite].filter(b => b.type === 'text' ? String(b.text || '').trim() : b.items ? b.items.length : true)
    // નીચે લખાણ ન હોય તેવું મથાળું ન બતાવો
    .filter((b, i, all) => !/^h\d$/.test(b.key) || (all[i + 1] && all[i + 1].role !== 'sub' && all[i + 1].type !== 'rule'))
}

export const uid = () => Math.random().toString(36).slice(2, 10)

export function newProject(themeId = 'garden') {
  const t = THEMES[themeId]
  const project = {
    id: uid(), name: 'નવી કંકોત્રી', folder: 'મારી કંકોત્રી', themeId,
    data: { ...DEFAULT_DATA },
    pages: PAGE_KINDS.slice(0, 8).map(([kind]) => ({ id: uid(), kind })),
    custom: {},
    extras: [],
    style: {},
    fonts: { title: t.title, body: t.body },
    anim: { transition: 'mix', text: 'depth', particles: t.particles, seconds: 7, intro: true, cinema: true, shine: true },
    music: { mode: 'shehnai' },
    updated: Date.now(),
  }
  if (t.preset) applyTheme(project, themeId)
  return project
}
