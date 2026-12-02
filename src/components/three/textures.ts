import * as THREE from 'three'

/**
 * Procedural surface textures drawn on canvases at start-up, so the scene needs no image downloads.
 * Each returns a colour map plus a matching bump/roughness map where it helps the material read.
 */

let seed = 1
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }

function canvas(size: number) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  return [c, c.getContext('2d')!] as const
}
function tex(c: HTMLCanvasElement, color = true) {
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 8
  if (color) t.colorSpace = THREE.SRGBColorSpace
  return t
}
/** Soft blotchy noise: many translucent circles. */
function blotches(g: CanvasRenderingContext2D, size: number, n: number, rgb: string, a: [number, number], r: [number, number]) {
  for (let i = 0; i < n; i++) {
    const x = rnd() * size, y = rnd() * size, rad = r[0] + rnd() * (r[1] - r[0])
    const grd = g.createRadialGradient(x, y, 0, x, y, rad)
    grd.addColorStop(0, `rgba(${rgb},${a[0] + rnd() * (a[1] - a[0])})`)
    grd.addColorStop(1, `rgba(${rgb},0)`)
    g.fillStyle = grd
    // draw wrapped so the tile repeats seamlessly
    for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) { g.save(); g.translate(dx, dy); g.fillRect(x - rad, y - rad, rad * 2, rad * 2); g.restore() }
  }
}
function grain(g: CanvasRenderingContext2D, size: number, amt: number) {
  const img = g.getImageData(0, 0, size, size)
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (rnd() - 0.5) * amt
    img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n
  }
  g.putImageData(img, 0, 0)
}

/** Smooth white render / plaster. 1 tile ≈ 3 m. */
export function renderTex() {
  seed = 11
  const [c, g] = canvas(512)
  g.fillStyle = '#ece6dc'; g.fillRect(0, 0, 512, 512)
  blotches(g, 512, 90, '180,170,155', [0.03, 0.08], [30, 120])
  blotches(g, 512, 60, '255,255,250', [0.04, 0.1], [20, 90])
  grain(g, 512, 10)
  return tex(c)
}

/** Board-formed raw concrete. 1 tile ≈ 2.4 m. */
export function concreteTex() {
  seed = 23
  const [c, g] = canvas(512)
  g.fillStyle = '#a7a199'; g.fillRect(0, 0, 512, 512)
  for (let y = 0; y < 512; y += 32) {
    g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.03 + rnd() * 0.05})`
    g.fillRect(0, y, 512, 32)
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, y, 512, 1.5)
  }
  blotches(g, 512, 70, '60,55,50', [0.05, 0.14], [10, 70])
  grain(g, 512, 26)
  return tex(c)
}

/** Dry-laid limestone wall with darker joints, plus a bump map. 1 tile ≈ 2.5 m. */
export function stoneTex() {
  seed = 37
  const [c, g] = canvas(1024)
  const [b, bg] = canvas(1024)
  g.fillStyle = '#5d5246'; g.fillRect(0, 0, 1024, 1024)
  bg.fillStyle = '#000'; bg.fillRect(0, 0, 1024, 1024)
  const tones = ['#c9b79a', '#b8a284', '#d6c6a8', '#a99377', '#c2ad8d', '#ddd0b6', '#9f8c72']
  let y = 0
  while (y < 1024) {
    const h = 46 + rnd() * 60
    let x = -rnd() * 80
    while (x < 1024) {
      const w = 70 + rnd() * 130
      const pts: [number, number][] = [
        [x + 4 + rnd() * 8, y + 3 + rnd() * 7], [x + w - 4 - rnd() * 8, y + 3 + rnd() * 7],
        [x + w - 2 - rnd() * 6, y + h * (0.4 + rnd() * 0.2)], [x + w - 4 - rnd() * 8, y + h - 3 - rnd() * 6],
        [x + 4 + rnd() * 8, y + h - 3 - rnd() * 6], [x + 2 + rnd() * 6, y + h * (0.4 + rnd() * 0.2)],
      ]
      const col = tones[Math.floor(rnd() * tones.length)]
      for (const [ctx, fill] of [[g, col], [bg, '#fff']] as const) {
        ctx.fillStyle = fill
        ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath(); ctx.fill()
      }
      x += w
    }
    y += h
  }
  // shading inside stones
  blotches(g, 1024, 260, '90,75,60', [0.05, 0.16], [8, 40])
  blotches(g, 1024, 120, '255,245,225', [0.04, 0.12], [8, 36])
  grain(g, 1024, 22)
  bg.filter = 'blur(3px)'; bg.drawImage(b, 0, 0); bg.filter = 'none'
  return { map: tex(c), bump: tex(b, false) }
}

/** Large-format travertine paving with fine joints. 1 tile ≈ 2.4 m (4 × 2 slabs). */
export function pavingTex() {
  seed = 51
  const [c, g] = canvas(512)
  for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) {
    const t = 214 + rnd() * 18
    g.fillStyle = `rgb(${t},${t - 8},${t - 22})`
    g.fillRect(k * 256 + (r % 2) * 128, r * 128, 256, 128)
    g.fillRect(k * 256 + (r % 2) * 128 - 512, r * 128, 256, 128)
  }
  blotches(g, 512, 120, '150,130,100', [0.04, 0.12], [4, 30])
  g.fillStyle = 'rgba(80,70,55,.45)'
  for (let r = 0; r <= 4; r++) g.fillRect(0, r * 128 - 1, 512, 2)
  for (let r = 0; r < 4; r++) for (let k = 0; k <= 2; k++) g.fillRect(k * 256 + (r % 2) * 128 - 1, r * 128, 2, 128)
  grain(g, 512, 14)
  return tex(c)
}

/** Timber planks (deck, floor, slats). 1 tile ≈ 2 m. */
export function woodTex(base = [168, 118, 74]) {
  seed = 67
  const [c, g] = canvas(512)
  const rows = 8
  for (let r = 0; r < rows; r++) {
    const k = 0.85 + rnd() * 0.3
    g.fillStyle = `rgb(${base[0] * k},${base[1] * k},${base[2] * k})`
    g.fillRect(0, (r * 512) / rows, 512, 512 / rows)
    for (let i = 0; i < 26; i++) {
      g.strokeStyle = `rgba(${rnd() > 0.5 ? '60,35,15' : '255,220,170'},${0.05 + rnd() * 0.1})`
      g.lineWidth = 1 + rnd() * 2
      const y0 = (r * 512) / rows + rnd() * (512 / rows)
      g.beginPath(); g.moveTo(0, y0)
      for (let x = 0; x <= 512; x += 32) g.lineTo(x, y0 + Math.sin(x * 0.02 + i) * 2)
      g.stroke()
    }
    g.fillStyle = 'rgba(40,25,10,.5)'; g.fillRect(0, (r * 512) / rows, 512, 2)
    const cut = rnd() * 512
    g.fillRect(cut, (r * 512) / rows, 2, 512 / rows)
  }
  grain(g, 512, 12)
  return tex(c)
}

/** Small glass mosaic for the pool basin. 1 tile ≈ 1 m. */
export function mosaicTex() {
  seed = 79
  const [c, g] = canvas(256)
  g.fillStyle = '#d9eef0'; g.fillRect(0, 0, 256, 256)
  for (let y = 0; y < 256; y += 16) for (let x = 0; x < 256; x += 16) {
    const l = 55 + rnd() * 20
    g.fillStyle = `hsl(${188 + rnd() * 12},${55 + rnd() * 20}%,${l}%)`
    g.fillRect(x + 1, y + 1, 14, 14)
  }
  return tex(c)
}

/** Rippling water: a tileable normal map built from summed waves. */
export function waterNormals() {
  const S = 256
  const [c, g] = canvas(S)
  const img = g.createImageData(S, S)
  const h = (x: number, y: number) => {
    const u = (x / S) * Math.PI * 2, v = (y / S) * Math.PI * 2
    return Math.sin(u * 3 + v * 2) * 0.5 + Math.sin(u * 7 - v * 5) * 0.25 + Math.sin(u * 13 + v * 11) * 0.12 + Math.cos(u * 2 - v * 9) * 0.2
  }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = h(x + 1, y) - h(x - 1, y), dy = h(x, y + 1) - h(x, y - 1)
    const n = new THREE.Vector3(-dx * 2.2, -dy * 2.2, 1).normalize()
    const i = (y * S + x) * 4
    img.data[i] = (n.x * 0.5 + 0.5) * 255; img.data[i + 1] = (n.y * 0.5 + 0.5) * 255; img.data[i + 2] = (n.z * 0.5 + 0.5) * 255; img.data[i + 3] = 255
  }
  g.putImageData(img, 0, 0)
  return tex(c, false)
}

/** Dry grass detail, multiplied over the terrain's vertex colours. */
export function grassTex() {
  seed = 97
  const [c, g] = canvas(512)
  g.fillStyle = '#d8d0b8'; g.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 5000; i++) {
    const x = rnd() * 512, y = rnd() * 512, l = 4 + rnd() * 10
    g.strokeStyle = `rgba(${rnd() > 0.5 ? '120,100,60' : '255,240,200'},${0.15 + rnd() * 0.25})`
    g.lineWidth = 1
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 4, y - l); g.stroke()
  }
  blotches(g, 512, 40, '90,95,55', [0.08, 0.2], [20, 80])
  return tex(c)
}

/**
 * A box whose UVs are in metres / `tile`, so a repeating texture keeps the same scale on every face
 * whatever the box size.
 */
export function boxGeo(s: [number, number, number], tile = 2) {
  const g = new THREE.BoxGeometry(...s)
  const uv = g.attributes.uv as THREE.BufferAttribute
  const dims: [number, number][] = [[s[2], s[1]], [s[2], s[1]], [s[0], s[2]], [s[0], s[2]], [s[0], s[1]], [s[0], s[1]]]
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
    const i = f * 4 + k
    uv.setXY(i, (uv.getX(i) * dims[f][0]) / tile, (uv.getY(i) * dims[f][1]) / tile)
  }
  return g
}
