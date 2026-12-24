// A small original waltz, played live by the browser. No audio files needed.

const BEAT = 60 / 80
const BAR = BEAT * 3
const hz = (m) => 440 * 2 ** ((m - 69) / 12)

// Each bar: chord notes (MIDI), then melody as [note, startBeat, beats]
const BARS = [
  [[38, 57, 62, 66], [[78, 0, 2], [81, 2, 1]]],
  [[37, 57, 61, 64], [[76, 0, 2], [73, 2, 1]]],
  [[35, 54, 59, 62], [[74, 0, 2], [78, 2, 1]]],
  [[42, 54, 57, 61], [[73, 0, 3]]],
  [[43, 55, 59, 62], [[71, 0, 1], [74, 1, 1], [79, 2, 1]]],
  [[42, 57, 62, 66], [[78, 0, 2], [74, 2, 1]]],
  [[40, 55, 59, 64], [[76, 0, 1], [79, 1, 1], [78, 2, 1]]],
  [[45, 57, 61, 64], [[76, 0, 3]]],
  [[38, 57, 62, 66], [[81, 0, 2], [83, 2, 1]]],
  [[37, 57, 61, 64], [[81, 0, 2], [76, 2, 1]]],
  [[35, 54, 59, 62], [[78, 0, 1], [83, 1, 1], [81, 2, 1]]],
  [[42, 54, 57, 61], [[78, 0, 3]]],
  [[43, 55, 59, 62], [[79, 0, 2], [83, 2, 1]]],
  [[42, 57, 62, 66], [[81, 0, 2], [78, 2, 1]]],
  [[45, 57, 61, 64], [[79, 0, 1], [76, 1, 1], [73, 2, 1]]],
  [[38, 57, 62, 66], [[74, 0, 3]]],
]
const CHIMES = [74, 76, 78, 81, 83, 86, 88, 90, 93, 95, 98, 102]

let ctx, master, dry, wet
let timer = null
let nextBar = 0
let bar = 0
let muted = false

function setup() {
  const Audio = window.AudioContext || window.webkitAudioContext
  if (!Audio) return false
  ctx = new Audio()
  master = ctx.createGain()
  master.gain.value = muted ? 0 : 1.4
  const limiter = ctx.createDynamicsCompressor()
  master.connect(limiter).connect(ctx.destination)
  dry = ctx.createGain()
  dry.gain.value = 0.8
  dry.connect(master)

  const seconds = 2.8
  const room = ctx.createBuffer(2, ctx.sampleRate * seconds, ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = room.getChannelData(c)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3
  }
  const reverb = ctx.createConvolver()
  reverb.buffer = room
  wet = ctx.createGain()
  wet.gain.value = 0.35
  wet.connect(reverb).connect(master)

  document.addEventListener('visibilitychange', () => (document.hidden ? ctx.suspend() : ctx.resume()))
  return true
}

function pluck(note, at, length, volume) {
  const out = ctx.createGain()
  out.gain.setValueAtTime(0.0001, at)
  out.gain.exponentialRampToValueAtTime(volume, at + 0.012)
  out.gain.exponentialRampToValueAtTime(volume * 0.35, at + 0.35)
  out.gain.exponentialRampToValueAtTime(0.0001, at + length + 1.2)
  out.connect(dry)
  out.connect(wet)
  for (const [ratio, level] of [[1, 1], [2, 0.28], [3, 0.09], [4.01, 0.04]]) {
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.frequency.value = hz(note) * ratio
    g.gain.value = level
    osc.connect(g).connect(out)
    osc.start(at)
    osc.stop(at + length + 1.3)
  }
}

function strings(notes, at) {
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 900
  const out = ctx.createGain()
  out.gain.setValueAtTime(0, at)
  out.gain.linearRampToValueAtTime(0.022, at + 0.9)
  out.gain.linearRampToValueAtTime(0, at + BAR + 0.7)
  filter.connect(out).connect(wet)
  for (const n of notes)
    for (const detune of [-6, 6]) {
      const osc = ctx.createOscillator()
      osc.type = 'sawtooth'
      osc.frequency.value = hz(n)
      osc.detune.value = detune
      osc.connect(filter)
      osc.start(at)
      osc.stop(at + BAR + 0.8)
    }
}

function schedule() {
  if (nextBar < ctx.currentTime) nextBar = ctx.currentTime + 0.05
  while (nextBar < ctx.currentTime + 0.6) {
    const [chord, melody] = BARS[bar % BARS.length]
    pluck(chord[0], nextBar, BAR, 0.16)
    ;[1, 2, 3, 2, 1].forEach((n, i) => pluck(chord[n], nextBar + ((i + 1) * BEAT) / 2, BEAT, 0.05))
    if (bar >= 2) melody.forEach(([n, start, beats]) => pluck(n, nextBar + start * BEAT, beats * BEAT, 0.13))
    strings(chord.slice(1), nextBar)
    nextBar += BAR
    bar++
  }
}

export const music = {
  /** Browsers only allow sound after a tap, so call this from a click. */
  start() {
    if (!ctx && !setup()) return
    ctx.resume()
    if (timer) return
    nextBar = ctx.currentTime + 0.3
    schedule()
    timer = setInterval(schedule, 150)
  },
  setMuted(value) {
    muted = value
    if (ctx) master.gain.setTargetAtTime(value ? 0 : 1.4, ctx.currentTime, 0.12)
  },
  chime(i) {
    if (!ctx) return
    pluck(CHIMES[i % CHIMES.length], ctx.currentTime + 0.01, 0.8, 0.1)
  },
  flourish() {
    if (!ctx) return
    CHIMES.slice(0, 10).forEach((n, i) => pluck(n, ctx.currentTime + 0.02 + i * 0.07, 1.4, 0.08))
  },
}
