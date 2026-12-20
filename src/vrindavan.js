// "વૃંદાવન" થીમ: સોનેરી કમાન, સંધ્યા નું તળાવ, મંદિર, ગાય, કમળ અને ફૂલ ની સેર. layer: [પાછળ, ઉપર, ડાબે, જમણે, નીચે]
import { svg, range, rand, n, at, bloom, dome, peacock } from './mahal'

const G = '#c2923a'

function back(i) {
  const skies = [['#f6dfae', '#fdf0d2', '#f3c583'], ['#f3d9b4', '#fcecd6', '#eeb794'], ['#efdfb2', '#fbf3da', '#e9c47c'], ['#f7d7a8', '#fdebc9', '#eaa877']]
  const [a, b, c] = skies[i]
  const temples = range(6).map(k => { const x = 90 + k * 180, h = 90 + rand(k + i) * 110; return `<g opacity=".35"><rect x="${x - 45}" y="${n(1420 - h)}" width="90" height="${n(h)}" fill="#a9712f"/>${dome(x, n(1420 - h), 78, '#a9712f')}</g>` }).join('')
  const shine = range(46).map(k => `<path d="M${n(rand(k + 3) * 1000)} ${n(1440 + rand(k + 60) * 420)}h${n(30 + rand(k) * 110)}" stroke="#fff6da" stroke-width="${n(2 + rand(k + 9) * 3)}" opacity=".7"/>`).join('')
  return svg(`<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset=".74" stop-color="${c}"/></linearGradient><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e7b469"/><stop offset="1" stop-color="#7f8a6a"/></linearGradient><radialGradient id="sun"><stop offset="0" stop-color="#fffbe4"/><stop offset=".35" stop-color="#ffe4a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#s)"/><circle cx="540" cy="1330" r="330" fill="url(#sun)"/>${temples}<rect y="1420" width="1080" height="500" fill="url(#w)"/>${shine}`)
}

// ફૂલ ની સેર નો પડદો
const garland = () => range(27).map(k => {
  const x = 20 + k * 40, len = 4 + Math.round(rand(k + 2) * 3) + (k < 5 || k > 21 ? 5 : 0)
  return range(len).map(j => at(x, 26 + j * 30, 1, rand(k * 9 + j) * 60, range(5).map(p => `<ellipse transform="rotate(${p * 72})" cy="-7" rx="7" ry="10" fill="${['#b8243f', '#d9536a', '#e8829a', '#f6b4bd'][(k + j) % 4]}"/>`).join('') + '<circle r="4" fill="#f7d26a"/>')).join('') + `<circle cx="${x}" cy="${40 + len * 30}" r="9" fill="${G}"/>`
}).join('')

// કમાન ના રંગ: [આછો, ઘેરો, કોતરણી]
const ARCH = [['#f3d58c', '#d3a44c', '#8d641f'], ['#e9a3a0', '#b4535c', '#f7d9a8'], ['#8fc0b4', '#3f7f78', '#f2dfa8'], ['#fbf1dc', '#e4cda0', '#b08a46']]

function top(i) {
  const [c1, c2, line] = ARCH[i]
  const inner = 'M92 700C92 560 110 500 170 470C150 390 220 340 290 355C310 270 440 260 540 180C640 260 770 270 790 355C860 340 930 390 910 470C970 500 988 560 988 700'
  const shape = 'M0 0H1080V700H988C988 560 970 500 910 470C930 390 860 340 790 355C770 270 640 260 540 180C440 260 310 270 290 355C220 340 150 390 170 470C110 500 92 560 92 700H0Z'
  const carve = range(8).map(r => range(16).map(c => `<g transform="translate(${c * 72 + (r % 2) * 36} ${r * 68 + 30})" fill="none" stroke="${line}" stroke-width="2.5"><circle r="22"/><path d="M0-22C9-8 9 8 0 22C-9 8-9-8 0-22M-22 0C-8-9 8-9 22 0C8 9-8 9-22 0"/></g>`).join('')).join('')
  return svg(`<defs><linearGradient id="o" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset=".5" stop-color="${c2}"/><stop offset="1" stop-color="${c1}"/></linearGradient><clipPath id="c"><path d="${shape}"/></clipPath></defs><path d="${shape}" fill="url(#o)"/><g clip-path="url(#c)">${carve}</g><path d="${inner}" fill="none" stroke="#8d641f" stroke-width="16"/><path d="${inner}" fill="none" stroke="#fff0bd" stroke-width="5"/>${garland()}`)
}

const pillar = () => `<rect x="20" y="640" width="70" height="1160" fill="url(#p)"/>` + range(10).map(k => `<rect x="10" y="${700 + k * 112}" width="90" height="16" rx="6" fill="#a9772c"/><circle cx="55" cy="${756 + k * 112}" r="22" fill="none" stroke="#fff0bd" stroke-width="4"/>`).join('') +
  `<path d="M0 610H118L96 668H14Z" fill="#c2923a"/><path d="M4 1790H106L126 1880H-16Z" fill="#c2923a"/>` + range(8).map(k => bloom(58 + Math.sin(k * 2) * 30, 720 + k * 140, 24 + (k % 3) * 6, k * 5 + 1)).join('')
const side = flip => svg(`<defs><linearGradient id="p" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b9862f"/><stop offset=".45" stop-color="#f4d892"/><stop offset="1" stop-color="#b9862f"/></linearGradient></defs><g${flip ? ' transform="translate(1080 0) scale(-1 1)"' : ''}>${pillar()}</g>`)

const cow = (x, y, s, flip) => at(x, y, s, 0, `<g transform="scale(${flip} 1)"><path d="M-110-40Q-116-104-40-100Q30-112 66-90L84-134Q96-156 122-146L152-112Q160-90 138-86Q116-84 104-96L92-52Q84-20 56-18V46H40V-14H12V46H-4V-18H-52V46H-68V-20H-84V46H-100V-26Z" fill="#fdf6e8" stroke="#c9a86c" stroke-width="3"/><circle cx="-60" cy="-70" r="15" fill="#d98a4a"/><circle cx="6" cy="-56" r="11" fill="#d98a4a"/><circle cx="44" cy="-80" r="8" fill="#d98a4a"/><path d="M96-142q-6-30 14-38M118-146q14-24 30-16" stroke="#c2923a" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="128" cy="-120" r="4" fill="#3a2418"/><path d="M80-112Q100-76 122-92" stroke="#b8243f" stroke-width="8" fill="none"/><circle cx="102" cy="-72" r="9" fill="#e6bd62"/><path d="M-110-66Q-134-30-120 10" stroke="#c9a86c" stroke-width="6" fill="none"/></g>`)

const lotus = (x, y, s, c) => at(x, y, s, 0, [-72, -38, 38, 72, 0].map(a => `<path transform="rotate(${a})" d="M0 0C-20-14-22-44 0-60C22-44 20-14 0 0Z" fill="${c}" stroke="#fff4e2" stroke-width="2"/>`).join(''))
const pads = seed => range(16).map(k => { const x = n(rand(k + seed) * 1080), y = n(1800 + rand(k + seed + 36) * 110); return `<ellipse cx="${x}" cy="${y}" rx="72" ry="20" fill="${k % 2 ? '#56784a' : '#6d8d52'}"/>` + (k % 2 ? '' : lotus(x, y - 6, .75 + rand(k) * .6, k % 4 ? '#e8829a' : '#f6c2cc')) }).join('')
const banks = '<path d="M0 1800Q200 1730 420 1790L420 1920H0Z" fill="#8a7a44"/><path d="M660 1790Q880 1730 1080 1800V1920H660Z" fill="#8a7a44"/>'
const diya = (x, y, s) => at(x, y, s, 0, `<circle cy="-22" r="34" fill="#ffd66b" opacity=".35"/><path d="M-34 0Q0 34 34 0Z" fill="#b5652c"/><path d="M0-42q14 22 0 34q-14-12 0-34Z" fill="#ffb627"/>`)
// લગ્ન મંડપ
const mandap = `<path d="M330 1650Q540 1470 750 1650Z" fill="#b8243f"/><path d="M330 1650${range(10).map(k => 'q21 34 42 0').join('')}Z" fill="#e6bd62"/>` +
  [352, 456, 624, 728].map(x => `<rect x="${x - 9}" y="1650" width="18" height="180" fill="#c2923a"/>`).join('') +
  dome(540, 1530, 70, '#e6bd62') + `<rect x="310" y="1830" width="460" height="30" fill="#d9b36a"/><path d="M510 1826q30-90 60 0Z" fill="#ff9a2e"/>`
// દરેક પેજ નું નીચે નું દૃશ્ય
const BOTTOMS = [
  () => banks + cow(190, 1750, .95, 1) + cow(905, 1745, .95, -1) + cow(80, 1790, .6, 1) + pads(4),
  () => banks + at(230, 1770, 1.35, 0, peacock(0, 0, 1)) + at(850, 1770, 1.35, 0, peacock(0, 0, -1)) + pads(24),
  () => banks + mandap + bloom(150, 1800, 80, 5) + bloom(930, 1800, 80, 15),
  () => pads(44) + pads(64) + range(9).map(k => diya(90 + k * 112, 1770 + (k % 2) * 56, 1)).join(''),
]

let cache
export function vrindavanPages() {
  cache ??= (() => {
    const sides = [side(false), side(true)]
    return range(4).map(i => ({
      layers: [back(i), top(i), ...sides, svg(BOTTOMS[i]())], parts: true, noMonogram: true,
      area: { x: 140, y: 350, w: 800, h: 1180 }, ink: '#3f2410', head: '#8c1c2c', name: '#1d4f7a', ganesh: 'red',
    }))
  })()
  return cache
}
