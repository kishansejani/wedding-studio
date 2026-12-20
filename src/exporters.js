// PDF, image, ZIP અને video
import { W, H, prepareAll, drawStatic, drawFrame, videoSeconds } from './render'
import { getAsset } from './store'

export function download(blob, name) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}

export const safeName = s => String(s).replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 80) || 'kankotri'

function makeCanvas(k = 1) {
  const c = document.createElement('canvas')
  c.width = W * k
  c.height = H * k
  c.getContext('2d').scale(k, k)
  return c
}

export function pageImage(prepared, k = 1, quality = .92) {
  const c = makeCanvas(k)
  drawStatic(c.getContext('2d'), prepared)
  return c.toDataURL('image/jpeg', quality)
}

export async function pdfFromImages(images) {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF({ unit: 'px', format: [W, H], orientation: 'portrait', hotfixes: ['px_scaling'] })
  images.forEach((img, i) => {
    if (i) pdf.addPage([W, H], 'portrait')
    pdf.addImage(img, 'JPEG', 0, 0, W, H)
  })
  return pdf.output('blob')
}

export async function exportPDF(project) {
  const pages = await prepareAll(project)
  download(await pdfFromImages(pages.map(p => pageImage(p))), `${safeName(project.name)}.pdf`)
}

export async function exportImages(project) {
  const { default: JSZip } = await import('jszip')
  const zip = new JSZip()
  const pages = await prepareAll(project)
  pages.forEach((p, i) => zip.file(`page-${i + 1}.jpg`, pageImage(p).split(',')[1], { base64: true }))
  download(await zip.generateAsync({ type: 'blob' }), `${safeName(project.name)}-images.zip`)
}

// ---------------- સંગીત (code થી બનેલું, કોઈ copyright નહીં) ----------------
export async function makeAudio(project, seconds) {
  const rate = 44100
  const ctx = new OfflineAudioContext(1, Math.ceil(seconds * rate), rate)
  const master = ctx.createGain()
  master.connect(ctx.destination)
  master.gain.setValueAtTime(0, 0)
  master.gain.linearRampToValueAtTime(.8, 1)
  master.gain.setValueAtTime(.8, Math.max(1, seconds - 2.5))
  master.gain.linearRampToValueAtTime(0, seconds)

  if (project.music.mode === 'file') {
    const asset = await getAsset(project.music.asset)
    if (!asset) throw new Error('ગીત ની file મળી નહીં, ફરી upload કરો')
    const src = ctx.createBufferSource()
    src.buffer = await ctx.decodeAudioData(await (await fetch(asset.url)).arrayBuffer())
    src.loop = true
    src.connect(master)
    src.start(0)
    return ctx.startRendering()
  }

  const note = (at, freq, dur, type, gain, vibrato) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter()
    o.type = type
    o.frequency.value = freq
    f.type = 'lowpass'
    f.frequency.value = freq * 5
    g.gain.setValueAtTime(0, at)
    g.gain.linearRampToValueAtTime(gain, at + .07)
    g.gain.setValueAtTime(gain * .8, at + Math.max(.08, dur - .15))
    g.gain.linearRampToValueAtTime(0, at + dur)
    if (vibrato) {
      const l = ctx.createOscillator(), lg = ctx.createGain()
      l.frequency.value = 5.5
      lg.gain.value = freq * .006
      l.connect(lg).connect(o.frequency)
      l.start(at); l.stop(at + dur)
    }
    o.connect(f).connect(g).connect(master)
    o.start(at); o.stop(at + dur)
  }
  const flute = project.music.mode === 'flute'
  const R = { S: 1, R: 9 / 8, G: 5 / 4, P: 3 / 2, D: 5 / 3, s: 2, r: 9 / 4, d: 5 / 6 }
  const sa = 261.63 * (flute ? 1.5 : 1), beat = 60 / (flute ? 72 : 84)
  for (let t = 0; t < seconds; t += 4 * beat)
    ['d', 'S', 'S', 'S'].forEach((n, i) => note(t + i * beat, sa * R[n] / 2, beat * 1.8, 'sawtooth', .035))
  const phrases = ['G1 R1 S1 R1 G2 G2', 'P1 G1 P1 D1 s2 D2', 'D1 s1 r1 s1 D2 P2', 'G1 P1 D1 P1 G2 R2', 'S1 R1 G1 P1 D2 s2', 'G1 R1 S1 d1 S4']
  for (let t = 4 * beat, k = 0; t < seconds - 3; k++)
    for (const tok of phrases[k % phrases.length].split(' ')) {
      const d = Number(tok.slice(1)) * beat
      if (t < seconds - 2) note(t, sa * R[tok[0]], d * .97, flute ? 'triangle' : 'sawtooth', flute ? .28 : .11, true)
      t += d
    }
  if (!flute)
    for (let t = 8 * beat; t < seconds - 3; t += 4 * beat)
      for (const [pos, f, g] of [[0, 80, .4], [1.5, 80, .25], [2, 80, .35], [1, 390, .06], [3, 390, .08], [3.5, 390, .05]])
        note(t + pos * beat, f, .2, 'sine', g)
  return ctx.startRendering()
}

function slice(buffer, from, to) {
  const data = buffer.getChannelData(0).subarray(from, to)
  const part = new AudioBuffer({ length: data.length, sampleRate: buffer.sampleRate, numberOfChannels: 1 })
  part.copyToChannel(data, 0)
  return part
}

export async function exportVideo(project, { hd, onProgress, guest }) {
  if (!('VideoEncoder' in window)) throw new Error('વિડિયો બનાવવા નવું Chrome કે Edge વાપરો')
  const mb = await import('mediabunny')
  const pages = await prepareAll(project, guest)
  const seconds = videoSeconds(pages, project.anim)
  const k = hd ? 1 : 2 / 3
  const canvas = makeCanvas(k)
  const ctx = canvas.getContext('2d')
  // WhatsApp માટે નાની file: લગભગ 15 MB ની અંદર
  const bitrate = hd ? 6_000_000 : Math.round(Math.min(2_500_000, 14.5 * 8e6 / seconds - 128_000))

  const output = new mb.Output({ format: new mb.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new mb.BufferTarget() })
  const video = new mb.CanvasSource(canvas, { codec: 'avc', bitrate })
  output.addVideoTrack(video, { frameRate: 30 })
  let audio, buffer
  if (project.music.mode !== 'none') {
    const codec = await mb.getFirstEncodableAudioCodec(['aac', 'opus'], { numberOfChannels: 1, sampleRate: 44100 })
    if (codec) {
      buffer = await makeAudio(project, seconds)
      audio = new mb.AudioBufferSource({ codec, bitrate: 128_000 })
      output.addAudioTrack(audio)
    }
  }
  await output.start()
  const frames = Math.floor(seconds * 30)
  for (let f = 0; f < frames; f++) {
    const t = f / 30
    drawFrame(ctx, pages, t, project.anim)
    const fade = Math.min(1, t / .6, (seconds - t) / 1)
    if (fade < 1) { ctx.fillStyle = `rgba(253,243,230,${1 - Math.max(0, fade)})`; ctx.fillRect(0, 0, W, H) }
    if (audio && f % 30 === 0) {
      const from = f / 30 * buffer.sampleRate
      if (from < buffer.length) await audio.add(slice(buffer, from, Math.min(buffer.length, from + buffer.sampleRate)))
    }
    await video.add(t, 1 / 30)
    if (f % 15 === 0) onProgress?.(f / frames)
  }
  await output.finalize()
  const blob = new Blob([output.target.buffer], { type: 'video/mp4' })
  download(blob, `${safeName(guest || project.name)}.mp4`)
  return { size: blob.size, seconds, audio: !!audio }
}
