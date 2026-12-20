// પોતાની images અને font: એક વાર upload, બધી કંકોત્રી માં વપરાય
import { FONTS, uid } from './data'
import { listAssets, readDataURL, saveAsset } from './store'

export const CATEGORIES = [
  ['ganpati', 'ગણપતિ'], ['mataji', 'માતાજી / ભગવાન'], ['sharnai', 'શરણાઈ / વાજા'], ['flower', 'ફૂલ / તોરણ'],
  ['border', 'Border / કમાન'], ['couple', 'વર-કન્યા'], ['other', 'બીજું'],
]

export async function loadFont(asset) {
  if (FONTS.includes(asset.family)) return
  const face = new FontFace(asset.family, `url(${asset.url})`)
  await face.load()
  document.fonts.add(face)
  FONTS.push(asset.family)
}

export async function addFont(file) {
  const family = file.name.replace(/\.[^.]+$/, '').replace(/["\\]/g, '').slice(0, 40)
  const asset = { id: 'font:' + uid(), kind: 'font', family, url: await readDataURL(file) }
  await loadFont(asset)
  await saveAsset(asset)
  return family
}

export async function loadUserFonts() {
  for (const a of await listAssets()) if (a.kind === 'font') await loadFont(a).catch(() => {})
}

export const listImages = async () => (await listAssets()).filter(a => a.kind === 'sticker')

export async function addImages(files, category) {
  for (const file of files)
    await saveAsset({ id: uid(), kind: 'sticker', category, name: file.name, url: await readDataURL(file), added: Date.now() })
}

// ખૂણા ના રંગ જેવું background કિનારી થી અંદર સુધી કાઢે (સાદા background વાળી image માટે)
export async function removeBackground(url) {
  const img = new Image()
  img.src = url
  await img.decode()
  const k = Math.min(1, 1400 / Math.max(img.width, img.height))
  const c = document.createElement('canvas')
  const w = c.width = Math.round(img.width * k), h = c.height = Math.round(img.height * k)
  const x = c.getContext('2d', { willReadFrequently: true })
  x.drawImage(img, 0, 0, w, h)
  const data = x.getImageData(0, 0, w, h), d = data.data
  const base = [d[0], d[1], d[2]]
  const seen = new Uint8Array(w * h), stack = []
  for (let i = 0; i < w; i++) stack.push(i, (h - 1) * w + i)
  for (let j = 0; j < h; j++) stack.push(j * w, j * w + w - 1)
  while (stack.length) {
    const p = stack.pop()
    if (seen[p]) continue
    seen[p] = 1
    const o = p * 4
    if (d[o + 3] > 20 && Math.abs(d[o] - base[0]) + Math.abs(d[o + 1] - base[1]) + Math.abs(d[o + 2] - base[2]) > 75) continue
    d[o + 3] = 0
    if (p % w) stack.push(p - 1)
    if (p % w < w - 1) stack.push(p + 1)
    if (p >= w) stack.push(p - w)
    if (p < w * (h - 1)) stack.push(p + w)
  }
  x.putImageData(data, 0, 0)
  return c.toDataURL('image/png')
}
