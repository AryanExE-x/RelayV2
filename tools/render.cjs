const fs = require('fs'),
  sharp = require('sharp')
const dir = require('path').join(__dirname, '../dist/')
const stops = (id, cols, x = 1, y = 0) =>
  '<linearGradient id="' +
  id +
  '" x1="0" y1="0" x2="' +
  x +
  '" y2="' +
  y +
  '">' +
  cols
    .split(' ')
    .map((c, i, a) => '<stop offset="' + i / (a.length - 1) + '" stop-color="#' + c + '"/>')
    .join('') +
  '</linearGradient>'
const common =
  stops(
    'metal',
    '897fb5 e0e0f1 ffffff cac9e3 9992bf d2ceff a8a3d3 8c86b4 fffaff e9e7f5 ffffff a8a2ce 797399',
  ) +
  stops('lip', 'cecde4 ffffff ffffff d6d5ea c6c5dc d8d6ec ffffff f8f7ff c1bed7 dddbf1', 0.88, 0.44) +
  stops('body', 'aaa6c9 f9f9ff cccbdd d3d2e5 e7e9f9 c1bce3 dad9ea ffffff cbcae0 a49dc3') +
  stops('board', '3914c6 a599ff 6935f9 5621f9 8256ed cccaff 432995') +
  stops('chip', 'f6f3ff b4a2fa 855be2', 0.5, 1) +
  stops('glass', 'dad4fa fefeff cbc9fa bdb2f9', 0.7, 1) +
  stops('top', 'ffffff fefeff f9f9ff eeedf8', 0.5, 1) +
  stops('rim', 'ffffff ffffff d8d8ed d1cfea', 0.86, 1)
const options = [
  ['openai', -17, 21, -18, 57],
  ['claude-color', 17, 20, 21, 57],
  ['gemini-color', 12, 15, -20, 65],
  ['cursor', -12, 20, 17, 56],
]
const logos = options.map(([name]) =>
  fs
    .readFileSync(dir + 'marks/' + name + '.svg', 'utf8')
    .replace(/^<svg[^>]*>/, '')
    .replace('</svg>', ''),
)
function project(i, t, size) {
  const [file, angle, tilt, turn, sw] = options[i],
    r = Math.PI / 180
  const x = (tilt + t * (60 - tilt)) * r,
    y = turn * (1 - t) * r,
    z = (angle * (1 - t) + (i % 2 ? 30 : -30) * t) * r
  const cx = Math.cos(x),
    sx = Math.sin(x),
    cy = Math.cos(y),
    sy = Math.sin(y),
    cz = Math.cos(z),
    sz = Math.sin(z)
  // Plane coordinates projected through orthographic camera
  const a = cy * cz,
    b = sx * sy * cz + cx * sz,
    c = -cy * sz,
    d = cx * cz - sx * sy * sz,
    e = sy,
    f = -sx * cy
  const S = 100 - 10 * t
  let result =
    '<svg width="' +
    size +
    '" height="' +
    size +
    '" viewBox="-80 -80 160 160" xmlns="http://www.w3.org/2000/svg"><defs>' +
    common +
    '</defs>'
  const plane = (h, svg, opacity = 1) => {
    result +=
      '<g opacity="' +
      opacity +
      '" transform="matrix(' +
      [a, b, c, d, e * h, f * h].join(' ') +
      ')">' +
      svg +
      '</g>'
  }
  const box = (r, col, round = 24, stroke = 'none', width = 1) =>
    '<rect x="' +
    -r +
    '" y="' +
    -r +
    '" width="' +
    2 * r +
    '" height="' +
    2 * r +
    '" rx="' +
    round +
    '" fill="' +
    (col[0] == '#' || col == 'none' ? col : 'url(#' + col + ')') +
    '" stroke="' +
    stroke +
    '" stroke-width="' +
    width +
    '"/>'
  const band = (h, end, r, color, n = 6, delta = 0) => {
    for (let q = 0; q <= n; q++) plane(h + (q * (end - h)) / n, box(r + (delta * q) / n, color))
  }
  const hi = 14 + 29 * t,
    lo = -12 - 29 * t
  band(lo - 2, lo, S / 2 - 4, 'metal', 5, 3.7)
  band(lo, lo + 3, S / 2 - 0.3, 'body')
  plane(lo + 3.3, box(S / 2 - 0.3, 'glass', 24, '#ffffff', 0.85))
  plane(lo + 3.7, box(S / 2 - 4, 'none', 19, '#a89aff', 0.85) + box(S / 2 - 7, 'none', 16, '#ffffff', 0.75))
  plane(lo + 4, box(S / 2 - 11, 'chip', 13), 0.82)
  if (t > 0.02) {
    for (let j of [-1, 1])
      for (let k of [-1, 1]) {
        let X = (S / 2) * 0.71 * j,
          Y = (S / 2) * 0.71 * k,
          U = a * X + c * Y,
          V = b * X + d * Y
        result +=
          '<path d="M' +
          (U + e * (lo + 3)) +
          ' ' +
          (V + f * (lo + 3)) +
          'L' +
          (U + e * (hi - 7)) +
          ' ' +
          (V + f * (hi - 7)) +
          '" stroke="#8465f6" stroke-dasharray="2 2" stroke-width=".7"/>'
      }
  }
  band(-7, -1, S / 2 - 2, 'board', 8)
  plane(0, box(S / 2 - 2, 'chip', 22, '#fafaff', 1))
  for (let j = 0; j < 4; j++) {
    let detail = ''
    for (let k = -4; k <= 4; k++) {
      let X = k * 4.3
      detail +=
        '<path d="M' +
        X +
        ' 14v10l' +
        k * 2 +
        ' 6v5" stroke="#fefeff" fill="none" stroke-width=".68"/><circle cx="' +
        (X + k * 2) +
        '" cy="35" fill="white" r="1.25"/>'
    }
    plane(0.5, '<g transform="rotate(' + 90 * j + ')">' + detail + '</g>')
  }
  plane(1, box(18, 'board', 4, '#f6f3ff', 1))
  plane(1.5, box(14, 'chip', 2, 'white', 0.5))
  band(hi - 11, hi - 8, S / 2 - 1.6, 'metal', 5, 1.5)
  band(hi - 7.9, hi - 1, S / 2, 'body', 12)
  band(hi - 1, hi + 2, S / 2, 'lip', 6, -1.4)
  plane(hi + 2.7, box(S / 2 - 2, 'rim', 22, '#fff', 0.7))
  plane(hi + 3, box(S / 2 - 3, 'top', 21, '#fff', 0.8))
  const ss = (sw * S) / 100
  const logo =
    '<g fill="#151519" fill-rule="evenodd" transform="translate(' +
    -ss / 2 +
    ' ' +
    -ss / 2 +
    ') scale(' +
    ss / 24 +
    ')">' +
    logos[i] +
    '</g>'
  plane(hi + 3.2 + t * 3, logo)
  return Buffer.from(result + '</svg>')
}
async function main() {
  let n = process.argv.includes('--static-only') ? 1 : 36
  for (let i = 0; i < 4; i++) {
    const tiles = []
    for (let q = 0; q < n; q++) {
      const input = await sharp(project(i, q / 35, 600))
        .resize(300)
        .png()
        .toBuffer()
      if (!q)
        await sharp(input)
          .webp({ quality: 96, alphaQuality: 100 })
          .toFile(dir + 'motion/' + i + '.webp')
      tiles.push({ input, top: Math.floor(q / 6) * 300, left: (q % 6) * 300 })
    }
    if (n > 1)
      await sharp({ create: { width: 1800, height: 1800, channels: 4, background: '#00000000' } })
        .composite(tiles)
        .webp({ quality: 89 })
        .toFile(dir + 'motion/sequence-' + i + '.webp')
  }
}
main()
