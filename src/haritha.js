// "હરિત મહેલ": લીલો-ivory-સોનેરી, ચમેલી, પિત્તળ ના દીવા અને ઉરલી. layer: [પાછળ, ઉપર, ડાબે, જમણે, નીચે]
import { svg, range, rand, n, at, peacock } from './mahal'

const GOLD = '#c9a04a'
const leaf = (x, y, s, rot, c) => at(x, y, s, rot, `<path d="M0 0C22-30 66-30 104 0C66 30 22 30 0 0Z" fill="${c}"/><path d="M6 0H88" stroke="#d9e3b8" stroke-width="2" opacity=".55"/>`)
const jasmine = (x, y, s, rot) => at(x, y, s, rot, range(6).map(k => `<path transform="rotate(${k * 60})" d="M0 0C-16-10-17-34 0-44C17-34 16-10 0 0Z" fill="#fffdf2" stroke="#e8dfc0" stroke-width="1.5"/>`).join('') + '<circle r="9" fill="#f2bc3c"/>')
const GREENS = ['#1f4d34', '#2f6a42', '#46804c', '#143a28']
// પાન અને ચમેલી નો ગુચ્છો
const bush = (x, y, r, seed, flowers = 3) =>
  range(22).map(k => leaf(x + (rand(seed + k) - .5) * r, y + (rand(seed + k + 7) - .5) * r, .5 + rand(seed + k + 3) * .7, rand(seed + k + 11) * 360, GREENS[k % 4])).join('') +
  range(flowers).map(k => jasmine(n(x + (rand(seed + k + 31) - .5) * r * 1.3), n(y + (rand(seed + k + 37) - .5) * r * 1.3), .65 + rand(seed + k) * .5, rand(k + seed) * 60)).join('')

const lamp = (x, len) => `<path d="M${x} 0V${len}" stroke="${GOLD}" stroke-width="4" stroke-dasharray="3 7"/>` + at(x, len, 1, 0,
  `<circle cy="52" r="70" fill="#ffd66b" opacity=".22"/><path d="M-12 0H12L24 22H-24Z" fill="${GOLD}"/><path d="M-30 22H30L22 76Q0 92-22 76Z" fill="#f7d98a" opacity=".92"/><path d="M-30 22H30M-22 76Q0 92 22 76M-13 24V82M13 24V82" stroke="#96702a" stroke-width="4" fill="none"/><path d="M0 36q13 18 0 30q-13-12 0-30Z" fill="#fff3bd"/><circle cy="100" r="7" fill="${GOLD}"/>`)

const back = () => svg(`<defs><radialGradient id="g" cx="50%" cy="42%" r="68%"><stop offset="0" stop-color="#fffdf4"/><stop offset=".62" stop-color="#f4ecd2"/><stop offset="1" stop-color="#b9c29a"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#g)"/>` +
  range(120).map(k => `<circle cx="${n(rand(k) * 1080)}" cy="${n(rand(k * 3 + 2) * 1920)}" r="${n(1 + rand(k + 5) * 3)}" fill="${GOLD}" opacity=".35"/>`).join(''))

function top() {
  const inner = 'M84 820C84 560 92 500 150 450C130 360 210 300 300 320C330 230 450 200 540 120C630 200 750 230 780 320C870 300 950 360 930 450C988 500 996 560 996 820'
  const shape = 'M0 0H1080V820H996C996 560 988 500 930 450C950 360 870 300 780 320C750 230 630 200 540 120C450 200 330 230 300 320C210 300 130 360 150 450C92 500 84 560 84 820H0Z'
  const lattice = range(15).map(r => range(19).map(c => `<path transform="translate(${c * 60 + (r % 2) * 30} ${r * 56})" d="M0-22L20 0L0 22L-20 0Z" fill="none" stroke="#4d7a58" stroke-width="2"/>`).join('')).join('')
  const leaves = [[20, 30, 210], [190, 20, 150], [1060, 30, 210], [890, 20, 150], [30, 260, 150], [1050, 260, 150], [360, 8, 90], [720, 8, 90], [20, 470, 110], [1060, 470, 110]].map(([x, y, r], i) => bush(x, y, r, i * 17 + 1, i < 6 ? 4 : 2)).join('')
  return svg(`<defs><clipPath id="c"><path d="${shape}"/></clipPath></defs><path d="${shape}" fill="#1d4433"/><g clip-path="url(#c)" opacity=".6">${lattice}</g><path d="${inner}" fill="none" stroke="${GOLD}" stroke-width="18"/><path d="${inner}" fill="none" stroke="#fbe9ae" stroke-width="5"/>${leaves}${lamp(132, 470)}${lamp(948, 470)}${lamp(540, 66)}`)
}

const column = () => `<rect x="0" y="760" width="62" height="1160" fill="#1d4433"/><path d="M62 760V1920M76 760V1920" stroke="${GOLD}" stroke-width="7"/>` +
  range(12).map(k => `<path transform="translate(31 ${810 + k * 96})" d="M0-34L22 0L0 34L-22 0Z" fill="none" stroke="${GOLD}" stroke-width="3"/>`).join('') +
  range(7).map(k => bush(34, 900 + k * 165, 80, 200 + k * 9, k % 2)).join('')
const left = () => svg(column())
const right = () => svg(`<g transform="translate(1080 0) scale(-1 1)">${column()}</g>`)

const lotus = (x, y, s, c) => at(x, y, s, 0, [-70, -36, 36, 70, 0].map(a => `<path transform="rotate(${a})" d="M0 0C-20-14-22-44 0-60C22-44 20-14 0 0Z" fill="${c}" stroke="#fff6dc" stroke-width="2"/>`).join(''))
function bottom() {
  const urli = `<path d="M360 1752Q390 1850 540 1856Q690 1850 720 1752Z" fill="url(#b)"/><ellipse cx="540" cy="1752" rx="190" ry="34" fill="#e9c871"/><ellipse cx="540" cy="1752" rx="164" ry="24" fill="#2b6654"/>` +
    lotus(480, 1752, .8, '#fffaf0') + lotus(600, 1752, .8, '#fffaf0') + lotus(540, 1746, 1.15, '#f0b9b4') +
    `<path d="M440 1850h200l26 40H414Z" fill="url(#b)"/><path d="M372 1780Q540 1826 708 1780" stroke="#8a672a" stroke-width="6" fill="none" stroke-dasharray="6 16"/>`
  const goldBird = (x, flip) => at(x, 1800, 1.3, 0, peacock(0, 0, flip).replace(/#14806e|#1c55a8|#1b3f8f/g, '#b9903e'))
  return svg(`<defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dc92"/><stop offset=".55" stop-color="#c29640"/><stop offset="1" stop-color="#8a672a"/></linearGradient></defs>` +
    bush(120, 1880, 230, 61, 6) + bush(960, 1880, 230, 71, 6) + bush(330, 1910, 130, 81, 3) + bush(750, 1910, 130, 91, 3) + urli + goldBird(210, 1) + goldBird(870, -1))
}

let cache
export function harithaPages() {
  cache ??= (() => {
    const layers = [back(), top(), left(), right(), bottom()]
    return [{ layers, parts: true, noMonogram: true, ribbon: '#1d5a3c', area: { x: 130, y: 330, w: 820, h: 1270 }, ink: '#35301f', head: '#1d5a3c', name: '#9a1f36', ganesh: 'gold' }]
  })()
  return cache
}
