// 3D cinematic effects (canvas પર, કોઈ library વગર)
const W = 1080
const H = 1920
const FOCAL = 2600

export const ease = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3)
export const smooth = x => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k) }
const rand = i => { const v = Math.sin(i * 91.7 + 13.3) * 43758.5; return v - Math.floor(v) }

// (x, z) જગ્યા પર ઉભી પટ્ટી: z વધે તેમ નાની દેખાય
const project = (x, z) => { const p = FOCAL / (FOCAL + z); return [W / 2 + (x - W / 2) * p, p] }

// img નો sx..sx+sw ભાગ 3D માં: point(d) => [x, z] (d = ભાગ ની ડાબી ધાર થી અંતર)
function strips(ctx, img, sx, sw, point, shade = 0) {
  const step = 6
  for (let d = 0; d < sw; d += step) {
    const w = Math.min(step, sw - d)
    const [x0, p0] = project(...point(d))
    const [x1] = project(...point(d + w))
    if (x1 <= x0) continue
    const h = H * p0
    ctx.drawImage(img, sx + d, 0, w, H, x0, (H - h) / 2, x1 - x0 + 1, h)
    if (shade > 0) {
      ctx.fillStyle = `rgba(20,5,10,${shade})`
      ctx.fillRect(x0, (H - h) / 2, x1 - x0 + 1, h)
    }
  }
}

// બે દરવાજા અંદર ની તરફ ખુલે
export function doors(ctx, img, k) {
  const a = smooth(k) * Math.PI * .56
  const c = Math.cos(a), s = Math.sin(a), half = W / 2
  if (k >= 1) return
  strips(ctx, img, 0, half, d => [d * c, d * s], k * .5)
  strips(ctx, img, half, half, d => [W - (half - d) * c, (half - d) * s], k * .5)
}

// પાનું ફરે
export function pageTurn(ctx, img, k) {
  const a = smooth(k) * Math.PI * .52
  if (k >= 1) return
  strips(ctx, img, 0, W, d => [d * Math.cos(a), d * Math.sin(a)], k * .55)
}

// ઘન (cube) ફરે: જૂનું પેજ ડાબે જાય, નવું જમણે થી આવે
export function cube(ctx, from, to, k) {
  const a = smooth(k) * Math.PI / 2
  const R = W / 2
  const face = (img, phi) => {
    const c = Math.cos(phi), s = Math.sin(phi)
    strips(ctx, img, 0, W, d => { const u = d - R; return [R + u * c - R * s, -u * s - R * c + R] }, Math.abs(phi) / (Math.PI / 2) * .5)
  }
  ctx.fillStyle = '#1d0a10'
  ctx.fillRect(0, 0, W, H)
  if (k < .5) { face(to, a - Math.PI / 2); face(from, a) } else { face(from, a); face(to, a - Math.PI / 2) }
}

// પ્રકાશ ના કિરણ, ધૂંધળા દીવા અને ખૂણા ની છાયા
export function atmosphere(ctx, t) {
  ctx.save()
  ctx.globalCompositeOperation = 'soft-light'
  ctx.translate(W / 2, -260)
  for (let i = 0; i < 7; i++) {
    const a = -.75 + i * .25 + Math.sin(t * .25 + i) * .07
    ctx.fillStyle = `rgba(255,236,180,${.16 + .1 * Math.sin(t * .7 + i * 2)})`
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(Math.sin(a - .045) * 2500, Math.cos(a - .045) * 2500)
    ctx.lineTo(Math.sin(a + .045) * 2500, Math.cos(a + .045) * 2500)
    ctx.fill()
  }
  ctx.restore()
  for (let i = 0; i < 16; i++) {
    const r = 14 + rand(i + 40) * 34
    const x = rand(i + 41) * W + Math.sin(t * .4 + i) * 40
    const y = (rand(i + 42) * H - t * (12 + rand(i) * 26) + H * 9) % H
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, `rgba(255,230,160,${.2 + .12 * Math.sin(t * 1.4 + i)})`)
    g.addColorStop(1, 'rgba(255,230,160,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }
  const v = ctx.createRadialGradient(W / 2, H / 2, H * .36, W / 2, H / 2, H * .66)
  v.addColorStop(0, 'rgba(30,8,12,0)')
  v.addColorStop(1, 'rgba(30,8,12,.28)')
  ctx.fillStyle = v
  ctx.fillRect(0, 0, W, H)
}

export function particles(ctx, t, kind) {
  if (kind === 'none') return
  const count = kind === 'sparkle' ? 60 : 30
  for (let i = 0; i < count; i++) {
    if (kind === 'sparkle') {
      const a = Math.max(0, Math.sin(t * (1 + rand(i + 1) * 2) + i))
      ctx.fillStyle = `rgba(255,224,140,${a * .9})`
      const x = rand(i) * W, y = rand(i + 2) * H, r = 3 + rand(i + 3) * 7
      ctx.beginPath()
      ctx.moveTo(x, y - r * 2); ctx.quadraticCurveTo(x, y, x + r * 2, y); ctx.quadraticCurveTo(x, y, x, y + r * 2)
      ctx.quadraticCurveTo(x, y, x - r * 2, y); ctx.quadraticCurveTo(x, y, x, y - r * 2)
      ctx.fill()
      continue
    }
    // નજીક ની પાંખડી મોટી અને ઝડપી = ઊંડાણ
    const depth = i % 7 === 0 ? 2.1 : .7 + rand(i + 9) * .6
    const side = i % 2 ? rand(i) * 190 + 10 : W - 10 - rand(i) * 190
    const x = side + Math.sin(t * 1.3 + i) * 35 * depth
    const y = (rand(i + 5) * (H + 200) + (70 + rand(i + 7) * 70) * depth * t) % (H + 200) - 100
    const s = 14 * depth
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(t * (.6 + rand(i + 4) * 1.6) + i)
    ctx.scale(1, .35 + .65 * Math.abs(Math.cos(t * (1 + rand(i + 6)) + i)))
    if (depth > 2) ctx.globalAlpha = .55
    const oval = (rx, ry, c, ox = 0, oy = 0) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(ox, oy, rx, ry, 0, 0, Math.PI * 2); ctx.fill() }
    if (kind === 'petals') oval(s * .58, s, ['#e8788c', '#f5aab9', '#fff0e4', '#d65a78'][i % 4])
    else if (kind === 'marigold') {
      for (let j = 0; j < 9; j++) { const a = j / 9 * Math.PI * 2; oval(s * .42, s * .42, i % 3 ? '#f4a11d' : '#e86a17', Math.cos(a) * s * .55, Math.sin(a) * s * .55) }
      oval(s * .55, s * .55, '#ffc93c')
    } else { oval(s * .9, s * 1.5, 'rgba(47,163,107,.85)'); oval(s * .65, s * 1.05, '#c9a23a'); oval(s * .45, s * .75, '#11a3b5'); oval(s * .25, s * .4, '#14206a') }
    ctx.restore()
  }
}

// વિડિયો ની શરૂઆત ના બંધ દરવાજા
export function gateImage(ganesh, title) {
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const x = c.getContext('2d')
  const g = x.createRadialGradient(W / 2, H * .45, 80, W / 2, H * .45, H * .7)
  g.addColorStop(0, '#96213b')
  g.addColorStop(1, '#3f0a17')
  x.fillStyle = g
  x.fillRect(0, 0, W, H)
  x.strokeStyle = '#e0b450'
  for (const [ox] of [[0], [W / 2]]) {
    for (const [m, lw] of [[30, 6], [52, 2]]) { x.lineWidth = lw; x.strokeRect(ox + m, m, W / 2 - m * 2, H - m * 2) }
    x.lineWidth = 2
    for (let y = 190; y < H - 100; y += 170) {
      x.beginPath()
      for (let j = 0; j <= 16; j++) {
        const a = j / 16 * Math.PI * 2, r = j % 2 ? 26 : 52
        x[j ? 'lineTo' : 'moveTo'](ox + W / 4 + Math.cos(a) * r, y + Math.sin(a) * r)
      }
      x.stroke()
    }
  }
  x.lineWidth = 5
  x.beginPath(); x.moveTo(W / 2, 0); x.lineTo(W / 2, H); x.stroke()
  x.fillStyle = '#4d0d1d'
  x.beginPath(); x.arc(W / 2, H * .44, 250, 0, Math.PI * 2); x.fill()
  x.lineWidth = 8; x.stroke()
  x.lineWidth = 2
  x.beginPath(); x.arc(W / 2, H * .44, 228, 0, Math.PI * 2); x.stroke()
  if (ganesh) x.drawImage(ganesh, W / 2 - 130, H * .44 - 170, 260, 260)
  x.fillStyle = '#ffe2a0'
  x.textAlign = 'center'
  let size = 58
  x.font = `700 ${size}px "${title.font}", serif`
  size *= Math.min(1, 400 / x.measureText(title.text).width)
  x.font = `700 ${size}px "${title.font}", serif`
  x.fillText(title.text, W / 2, H * .44 + 155)
  return c
}
