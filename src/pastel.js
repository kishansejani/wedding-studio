// "મોતી મહેલ" થીમ: હળવા ivory રંગ, દરેક પેજ પર અલગ દૃશ્ય. layer: [પાછળ, ઉપર, ડાબે, જમણે, નીચે]
import { svg, range, rand, n, at, bloom, peacock, dome } from './mahal'

const INK = '#b49a72'
const BG = [['#fbe9e6', '#fffaf2'], ['#f4efe4', '#fffcf5'], ['#e9f0ee', '#fffaf0'], ['#f9e7e0', '#fff8ee'], ['#fbeee4', '#fffbf3'], ['#f3eadc', '#fffaf1'], ['#f8e4e6', '#fff9f4'], ['#efe9e0', '#fffdf8']]

// પાછળ: હળવો રંગ, ઝાંખા ગુંબજ અને બિંદુ
function back(i) {
  const [a, b] = BG[i]
  const far = range(5).map(k => `<g opacity=".13">${dome(140 + k * 200, 1420 - (k % 2) * 90, 130, INK)}<rect x="${75 + k * 200}" y="${1430 - (k % 2) * 90}" width="130" height="400" fill="${INK}"/></g>`).join('')
  const dots = range(90).map(k => `<circle cx="${n(rand(k + i) * 1080)}" cy="${n(rand(k * 3 + i + 1) * 1920)}" r="${n(1 + rand(k) * 2.5)}" fill="#d4af6a" opacity=".45"/>`).join('')
  return svg(`<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#g)"/>${far}${dots}`)
}

// જાળી વાળી સફેદ કમાન
function laceArch() {
  const inner = 'M90 760C90 520 100 470 160 430C150 360 210 320 280 330C300 250 390 230 450 250C480 190 510 180 540 130C570 180 600 190 630 250C690 230 780 250 800 330C870 320 930 360 920 430C980 470 990 520 990 760'
  const shape = 'M0 0H1080V760H990C990 520 980 470 920 430C930 360 870 320 800 330C780 250 690 230 630 250C600 190 570 180 540 130C510 180 480 190 450 250C390 230 300 250 280 330C210 320 150 360 160 430C100 470 90 520 90 760H0Z'
  const holes = range(11).map(r => range(14).map(c => `<g transform="translate(${c * 82 + (r % 2) * 41} ${r * 72 + 20})" fill="none" stroke="#cdb48a" stroke-width="2"><circle r="24"/><path d="M0-24C10-8 10 8 0 24C-10 8-10-8 0-24M-24 0C-8-10 8-10 24 0C8 10-8 10-24 0"/></g>`).join('')).join('')
  return `<defs><clipPath id="a"><path d="${shape}"/></clipPath></defs><path d="${shape}" fill="#f7ecd9"/><g clip-path="url(#a)">${holes}</g><path d="${inner}" fill="none" stroke="#c9a86c" stroke-width="12"/><path d="${inner}" fill="none" stroke="#fffaf0" stroke-width="4"/>`
}

// લટકતી ફૂલ ની સેર
const strings = (seed, colors) => range(13).map(k => {
  const x = 45 + k * 82.5, len = 3 + Math.round(rand(seed + k) * 5) - (k > 3 && k < 9 ? 2 : 0)
  return `<path d="M${x} 0V${len * 46 + 40}" stroke="#7d9566" stroke-width="3"/>` +
    range(len).map(j => at(x, 70 + j * 46, 1, rand(k + j) * 60, range(6).map(p => `<ellipse transform="rotate(${p * 60})" cy="-9" rx="6" ry="10" fill="${colors[(k + j) % colors.length]}"/>`).join('') + '<circle r="5" fill="#ffe08a"/>')).join('') +
    at(x, 70 + len * 46, 1, 0, '<path d="M-11 0Q-11-16 0-18Q11-16 11 0Z" fill="#d4a23c"/><circle cy="7" r="5" fill="#d4a23c"/>')
}).join('')

const vine = (flip, seed) => `<g${flip ? ' transform="translate(1080 0) scale(-1 1)"' : ''}>` +
  [[40, 40, 80], [150, 30, 60], [30, 170, 62], [250, 24, 46], [40, 290, 46], [330, 20, 34], [30, 390, 34]].map(([x, y, r], i) => bloom(x, y, r, seed + i * 7)).join('') + '</g>'

function pillar(x) {
  return `<rect x="${x - 34}" y="640" width="68" height="1100" fill="#f3e7d2"/>` + range(3).map(k => `<path d="M${x - 16 + k * 16} 700V1660" stroke="#cdb48a" stroke-width="3"/>`).join('') +
    `<path d="M${x - 62} 640H${x + 62}L${x + 40} 700H${x - 40}Z" fill="#e8d5b2"/><rect x="${x - 70}" y="618" width="140" height="24" rx="8" fill="#c9a86c"/><path d="M${x - 40} 1680H${x + 40}L${x + 62} 1760H${x - 62}Z" fill="#e8d5b2"/><rect x="${x - 72}" y="1756" width="144" height="30" rx="8" fill="#c9a86c"/>` + dome(x, 610, 100, '#f0dfbd')
}

const lotusFlower = (x, y, s, c = '#e58da0') => at(x, y, s, 0, [-70, -36, 36, 70, 0].map(a => `<path transform="rotate(${a})" d="M0 0C-20-14-22-44 0-60C22-44 20-14 0 0Z" fill="${c}" stroke="#fff" stroke-width="2"/>`).join(''))
const pond = (seed) => `<path d="M0 1700Q270 1672 540 1698T1080 1692V1920H0Z" fill="#b9d8d6"/>` +
  range(14).map(k => `<path d="M${n(rand(seed + k) * 980)} ${n(1730 + rand(seed + k + 20) * 170)}q45 9 90 0" stroke="#fff" stroke-width="4" fill="none" opacity=".8"/>`).join('') +
  range(11).map(k => { const x = n(k * 104 + rand(k + seed) * 40), y = n(1790 + (k % 3) * 42); return `<ellipse cx="${x}" cy="${y + 8}" rx="68" ry="19" fill="#6f9d74"/>` + lotusFlower(x, y, .8 + (k % 2) * .35, k % 4 === 1 ? '#f4c2cc' : '#e58da0') }).join('')

// હાથે દોરેલા વર-કન્યા
const bride = (x, y, s) => at(x, y, s, 0, `<path d="M-20-150C-60-90-88-10-96 70Q0 100 96 70C86-10 60-90 22-150Z" fill="#c5283d"/><path d="M-90 50Q0 78 90 50M-78 14Q0 38 78 14" stroke="#e6bd62" stroke-width="7" fill="none"/><path d="M-22-152L-26-214Q0-228 26-214L22-152Z" fill="#a81f36"/><circle cy="-250" r="30" fill="#e8b48e"/><path d="M-32-256C-36-296 30-302 34-258C50-220 62-170 56-120C34-150 30-210 24-250C6-276-18-274-32-256Z" fill="#e2495a"/><path d="M-30-262Q0-290 28-264" stroke="#3a1d16" stroke-width="10" fill="none"/><circle cy="-278" r="6" fill="#e6bd62"/>`)
const groom = (x, y, s) => at(x, y, s, 0, `<path d="M-42-170C-54-90-58 0-52 74H52C58 0 54-90 42-170Z" fill="#f4e6c8"/><path d="M0-170V74" stroke="#c9a23a" stroke-width="5"/><path d="M-40-168C-10-110 20-70 52-30" stroke="#b3203a" stroke-width="16" fill="none"/><circle cy="-206" r="31" fill="#dca57d"/><path d="M-38-214C-42-262 40-268 40-216Q0-232-38-214Z" fill="#b3203a"/><path d="M10-250q14-30 26-34q-2 24-14 40Z" fill="#e6bd62"/><path d="M-14-196q14 8 28 0" stroke="#3a1d16" stroke-width="5" fill="none"/><path d="M-34 74v24M34 74v24" stroke="#8a5a2a" stroke-width="14"/>`)

const swing = (y) => `<path d="M330 ${y - 620}V${y}M750 ${y - 620}V${y}" stroke="#8aa06d" stroke-width="7"/>` +
  range(9).map(k => bloom(330 + (k % 2) * 6, y - 500 + k * 60, 17, k + 3) + bloom(750 - (k % 2) * 6, y - 500 + k * 60, 17, k + 23)).join('') +
  groom(618, y - 80, .95) + bride(462, y - 76, .95) +
  `<rect x="300" y="${y}" width="480" height="34" rx="16" fill="#a5773f"/><rect x="320" y="${y + 34}" width="440" height="14" rx="7" fill="#c9a86c"/>`

const elephant = (x, y, flip) => at(x, y, 1, 0, `<g transform="scale(${flip} 1)"><path d="M-120 0V-70C-130-150-60-180 10-172C50-205 120-190 126-130C136-80 122-40 138-4C146 12 164 8 164-6H178C182 30 130 44 116 8C100-24 104-50 92-66C80-50 62-44 50-46V0H18V-42H-52V0H-86V-48L-104-52V0Z" fill="#b9b4c0"/><path d="M60-172C20-170 14-96 58-88C92-92 96-150 60-172Z" fill="#a8a2b0"/><circle cx="98" cy="-132" r="5" fill="#3a2c2c"/><path d="M104-92q22 26 42 14" stroke="#fff6e0" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-84-164Q-30-186 20-168L30-66Q-30-44-92-66Z" fill="#b3203a"/><path d="M-84-164Q-30-186 20-168M-92-66Q-30-44 30-66" stroke="#e6bd62" stroke-width="9" fill="none"/><circle cx="-32" cy="-116" r="17" fill="#e6bd62"/><path d="M-64-184h64v-38q-32-34-64 0Z" fill="#e6bd62"/><path d="M-120-60q-20 20-14 46" stroke="#a8a2b0" stroke-width="8" fill="none"/></g>`)

const hedge = (y) => range(16).map(k => `<circle cx="${k * 72}" cy="${y + (k % 2) * 10}" r="52" fill="${k % 2 ? '#7fa077' : '#94b189'}"/>`).join('') + range(40).map(k => `<circle cx="${n(rand(k + 5) * 1080)}" cy="${n(y - 30 + rand(k + 50) * 60)}" r="6" fill="${k % 2 ? '#f0a7b4' : '#fff'}"/>`).join('')
const rail = (y) => `<rect y="${y}" width="1080" height="16" fill="#e8d5b2"/><rect y="${y + 70}" width="1080" height="20" fill="#d9c093"/>` + range(34).map(k => `<path d="M${k * 33 + 8} ${y + 16}q12 24 0 54h14q-12-30 0-54Z" fill="#f7ecd9"/>`).join('')
const fountain = (x, y) => at(x, y, 1, 0, `<path d="M-150 0Q0 70 150 0Z" fill="#e8d5b2"/><ellipse rx="150" ry="20" fill="#b9d8d6"/><rect x="-14" y="-110" width="28" height="110" fill="#d9c093"/><path d="M-76-110Q0-70 76-110Z" fill="#e8d5b2"/>` + [-1, 1].map(s => `<path d="M0-170Q${s * 70}-210 ${s * 118}-20M0-170Q${s * 40}-240 ${s * 70}-106" stroke="#8fc4cc" stroke-width="5" fill="none" stroke-dasharray="3 12" stroke-linecap="round"/>`).join('') + '<path d="M0-110V-175" stroke="#8fc4cc" stroke-width="7" stroke-linecap="round"/>')
const lawn = (y) => `<path d="M0 ${y}Q270 ${y - 24} 540 ${y - 2}T1080 ${y - 4}V1920H0Z" fill="#a9c29a"/>` + range(40).map(k => bloom(n(rand(k + 11) * 1080), n(y + 30 + rand(k + 31) * (1900 - y - 30)), 13, k)).join('')

const sideVine = (flip, seed) => `<g${flip ? ' transform="translate(1080 0) scale(-1 1)"' : ''}><path d="M26 1920C70 1600 0 1300 34 900" stroke="#8aa06d" stroke-width="6" fill="none"/>` + range(9).map(k => bloom(34 + Math.sin(k) * 14, 1000 + k * 105, 20 + (k % 3) * 8, seed + k)).join('') + '</g>'

const EMPTY = svg('')
const SCENES = [
  // મુખ પૃષ્ઠ: કમળ તળાવ પર હીંચકો
  () => [laceArch() + vine(false, 1) + vine(true, 41), sideVine(false, 3), sideVine(true, 9), swing(1660) + pond(2)],
  // નિમંત્રક: તોરણ અને બગીચા માં વર-કન્યા
  () => [strings(4, ['#f4a11d', '#e86a17', '#fff4d6']), null, null, hedge(1660) + rail(1690) + lawn(1790) + groom(770, 1740, .92) + bride(650, 1742, .92) + bloom(70, 1800, 90, 8) + bloom(1010, 1810, 90, 18)],
  // પરિણય: કમળ
  () => [laceArch(), sideVine(false, 13), sideVine(true, 23), pond(30) + bloom(60, 1700, 70, 2) + bloom(1020, 1700, 70, 12)],
  // પ્રસંગો: થાંભલા અને ફુવારા
  () => [`<path d="M0 0H1080V150Q810 70 540 150T0 150Z" fill="#f3e7d2"/><path d="M0 150Q270 70 540 150T1080 150" stroke="#c9a86c" stroke-width="10" fill="none"/>` + strings(21, ['#f6c2cc', '#fff']).replace(/V(\d+)/g, 'V$1'), pillar(56), pillar(1024), hedge(1650) + rail(1690) + lawn(1790) + fountain(540, 1830)],
  // લગ્ન: લટકતાં ફૂલ અને હાથી
  () => [strings(7, ['#d6337c', '#f08ab5', '#fff']) + vine(false, 61) + vine(true, 71), null, null, `<g opacity=".95">${dome(540, 1590, 190, '#efc98a')}<rect x="420" y="1600" width="240" height="190" fill="#efd3a3"/><path d="M500 1790v-90q40-60 80 0v90Z" fill="#9a6a3a"/></g>` + lawn(1780) + elephant(210, 1840, 1) + elephant(870, 1840, -1)],
  // સ્નેહાધીન: જાળી અને મોર
  () => [laceArch(), sideVine(false, 33), sideVine(true, 43), lawn(1800) + at(230, 1760, 1.25, 0, peacock(0, 0, 1)) + at(850, 1760, 1.25, 0, peacock(0, 0, -1)) + lotusFlower(540, 1850, 1.6)],
  // મોસાળ: ફૂલ ની સેર અને તળાવ
  () => [strings(33, ['#e58da0', '#fff', '#f4a11d']), sideVine(false, 53), sideVine(true, 63), pond(50)],
  // આંગણું: કોતરેલા થાંભલા અને હાથી
  () => [laceArch(), pillar(56), pillar(1024), lawn(1790) + elephant(250, 1850, 1) + elephant(830, 1850, -1) + lotusFlower(540, 1870, 1.5)],
]

let cache
export function pastelPages() {
  cache ??= SCENES.map((scene, i) => ({
    layers: [back(i), ...scene().map(part => part ? svg(part) : EMPTY)], parts: true, noMonogram: true,
    area: { x: 140, y: 300, w: 800, h: 1060 }, ink: '#4a3428', head: '#8c2438', name: '#a8324f', ganesh: 'red',
  }))
  return cache
}
