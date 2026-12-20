// PDF, image, ZIP અને video
import { W, H, prepareAll, drawStatic, drawFrame, videoSeconds } from './render'
import { makeAudio } from './music'

export { makeAudio }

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
