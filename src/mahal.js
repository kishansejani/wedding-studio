// "રાજમહેલ" થીમ: આકાશ, કમાન, તાડ અને મહેલ અલગ layer, એટલે video માં એક પછી એક ગોઠવાય
export const svg = body => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${body}</svg>`)
export const range = n => Array.from({ length: n }, (_, i) => i)
export const rand = i => { const v = Math.sin(i * 39.7 + 4.3) * 43758.5; return v - Math.floor(v) }
export const n = v => Math.round(v * 10) / 10
export const at = (x, y, s, rot, inner) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${n(s)})">${inner}</g>`

const SKIES = [
  ['#8fbbe6', '#dcebf7', '#ffd9b0'],
  ['#a9c4ea', '#f6e3ea', '#ffc59c'],
  ['#86b6d8', '#e4f2ee', '#fbe2b4'],
  ['#b7b4e2', '#f7dce4', '#ffcfae'],
]

function sky(i) {
  const [a, b, c] = SKIES[i]
  const clouds = range(16).map(k => `<ellipse cx="${n(rand(k + i * 7) * 1080)}" cy="${n(200 + rand(k + 30 + i) * 1150)}" rx="${n(110 + rand(k + 3) * 220)}" ry="${n(22 + rand(k + 5) * 36)}" fill="url(#c)"/>`).join('')
  return svg(`<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset=".85" stop-color="${c}"/></linearGradient><radialGradient id="c"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#s)"/>${clouds}`)
}

// બોગનવેલ નો ગુચ્છો
export function bloom(x, y, r, seed) {
  const leaves = range(9).map(k => at(x + (rand(seed + k) - .5) * r * 2.4, y + (rand(seed + k + 9) - .5) * r * 1.8, r / 60, rand(seed + k + 4) * 360, `<path d="M0 0C14-20 40-20 58 0C40 20 14 20 0 0Z" fill="${k % 2 ? '#3f7d4a' : '#5b9a55'}"/>`)).join('')
  const flowers = range(14).map(k => at(x + (rand(seed + k + 20) - .5) * r * 2, y + (rand(seed + k + 40) - .5) * r * 1.5, .55 + rand(seed + k) * .6, rand(k + seed) * 90,
    [0, 120, 240].map(a => `<path transform="rotate(${a})" d="M0 0C-17-7-17-30 0-30C17-30 17-7 0 0Z" fill="${['#d6337c', '#e75a97', '#b8266a', '#f08ab5'][(k + seed) % 4]}"/>`).join('') + '<circle r="4" fill="#ffe28a"/>')).join('')
  return leaves + flowers
}

const rosette = (x, y, r) => at(x, y, r / 40, 0, `<g fill="none" stroke="#a5773f" stroke-width="2.6">${range(10).map(k => `<path transform="rotate(${k * 36})" d="M0 0C-12-14-10-32 0-40C10-32 12-14 0 0Z"/>`).join('')}<circle r="10" fill="#c99a57"/><circle r="46"/></g>`)

function top() {
  // કોતરણી વાળી પથ્થર ની કમાન
  const inner = 'M70 700C70 560 60 520 110 480C80 430 110 370 170 370C160 310 220 270 280 290C300 230 380 210 430 245C460 200 510 190 540 150C570 190 620 200 650 245C700 210 780 230 800 290C860 270 920 310 910 370C970 370 1000 430 970 480C1020 520 1010 560 1010 700'
  const shape = 'M0 0H1080V700H1010C1010 560 1020 520 970 480C1000 430 970 370 910 370C920 310 860 270 800 290C780 230 700 210 650 245C620 200 570 190 540 150C510 190 460 200 430 245C380 210 300 230 280 290C220 270 160 310 170 370C110 370 80 430 110 480C60 520 70 560 70 700H0Z'
  const carve = range(7).map(k => rosette(90 + k * 150, 72, 46)).join('') + range(2).map(s => [190, 330, 470].map(y => rosette(s ? 1042 : 38, y, 30)).join('')).join('') + rosette(190, 215, 52) + rosette(890, 215, 52) + rosette(345, 170, 36) + rosette(735, 170, 36)
  const flowers = [[100, 560, 56], [88, 450, 68], [150, 372, 70], [245, 300, 62], [350, 255, 52], [455, 222, 42], [980, 560, 56], [992, 450, 68], [930, 372, 70], [835, 300, 62], [730, 255, 52], [625, 222, 42]].map(([x, y, r], i) => bloom(x, y, r, i * 13 + 2)).join('')
  return svg(`<defs><linearGradient id="st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfa56c"/><stop offset="1" stop-color="#f0d9af"/></linearGradient></defs><path d="${shape}" fill="url(#st)"/><path d="M0 140H1080" stroke="#a5773f" stroke-width="7" fill="none"/><path d="M0 154H1080" stroke="#fff1d0" stroke-width="3" fill="none"/>${carve}<path d="${inner}" fill="none" stroke="#9a6c35" stroke-width="16"/><path d="${inner}" fill="none" stroke="#fff0cc" stroke-width="5"/>${flowers}`)
}

function palm(x, base, height, lean, seed) {
  const tipX = x + lean, tipY = base - height
  const trunk = `<path d="M${x - 16} ${base}Q${x + lean * .3 - 10} ${base - height * .55} ${tipX - 7} ${tipY}L${tipX + 7} ${tipY}Q${x + lean * .3 + 16} ${base - height * .55} ${x + 16} ${base}Z" fill="#8a6440"/>` +
    range(14).map(k => { const u = k / 14; return `<path d="M${n(x + lean * u * u - 14 + u * 7)} ${n(base - height * u)}q14 9 ${n(28 - u * 14)} 0" stroke="#6b4a2c" stroke-width="3" fill="none"/>` }).join('')
  const frond = (a, len) => at(tipX, tipY, 1, a, `<path d="M0 0Q${len * .5} -46 ${len} 34" stroke="#2f6b39" stroke-width="7" fill="none"/>` +
    range(15).map(k => { const u = (k + 1) / 16, px = len * u, py = -46 * 2 * u * (1 - u) + 34 * u * u, l = (1 - u * .6) * 84; return `<path d="M${n(px)} ${n(py)}l${n(l * .35)} ${n(-l * .55)}l${n(-l * .1)} ${n(l * .6)}Z" fill="#3f8647"/><path d="M${n(px)} ${n(py)}l${n(l * .28)} ${n(l * .78)}l${n(-l * .32)} ${n(-l * .5)}Z" fill="#2f6b39"/>` }).join(''))
  return trunk + [-175, -135, -95, -55, -15, 25].map((a, i) => frond(a + rand(seed + i) * 14, 125 + rand(seed + i + 6) * 45)).join('')
}

const left = () => svg(palm(12, 1800, 470, 24, 3) + palm(70, 1800, 290, -18, 11))
const right = () => svg(`<g transform="translate(1080 0) scale(-1 1)">${palm(12, 1800, 440, 26, 19) + palm(76, 1800, 270, -16, 27)}</g>`)

export const dome = (x, y, w, fill = '#e9b766') => `<path d="M${x - w / 2} ${y}C${x - w * .62} ${y - w * .62} ${x - w * .1} ${y - w * .66} ${x} ${y - w * .86}C${x + w * .1} ${y - w * .66} ${x + w * .62} ${y - w * .62} ${x + w / 2} ${y}Z" fill="${fill}"/><path d="M${x} ${y - w * .84}v${-w * .22}" stroke="#a5773f" stroke-width="4"/><circle cx="${x}" cy="${n(y - w * 1.08)}" r="${n(w * .05)}" fill="#c99a57"/><rect x="${x - w * .56}" y="${y}" width="${w * 1.12}" height="9" fill="#a5773f"/>`
const window_ = (x, y, w, h) => `<path d="M${x} ${y + h}V${y + w / 2}Q${x} ${y} ${x + w / 2} ${y - 6}Q${x + w} ${y} ${x + w} ${y + w / 2}V${y + h}Z" fill="#8a4f24"/><path d="M${x + 4} ${y + h - 3}V${y + w / 2 + 2}Q${x + 5} ${y + 6} ${x + w / 2} ${y + 1}Q${x + w - 5} ${y + 6} ${x + w - 4} ${y + w / 2 + 2}V${y + h - 3}Z" fill="#ffd57a"/>`

function block(x, y, w, h, cols, rows) {
  const cell = w / cols
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#w)"/><rect x="${x - 8}" y="${y - 12}" width="${w + 16}" height="14" fill="#a5773f"/>` +
    range(rows).map(r => range(cols).map(c => window_(n(x + c * cell + cell * .22), y + 24 + r * (h - 20) / rows, n(cell * .56), n((h - 20) / rows - 26))).join('') + `<rect x="${x}" y="${n(y + 8 + (r + 1) * (h - 20) / rows)}" width="${w}" height="7" fill="#b9854a"/>`).join('')
}

export const peacock = (x, y, flip) => at(x, y, 1, 0, `<g transform="scale(${flip} 1)"><path d="M0 0C-70 10-130 50-150 96C-90 92-30 60 10 20Z" fill="#14806e"/>${range(7).map(k => `<circle cx="${-120 + k * 18}" cy="${82 - k * 11}" r="9" fill="#e6b84e"/><circle cx="${-120 + k * 18}" cy="${82 - k * 11}" r="4" fill="#1b3f8f"/>`).join('')}<path d="M-6 24C-16-6 10-26 32-16C44-30 30-62 44-78C58-90 74-72 62-62C52-52 56-30 56-8C56 18 30 38-6 24Z" fill="#1c55a8"/><circle cx="54" cy="-72" r="3" fill="#fff"/><path d="M64-70l18 4l-18 6Z" fill="#e6b84e"/><path d="M46-86l-6-20M52-88v-22M58-86l8-19" stroke="#1c55a8" stroke-width="3"/><circle cx="40" cy="-108" r="4" fill="#14806e"/><circle cx="52" cy="-112" r="4" fill="#14806e"/><circle cx="66" cy="-107" r="4" fill="#14806e"/><path d="M14 32v26M32 28v30" stroke="#a5773f" stroke-width="5"/></g>`)

function bottom() {
  const palace = block(110, 1560, 190, 190, 3, 2) + block(780, 1560, 190, 190, 3, 2) + block(290, 1520, 500, 230, 7, 2) + block(430, 1430, 220, 92, 5, 1) +
    dome(540, 1420, 170) + dome(350, 1508, 96) + dome(730, 1508, 96) + dome(150, 1548, 80) + dome(930, 1548, 80) + dome(255, 1548, 62) + dome(825, 1548, 62) +
    `<path d="M492 1750V1680Q492 1628 540 1610Q588 1628 588 1680V1750Z" fill="#6e3d1b"/>`
  const rail = `<rect y="1748" width="1080" height="14" fill="#fff3da"/><rect y="1800" width="1080" height="16" fill="#e8d3a6"/>` + range(40).map(k => `<path d="M${k * 28 + 8} 1762q10 18 0 38h10q-10-20 0-38Z" fill="#fff3da"/>`).join('')
  const lawn = `<path d="M0 1810Q270 1786 540 1808T1080 1806V1920H0Z" fill="#4e8a4a"/><path d="M0 1862Q300 1836 560 1866T1080 1856V1920H0Z" fill="#3a6f3c"/>` +
    range(46).map(k => bloom(n(rand(k + 70) * 1080), n(1845 + rand(k + 90) * 70), 14, k)).join('')
  return svg(`<defs><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3cd86"/><stop offset="1" stop-color="#d69a4e"/></linearGradient></defs>${palace}${rail}${lawn}${peacock(150, 1748, 1)}${peacock(930, 1748, -1)}`)
}

let cache
export function mahalPages() {
  cache ??= (() => {
    const parts = [top(), left(), right(), bottom()]
    return range(4).map(i => ({
      layers: [sky(i), ...parts], parts: true,
      area: { x: 140, y: 290, w: 800, h: 1070 }, ink: '#3d2440', head: '#6c2a78', name: '#a81f5c', ganesh: 'red',
    }))
  })()
  return cache
}
