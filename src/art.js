// નવી થીમ ની art code થી બને છે, એટલે રંગ બદલી શકાય.
// દરેક પેજ ના ત્રણ layer: [પાછળ, બગીચો/શણગાર, frame] - video માં ઊંડાણ દેખાય.

const svg = (body) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${body}</svg>`)
const range = (n) => Array.from({ length: n }, (_, i) => i)
const rand = i => { const v = Math.sin(i * 57.3 + 7.1) * 43758.5; return v - Math.floor(v) }
const n = v => Math.round(v * 10) / 10

const at = (x, y, s, rot, inner) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${n(s)})">${inner}</g>`
const leaf = (c, o = 1) => `<path d="M0 0C18-26 62-26 92 0C62 26 18 26 0 0Z" fill="${c}" opacity="${o}"/><path d="M4 0H74" stroke="#fff" stroke-width="1.5" opacity=".35"/>`
const petal = (c, o) => `<path d="M0 0C-26-18-30-58 0-74C30-58 26-18 0 0Z" fill="${c}" opacity="${o}"/>`
const flower = (c, heart, petals = 8, o = .92) =>
  range(petals).map(i => `<g transform="rotate(${i * 360 / petals})">${petal(c, o)}</g>`).join('') +
  range(petals).map(i => `<g transform="rotate(${i * 360 / petals + 180 / petals}) scale(.6)">${petal('#fff', .35)}</g>`).join('') +
  `<circle r="17" fill="${heart}"/><circle r="8" fill="#fff" opacity=".45"/>`
const marigold = (c) => range(12).map(i => `<circle cx="${n(Math.cos(i * .524) * 15)}" cy="${n(Math.sin(i * .524) * 15)}" r="9" fill="${c}"/>`).join('') + `<circle r="14" fill="#ffc93c"/>`
const lotus = (c) => [-64, -34, 34, 64, 0].map(a => `<g transform="rotate(${a})">${petal(c, .95)}</g>`).join('') + petal('#fff', .3)

// ખૂણા ની વેલ
function spray(x, y, rot, p, seed, full = true) {
  const leaves = range(16).map(i => at((i % 2 ? 1 : -1) * 20 + i * 22, Math.sin(i * .8) * 34 + i * i * .35, .5 + rand(seed + i) * .55, (i % 2 ? 1 : -1) * (30 + rand(i) * 40), leaf(p.leaf, .9))).join('')
  const flowers = full ? [[30, 20, 1.3], [150, -5, .8], [70, 110, .75], [250, 60, .55]].map(([fx, fy, s], i) => at(fx, fy, s, rand(seed + i) * 60, flower(i % 2 ? p.flower2 : p.flower, p.gold, i % 2 ? 6 : 9))).join('') : ''
  return at(x, y, 1, rot, leaves + flowers)
}

const paper = (p, extra = '') => `<defs><radialGradient id="p" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="${p.paper}"/><stop offset="1" stop-color="${p.bg}"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#p)"/>${extra}`
const wash = (p, seed) => range(9).map(i => {
  const x = i % 2 ? rand(seed + i) * 300 : 1080 - rand(seed + i) * 300
  return `<radialGradient id="w${i}"><stop offset="0" stop-color="${i % 3 ? p.flower : p.leaf}" stop-opacity=".28"/><stop offset="1" stop-color="${p.flower}" stop-opacity="0"/></radialGradient><ellipse cx="${n(x)}" cy="${n(rand(seed + i + 9) * 1920)}" rx="${n(180 + rand(i) * 200)}" ry="${n(150 + rand(i + 3) * 170)}" fill="url(#w${i})"/>`
}).join('')
const dots = (color, count, seed, r = 3, o = .35) => range(count).map(i => `<circle cx="${n(rand(seed + i) * 1080)}" cy="${n(rand(seed + i * 3 + 1) * 1920)}" r="${n(rand(i) * r + 1)}" fill="${color}" opacity="${o}"/>`).join('')

const arch = (x, y, w, h) => {
  const r = w / 2, b = y + h
  return `M${x} ${b}V${y + r * .9}C${x} ${y + r * .25} ${x + r * .55} ${y + r * .3} ${x + r} ${y}C${x + r * 1.45} ${y + r * .3} ${x + w} ${y + r * .25} ${x + w} ${y + r * .9}V${b}Z`
}
const goldLine = (d, p, w = 4) => `<path d="${d}" fill="none" stroke="${p.gold}" stroke-width="${w}"/>`

// ---------- 1. સાદગી: હાથે દોરેલી રેખા ----------
function sadgi(p, i) {
  const shape = i % 4
  const frame = shape === 0 ? goldLine(arch(80, 100, 920, 1720), p) + goldLine(arch(100, 132, 880, 1668), p, 1.5)
    : shape === 1 ? goldLine('M70 70H1010V1850H70Z', p, 3) + goldLine('M94 94H986V1826H94Z', p, 1)
      : shape === 2 ? goldLine('M90 500C90 200 300 90 540 90S990 200 990 500V1420C990 1720 780 1830 540 1830S90 1720 90 1420Z', p, 3)
        : goldLine('M60 60H1020V1860H60Z', p, 2) + [[60, 60, 0], [1020, 60, 90], [1020, 1860, 180], [60, 1860, 270]].map(([x, y, r]) => at(x, y, 1, r, goldLine('M0 120C90 120 120 90 120 0M0 80C60 80 80 60 80 0', p, 2))).join('')
  const line = (x, y, s, rot) => at(x, y, s, rot, `<g fill="none" stroke="${p.leaf}" stroke-width="3" stroke-linecap="round"><path d="M0 0C90-20 190-10 300-90"/>${range(9).map(k => `<path d="M${28 * k + 20} ${n(-6 - k * k)}q${k % 2 ? 10 : 40} ${k % 2 ? 46 : -52} ${k % 2 ? 56 : 66} ${k % 2 ? 40 : -34}q-34 ${k % 2 ? 6 : -2} -66 ${k % 2 ? -40 : 34}"/>`).join('')}</g>` + at(30, -8, .8, -20, flower(p.flower, p.gold, 6, .7)))
  return [
    paper(p, dots(p.gold, 90, i, 2, .25)),
    line(60, 1800, 1.15, -18) + at(1020, 1800, 1.15, 18, `<g transform="scale(-1 1)">${line(0, 0, 1, 0)}</g>`) + at(540, 1795, .8, 0, lotus(p.flower)),
    frame + line(70, 260, .8, -40) + `<g transform="translate(1080 0) scale(-1 1)">${line(70, 260, .8, -40)}</g>`,
  ]
}

// ---------- 2. બાંધણી - પટોળા - તોરણ ----------
function patola(p, i) {
  const band = (y, flip) => range(12).map(k => {
    const x = k * 90 + 45
    return `<g transform="translate(${x} ${y}) scale(1 ${flip})"><path d="M0-62L45 0L0 62L-45 0Z" fill="${k % 2 ? p.flower : p.leaf}"/><path d="M0-40L29 0L0 40L-29 0Z" fill="${p.gold}"/><path d="M0-20L14 0L0 20L-14 0Z" fill="${p.paper}"/></g>`
  }).join('') + `<path d="M0 ${y - 70}H1080M0 ${y + 70}H1080" stroke="${p.gold}" stroke-width="8"/>`
  const bandhani = range(11).map(r => range(8).map(c => `<g transform="translate(${c * 150 + (r % 2) * 75} ${r * 170 + 120})" fill="none" stroke="${p.flower}" stroke-width="3" opacity=".13"><circle r="9"/><circle cy="-24" r="5"/><circle cy="24" r="5"/><circle cx="-24" r="5"/><circle cx="24" r="5"/></g>`).join('')).join('')
  const toran = range(9).map(k => {
    const x = k * 135, len = k % 2 ? 4 : 6
    return range(len).map(j => at(x, 190 + j * 42, 1, 0, marigold(j % 2 ? '#e86a17' : '#f4a11d'))).join('') + at(x, 190 + len * 42 + 14, .55, 90, leaf(p.leaf))
  }).join('') + range(8).map(k => `<path d="M${k * 135} 170q67 90 135 0" fill="none" stroke="#f4a11d" stroke-width="18" stroke-dasharray="4 16" stroke-linecap="round"/>`).join('')
  return [
    paper(p, bandhani),
    band(1830, -1) + [150, 930].map(x => at(x, 1735, 1.25, 0, lotus(p.flower))).join('') + at(540, 1745, .9, 0, lotus(p.flower2)),
    `<rect x="26" y="26" width="1028" height="1868" fill="none" stroke="${p.gold}" stroke-width="6"/><rect x="46" y="46" width="988" height="1828" fill="none" stroke="${p.flower}" stroke-width="3"/>` + band(80, 1) + (i % 2 ? '' : toran) + (i % 2 ? spray(40, 190, 45, p, i) + `<g transform="translate(1080 0) scale(-1 1)">${spray(40, 190, 45, p, i + 5)}</g>` : ''),
  ]
}

// ---------- 3. ગુલાબી watercolor ----------
function blush(p, i) {
  const s = i % 4
  const top = s % 2 ? spray(1030, 90, 140, p, i) + spray(40, 1830, -40, p, i + 4) : spray(40, 90, 40, p, i) + spray(1030, 1830, 220, p, i + 4)
  const other = s % 2 ? spray(60, 70, 30, p, i + 8, false) + spray(1010, 1850, 210, p, i + 9, false) : spray(1020, 70, 150, p, i + 8, false) + spray(60, 1850, -30, p, i + 9, false)
  return [
    paper(p, wash(p, i * 11 + 3)),
    top + other,
    (s < 2 ? goldLine(arch(110, 130, 860, 1650), p, 3) : goldLine('M110 130H970V1780H110Z', p, 2) + goldLine('M128 148H952V1762H128Z', p, 1)) + dots(p.gold, 60, i + 20, 3, .6),
  ]
}

// ---------- 4. રોયલ પન્ના ----------
function emerald(p, i) {
  const mandala = (x, y, r, o) => at(x, y, r / 100, 0, `<g fill="none" stroke="${p.gold}" stroke-width="1.4" opacity="${o}">${range(24).map(k => `<g transform="rotate(${k * 15})">${'<path d="M0 0C-16-30-12-70 0-96C12-70 16-30 0 0Z"/>'}<circle cy="-108" r="5"/></g>`).join('')}<circle r="40"/><circle r="70"/><circle r="120"/></g>`)
  const diya = (x, len) => `<path d="M${x} 0V${len}" stroke="${p.gold}" stroke-width="3" stroke-dasharray="2 9"/>` + at(x, len, 1, 0, `<circle cy="34" r="56" fill="#ffd76a" opacity=".18"/><path d="M-30 30Q0 72 30 30Z" fill="${p.gold}"/><path d="M0-4C20 14 14 28 0 30C-14 28-20 14 0-4Z" fill="#ffd76a"/>`)
  return [
    paper(p, mandala(540, i % 2 ? 1500 : 500, 420, .14) + dots(p.gold, 160, i + 2, 2.5, .5)),
    mandala(0, 1920, 360, .75) + mandala(1080, 1920, 360, .75) + range(5).map(k => at(140 + k * 200, 1880, k % 2 ? 1 : 1.35, 0, lotus(k % 2 ? p.flower2 : p.flower))).join(''),
    goldLine(arch(70, 90, 940, 1720), p, 6) + goldLine(arch(94, 128, 892, 1660), p, 1.5) + diya(100, 300) + diya(980, 300) + diya(180, 170) + diya(900, 170),
  ]
}

const make = (draw, p, look) => range(4).map(i => ({ layers: draw(p, i).map(svg), ...look(p) }))

export const ART_THEMES = {
  sadgi: {
    label: 'સાદગી (simple)', title: 'Rasa', body: 'Anek Gujarati', particles: 'petals', draw: sadgi,
    palette: { bg: '#f3ece0', paper: '#fffdf8', gold: '#b08d4c', leaf: '#6f8a6a', flower: '#d79a93', flower2: '#e8bfb4', ink: '#3f3a33', head: '#4f6b4c', name: '#9b4a52' },
  },
  patola: {
    label: 'બાંધણી - પટોળા', title: 'Kumar One', body: 'Baloo Bhai 2', particles: 'marigold', draw: patola,
    palette: { bg: '#f6e2b8', paper: '#fff8e6', gold: '#d49a1f', leaf: '#1d6b4f', flower: '#a4182f', flower2: '#e2603a', ink: '#4a1c12', head: '#a4182f', name: '#14575a' },
  },
  blush: {
    label: 'ગુલાબી બગીચો', title: 'Farsan', body: 'Hind Vadodara', particles: 'petals', draw: blush,
    palette: { bg: '#f6dcd8', paper: '#fff9f6', gold: '#c2964f', leaf: '#8ba38a', flower: '#d9788c', flower2: '#f0b4b0', ink: '#4a3436', head: '#8d3f55', name: '#a8435f' },
  },
  emerald: {
    label: 'રોયલ પન્ના', title: 'Shrikhand', body: 'Noto Serif Gujarati', particles: 'sparkle', draw: emerald,
    palette: { bg: '#062a24', paper: '#12503f', gold: '#e0b450', leaf: '#2f7a58', flower: '#c9546e', flower2: '#e79aa8', ink: '#fbf0d8', head: '#ffd97e', name: '#ffe9b0' },
  },
}

export const PALETTE_NAMES = [['bg', 'કિનારી ની જમીન'], ['paper', 'વચ્ચે ની જમીન'], ['gold', 'સોનેરી'], ['leaf', 'પાન'], ['flower', 'ફૂલ ૧'], ['flower2', 'ફૂલ ૨']]

const cache = new Map()
export function artPages(id, palette) {
  const t = ART_THEMES[id]
  const p = { ...t.palette, ...palette }
  const key = id + JSON.stringify(p)
  if (!cache.has(key)) {
    const dark = id === 'emerald'
    const area = id === 'patola' ? { x: 120, y: 420, w: 840, h: 1220 } : { x: 150, y: id === 'emerald' ? 330 : 270, w: 780, h: id === 'emerald' ? 1320 : 1360 }
    cache.set(key, make(t.draw, p, () => ({ area, ink: p.ink, head: p.head, name: p.name, ganesh: dark ? 'gold' : 'red', shadow: dark })))
    if (cache.size > 12) cache.delete(cache.keys().next().value)
  }
  return cache.get(key)
}
