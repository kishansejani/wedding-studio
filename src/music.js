// શુભ પ્રસંગ ના સૂર: બધા code થી બનેલા, આપણા પોતાના (copyright ની ચિંતા નહીં)
import { getAsset } from './store'

export const TRACKS = [
  ['shehnai', 'શરણાઈ - ઢોલ'], ['mangal', 'મંગલ ધૂન (ધીમી, ભક્તિ)'], ['santoor', 'સંતૂર (હળવી, classic)'],
  ['garba', 'ગરબા તાલ (ઉત્સાહ)'], ['flute', 'વાંસળી'], ['none', 'સંગીત નહીં'],
]

const R = { p: 3 / 4, d: 5 / 6, n: 15 / 16, S: 1, R: 9 / 8, G: 5 / 4, m: 4 / 3, P: 3 / 2, D: 5 / 3, N: 15 / 8, s: 2, r: 9 / 4, g: 5 / 2 }

// દરેક ધૂન: ઝડપ, સૂર, વાજું અને તાલ
const SONGS = {
  shehnai: { bpm: 84, key: 1, lead: 'reed', tune: ['G1 R1 S1 R1 G2 G2', 'P1 G1 P1 D1 s2 D2', 'D1 s1 r1 s1 D2 P2', 'G1 P1 D1 P1 G2 R2', 'S1 R1 G1 P1 D2 s2', 'G1 R1 S1 d1 S4'], beat: 'dhol', bells: false },
  mangal: { bpm: 62, key: .89, lead: 'reed', tune: ['S2 R1 G1 G2 G2', 'm1 G1 R1 G1 R2 S2', 'G2 P1 D1 P2 G2', 'm1 G1 R2 S4', 'P2 D1 s1 s2 s2', 's1 N1 D1 P1 m1 G1 R2'], beat: 'manjira', bells: true },
  santoor: { bpm: 100, key: 1.19, lead: 'pluck', tune: ['S.5 G.5 P.5 s.5 P.5 G.5 P1 D.5 P.5 G2 R1', 'R.5 m.5 D.5 r.5 D.5 m.5 D1 P.5 m.5 R2 S1', 'G.5 P.5 D.5 s.5 r.5 s.5 D1 P.5 G.5 P2 G1', 's1 D.5 P.5 G1 R.5 S.5 R1 G1 S2'], beat: 'soft', bells: true },
  garba: { bpm: 118, key: 1.12, lead: 'reed', tune: ['P.5 P.5 D.5 P.5 m1 G1 m.5 P.5 m.5 G.5 R2', 'R.5 R.5 m.5 R.5 S1 R1 G.5 m.5 G.5 R.5 S2', 'S.5 R.5 m1 P1 D1 n.5 D.5 P.5 m.5 P2', 's1 s.5 r.5 s1 D1 P.5 D.5 P.5 m.5 G1 S1'], beat: 'garba', bells: false },
  flute: { bpm: 70, key: 1.5, lead: 'flute', tune: ['S2 R1 G1 P3 G1', 'D2 P1 G1 R4', 'G1 P1 D1 s1 D2 P2', 'G2 R1 S1 S4'], beat: null, bells: false },
}

async function synth(ctx, out, id, seconds) {
  const song = SONGS[id] || SONGS.shehnai
  const beat = 60 / song.bpm, sa = 261.63 * song.key

  // હોલ જેવો પડઘો
  const hall = ctx.createConvolver()
  const impulse = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
  const data = impulse.getChannelData(0)
  let seed = 7
  for (let i = 0; i < data.length; i++) {
    seed = (seed * 16807) % 2147483647
    data[i] = (seed / 1073741823 - 1) * Math.pow(1 - i / data.length, 3)
  }
  hall.buffer = impulse
  const wet = ctx.createGain()
  wet.gain.value = .22
  hall.connect(wet).connect(out)

  const tone = (at, freq, dur, type, gain, { attack = .05, ring = false, vibrato = 0, bright = 5, echo = true } = {}) => {
    if (at >= seconds) return
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter()
    o.type = type
    o.frequency.value = freq
    f.type = 'lowpass'
    f.frequency.value = Math.min(16000, freq * bright)
    g.gain.setValueAtTime(0, at)
    g.gain.linearRampToValueAtTime(gain, at + attack)
    if (ring) g.gain.exponentialRampToValueAtTime(.0008, at + dur)
    else {
      g.gain.setValueAtTime(gain * .82, at + Math.max(attack + .01, dur - .12))
      g.gain.linearRampToValueAtTime(0, at + dur)
    }
    if (vibrato) {
      const l = ctx.createOscillator(), lg = ctx.createGain()
      l.frequency.value = 5.4
      lg.gain.setValueAtTime(0, at)
      lg.gain.linearRampToValueAtTime(freq * vibrato, at + Math.min(dur, .4))
      l.connect(lg).connect(o.frequency)
      l.start(at); l.stop(at + dur)
    }
    o.connect(f).connect(g).connect(out)
    if (echo) g.connect(hall)
    o.start(at); o.stop(at + dur)
  }

  // તાનપૂરો
  for (let t = 0; t < seconds; t += 4 * beat)
    ['p', 'S', 'S', 'S'].forEach((n, i) => tone(t + i * beat, sa * R[n] / 2, beat * 2.4, 'sawtooth', .028, { ring: true, bright: 6 }))

  const lead = (at, freq, dur) => {
    if (song.lead === 'pluck') {
      tone(at, freq, 1.5, 'triangle', .26, { attack: .004, ring: true, bright: 8 })
      tone(at, freq * 2.003, .7, 'sine', .08, { attack: .004, ring: true })
    } else if (song.lead === 'flute') {
      tone(at, freq, dur * .97, 'sine', .25, { attack: .12, vibrato: .007 })
      tone(at, freq * 2, dur * .97, 'sine', .04, { attack: .12, vibrato: .007 })
    } else {
      tone(at, freq, dur * .96, 'sawtooth', .085, { attack: .07, vibrato: .007 })
      tone(at, freq * 1.004, dur * .96, 'square', .025, { attack: .09, vibrato: .007, bright: 4 })
    }
  }
  for (let t = 4 * beat, k = 0; t < seconds - 2; k++)
    for (const token of song.tune[k % song.tune.length].split(' ')) {
      const d = Number(token.slice(1)) * beat
      if (t < seconds - 2) lead(t, sa * R[token[0]], d)
      t += d
    }

  const dha = (at, g) => { tone(at, 74, .28, 'sine', g, { attack: .003, ring: true, echo: false }); tone(at, 148, .09, 'sine', g * .4, { attack: .003, ring: true, echo: false }) }
  const tak = (at, g) => tone(at, 430, .1, 'triangle', g, { attack: .002, ring: true, echo: false })
  const ting = (at, g) => { tone(at, 2637, .5, 'sine', g, { attack: .002, ring: true }); tone(at, 3961, .35, 'sine', g * .6, { attack: .002, ring: true }) }
  const BEATS = {
    dhol: [[dha, 0, .36], [dha, 1.5, .22], [dha, 2, .32], [tak, 1, .07], [tak, 3, .09], [tak, 3.5, .06]],
    garba: [[dha, 0, .42], [tak, .5, .07], [tak, .75, .07], [dha, 1.5, .28], [dha, 2, .38], [tak, 2.5, .08], [tak, 3, .11], [dha, 3.5, .2], [ting, 1, .03], [ting, 3, .03]],
    soft: [[dha, 0, .16], [tak, 1.5, .04], [dha, 2, .12], [tak, 3, .05]],
    manjira: [[ting, 0, .045], [ting, 2, .03], [dha, 0, .14]],
  }
  if (song.beat)
    for (let t = 4 * beat; t < seconds - 2; t += 4 * beat)
      for (const [hit, pos, g] of BEATS[song.beat]) hit(t + pos * beat, g)
  if (song.bells) for (let t = 0; t < seconds - 3; t += 16 * beat) [1, 1.5, 2].forEach((m, i) => tone(t + i * .14, sa * 2 * m, 2.6, 'sine', .05, { attack: .003, ring: true }))
}

export async function makeAudio(project, seconds) {
  const rate = 44100
  const ctx = new OfflineAudioContext(1, Math.ceil(seconds * rate), rate)
  const master = ctx.createGain(), limit = ctx.createDynamicsCompressor()
  master.connect(limit).connect(ctx.destination)
  master.gain.setValueAtTime(0, 0)
  master.gain.linearRampToValueAtTime(.9, .8)
  master.gain.setValueAtTime(.9, Math.max(.8, seconds - 2.5))
  master.gain.linearRampToValueAtTime(0, seconds)

  const { mode, asset: id, start = 0 } = project.music
  if (mode === 'file') {
    const asset = await getAsset(id)
    if (!asset) throw new Error('ગીત ની file મળી નહીં, ફરી upload કરો')
    const src = ctx.createBufferSource()
    src.buffer = await ctx.decodeAudioData(await (await fetch(asset.url)).arrayBuffer())
    src.loop = true
    src.connect(master)
    src.start(0, Math.min(start, Math.max(0, src.buffer.duration - 1)))
  } else await synth(ctx, master, mode, seconds)
  return ctx.startRendering()
}
