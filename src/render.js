// એક જ canvas renderer: preview, PDF, image અને video બધે સરખું દેખાય
import { FONTS, blocksFor, variant } from './data'
import { drawEnvelope, drawPhone, envelopeSeconds, phoneSeconds } from './reels'
import { atmosphere, cube, doors, ease, gateImage, pageTurn, particles, smooth } from './fx'
import { getAsset } from './store'

export const W = 1080
export const H = 1920

let fontsReady
export function loadFonts() {
  fontsReady ??= Promise.all(FONTS.flatMap(f => [400, 600, 700].map(w => document.fonts.load(`${w} 40px "${f}"`, 'ગુજરાતી લગ્ન ABC 123').catch(() => null))))
  return fontsReady
}

const imageCache = new Map()
function loadImage(src) {
  if (!imageCache.has(src)) {
    imageCache.set(src, new Promise((res, rej) => {
      const img = new Image()
      img.onload = () => res(img)
      img.onerror = () => { imageCache.delete(src); rej(new Error('image load fail: ' + src.slice(0, 60))) }
      img.src = src
    }))
  }
  return imageCache.get(src)
}

// theme SVG ને એક વાર bitmap બનાવી રાખીએ, નહીંતર દરેક frame ધીમી પડે
const bgCache = new Map()
async function background(src, isAsset) {
  if (!bgCache.has(src)) {
    const url = isAsset ? (await getAsset(src))?.url : src
    const img = await loadImage(url)
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const k = Math.max(W / img.width, H / img.height)
    c.getContext('2d').drawImage(img, (W - img.width * k) / 2, (H - img.height * k) / 2, img.width * k, img.height * k)
    bgCache.set(src, c)
  }
  return bgCache.get(src)
}

// ---------------- લખાણ ની રચના ----------------
const measureCtx = document.createElement('canvas').getContext('2d')

const ROLE = {
  mantra: { size: 32, w: 700, c: 'head', lh: 1.45 },
  mata: { size: 28, w: 600, c: 'name', lh: 1.45 },
  title: { size: 96, w: 700, c: 'head', lh: 1.5, title: true, one: true },
  name: { size: 68, w: 700, c: 'name', lh: 1.45, title: true, one: true },
  sub: { size: 40, w: 700, c: 'name', lh: 1.6 },
  sub2: { size: 36, w: 600, c: 'ink', lh: 1.4 },
  date: { size: 40, w: 700, c: 'head', lh: 1.7 },
  body: { size: 32, w: 600, c: 'ink', lh: 1.55 },
  small: { size: 27, w: 600, c: 'head', lh: 1.55 },
}

const fontStr = (w, size, family) => `${w} ${size}px "${family}", "Noto Serif Gujarati", serif`

function wrap(text, font, width) {
  measureCtx.font = font
  const out = []
  for (const line of String(text ?? '').split('\n')) {
    let cur = ''
    for (const word of line.split(' ')) {
      const next = cur ? `${cur} ${word}` : word
      if (cur && measureCtx.measureText(next).width > width) { out.push(cur); cur = word }
      else cur = next
    }
    out.push(cur)
  }
  return out
}

function textPart(ctx, text, x, y, font, color, shadow) {
  ctx.font = font
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  if (shadow) { ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2 }
  ctx.fillText(text, x, y)
  ctx.shadowColor = 'transparent'
}

// કયું લખાણ કયા font-સાઈઝ ના ખાના માં આવે
const groupOf = role => role === 'title' || role === 'name' ? role : ['sub', 'sub2', 'date'].includes(role) ? 'sub' : 'body'
const familyOf = (fonts, group) => fonts[group] || (group === 'name' ? fonts.title : fonts.body)

function layoutBlock(b, v, fonts, over, scale, ganeshImg) {
  const width = v.area.w
  const ratio = group => (fonts.sizes?.[group] || 100) / 100
  if (b.type === 'ganesh') {
    const s = (over.size || 110) * scale
    const fit = s / Math.max(ganeshImg.width || s, ganeshImg.height || s)
    const iw = (ganeshImg.width || s) * fit, ih = (ganeshImg.height || s) * fit
    return { w: s, h: s, draw: (ctx, x, y) => ctx.drawImage(ganeshImg, x - iw / 2, y + (s - ih) / 2, iw, ih) }
  }
  if (b.type === 'rule') {
    const h = 34 * scale
    return {
      w: 440, h,
      draw: (ctx, x, y) => {
        ctx.strokeStyle = ctx.fillStyle = over.color || '#c8992e'
        ctx.lineWidth = 2.5
        ctx.beginPath()
        ctx.moveTo(x - 220, y + h / 2); ctx.lineTo(x - 24, y + h / 2)
        ctx.moveTo(x + 24, y + h / 2); ctx.lineTo(x + 220, y + h / 2)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(x, y + h / 2 - 11); ctx.lineTo(x + 11, y + h / 2); ctx.lineTo(x, y + h / 2 + 11); ctx.lineTo(x - 11, y + h / 2)
        ctx.fill()
      },
    }
  }
  if (b.type === 'events') {
    const size = (over.size || 27) * scale * ratio('body')
    const nameSize = (over.size || 27) * scale * 1.4 * ratio('sub')
    const lh = size * 1.55
    const colW = width / 2
    const rows = []
    for (let i = 0; i < b.items.length; i += 2) rows.push(b.items.slice(i, i + 2))
    const rowH = rows.map(r => Math.max(...r.map(e => nameSize * 1.6 + e.lines.length * lh)) + size * .5)
    return {
      w: width, h: rowH.reduce((a, c) => a + c, 0),
      draw: (ctx, x, y) => {
        let top = y
        rows.forEach((r, ri) => {
          r.forEach((e, i) => {
            const cx = r.length === 1 ? x : x + (i ? 1 : -1) * colW / 2
            textPart(ctx, e.name, cx, top + nameSize * .8, fontStr(700, nameSize, familyOf(fonts, 'sub')), over.color || v.name, v.shadow)
            e.lines.forEach((l, k) => textPart(ctx, l, cx, top + nameSize * 1.6 + lh * (k + .5), fontStr(600, size, fonts.body), v.ink, v.shadow))
          })
          top += rowH[ri]
        })
      },
    }
  }
  if (b.type === 'cols') {
    const size = (over.size || 26) * scale * ratio('body')
    const lh = size * 1.7
    const items = over.text != null ? over.text.split('\n').filter(Boolean) : b.items
    const two = items.length > 4
    const half = two ? Math.ceil(items.length / 2) : items.length
    return {
      w: width, h: half * lh,
      draw: (ctx, x, y) => items.forEach((n, i) => {
        const cx = two ? x + (i < half ? -1 : 1) * width / 4 : x
        let s = size
        measureCtx.font = fontStr(600, s, over.font || fonts.body)
        s *= Math.min(1, (two ? width / 2 - 14 : width) / measureCtx.measureText(n).width)
        textPart(ctx, n, cx, y + lh * ((i % half) + .5), fontStr(600, s, over.font || fonts.body), over.color || v.ink, v.shadow)
      }),
    }
  }
  const role = ROLE[b.role] || ROLE.body
  const group = groupOf(b.role)
  const family = over.font || familyOf(fonts, group)
  let size = (over.size || role.size) * scale * ratio(group)
  const text = over.text ?? b.text
  if (role.one) {
    measureCtx.font = fontStr(role.w, size, family)
    size *= Math.min(1, width / (measureCtx.measureText(text).width || 1))
  }
  const font = fontStr(role.w, size, family)
  const ls = wrap(text, font, width)
  const lh = size * role.lh
  measureCtx.font = font
  const w = Math.max(...ls.map(l => measureCtx.measureText(l).width), 40)
  return {
    w, h: ls.length * lh,
    draw: (ctx, x, y) => {
      const ribbon = v.ribbon && b.role === 'sub'
      if (ribbon) {
        ctx.fillStyle = v.ribbon
        ctx.beginPath(); ctx.roundRect(x - w / 2 - 34, y + lh * .08, w + 68, ls.length * lh - lh * .12, 14); ctx.fill()
        ctx.strokeStyle = '#c9a04a'; ctx.lineWidth = 3; ctx.stroke()
      }
      ls.forEach((l, i) => textPart(ctx, ribbon ? l.replace(/◆\s*/g, '') : l, x, y + lh * (i + .5), font, ribbon ? '#fff6dc' : over.color || v[role.c], v.shadow))
    },
  }
}

async function extraItem(e, v, fonts) {
  if (e.type === 'image') {
    const asset = await getAsset(e.asset)
    if (!asset) return null
    const img = await loadImage(asset.url)
    const w = e.w || 420
    const h = e.shape === 'circle' ? w : w * img.height / img.width
    return {
      key: e.id, extra: true, back: e.back, x: e.x - w / 2, y: e.y - h / 2, w, h,
      draw: (ctx) => {
        const x = e.x - w / 2, y = e.y - h / 2
        ctx.save()
        ctx.globalAlpha *= (e.opacity ?? 100) / 100
        ctx.translate(e.x, e.y)
        ctx.rotate((e.rotate || 0) * Math.PI / 180)
        if (e.flip) ctx.scale(-1, 1)
        ctx.translate(-e.x, -e.y)
        ctx.save()
        ctx.beginPath()
        if (e.shape === 'circle') ctx.arc(e.x, e.y, w / 2, 0, Math.PI * 2)
        else if (e.shape === 'arch') { ctx.moveTo(x, y + h); ctx.lineTo(x, y + w / 2); ctx.arc(e.x, y + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w, y + h) }
        else ctx.rect(x, y, w, h)
        ctx.closePath()
        ctx.clip()
        const k = Math.max(w / img.width, h / img.height)
        ctx.drawImage(img, e.x - img.width * k / 2, e.y - img.height * k / 2, img.width * k, img.height * k)
        ctx.restore()
        if (e.shape && e.shape !== 'none') {
          ctx.strokeStyle = '#c8992e'; ctx.lineWidth = 7
          ctx.beginPath()
          if (e.shape === 'circle') ctx.arc(e.x, e.y, w / 2, 0, Math.PI * 2)
          else if (e.shape === 'arch') { ctx.moveTo(x, y + h); ctx.lineTo(x, y + w / 2); ctx.arc(e.x, y + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath() }
          else ctx.rect(x, y, w, h)
          ctx.stroke()
        }
        ctx.restore()
      },
    }
  }
  const size = e.size || 44
  const font = fontStr(700, size, e.font || fonts.body)
  const ls = wrap(e.text, font, e.w || 800)
  measureCtx.font = font
  const w = Math.max(...ls.map(l => measureCtx.measureText(l).width), 60)
  const h = ls.length * size * 1.5
  return {
    key: e.id, extra: true, x: e.x - w / 2, y: e.y - h / 2, w, h,
    draw: (ctx) => ls.forEach((l, i) => textPart(ctx, l, e.x, e.y - h / 2 + size * 1.5 * (i + .5), font, e.color || v.ink, v.shadow)),
  }
}

const pieces = new Map()
async function piece(id, slot, mirror) {
  const key = id + slot + mirror
  if (!pieces.has(key)) {
    const img = await loadImage((await getAsset(id))?.url)
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const x = c.getContext('2d')
    if (slot === 'sky') { const k = Math.max(W / img.width, H / img.height); x.drawImage(img, (W - img.width * k) / 2, (H - img.height * k) / 2, img.width * k, img.height * k) }
    else if (slot === 'top') x.drawImage(img, 0, 0, W, img.height * W / img.width)
    else if (slot === 'bottom') x.drawImage(img, 0, H - img.height * W / img.width, W, img.height * W / img.width)
    else {
      const h = Math.min(1100, img.height), w = img.width * h / img.height
      const k = Math.min(1, 380 / w)
      if (slot === 'right' && mirror) { x.translate(W, 0); x.scale(-1, 1) }
      x.drawImage(img, slot === 'left' || mirror ? 0 : W - w * k, H - 80 - h * k, w * k, h * k)
    }
    pieces.set(key, c)
  }
  return pieces.get(key)
}

// couple: પારદર્શક PNG હોય તો જેમ છે તેમ, નહીંતર કમાન આકાર માં
async function coupleItem(id) {
  const asset = await getAsset(id)
  if (!asset) return null
  const img = await loadImage(asset.url)
  const probe = document.createElement('canvas')
  probe.width = probe.height = 1
  const pc = probe.getContext('2d')
  pc.drawImage(img, 0, 0, 1, 1, 0, 0, 1, 1)
  const cut = pc.getImageData(0, 0, 1, 1).data[3] < 20
  const h = cut ? 640 : 560
  const w = Math.min(cut ? 700 : 420, img.width * h / img.height)
  const x = (W - w) / 2, y = H - h - (cut ? 40 : 90)
  return {
    key: 'couple', x, y, w, h, late: true,
    draw: ctx => {
      ctx.save()
      if (!cut) { ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + w / 2); ctx.arc(W / 2, y + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.clip() }
      const k = Math.max(w / img.width, h / img.height)
      ctx.drawImage(img, W / 2 - img.width * k / 2, y + (h - img.height * k) / 2, img.width * k, img.height * k)
      ctx.restore()
      if (!cut) { ctx.strokeStyle = '#d4a23c'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + w / 2); ctx.arc(W / 2, y + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.stroke() }
    },
  }
}

// વર-કન્યા ના પહેલા અક્ષર નું ચક્ર
function monogram(project, v) {
  const first = s => [...new Intl.Segmenter('gu', { granularity: 'grapheme' }).segment(String(s).trim())][0]?.segment || ''
  const text = `${first(project.data.groom)} ♥ ${first(project.data.bride)}`
  const cx = W / 2, cy = 1270, r = 88
  return {
    key: 'monogram', x: cx - r, y: cy - r, w: r * 2, h: r * 2,
    draw: ctx => {
      ctx.fillStyle = 'rgba(255,250,240,.92)'
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill()
      ctx.strokeStyle = '#c8992e'; ctx.lineWidth = 6; ctx.stroke()
      ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, r - 12, 0, Math.PI * 2); ctx.stroke()
      textPart(ctx, text, cx, cy + 4, fontStr(700, 54, project.fonts.name || project.fonts.title), v.name)
    },
  }
}

// એક પેજ તૈયાર કરે: background + દરેક વસ્તુ ની જગ્યા
export async function preparePage(project, page, guest) {
  await loadFonts()
  const v = variant(project, page)
  const custom = project.custom[page.id] || {}
  const layers = custom.bg
    ? [await background(custom.bg, true)]
    : await Promise.all((v.layers || [v.bg]).map(src => background(src, v.asset)))
  // પોતાના PNG ભાગ: દોરેલા ભાગ ની જગ્યાએ
  if (v.parts && !custom.bg) {
    const own = v.own || {}
    const slots = ['sky', 'top', 'left', 'right', 'bottom']
    for (let i = 0; i < slots.length; i++) {
      const id = own[slots[i]] || (slots[i] === 'right' ? own.left : null)
      if (id) layers[i] = await piece(id, slots[i], !own.right)
    }
  }
  const ganeshImg = await loadImage(v.ganeshAsset ? (await getAsset(v.ganeshAsset))?.url || `/themes/ganesh-${v.ganesh}.svg` : `/themes/ganesh-${v.ganesh}.svg`)
  if (v.parts && page.kind === 'cover') v.area = { ...v.area, h: Math.min(v.area.h, 880) }
  const overs = custom.blocks || {}
  let blocks = blocksFor(page, project, guest).filter(b => !overs[b.key]?.hidden)
  if (v.hideGanesh) blocks = blocks.filter(b => b.key !== 'ganesh')
  if (page.kind === 'cover' && v.noCoverGanesh) blocks = blocks.filter(b => !['ganesh', 'mata'].includes(b.key))

  const fonts = { ...project.fonts, sizes: project.sizes }
  const lay = k => blocks.map(b => layoutBlock(b, v, fonts, overs[b.key] || {}, k, ganeshImg))
  const height = l => l.reduce((a, c) => a + c.h, 0)
  // ઓછું લખાણ હોય તો થોડું મોટું, વધારે હોય તો નાનું
  let scale = 1.18, laid = lay(scale)
  for (let tries = 0; tries < 16 && height(laid) > v.area.h * (scale > 1 ? .86 : 1); tries++) laid = lay(scale *= .94)
  // ગણેશ અને મંત્ર એક સાથે રહે
  const tight = i => ['ganesh', 'mantra'].includes(blocks[i].key) && ['mantra', 'mata'].includes(blocks[i + 1]?.key)
  const joins = blocks.slice(0, -1).filter((_, i) => tight(i)).length
  const free = v.area.h - height(laid)
  const gaps = Math.max(0, laid.length - 1 - joins)
  const gap = Math.max(0, Math.min(64, free / (gaps + 2)))
  let y = v.area.y + (free - gap * gaps) / 2
  const items = blocks.map((b, i) => {
    const l = laid[i]
    const o = overs[b.key] || {}
    const cx = v.area.x + v.area.w / 2 + (o.dx || 0)
    const top = y + (o.dy || 0)
    y += l.h + (i < blocks.length - 1 && !tight(i) ? gap : 0)
    const fancy = b.type === 'ganesh' || ['title', 'name'].includes(b.role)
    return { key: b.key, fancy, block: b, x: cx - l.w / 2, y: top, w: l.w, h: l.h, draw: ctx => l.draw(ctx, cx, top) }
  })
  if (v.parts && !custom.bg && ['cover', 'aangan'].includes(page.kind)) {
    if (v.couple) { const it = await coupleItem(v.couple); if (it) items.push(it) }
    else if (page.kind === 'cover' && !v.noMonogram) items.push(monogram(project, v))
  }
  for (const e of custom.extra || []) {
    const it = await extraItem(e, v, project.fonts)
    if (it) items[it.back ? 'unshift' : 'push'](it)
  }
  return { layers, parts: !!v.parts && !custom.bg, items, ganeshImg, names: `${project.data.groom} સંગ ${project.data.bride}`, titleFont: project.fonts.title }
}

export async function prepareAll(project, guest) {
  const out = []
  for (const page of project.pages) if (!page.hidden) out.push(await preparePage(project, page, guest))
  const d = project.data
  // reel style વિડિયો માટે વિગત
  out.info = {
    groom: d.groom, bride: d.bride, dateLine: d.dateLine, venue: d.venue, family: d.family, weddingDate: d.weddingDate, guest: guest || '',
    events: [d.events1, d.events2].join('\n').split('\n').map(r => r.split('|').map(x => x.trim())).filter(r => r[0]).map(([name, date, time]) => ({ name, date, time })),
    title: project.fonts.title, body: project.fonts.body, particles: project.anim.particles,
  }
  return out
}

export function drawStatic(ctx, prepared) {
  prepared.layers.forEach(l => ctx.drawImage(l, 0, 0))
  prepared.items.forEach(it => it.draw(ctx))
}

// ---------------- animation ----------------
export const TRANSITIONS = [['mix', 'બધા વારાફરતી (cinematic)'], ['doors', '3D દરવાજા'], ['cube', '3D ઘન'], ['turn', '3D પાનું'], ['dive', 'અંદર પ્રવેશ'], ['iris', 'ગોળ ખુલે'], ['curtain', 'પડદો'], ['wipe', 'ત્રાંસું'], ['fade', 'ધીમે']]
export const TEXT_FX = [['lines', 'એક એક લીટી'], ['depth', '3D (દૂર થી નજીક)'], ['flip', '3D પલટી'], ['rise', 'નીચે થી ઉપર'], ['write', 'લખાતું હોય તેમ'], ['fade', 'ધીમે'], ['pop', 'નાના થી મોટા']]
export const PARTICLES = [['petals', 'ગુલાબ પાંખડી'], ['marigold', 'ગલગોટા'], ['feathers', 'મોરપીંછ'], ['sparkle', 'ચમક'], ['none', 'કંઈ નહીં']]
export const FADE = 1.2
export const INTRO = 2.6

const intro = anim => anim.intro === false ? 0 : INTRO
export const totalSeconds = (count, anim) => intro(anim) + count * anim.seconds - Math.max(0, count - 1) * FADE

// (W/2, cy) સ્થિર રાખી ને મોટું
function zoomed(ctx, img, s, cy, dy = 0) {
  ctx.drawImage(img, W / 2 - W / 2 * s, cy - cy * s + dy, W * s, H * s)
}

const shineCanvas = document.createElement('canvas')
shineCanvas.width = W

// મથાળા અને નામ પર ફરતી સોનેરી ચમક
function shine(ctx, it, q) {
  const top = Math.floor(it.y - 30), height = Math.ceil(it.h + 60)
  shineCanvas.height = height
  const c = shineCanvas.getContext('2d')
  c.translate(0, -top)
  it.draw(c)
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.globalCompositeOperation = 'source-in'
  const x = it.x - 250 + (it.w + 500) * q
  const g = c.createLinearGradient(x - 110, 0, x + 110, 60)
  g.addColorStop(0, 'rgba(255,236,160,0)')
  g.addColorStop(.5, 'rgba(255,246,200,.95)')
  g.addColorStop(1, 'rgba(255,236,160,0)')
  c.fillStyle = g
  c.fillRect(0, 0, W, height)
  ctx.drawImage(shineCanvas, 0, top)
}

// ભાગ ગોઠવાય: કમાન ઉપર થી, તાડ બાજુ થી, મહેલ નીચે થી. out = પાછા જવા નું (0..1)
function assemble(ctx, p, t, anim, out, still) {
  const prog = Math.min(1, t / anim.seconds)
  const [sky, top, left, right, bottom] = p.layers
  const here = delay => (still ? 1 : ease((t - delay) / 1.3)) * (1 - smooth(out))
  zoomed(ctx, sky, 1.04 + .08 * prog, H * .5)
  zoomed(ctx, bottom, 1 + .035 * prog, H, 640 * (1 - here(.1)))
  ctx.drawImage(left, -430 * (1 - here(.35)), 0)
  ctx.drawImage(right, 430 * (1 - here(.35)), 0)
  zoomed(ctx, top, 1 + .025 * prog, 0, -720 * (1 - here(0)))
}

function pageFrame(ctx, p, t, anim, out = 0, still = false) {
  const prog = Math.min(1, t / anim.seconds)
  if (p.parts) assemble(ctx, p, t, anim, out, still)
  else if (p.layers.length === 3) {
    const [back, mid, front] = p.layers
    zoomed(ctx, back, 1 + .05 * prog, H * .45)
    zoomed(ctx, mid, 1.01 + .06 * prog, H, 190 * (1 - ease(t / 2.4)))
    zoomed(ctx, front, 1 + .2 * (1 - ease(t / 2.2)), H * .47)
  } else {
    zoomed(ctx, p.layers[0], 1 + .1 * (1 - ease(t / anim.seconds)), H * .45)
  }
  const n = p.items.length
  const step = Math.min(.55, (anim.seconds - 3.4) / Math.max(1, n - 1))
  p.items.forEach((it, i) => {
    const start = (p.parts ? .9 : .6) + i * step + (it.late ? .5 : 0)
    const k = ease((t - start) / 1)
    if (k <= 0) return
    const cx = it.x + it.w / 2, cy = it.y + it.h / 2
    ctx.save()
    if (anim.text === 'lines') {
      // ઉપર થી નીચે, લીટી પછી લીટી
      const q = Math.min(1, Math.max(0, (t - start) / Math.max(.7, it.h / 190)))
      ctx.globalAlpha = 1 - Math.min(1, out * 1.6)
      ctx.beginPath()
      ctx.rect(it.x - 40, it.y - 30, it.w + 80, (it.h + 60) * q)
      ctx.clip()
    } else if (anim.text === 'write') {
      ctx.beginPath()
      ctx.rect(it.x - 30, it.y - 30, (it.w + 60) * k, it.h + 60)
      ctx.clip()
    } else {
      ctx.globalAlpha = k * (1 - Math.min(1, out * 1.6))
      ctx.translate(cx, cy)
      if (anim.text === 'rise') ctx.translate(0, 46 * (1 - k))
      if (anim.text === 'pop') ctx.scale(.6 + .4 * k, .6 + .4 * k)
      if (anim.text === 'depth') { const s = 1 + (it.fancy ? .7 : .2) * (1 - k); ctx.scale(s, s) }
      if (anim.text === 'flip') { ctx.scale(1, Math.max(.02, Math.sin(k * Math.PI / 2))); ctx.translate(0, -40 * (1 - k)) }
      ctx.translate(-cx, -cy)
    }
    it.draw(ctx)
    const q = (t - start - .7) % 3.6 / 1.3
    if (it.fancy && anim.shine !== false && k >= .99 && q > 0 && q < 1) shine(ctx, it, q)
    ctx.restore()
  })
}

const layerA = document.createElement('canvas'), layerB = document.createElement('canvas')
for (const c of [layerA, layerB]) { c.width = W; c.height = H }

let gate
function gateFor(page) {
  const key = page.names + page.titleFont + page.ganeshImg.src
  if (gate?.key !== key) gate = { key, img: gateImage(page.ganeshImg, { text: page.names, font: page.titleFont }) }
  return gate.img
}

function scene(ctx, pages, t, anim) {
  const span = anim.seconds - FADE
  const i = Math.min(pages.length - 1, Math.max(0, Math.floor(t / span)))
  const local = t - i * span
  // આકાશ એ જ રહે: જૂના ભાગ બહાર જાય, પછી નવા ગોઠવાય
  if (pages[i].parts && anim.transition === 'mix') {
    const leave = .7
    if (i > 0 && local < leave) return pageFrame(ctx, pages[i - 1], span + local, anim, local / leave)
    return pageFrame(ctx, pages[i], i > 0 ? local - leave : local, anim)
  }
  // ધીમે બદલાય ત્યારે એક સરખી frame સ્થિર રહે, ફક્ત લખાણ બદલાય
  const still = anim.transition === 'fade' && i > 0 && pages[i].parts && pages[i].layers[1] === pages[i - 1].layers[1]
  if (i === 0 || local >= FADE) return pageFrame(ctx, pages[i], local, anim, 0, still)
  const a = layerA.getContext('2d'), b = layerB.getContext('2d')
  pageFrame(a, pages[i - 1], t - (i - 1) * span, anim)
  pageFrame(b, pages[i], local, anim, 0, still)
  const k = local / FADE, e = smooth(k)
  const type = anim.transition === 'mix' ? ['doors', 'cube', 'dive', 'turn', 'iris'][(i - 1) % 5] : anim.transition
  if (type === 'cube') return cube(ctx, layerA, layerB, k)
  if (type === 'doors') { zoomed(ctx, layerB, 1.16 - .16 * e, H / 2); return doors(ctx, layerA, k) }
  if (type === 'turn') { ctx.drawImage(layerB, 0, 0); return pageTurn(ctx, layerA, k) }
  if (type === 'dive') {
    zoomed(ctx, layerB, .8 + .2 * e, H / 2)
    ctx.save()
    ctx.globalAlpha = 1 - e
    zoomed(ctx, layerA, 1 + 1.3 * e, H * .45)
    ctx.restore()
    return
  }
  ctx.drawImage(layerA, 0, 0)
  ctx.save()
  if (type === 'iris') { ctx.beginPath(); ctx.arc(W / 2, H * .42, e * H * .9, 0, Math.PI * 2); ctx.clip() }
  if (type === 'curtain') { ctx.beginPath(); ctx.rect(W / 2 - e * W / 2, 0, e * W, H); ctx.clip() }
  if (type === 'wipe') { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(e * (W + 700), 0); ctx.lineTo(e * (W + 700) - 700, H); ctx.lineTo(0, H); ctx.clip() }
  if (type === 'fade') ctx.globalAlpha = e
  ctx.drawImage(layerB, 0, 0)
  ctx.restore()
}

export const VIDEO_STYLES = [['pages', 'પાના ફરે (cinematic)'], ['phone', 'Phone માં scroll'], ['envelope', '3D કવર ખૂલે']]

export const videoSeconds = (pages, anim) => anim.style === 'phone' ? phoneSeconds(pages) : anim.style === 'envelope' ? envelopeSeconds(pages) : totalSeconds(pages.length, anim)

export function drawFrame(ctx, pages, t, anim) {
  if (!pages.length) return
  ctx.clearRect(0, 0, W, H)
  if (anim.style === 'phone') return drawPhone(ctx, pages, t)
  if (anim.style === 'envelope') return drawEnvelope(ctx, pages, t)
  const open = intro(anim)
  scene(ctx, pages, Math.max(0, t - open + (open ? .7 : 0)), anim)
  if (anim.cinema !== false) atmosphere(ctx, t)
  particles(ctx, t, anim.particles)
  if (open && t < open) {
    const k = (t - .9) / (open - .9)
    doors(ctx, gateFor(pages[0]), Math.max(0, k))
  }
}
