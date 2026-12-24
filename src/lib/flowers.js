// Roses, blossoms and leaves drawn as SVG, returned as cached image URIs.
// Rendering them as <img> lets the browser rasterise once and animate cheaply.

const VARIETIES = {
  //            shadow     body       lip
  crimson: ['#4d0316', '#a80f2f', '#ee5068'],
  burgundy: ['#2e0210', '#74102d', '#c04763'],
  scarlet: ['#6b0512', '#cf1f35', '#ff8080'],
  rosewood: ['#5e1630', '#b84a68', '#f0b0be'],
  pink: ['#9c2450', '#e86a90', '#ffc6d3'],
  blush: ['#b8506b', '#f2a8b6', '#ffe9e8'],
  peach: ['#b9533f', '#f2a184', '#ffe3d2'],
  cream: ['#c98f78', '#f6dcc8', '#fffaf2'],
}

const toRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const mix = (a, b, t) => {
  const [x, y] = [toRgb(a), toRgb(b)]
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(' ')})`
}

function seeded(seed) {
  let s = seed * 9301 + 49297
  return () => ((s = (s * 16807) % 2147483647) / 2147483647)
}

// [petal count, radius, width factor]
const RINGS = [
  [5, 98, 0.74],
  [5, 84, 0.74],
  [5, 69, 0.76],
  [4, 54, 0.86],
  [3, 40, 1],
  [3, 28, 1.05],
  [2, 18, 1.2],
]

function petalPath(R, w, tip) {
  const p = (x, y) => `${(x * w).toFixed(1)},${(-y * R).toFixed(1)}`
  return `M0,0 C${p(-0.75, 0.12)} ${p(-1.12, 0.62)} ${p(-0.72, 0.88)} C${p(-0.5, 1.0)} ${p(-0.2, 0.96)} ${p(tip, 1.02)} C${p(0.25, 0.95)} ${p(0.55, 0.99)} ${p(0.76, 0.86)} C${p(1.12, 0.6)} ${p(0.75, 0.12)} 0,0Z`
}

function roseDefs(name) {
  const [dark, mid, lip] = VARIETIES[name]
  const rings = RINGS.map(([, R], i) => {
    const depth = i / RINGS.length // inner petals sit in shade
    return `<radialGradient id="${name}${i}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${R}">
      <stop offset=".3" stop-color="${dark}"/>
      <stop offset=".68" stop-color="${mix(mid, dark, depth * 0.45)}"/>
      <stop offset=".9" stop-color="${mix(mid, lip, 0.35 - depth * 0.15)}"/>
      <stop offset="1" stop-color="${mix(lip, mid, depth * 0.45)}"/></radialGradient>`
  }).join('')
  return `${rings}<linearGradient id="${name}s" x1="0" x2="1"><stop offset="0" stop-color="${dark}" stop-opacity=".62"/><stop offset=".55" stop-color="${dark}" stop-opacity="0"/><stop offset="1" stop-color="${lip}" stop-opacity=".22"/></linearGradient>`
}

function roseBody(name, seed, from = 0, to = RINGS.length) {
  const [dark, , lip] = VARIETIES[name]
  const rnd = seeded(seed)
  let out = ''
  let turn = rnd() * 360
  RINGS.forEach(([n, R, wf], i) => {
    turn += 360 / n / 2 + 11
    for (let k = 0; k < n; k++) {
      const a = turn + (k * 360) / n + (rnd() - 0.5) * 9
      const r = R * (0.96 + rnd() * 0.06)
      const d = petalPath(r, r * wf, (rnd() - 0.5) * 0.3)
      if (i < from || i >= to) continue
      out += `<g transform="rotate(${a.toFixed(1)})"><path d="${d}" fill="${dark}" opacity=".3" transform="translate(-2 1) scale(1.045)"/><path d="${d}" fill="url(#${name}${i})"/><path d="${d}" fill="url(#${name}s)" stroke="${lip}" stroke-opacity=".5" stroke-width=".9"/></g>`
    }
  })
  if (to === RINGS.length)
    out += `<path d="M-5,2 C-6,-6 5,-8 6,-1 C7,5 -1,7 -2,2 C-2,-1 2,-2 2,1" fill="none" stroke="${dark}" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`
  return out
}

const LEAF_DEFS = `<linearGradient id="leaf" x1="0" x2="1"><stop offset="0" stop-color="#23402f"/><stop offset=".5" stop-color="#4b7355"/><stop offset="1" stop-color="#2f5440"/></linearGradient>`
const LEAF = `<path d="M0,0 C-34,-26 -30,-74 0,-112 C30,-74 34,-26 0,0Z" fill="url(#leaf)"/><path d="M0,-2 L0,-100 M0,-28 L-15,-44 M0,-28 L15,-44 M0,-52 L-14,-68 M0,-52 L14,-68" stroke="#a9c5a0" stroke-opacity=".4" stroke-width="1.6" fill="none"/>`

const BLOSSOM_DEFS = `<radialGradient id="blo" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="98"><stop offset=".1" stop-color="#d9446f"/><stop offset=".5" stop-color="#f7a9bc"/><stop offset="1" stop-color="#ffeef0"/></radialGradient>`
const BLOSSOM = (() => {
  let s = ''
  for (let k = 0; k < 5; k++)
    s += `<path transform="rotate(${k * 72})" d="M0,0 C-52,-26 -54,-84 -16,-96 C-8,-98 -4,-92 0,-86 C4,-92 8,-98 16,-96 C54,-84 52,-26 0,0Z" fill="url(#blo)" stroke="#e8799a" stroke-opacity=".45" stroke-width="1.5"/>`
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * Math.PI * 2
    const [x, y] = [Math.cos(a) * 25, Math.sin(a) * 25]
    s += `<path d="M0,0L${x},${y}" stroke="#c43a63" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="4.2" fill="#ffd98a"/>`
  }
  return s + '<circle r="7" fill="#c43a63"/>'
})()

const toUri = (body, viewBox) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${body}</svg>`)}`

const cache = new Map()
const memo = (key, make) => {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key)
}

/** One rose. `part` can be 'outer' or 'inner' so the two can unfurl separately. */
export const rose = (variety, seed = 1, part = 'all') =>
  memo(`${variety}-${seed}-${part}`, () => {
    const [a, b] = { all: [0, 7], outer: [0, 3], inner: [3, 7] }[part]
    return toUri(`<defs>${roseDefs(variety)}</defs>${roseBody(variety, seed, a, b)}`, '-106 -106 212 212')
  })

/** A closed bud seen from the side. */
export const bud = (variety) =>
  memo(`bud-${variety}`, () => {
    const [dark, mid, lip] = VARIETIES[variety]
    return toUri(
      `<defs><linearGradient id="b" x1="0" x2="1"><stop offset="0" stop-color="${mix(mid, dark, 0.4)}"/><stop offset=".6" stop-color="${mid}"/><stop offset="1" stop-color="${lip}"/></linearGradient></defs>
      <path d="M50,8 C24,22 16,60 30,92 C38,106 62,106 70,92 C84,60 76,22 50,8Z" fill="url(#b)"/>
      <path d="M50,8 C70,30 62,70 36,98 C66,96 86,56 66,22 C60,14 54,10 50,8Z" fill="${lip}" opacity=".45"/>
      <path d="M50,8 C34,30 30,60 40,100" fill="none" stroke="${dark}" stroke-width="2" opacity=".5"/>
      <path d="M50,112 C26,108 18,84 20,58 C32,72 36,84 44,92 C44,78 46,66 50,54 C54,66 56,78 56,92 C64,84 68,72 80,58 C82,84 74,108 50,112Z" fill="#3f6549"/>
      <path d="M50,112 C40,104 44,78 50,54 C54,78 58,100 50,112Z" fill="#6d9470"/>`,
      '0 0 100 120',
    )
  })

/** Lays many flowers into one picture. items: [kind, x, y, size, rotation, seed] */
function compose(items, viewBox, under = '', over = '') {
  const used = [...new Set(items.map((i) => i[0]))]
  const defs = used
    .map((k) => (k === 'leaf' ? LEAF_DEFS : k === 'blossom' ? BLOSSOM_DEFS : roseDefs(k)))
    .join('')
  const body = items
    .map(([kind, x, y, size, rot = 0, seed = 1]) => {
      const art = kind === 'leaf' ? LEAF : kind === 'blossom' ? BLOSSOM : roseBody(kind, seed)
      const shade = kind === 'leaf' ? '' : `<circle r="100" cx="4" cy="10" fill="#1f0410" opacity=".22"/>`
      return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${size / 200})">${shade}${art}</g>`
    })
    .join('')
  return toUri(`<defs>${defs}</defs>${under}${body}${over}`, viewBox)
}

/** Corner arrangement that grows out of the bottom-left of the screen. */
export const corner = () =>
  memo('corner', () =>
    compose(
      [
        ['leaf', 60, 210, 190, -8], ['leaf', 120, 240, 200, 24], ['leaf', 200, 300, 200, 48], ['leaf', 270, 350, 180, 66],
        ['leaf', 20, 180, 170, -24], ['leaf', 330, 380, 150, 80], ['leaf', 160, 270, 210, 8],
        ['blossom', 42, 118, 62, 10], ['blossom', 338, 352, 66, 40], ['blossom', 188, 196, 58, 66],
        ['pink', 130, 214, 104, 0, 4], ['blush', 250, 306, 96, 0, 7], ['crimson', 40, 210, 124, 0, 2],
        ['scarlet', 190, 304, 130, 0, 9], ['burgundy', 96, 316, 142, 0, 5], ['blossom', 280, 376, 62, 20],
        ['cream', 18, 306, 84, 0, 3], ['pink', 196, 386, 96, 0, 8], ['blossom', 142, 262, 44, 30], ['crimson', 20, 390, 120, 0, 11],
      ],
      '0 60 400 340',
    ),
  )

/** The hand-tied bouquet for the last scene. */
export const bouquet = () =>
  memo('bouquet', () => {
    const paperBack = `<path d="M36,190 L92,96 L170,70 L250,70 L328,96 L384,190 L246,440 L174,440Z" fill="#f3c3c6"/><path d="M36,190 L92,96 L150,250Z M384,190 L328,96 L270,250Z" fill="#fff4ea" opacity=".55"/>`
    const paperFront = `<path d="M28,196 C90,250 140,276 210,284 L214,452 L172,440Z" fill="#fbdfe0"/><path d="M392,196 C330,250 280,276 210,284 L206,452 L248,440Z" fill="#f6ced2"/><path d="M28,196 C100,262 180,300 236,440 L172,440Z" fill="#fff4ea"/><path d="M28,196 C100,262 180,300 236,440" fill="none" stroke="#e9a3ae" stroke-width="1.5"/>
      <path d="M168,408 Q210,424 252,408 L250,432 Q210,446 170,432Z" fill="#a80f2f"/><path d="M210,420 C170,380 136,392 146,416 C152,434 190,432 210,420 C230,432 268,434 274,416 C284,392 250,380 210,420Z" fill="#cf1f45"/><path d="M206,424 L182,486 L196,480 L204,490 L214,426 L230,490 L238,480 L252,484 L216,424Z" fill="#a80f2f"/><circle cx="210" cy="420" r="9" fill="#e8475f"/>`
    return compose(
      [
        ['leaf', 70, 170, 190, -52], ['leaf', 110, 120, 190, -30], ['leaf', 170, 90, 180, -10], ['leaf', 250, 90, 180, 12],
        ['leaf', 310, 120, 190, 32], ['leaf', 350, 170, 190, 54],
        ['blossom', 66, 118, 58, 0], ['blossom', 356, 120, 58, 30], ['blossom', 210, 34, 56, 14], ['blossom', 130, 60, 50, 50], ['blossom', 292, 60, 50, 8],
        ['crimson', 168, 74, 92, 0, 2], ['scarlet', 252, 74, 92, 0, 5], ['burgundy', 106, 116, 94, 0, 8], ['burgundy', 316, 116, 94, 0, 3],
        ['scarlet', 210, 122, 106, 0, 6], ['crimson', 70, 184, 92, 0, 9], ['scarlet', 352, 184, 92, 0, 12], ['scarlet', 140, 180, 108, 0, 7],
        ['crimson', 282, 180, 108, 0, 4], ['blossom', 210, 184, 46, 22], ['crimson', 210, 236, 112, 0, 10], ['burgundy', 118, 244, 88, 0, 13], ['burgundy', 304, 244, 88, 0, 14],
      ],
      '-30 -30 480 530',
      paperBack,
      paperFront,
    )
  })
