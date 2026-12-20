// બે reel style વિડિયો: "phone માં scroll" અને "3D કવર ખૂલે"
import { atmosphere, ease, particles, smooth } from './fx'

const W = 1080
const H = 1920
const GOLD = '#e6bd62'
const guNum = s => String(s).replace(/\d/g, d => '૦૧૨૩૪૫૬૭૮૯'[d])
const MONTHS = ['જાન્યુઆરી', 'ફેબ્રુઆરી', 'માર્ચ', 'એપ્રિલ', 'મે', 'જૂન', 'જુલાઈ', 'ઓગસ્ટ', 'સપ્ટેમ્બર', 'ઓક્ટોબર', 'નવેમ્બર', 'ડિસેમ્બર']
const lerp = (a, b, k) => a + (b - a) * k
const clamp = x => Math.min(1, Math.max(0, x))

function canvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

function write(ctx, text, x, y, size, font, color, maxW, weight = 700) {
  ctx.font = `${weight} ${size}px "${font}", "Noto Serif Gujarati", serif`
  if (maxW) {
    const s = size * Math.min(1, maxW / (ctx.measureText(text).width || 1))
    ctx.font = `${weight} ${s}px "${font}", "Noto Serif Gujarati", serif`
  }
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = color
  ctx.fillText(text, x, y)
}

const round = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r) }

// img ને 3D માં ઉભી ધરી પર ફેરવી ને દોરે
export function card3D(ctx, img, cx, cy, w, h, angle = 0, shadow = true) {
  const F = 2200, c = Math.cos(angle), s = Math.sin(angle)
  const at = u => { const p = F / (F + u * s); return [cx + u * c * p, p] }
  if (shadow) {
    ctx.save()
    ctx.shadowColor = 'rgba(20,0,8,.55)'
    ctx.shadowBlur = 60
    ctx.shadowOffsetY = 34
    ctx.fillStyle = 'rgba(30,5,12,.9)'
    const [x0, p0] = at(-w / 2), [x1, p1] = at(w / 2)
    ctx.beginPath()
    ctx.moveTo(x0 + 6, cy - h * p0 / 2 + 6); ctx.lineTo(x1 - 6, cy - h * p1 / 2 + 6)
    ctx.lineTo(x1 - 6, cy + h * p1 / 2 - 6); ctx.lineTo(x0 + 6, cy + h * p0 / 2 - 6)
    ctx.fill()
    ctx.restore()
  }
  if (Math.abs(angle) < .001) return ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h)
  if (c <= .02) return
  const step = 5
  for (let d = 0; d < w; d += step) {
    const d1 = Math.min(w, d + step)
    const [x0, p] = at(d - w / 2), [x1] = at(d1 - w / 2)
    ctx.drawImage(img, d / w * img.width, 0, (d1 - d) / w * img.width, img.height, x0, cy - h * p / 2, x1 - x0 + 1, h * p)
  }
}

const flat = new WeakMap()
function pageCanvas(page) {
  if (!flat.has(page)) {
    const c = canvas(W, H), x = c.getContext('2d')
    page.layers.forEach(l => x.drawImage(l, 0, 0))
    page.items.forEach(it => it.draw(x))
    flat.set(page, c)
  }
  return flat.get(page)
}

const backdrops = new WeakMap()
function backdrop(ctx, pages, t, dark) {
  if (!backdrops.has(pages)) {
    const c = canvas(W, H), x = c.getContext('2d')
    x.filter = 'blur(26px)'
    pages[0].layers.forEach(l => x.drawImage(l, -60, -90, W + 120, H + 180))
    x.filter = 'none'
    const g = x.createRadialGradient(W / 2, H * .45, 100, W / 2, H * .45, H * .68)
    g.addColorStop(0, `rgba(122,26,50,${dark})`)
    g.addColorStop(1, `rgba(34,5,14,${Math.min(1, dark + .25)})`)
    x.fillStyle = g
    x.fillRect(0, 0, W, H)
    backdrops.set(pages, c)
  }
  const s = 1.05 + .03 * Math.sin(t * .22)
  ctx.drawImage(backdrops.get(pages), W / 2 - W * s / 2, H / 2 - H * s / 2, W * s, H * s)
}

// ================= ૧. Phone માં scroll થતી કંકોત્રી =================
const SW = 640, SH = 1340

function section(x, info, top, height, title) {
  x.fillStyle = '#fffaf2'
  x.fillRect(0, top, SW, height)
  x.strokeStyle = '#c8992e'
  x.lineWidth = 2
  round(x, 22, top + 22, SW - 44, height - 44, 28)
  x.stroke()
  write(x, title, SW / 2, top + 92, 46, info.title, '#7a1f35', SW - 90)
  x.beginPath(); x.moveTo(SW / 2 - 90, top + 140); x.lineTo(SW / 2 + 90, top + 140); x.stroke()
}

const scrolls = new WeakMap()
function scrollSheet(pages) {
  if (scrolls.has(pages)) return scrolls.get(pages)
  const info = pages.info
  const pageH = Math.round(SW * H / W)
  const date = new Date(info.weddingDate)
  const events = info.events.slice(0, 8)
  const parts = [
    { h: SH, draw: (x, y) => x.drawImage(pageCanvas(pages[0]), 0, y + (SH - pageH) / 2, SW, pageH), bg: true },
    ...(pages[2] ? [{ h: pageH, draw: (x, y) => x.drawImage(pageCanvas(pages[2]), 0, y, SW, pageH) }] : []),
    ...(isNaN(date) ? [] : [{
      h: 900, date,
      draw: (x, y) => {
        section(x, info, y, 900, 'Save the Date')
        write(x, `${MONTHS[date.getMonth()]} ${guNum(date.getFullYear())}`, SW / 2, y + 200, 38, info.body, '#1f5c57')
        const cell = 78, left = (SW - cell * 7) / 2 + cell / 2
        ;['ર', 'સો', 'મં', 'બુ', 'ગુ', 'શુ', 'શ'].forEach((d, i) => write(x, d, left + i * cell, y + 272, 28, info.body, '#1f5c57'))
        const first = new Date(date.getFullYear(), date.getMonth(), 1).getDay()
        const days = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
        for (let d = 1; d <= days; d++) {
          const n = first + d - 1
          const px = left + (n % 7) * cell, py = y + 340 + Math.floor(n / 7) * 72
          if (d === date.getDate()) { x.fillStyle = '#a8324f'; x.beginPath(); x.arc(px, py, 36, 0, Math.PI * 2); x.fill() }
          write(x, guNum(d), px, py, 30, info.body, d === date.getDate() ? '#fff' : '#3c2a20')
        }
        write(x, info.dateLine, SW / 2, y + 820, 34, info.body, '#7a1f35', SW - 90)
      },
    }]),
    ...(events.length ? [{
      h: 260 + events.length * 130,
      draw: (x, y) => {
        section(x, info, y, 260 + events.length * 130, 'શુભ પ્રસંગો')
        x.fillStyle = '#c8992e'
        x.fillRect(82, y + 200, 4, (events.length - 1) * 130)
        events.forEach((e, i) => {
          const py = y + 200 + i * 130
          x.fillStyle = '#a8324f'; x.beginPath(); x.arc(84, py, 16, 0, Math.PI * 2); x.fill()
          write(x, e.name, SW / 2 + 30, py, 38, info.body, '#7a1f35', SW - 200)
          write(x, [e.date, e.time].filter(Boolean).join(' • '), SW / 2 + 30, py + 52, 25, info.body, '#3c2a20', SW - 170, 600)
        })
      },
    }] : []),
    {
      h: SH,
      draw: (x, y) => {
        section(x, info, y, SH, 'શુભ સ્થળ')
        write(x, info.venue, SW / 2, y + 220, 38, info.body, '#1f5c57', SW - 90)
        // નકશા નું ચિત્ર
        x.save(); round(x, 60, y + 290, SW - 120, 390, 24); x.clip()
        x.fillStyle = '#e8efe2'; x.fillRect(60, y + 290, SW - 120, 390)
        x.strokeStyle = '#fff'; x.lineWidth = 20
        for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(40, y + 320 + i * 80); x.lineTo(SW - 40, y + 270 + i * 95); x.stroke(); x.beginPath(); x.moveTo(90 + i * 110, y + 280); x.lineTo(40 + i * 125, y + 700); x.stroke() }
        x.restore()
        x.fillStyle = '#c62f45'; x.beginPath(); x.arc(SW / 2, y + 455, 38, Math.PI * .8, Math.PI * 2.2); x.lineTo(SW / 2, y + 530); x.fill()
        x.fillStyle = '#fff'; x.beginPath(); x.arc(SW / 2, y + 455, 14, 0, Math.PI * 2); x.fill()
        write(x, info.family, SW / 2, y + 830, 56, info.title, '#7a1f35', SW - 90)
        write(x, 'આપના આગમનની પ્રતીક્ષામાં', SW / 2, y + 910, 32, info.body, '#3c2a20')
        x.fillStyle = '#7a1f35'; round(x, 90, y + 1010, SW - 180, 100, 50); x.fill()
        write(x, 'પધારશો ને? જવાબ આપો', SW / 2, y + 1060, 32, info.body, '#fff', SW - 220)
      },
    },
  ]
  const total = parts.reduce((a, p) => a + p.h, 0)
  const sheet = canvas(SW, total), x = sheet.getContext('2d')
  x.fillStyle = '#fffaf2'
  x.fillRect(0, 0, SW, total)
  const stops = []
  let y = 0
  for (const p of parts) {
    if (p.bg) x.drawImage(pageCanvas(pages[0]), -220, y, SW + 440, SH)
    p.draw(x, y)
    stops.push(Math.min(total - SH, Math.max(0, y + Math.min(0, (p.h - SH) / 2))))
    y += p.h
  }
  const out = { sheet, stops }
  scrolls.set(pages, out)
  return out
}

const PHONE_OPEN = 3.6, PHONE_STEP = 3.2, PHONE_END = 4
export const phoneSeconds = pages => PHONE_OPEN + scrollSheet(pages).stops.length * PHONE_STEP + PHONE_END

const screen = canvas(SW, SH)
const phone = canvas(SW + 44, SH + 44)

export function drawPhone(ctx, pages, t) {
  const info = pages.info
  const { sheet, stops } = scrollSheet(pages)
  const total = phoneSeconds(pages)
  const s = screen.getContext('2d')

  // scroll: દરેક જગ્યા પર થોડું રોકાય
  const st = Math.max(0, t - PHONE_OPEN)
  const i = Math.min(stops.length - 1, Math.floor(st / PHONE_STEP))
  const k = smooth((st - i * PHONE_STEP - 1.8) / (PHONE_STEP - 1.8))
  const y = i < stops.length - 1 ? lerp(stops[i], stops[i + 1], k) : stops[i]
  s.drawImage(sheet, 0, y, SW, SH, 0, 0, SW, SH)

  // શરૂઆત નું રિબન વાળું કવર
  if (t < PHONE_OPEN) {
    const open = smooth((t - 2.3) / 1.1)
    for (const side of [-1, 1]) {
      const x0 = side < 0 ? -open * SW / 2 : SW / 2 + open * SW / 2
      const g = s.createLinearGradient(x0, 0, x0 + SW / 2, SH)
      g.addColorStop(0, '#8d1e3a'); g.addColorStop(1, '#4a0b1b')
      s.fillStyle = g
      s.fillRect(x0, 0, SW / 2 + 1, SH)
      s.strokeStyle = GOLD; s.lineWidth = 4
      s.strokeRect(x0 + 24, 24, SW / 2 - 48, SH - 48)
    }
    s.save()
    s.globalAlpha = 1 - clamp((t - 2.1) / .4)
    s.fillStyle = GOLD
    s.fillRect(0, SH * .6, SW, 22)
    s.fillStyle = '#4a0b1b'
    s.beginPath(); s.arc(SW / 2, SH * .36, 190, 0, Math.PI * 2); s.fill()
    s.strokeStyle = GOLD; s.lineWidth = 5; s.stroke()
    s.drawImage(pages[0].ganeshImg, SW / 2 - 85, SH * .36 - 130, 170, 170)
    write(s, 'શુભ વિવાહ', SW / 2, SH * .36 + 100, 50, info.title, '#ffe6ab', 320)
    if (info.guest) write(s, `પ્રતિ, ${info.guest}`, SW / 2, SH * .53, 36, info.body, '#ffe6ab', SW - 90)
    const pulse = 1 + .06 * Math.sin(t * 7)
    s.fillStyle = GOLD
    s.beginPath(); s.arc(SW / 2, SH * .6 + 11, 84 * pulse, 0, Math.PI * 2); s.fill()
    write(s, 'ખોલો', SW / 2, SH * .6 + 11, 40, info.body, '#4a0b1b')
    if (t > 1.7) {
      const r = clamp((t - 1.7) / .6)
      s.strokeStyle = `rgba(255,255,255,${1 - r})`; s.lineWidth = 8
      s.beginPath(); s.arc(SW / 2, SH * .6 + 11, 80 + r * 150, 0, Math.PI * 2); s.stroke()
    }
    s.restore()
  }

  const p = phone.getContext('2d')
  p.clearRect(0, 0, phone.width, phone.height)
  p.fillStyle = '#17131a'; round(p, 0, 0, phone.width, phone.height, 92); p.fill()
  p.strokeStyle = '#d9b36a'; p.lineWidth = 5; round(p, 3, 3, phone.width - 6, phone.height - 6, 90); p.stroke()
  p.save(); round(p, 22, 22, SW, SH, 72); p.clip(); p.drawImage(screen, 22, 22); p.restore()
  p.fillStyle = '#0d0b10'; round(p, phone.width / 2 - 90, 38, 180, 44, 22); p.fill()

  backdrop(ctx, pages, t, .72)
  atmosphere(ctx, t)
  const enter = ease(t / 1.6)
  const angle = lerp(1.1, 0, enter) + Math.sin(t * .55) * .17 * enter
  // phone નીચે નો પડછાયો
  const shade = ctx.createRadialGradient(W / 2, 0, 20, W / 2, 0, 430)
  shade.addColorStop(0, 'rgba(0,0,0,.55)'); shade.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.save(); ctx.translate(0, 1835); ctx.scale(1, .12); ctx.fillStyle = shade; ctx.fillRect(0, -430, W, 860); ctx.restore()
  card3D(ctx, phone, W / 2, 1110 + Math.sin(t * 1.1) * 12 + (1 - enter) * 500, SW + 44, SH + 44, angle, false)

  ctx.save()
  ctx.globalAlpha = clamp((t - .4) / .8)
  write(ctx, `${info.groom} સંગ ${info.bride}`, W / 2, 180, 82, info.title, '#ffe6ab', 960)
  ctx.fillStyle = 'rgba(255,255,255,.14)'; round(ctx, 190, 262, 700, 78, 39); ctx.fill()
  write(ctx, info.dateLine, W / 2, 302, 36, info.body, '#fff', 640, 600)
  ctx.restore()

  const end = (t - (total - PHONE_END)) / .9
  if (end > 0) endCard(ctx, info, pages, end)
  particles(ctx, t, info.particles)
}

function endCard(ctx, info, pages, k) {
  const e = ease(k)
  ctx.fillStyle = `rgba(30,4,12,${.72 * e})`
  ctx.fillRect(0, 0, W, H)
  ctx.save()
  ctx.globalAlpha = e
  ctx.translate(W / 2, H / 2)
  ctx.scale(.8 + .2 * e, .8 + .2 * e)
  ctx.fillStyle = '#4d0d1f'; round(ctx, -440, -520, 880, 1040, 48); ctx.fill()
  ctx.strokeStyle = GOLD; ctx.lineWidth = 6; ctx.stroke()
  ctx.lineWidth = 2; round(ctx, -416, -496, 832, 992, 34); ctx.stroke()
  ctx.drawImage(pages[0].ganeshImg, -100, -440, 200, 200)
  write(ctx, 'આપને ભાવભર્યું આમંત્રણ', 0, -170, 46, info.body, '#fff', 760)
  write(ctx, info.groom, 0, -40, 100, info.title, '#ffe6ab', 760)
  write(ctx, 'સંગ', 0, 60, 40, info.body, GOLD)
  write(ctx, info.bride, 0, 165, 100, info.title, '#ffe6ab', 760)
  write(ctx, info.dateLine, 0, 310, 42, info.body, '#fff', 760)
  write(ctx, info.venue, 0, 390, 38, info.body, '#f3d9c0', 760, 600)
  ctx.restore()
}

// ================= ૨. 3D કવર ખૂલે, card બહાર આવે =================
const ENV_OPEN = 6, ENV_CARD = 3.4, ENV_END = 5
export const envelopeSeconds = pages => ENV_OPEN + Math.max(0, pages.length - 1) * ENV_CARD + ENV_END

const EW = 920, EH = 620
const back = canvas(EW, EH), pocket = canvas(EW, EH), sealed = canvas(EW, EH)

function paint(c, a, b) {
  const x = c.getContext('2d')
  x.clearRect(0, 0, EW, EH)
  const g = x.createLinearGradient(0, 0, EW, EH)
  g.addColorStop(0, a); g.addColorStop(1, b)
  x.fillStyle = g
  return x
}

function flapPath(x, depth) {
  x.beginPath(); x.moveTo(0, 0); x.lineTo(EW, 0); x.lineTo(EW / 2, depth); x.closePath()
}

function buildEnvelope(info, ganesh) {
  let x = paint(back, '#6d1229', '#450a19')
  x.fillRect(0, 0, EW, EH)
  x = paint(pocket, '#98203f', '#5d0e23')
  x.beginPath(); x.moveTo(0, 0); x.lineTo(EW / 2, EH * .55); x.lineTo(EW, 0); x.lineTo(EW, EH); x.lineTo(0, EH); x.closePath(); x.fill()
  x.strokeStyle = GOLD; x.lineWidth = 4
  x.beginPath(); x.moveTo(0, 0); x.lineTo(EW / 2, EH * .55); x.lineTo(EW, 0); x.stroke()
  x.strokeRect(18, 18, EW - 36, EH - 36)
  write(x, info.guest ? `પ્રતિ, ${info.guest}` : `${info.groom} સંગ ${info.bride}`, EW / 2, EH * .82, 52, info.title, '#ffe6ab', EW - 120)
  // બંધ કવર = ખિસ્સું + પડ + મહોર
  x = sealed.getContext('2d')
  x.clearRect(0, 0, EW, EH)
  x.drawImage(back, 0, 0)
  x.drawImage(pocket, 0, 0)
  flapPath(x, EH * .62)
  x.fillStyle = '#8a1b37'; x.fill(); x.strokeStyle = GOLD; x.lineWidth = 5; x.stroke()
  seal(x, ganesh, EW / 2, EH * .58, 1)
}

function seal(x, ganesh, cx, cy, s) {
  x.save()
  x.translate(cx, cy)
  x.scale(s, s)
  x.fillStyle = '#d9a63c'
  x.beginPath()
  for (let i = 0; i <= 40; i++) {
    const a = i / 40 * Math.PI * 2, r = 96 + (i % 2 ? 9 : 0)
    x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r)
  }
  x.fill()
  x.fillStyle = '#7a1730'
  x.beginPath(); x.arc(0, 0, 80, 0, Math.PI * 2); x.fill()
  x.drawImage(ganesh, -62, -64, 124, 124)
  x.restore()
}

let built
export function drawEnvelope(ctx, pages, t) {
  const info = pages.info
  const key = pages[0].ganeshImg.src + info.guest + info.groom + info.bride + info.title
  if (built !== key) { buildEnvelope(info, pages[0].ganeshImg); built = key }
  const total = envelopeSeconds(pages)
  const cards = pages.map(pageCanvas)
  const CW = 790, CH = CW * H / W

  backdrop(ctx, pages, t, .82)
  atmosphere(ctx, t)

  if (t < ENV_OPEN) {
    const enter = ease(t / 1.8)
    const drop = smooth((t - 4.6) / 1.2)
    const ey = lerp(-400, 1150, enter) + drop * 1100
    const left = (W - EW) / 2, top = ey - EH / 2
    if (t < 2.2) {
      card3D(ctx, sealed, W / 2, ey, EW, EH, (1 - enter) * 1.35 + Math.sin(t * 2) * .08)
    } else {
      const flap = smooth((t - 2.5) / .9)
      const fy = lerp(EH * .62, -EH * .52, flap)
      const drawFlap = () => {
        ctx.save(); ctx.translate(left, top); flapPath(ctx, fy)
        ctx.fillStyle = fy > 0 ? '#8a1b37' : '#5a0d22'; ctx.fill()
        ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.stroke(); ctx.restore()
      }
      ctx.drawImage(back, left, top)
      if (fy <= 0) drawFlap()
      // card કવર માંથી બહાર નીકળે, પછી મોટું થાય
      const rise = smooth((t - 3.3) / 1.3), grow = smooth((t - 4.6) / 1.2)
      const w = lerp(EW * .7, CW, grow), h = w * H / W
      const cy = lerp(lerp(ey + h / 2 - EH * .36, ey - 560, rise), 960, grow)
      if (grow < .05) {
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, top + EH - 20); ctx.clip()
        card3D(ctx, cards[0], W / 2, cy, w, h, 0, false)
        ctx.restore()
        ctx.drawImage(pocket, left, top)
      } else {
        ctx.drawImage(pocket, left, top)
        card3D(ctx, cards[0], W / 2, cy, w, h)
      }
      if (fy > 0) drawFlap()
      const pop = clamp((t - 2.2) / .4)
      if (pop < 1) { ctx.globalAlpha = 1 - pop; seal(ctx, pages[0].ganeshImg, W / 2, top + EH * .58, 1 + pop); ctx.globalAlpha = 1 }
    }
  } else if (t < total - ENV_END) {
    // એક પછી એક card 3D માં ઉડી ને આવે, જૂના પાછળ થપ્પી બને
    const u = t - ENV_OPEN
    const n = Math.min(cards.length - 1, Math.floor(u / ENV_CARD) + 1)
    const k = ease((u - (n - 1) * ENV_CARD) / 1.1)
    for (let j = Math.max(0, n - 3); j < n; j++) {
      const depth = n - 1 - j + k
      const s = 1 - depth * .09
      ctx.save()
      ctx.translate(W / 2 - depth * 105, 960 - depth * 30)
      ctx.rotate(-depth * .06)
      ctx.globalAlpha = clamp(1.2 - depth * .35)
      card3D(ctx, cards[j], 0, 0, CW * s, CH * s, depth * .22)
      ctx.restore()
    }
    const breathe = 1 + .025 * clamp((u - (n - 1) * ENV_CARD) / ENV_CARD)
    card3D(ctx, cards[n], W / 2 + (1 - k) * 820, 960, CW * breathe, CH * breathe, -(1 - k) * 1.25 + Math.sin(t * .8) * .05 * k)
  } else {
    // છેલ્લે બધા card પંખા ની જેમ
    const k = ease((t - (total - ENV_END)) / 1.6)
    const show = cards.slice(0, 7)
    show.forEach((c, j) => {
      const a = (j - (show.length - 1) / 2) * .17 * k
      ctx.save()
      ctx.translate(W / 2, 1900)
      ctx.rotate(a)
      card3D(ctx, c, 0, -880, 520, 520 * H / W, 0)
      ctx.restore()
    })
    ctx.save()
    ctx.globalAlpha = clamp((t - (total - ENV_END) - .6) / .8)
    ctx.fillStyle = 'rgba(52,7,20,.9)'; round(ctx, 60, 110, 960, 400, 40); ctx.fill()
    ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.stroke()
    write(ctx, `${info.groom} સંગ ${info.bride}`, W / 2, 220, 88, info.title, '#ffe6ab', 880)
    write(ctx, info.dateLine, W / 2, 340, 44, info.body, '#fff', 880)
    write(ctx, info.venue, W / 2, 430, 38, info.body, '#f3d9c0', 880, 600)
    ctx.restore()
  }
  particles(ctx, t, info.particles)
}
