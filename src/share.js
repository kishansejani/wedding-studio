// web kankotri ની link: બધી વિગત link ની અંદર જ (server વગર)
import { assetsOf } from './store'
import { themeOf } from './data'

const b64 = bytes => btoa(Array.from(bytes, b => String.fromCharCode(b)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
const pipe = async (data, stream) => new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(stream)).arrayBuffer())

export async function shareLink(project) {
  // upload કરેલા photo link માં ન સમાય
  const custom = Object.fromEntries(Object.entries(project.custom).map(([id, c]) => [id, { blocks: c.blocks, extra: c.extra?.filter(e => e.type === 'text') }]))
  const p = { themeId: project.themeId.startsWith('user:') ? themeOf(project).base || 'garden' : project.themeId, sizes: project.sizes, extras: project.extras, style: { ...project.style, ganeshAsset: undefined, couple: undefined, parts: undefined }, data: project.data, pages: project.pages, custom, fonts: project.fonts, anim: project.anim, music: { mode: project.music.mode === 'file' ? 'shehnai' : project.music.mode } }
  const packed = await pipe(new TextEncoder().encode(JSON.stringify(p)), new CompressionStream('deflate-raw'))
  return `${location.origin}${location.pathname}#v=${b64(packed)}`
}

export async function readLink(code) {
  const raw = await pipe(unb64(code), new DecompressionStream('deflate-raw'))
  return JSON.parse(new TextDecoder().decode(raw))
}

// photo સાથે ની kankotri: file ને public/kankotri/ માં મૂકો
export async function fullFile(project) {
  return new Blob([JSON.stringify({ project, assets: await assetsOf(project) })], { type: 'application/json' })
}
