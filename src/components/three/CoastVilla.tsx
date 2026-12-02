import { useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, RoundedBox } from '@react-three/drei'
import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { clamp, smooth, villaShot, win } from '../cinematic/useScrollProgress'
import { boxGeo, concreteTex, grassTex, mosaicTex, pavingTex, renderTex, stoneTex, waterNormals, woodTex } from './textures'

/**
 * A two-storey, flat-roofed modern villa on a coastal hillside at sunset. As `progress` goes 0 → 1:
 * a blueprint sheet lays itself on the plot → glowing outline → bare concrete frame → walls, glazing,
 * pool and garden → lights on at dusk → camera walks into the living room → pulls back to a wide shot.
 * `progress` is a ref written by the scroll handler, so scrolling never re-renders React.
 */

type V3 = [number, number, number]
type Box = { p: V3; s: V3 }
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

/* ---------------- timeline ---------------- */
const T = {
  sheet: [0.03, 0.19] as const,
  sheetFade: [0.17, 0.26] as const,
  sweep: [0.12, 0.24] as const,
  wire: [0.16, 0.3] as const,
  wireOut: [0.38, 0.5] as const,
  cols: [0.24, 0.34] as const,
  slab1: [0.29, 0.36] as const,
  upperCols: [0.33, 0.4] as const,
  roof: [0.37, 0.43] as const,
  shell: [0.26, 0.34] as const,
  render: [0.42, 0.5] as const, // raw concrete → white render
  walls: [0.42, 0.5] as const,
  glass: [0.47, 0.55] as const,
  deck: [0.44, 0.5] as const,
  garden: [0.5, 0.6] as const,
  furniture: [0.52, 0.6] as const,
  water: [0.55, 0.62] as const,
  lights: [0.6, 0.7] as const,
  dusk: [0.56, 0.74] as const,
}

/* Camera beats: [progress, position, look-at]. Interpolated with an ease in each segment. */
const CAM: [number, V3, V3][] = [
  [0.0, [-25, 7.5, 31], [1, 2.2, 0]],
  [0.17, [-21, 16, 26], [0, 0, 1.5]],
  [0.32, [-21, 10, 25], [0, 2.6, 1]],
  [0.48, [-17, 6.5, 26], [0, 3, 2]],
  [0.62, [-11.5, 4.2, 23], [0, 3, 2]],
  [0.7, [-3, 2.0, 9.6], [3, 1.6, 0]],
  [0.77, [0.2, 1.6, -2.4], [8, 0.9, 1.8]],
  [0.87, [1.4, 1.55, -1.9], [8.5, 0.9, 2.2]],
  [1.0, [-31, 10.5, 37], [0, 3, 0]],
]

/* ---------------- building dimensions (metres) ---------------- */
const GF = 0.4 // ground floor level
const L1 = 3.6 // underside of first slab
const F1 = 3.95 // first floor level
const L2 = 6.95 // underside of roof
const R = 7.27 // top of roof

const PLINTH: Box = { p: [0, GF / 2, -1], s: [18.8, GF, 8.8] }
const SLAB1: Box = { p: [0, (L1 + F1) / 2, -0.5], s: [19.6, F1 - L1, 9.8] }
const ROOF: Box = { p: [0, (L2 + R) / 2, -1.3], s: [16.4, R - L2, 8.6] }
const POOL: Box = { p: [0, 0.18, 7.8], s: [17, 0.36, 3.6] }
const colsGround: V3[] = [-9, -4.5, 0, 4.5, 9].flatMap((x) => [[x, 0, -5], [x, 0, 3]] as V3[])
const colsUpper: V3[] = [-7.6, -3.8, 0, 3.8, 7.6].flatMap((x) => [[x, 0, -5], [x, 0, 2.2]] as V3[])
const mullions = (x0: number, x1: number, n: number) => Array.from({ length: n + 1 }, (_, i) => x0 + ((x1 - x0) * i) / n)

/* ---------------- materials ---------------- */
function useMaterials() {
  return useMemo(() => {
    const render = renderTex(), concrete = concreteTex(), stone = stoneTex(), paving = pavingTex()
    const wood = woodTex(), floorWood = woodTex([196, 150, 104]), mosaic = mosaicTex(), ripples = waterNormals()
    ripples.repeat.set(3, 1)
    const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o })
    const glow = (hex: string, k: number) => new THREE.Color(hex).multiplyScalar(k)
    return {
      // Structure starts as grey board-formed concrete and is tinted to white render as it is finished.
      slab: std({ map: render, bumpMap: concrete, bumpScale: 0.8, color: '#a39d94', roughness: 0.92 }),
      rawConcrete: std({ map: concrete, bumpMap: concrete, bumpScale: 0.8, roughness: 0.95 }),
      render: std({ map: render, bumpMap: render, bumpScale: 0.4 }),
      plaster: std({ map: render, color: '#f6eee2', emissive: new THREE.Color('#ffb067'), emissiveIntensity: 0 }),
      stone: std({ map: stone.map, bumpMap: stone.bump, bumpScale: 3, roughness: 0.95 }),
      deck: std({ map: paving, roughness: 0.7 }),
      coping: std({ map: paving, color: '#fffaf0', roughness: 0.55 }),
      bronze: std({ color: '#2f2a25', roughness: 0.35, metalness: 0.7 }),
      timber: std({ map: wood, roughness: 0.6 }),
      floor: std({ map: floorWood, roughness: 0.35, envMapIntensity: 0.8 }),
      fabric: std({ color: '#f1ebe0', roughness: 1 }),
      cushion: std({ color: '#e9e1d3', roughness: 1 }),
      rug: std({ color: '#cbb796', roughness: 1 }),
      dark: std({ color: '#3b3632', roughness: 0.5 }),
      tile: std({ map: mosaic, roughness: 0.3 }),
      glass: new THREE.MeshPhysicalMaterial({
        color: '#9fb6c4', roughness: 0.02, metalness: 0.55, transparent: true, opacity: 0.42,
        envMapIntensity: 2.2, emissive: new THREE.Color('#ffb36b'), emissiveIntensity: 0, depthWrite: false,
      }),
      water: new THREE.MeshPhysicalMaterial({
        color: '#2ab1cf', roughness: 0.04, metalness: 0.05, transparent: true, opacity: 0.82,
        normalMap: ripples, normalScale: new THREE.Vector2(0.35, 0.35), envMapIntensity: 1.8,
        emissive: new THREE.Color('#1aa9d6'), emissiveIntensity: 0, clearcoat: 1, clearcoatRoughness: 0.05,
      }),
      lamp: new THREE.MeshBasicMaterial({ color: glow('#ffcf96', 4), transparent: true, opacity: 0, toneMapped: false }),
      poolLamp: new THREE.MeshBasicMaterial({ color: glow('#a9f0ff', 3), transparent: true, opacity: 0, toneMapped: false }),
      olive: std({ color: '#7f8b5c', flatShading: true, roughness: 0.9 }),
      olive2: std({ color: '#68764a', flatShading: true, roughness: 0.9 }),
      cypress: std({ color: '#334a2c', flatShading: true }),
      lavender: std({ color: '#8a7bb0', flatShading: true }),
      shrub: std({ color: '#ffffff', flatShading: true, roughness: 0.95 }),
      bark: std({ color: '#5e5042', roughness: 1 }),
      canvas: std({ color: '#efe6d6', roughness: 1, side: THREE.DoubleSide }),
      curtain: std({ color: '#f4efe6', roughness: 1, transparent: true, opacity: 0.8, side: THREE.DoubleSide }),
      art: std({ color: '#33465c', emissive: new THREE.Color('#ff9d5c'), emissiveIntensity: 0 }),
    }
  }, [])
}
type Mats = ReturnType<typeof useMaterials>
/** Texture scale per material (metres per tile). */
const TILE: Partial<Record<keyof Mats, number>> = { slab: 3, render: 3, plaster: 3, rawConcrete: 2.4, stone: 2.5, deck: 2.4, coping: 2.4, timber: 2, floor: 2.4, tile: 1 }

/* ---------------- an animated block ---------------- */
type Mode = 'grow' | 'drop' | 'pop' | 'fade'
function Block({ box, mat, at, mode = 'grow', progress, mats, cast = true, round = 0 }: {
  box: Box; mat: keyof Mats; at: readonly [number, number]; mode?: Mode
  progress: MutableRefObject<number>; mats: Mats; cast?: boolean; round?: number
}) {
  const g = useRef<THREE.Group>(null)
  const { p, s } = box
  const geo = useMemo(() => (round ? null : boxGeo(s, TILE[mat] ?? 2)), [s, mat, round])
  useFrame(() => {
    const t = win(progress.current, at[0], at[1])
    const grp = g.current!
    grp.visible = t > 0.001
    if (!grp.visible) return
    const e = easeOut(t)
    if (mode === 'grow') { grp.position.set(p[0], p[1] - s[1] / 2, p[2]); grp.scale.set(1, Math.max(0.001, e), 1) }
    else if (mode === 'drop') { grp.position.set(p[0], p[1] + (1 - e) * 4, p[2]); grp.scale.setScalar(1) }
    else if (mode === 'pop') { grp.position.set(p[0], p[1], p[2]); grp.scale.setScalar(Math.max(0.001, e)) }
    else { grp.position.set(p[0], p[1], p[2]); grp.scale.setScalar(1) }
  })
  const offset: V3 = mode === 'grow' ? [0, s[1] / 2, 0] : [0, 0, 0]
  return (
    <group ref={g} visible={false}>
      {round ? (
        <RoundedBox args={s} radius={round} smoothness={3} material={mats[mat]} position={offset} castShadow={cast} receiveShadow />
      ) : (
        <mesh geometry={geo!} material={mats[mat]} position={offset} castShadow={cast} receiveShadow />
      )}
    </group>
  )
}

/* ---------------- blueprint wireframe of the massing ---------------- */
function boxEdges({ p, s }: Box) {
  const e = new THREE.EdgesGeometry(new THREE.BoxGeometry(...s))
  e.translate(...p)
  return e
}
function Wireframe({ progress }: { progress: MutableRefObject<number> }) {
  const ref = useRef<THREE.LineSegments>(null)
  const { geo, mat } = useMemo(() => {
    const boxes: Box[] = [
      PLINTH, SLAB1, ROOF, POOL,
      { p: [0, (GF + L1) / 2, -1], s: [18, L1 - GF, 8] },
      { p: [0, (F1 + L2) / 2, -1.4], s: [15.2, L2 - F1, 7.2] },
      { p: [0, F1 + 0.5, 4.3], s: [19.4, 1, 0.02] },
      ...colsGround.map(([x, , z]) => ({ p: [x, (GF + L1) / 2, z] as V3, s: [0.32, L1 - GF, 0.32] as V3 })),
    ]
    const geo = mergeGeometries(boxes.map(boxEdges))
    const mat = new THREE.LineBasicMaterial({ color: new THREE.Color('#9cc8ff').multiplyScalar(1.6), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
    return { geo, mat }
  }, [])
  useFrame(() => {
    const p = progress.current
    const t = easeOut(win(p, T.wire[0], T.wire[1]))
    mat.opacity = t * (1 - win(p, T.wireOut[0], T.wireOut[1]))
    ref.current!.visible = mat.opacity > 0.01
    ref.current!.scale.set(1, Math.max(0.001, t), 1)
  })
  return <lineSegments ref={ref} geometry={geo} material={mat} />
}

/* Glowing footprint drawn on the plot, plus a bar of light that sweeps across it. */
function Footprint({ progress }: { progress: MutableRefObject<number> }) {
  const lines = useRef<THREE.LineLoop>(null)
  const bar = useRef<THREE.Mesh>(null)
  const { geo, lineMat, barMat } = useMemo(() => {
    const pts = [[-9.4, -5.4], [9.4, -5.4], [9.4, 3.4], [11, 3.4], [11, 11.2], [-11, 11.2], [-11, 3.4], [-9.4, 3.4]].map(([x, z]) => new THREE.Vector3(x, 0.45, z))
    return {
      geo: new THREE.BufferGeometry().setFromPoints(pts),
      lineMat: new THREE.LineBasicMaterial({ color: new THREE.Color('#cfe4ff').multiplyScalar(2), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
      barMat: new THREE.MeshBasicMaterial({ color: new THREE.Color('#bcd9ff').multiplyScalar(2), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
    }
  }, [])
  useFrame(() => {
    const p = progress.current
    const s = win(p, T.sweep[0], T.sweep[1])
    lineMat.opacity = smooth(s) * (1 - win(p, 0.4, 0.48))
    lines.current!.visible = lineMat.opacity > 0.01
    barMat.opacity = Math.sin(s * Math.PI) * 0.75
    bar.current!.visible = barMat.opacity > 0.01
    bar.current!.position.x = THREE.MathUtils.lerp(-12, 12, s)
  })
  return (
    <>
      <lineLoop ref={lines} geometry={geo} material={lineMat} />
      <mesh ref={bar} material={barMat} position={[0, 0.5, 2.9]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.35, 17]} />
      </mesh>
    </>
  )
}

/* ---------------- the blueprint sheet ---------------- */
function drawBlueprint() {
  const W = 2048, H = 1448
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const g = c.getContext('2d')!
  const bg = g.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, '#1d55c9'); bg.addColorStop(1, '#0f3a9a')
  g.fillStyle = bg; g.fillRect(0, 0, W, H)
  for (let x = 0; x <= W; x += 32) { g.strokeStyle = x % 160 ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.16)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke() }
  for (let y = 0; y <= H; y += 32) { g.strokeStyle = y % 160 ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke() }
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.strokeRect(40, 40, W - 80, H - 80)

  // Front elevation: building x in [-11, 11] m, y in [0, 7.5] m.
  const sx = (x: number) => 250 + ((x + 11) / 22) * 1550
  const sy = (y: number) => 1080 - y * 95
  const rect = (x0: number, y0: number, x1: number, y1: number, w = 3) => { g.lineWidth = w; g.strokeRect(sx(x0), sy(y1), sx(x1) - sx(x0), sy(y0) - sy(y1)) }
  const line = (x0: number, y0: number, x1: number, y1: number, w = 2) => { g.lineWidth = w; g.beginPath(); g.moveTo(sx(x0), sy(y0)); g.lineTo(sx(x1), sy(y1)); g.stroke() }
  g.strokeStyle = '#ffffff'
  line(-12.5, 0, 12.5, 0, 4)
  rect(-11, 0, 11, 0.38, 3) // deck
  rect(-9.4, 0, 9.4, GF, 3)
  rect(-9.8, L1, 9.8, F1, 4)
  rect(-8.2, L2, 8.2, R, 4)
  rect(-9.6, 0, -8.8, L1, 3) // stone wall
  g.strokeStyle = 'rgba(255,255,255,.75)'
  mullions(-8.8, 8.8, 8).forEach((x) => line(x, GF, x, L1, 2))
  mullions(-7.6, 7.6, 7).forEach((x) => line(x, F1, x, L2, 2))
  line(-9.6, F1 + 1, 9.6, F1 + 1, 2)
  rect(-7.6, F1, 7.6, L2, 3)
  g.setLineDash([8, 10]); line(-8.8, 2.2, 8.8, 2.2, 1); line(-7.6, F1 + 1.6, 7.6, F1 + 1.6, 1); g.setLineDash([])
  g.strokeStyle = 'rgba(255,255,255,.9)'
  const dimY = -0.9
  line(-9.4, dimY, 9.4, dimY, 2); line(-9.4, dimY - 0.25, -9.4, dimY + 0.25, 2); line(9.4, dimY - 0.25, 9.4, dimY + 0.25, 2)
  const dimX = 11.8
  line(dimX, 0, dimX, R, 2); line(dimX - 0.25, 0, dimX + 0.25, 0, 2); line(dimX - 0.25, R, dimX + 0.25, R, 2); line(dimX - 0.2, F1, dimX + 0.2, F1, 2)
  g.fillStyle = '#ffffff'
  g.font = '500 30px "JetBrains Mono", monospace'
  g.textAlign = 'center'
  g.fillText('18 800', sx(0), sy(dimY) + 42)
  g.save(); g.translate(sx(dimX) + 40, sy(R / 2)); g.rotate(-Math.PI / 2); g.fillText('7 270', 0, 0); g.restore()
  g.textAlign = 'left'
  g.font = '600 44px "JetBrains Mono", monospace'
  g.fillText('FRONT ELEVATION', 110, 140)
  g.font = '400 28px "JetBrains Mono", monospace'
  g.fillStyle = 'rgba(255,255,255,.75)'
  g.fillText('SCALE 1:100  ·  ALL DIMENSIONS IN MM', 110, 186)
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3
  g.strokeRect(W - 640, H - 290, 560, 210)
  g.beginPath(); g.moveTo(W - 640, H - 200); g.lineTo(W - 80, H - 200); g.stroke()
  g.fillStyle = '#ffffff'; g.font = '600 34px "JetBrains Mono", monospace'
  g.fillText('DESIGN HOMES', W - 610, H - 230)
  g.font = '400 26px "JetBrains Mono", monospace'; g.fillStyle = 'rgba(255,255,255,.8)'
  g.fillText('COASTAL RESIDENCE Nº 01', W - 610, H - 150)
  g.fillText('DRG A-201   REV C', W - 610, H - 108)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

function BlueprintSheet({ progress }: { progress: MutableRefObject<number> }) {
  const ref = useRef<THREE.Mesh>(null)
  const { camera, size } = useThree()
  const tmp = useMemo(() => ({
    fwd: new THREE.Vector3(), up: new THREE.Vector3(), right: new THREE.Vector3(),
    held: new THREE.Vector3(), ground: new THREE.Vector3(0, 0.46, -0.6),
    qHeld: new THREE.Quaternion(), qGround: new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)),
    tilt: new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.22, 0.04, 0)),
  }), [])
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: drawBlueprint(), transparent: true, side: THREE.DoubleSide, toneMapped: false }), [])
  useEffect(() => () => { mat.map?.dispose(); mat.dispose() }, [mat])

  useFrame(() => {
    const p = progress.current
    const m = ref.current!
    const fade = 1 - win(p, T.sheetFade[0], T.sheetFade[1])
    m.visible = fade > 0.01
    if (!m.visible) return
    mat.opacity = fade
    const cam = camera as THREE.PerspectiveCamera
    const dist = 3.4
    const visW = 2 * dist * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.aspect
    const wide = size.width >= 1024
    const heldScale = Math.min(2.3, (visW * (wide ? 0.5 : 0.86)) / 1.414)
    cam.getWorldDirection(tmp.fwd)
    tmp.up.set(0, 1, 0).applyQuaternion(cam.quaternion)
    tmp.right.crossVectors(tmp.fwd, tmp.up)
    tmp.held.copy(cam.position).addScaledVector(tmp.fwd, dist)
      .addScaledVector(tmp.up, wide ? -0.3 : size.width < size.height ? 0.35 : -0.42)
      .addScaledVector(tmp.right, wide ? visW * 0.21 : 0)
    tmp.qHeld.copy(cam.quaternion).multiply(tmp.tilt)
    const t = smooth(win(p, T.sheet[0], T.sheet[1]))
    m.position.lerpVectors(tmp.held, tmp.ground, t)
    m.position.y += Math.sin(t * Math.PI) * 2.5
    m.quaternion.slerpQuaternions(tmp.qHeld, tmp.qGround, t)
    m.scale.setScalar(THREE.MathUtils.lerp(heldScale, 13.4, t))
  })
  return (
    <mesh ref={ref} material={mat} renderOrder={10}>
      <planeGeometry args={[1.414, 1]} />
    </mesh>
  )
}

/* ---------------- the villa ---------------- */
function Villa({ progress, mats }: { progress: MutableRefObject<number>; mats: Mats }) {
  const b = (p: V3, s: V3): Box => ({ p, s })
  const P = { progress, mats }
  const F = T.furniture
  const lag = (r: readonly [number, number], d: number): [number, number] => [r[0] + d, r[1] + d]

  // Glazing with bronze frames: mullions, head and sill rails.
  const glazing = (x0: number, x1: number, y0: number, y1: number, z: number, n: number, at: readonly [number, number], key: string) => (
    <group key={key}>
      <Block {...P} box={b([(x0 + x1) / 2, (y0 + y1) / 2, z], [x1 - x0, y1 - y0, 0.04])} mat="glass" at={at} mode="pop" cast={false} />
      {mullions(x0, x1, n).map((x, i) => (
        <Block key={i} {...P} box={b([x, (y0 + y1) / 2, z + 0.03], [0.06, y1 - y0, 0.09])} mat="bronze" at={lag(at, i * 0.003)} cast={false} />
      ))}
      <Block {...P} box={b([(x0 + x1) / 2, y1 - 0.04, z + 0.03], [x1 - x0, 0.08, 0.1])} mat="bronze" at={at} mode="fade" cast={false} />
      <Block {...P} box={b([(x0 + x1) / 2, y0 + 0.03, z + 0.03], [x1 - x0, 0.06, 0.12])} mat="bronze" at={at} mode="fade" cast={false} />
    </group>
  )

  const lounger = (x: number, i: number) => (
    <group key={x}>
      <Block {...P} box={b([x, 0.56, 5.2], [0.78, 0.12, 1.95])} mat="timber" at={lag(F, i * 0.01)} mode="pop" />
      <Block {...P} box={b([x, 0.68, 5.35], [0.72, 0.12, 1.6])} mat="cushion" at={lag(F, i * 0.01)} mode="pop" round={0.05} />
      <Block {...P} box={b([x, 0.86, 4.45], [0.72, 0.5, 0.14])} mat="cushion" at={lag(F, i * 0.01)} mode="pop" round={0.05} />
    </group>
  )

  return (
    <group>
      {/* Frame: plinth, columns, slabs, pool shell */}
      <Block {...P} box={PLINTH} mat="slab" at={[0.22, 0.28]} />
      <Block {...P} box={POOL} mat="rawConcrete" at={T.shell} />
      {colsGround.map(([x, , z], i) => (
        <Block key={`c${i}`} {...P} box={b([x, (GF + L1) / 2, z], [0.32, L1 - GF, 0.32])} mat="slab" at={lag(T.cols, i * 0.006)} />
      ))}
      <Block {...P} box={SLAB1} mat="slab" at={T.slab1} mode="drop" />
      {colsUpper.map(([x, , z], i) => (
        <Block key={`u${i}`} {...P} box={b([x, (F1 + L2) / 2, z], [0.3, L2 - F1, 0.3])} mat="slab" at={lag(T.upperCols, i * 0.004)} />
      ))}
      <Block {...P} box={ROOF} mat="slab" at={T.roof} mode="drop" />
      {/* Roof parapet upstands and a slim dark shadow-gap under each slab edge */}
      <Block {...P} box={b([0, R + 0.12, 2.95], [16.4, 0.24, 0.18])} mat="slab" at={lag(T.roof, 0.02)} />
      <Block {...P} box={b([0, R + 0.12, -5.55], [16.4, 0.24, 0.18])} mat="slab" at={lag(T.roof, 0.02)} />
      <Block {...P} box={b([0, L1 - 0.02, 4.38], [19.4, 0.05, 0.08])} mat="dark" at={T.walls} mode="fade" cast={false} />

      {/* Infill walls and stone */}
      <Block {...P} box={b([0, (GF + L1) / 2, -5], [18, L1 - GF, 0.4])} mat="plaster" at={T.walls} />
      <Block {...P} box={b([0, (F1 + L2) / 2, -5], [15.2, L2 - F1, 0.4])} mat="plaster" at={lag(T.walls, 0.02)} />
      <Block {...P} box={b([-9.2, L1 / 2, -0.9], [0.8, L1, 8.6])} mat="stone" at={T.walls} />
      <Block {...P} box={b([-9.2, (F1 + L2) / 2 + 0.2, -1.4], [0.8, L2 - F1 + 0.4, 7.4])} mat="stone" at={lag(T.walls, 0.03)} />
      <Block {...P} box={b([9.05, (GF + L1) / 2, -1], [0.3, L1 - GF, 8])} mat="render" at={T.walls} />
      <Block {...P} box={b([7.6, (F1 + L2) / 2, -1.4], [0.3, L2 - F1, 7.2])} mat="render" at={lag(T.walls, 0.02)} />
      <Block {...P} box={b([-12.6, 0.6, 6], [0.7, 1.2, 12])} mat="stone" at={T.deck} />
      <Block {...P} box={b([0, 0.3, 11.55], [26, 0.6, 0.5])} mat="stone" at={T.deck} />

      {/* Glazing */}
      {glazing(-8.8, 8.8, GF, L1, 3, 8, T.glass, 'g0')}
      {glazing(-8.8, 7.45, F1, L2, 2.2, 7, lag(T.glass, 0.02), 'g1')}
      {/* Timber screen across the right-hand bay of the upper floor */}
      {mullions(3.9, 7.4, 16).map((x, i) => (
        <Block key={`s${i}`} {...P} box={b([x, (F1 + L2) / 2, 2.55], [0.08, L2 - F1, 0.16])} mat="timber" at={lag(T.glass, 0.03 + i * 0.003)} />
      ))}
      {/* Glass balustrade with a bronze cap */}
      <Block {...P} box={b([0, F1 + 0.5, 4.25], [19.4, 1, 0.03])} mat="glass" at={lag(T.glass, 0.03)} cast={false} />
      <Block {...P} box={b([0, F1 + 1.02, 4.25], [19.4, 0.05, 0.07])} mat="bronze" at={lag(T.glass, 0.04)} mode="fade" cast={false} />
      {/* Upper terrace timber deck and floors */}
      <Block {...P} box={b([0, F1 + 0.01, 3.2], [19.4, 0.02, 2])} mat="timber" at={T.walls} mode="fade" cast={false} />
      <Block {...P} box={b([0, F1 + 0.01, -1.4], [15, 0.02, 7])} mat="floor" at={T.walls} mode="fade" cast={false} />
      <Block {...P} box={b([0, GF + 0.01, -1], [17.6, 0.02, 7.6])} mat="floor" at={T.walls} mode="fade" cast={false} />

      {/* Pool: mosaic basin, white coping, water, steps */}
      <Block {...P} box={b([0, 0.03, 7.8], [17, 0.04, 3.6])} mat="tile" at={T.deck} mode="fade" cast={false} />
      <Block {...P} box={b([0, 0.41, 5.83], [17.7, 0.07, 0.35])} mat="coping" at={T.deck} mode="fade" />
      <Block {...P} box={b([0, 0.41, 9.77], [17.7, 0.07, 0.35])} mat="coping" at={T.deck} mode="fade" />
      <Block {...P} box={b([-8.67, 0.41, 7.8], [0.35, 0.07, 3.6])} mat="coping" at={T.deck} mode="fade" />
      <Block {...P} box={b([8.67, 0.41, 7.8], [0.35, 0.07, 3.6])} mat="coping" at={T.deck} mode="fade" />
      <Block {...P} box={b([-7.9, 0.22, 7.8], [1.2, 0.12, 3.6])} mat="tile" at={T.deck} mode="fade" cast={false} />
      <WaterSurface {...P} />

      {/* Paving and timber deck */}
      <Block {...P} box={b([0, 0.19, 4.6], [22, 0.38, 2.4])} mat="deck" at={T.deck} />
      <Block {...P} box={b([0, 0.19, 10.75], [22, 0.38, 1.6])} mat="deck" at={T.deck} />
      <Block {...P} box={b([-9.85, 0.19, 7.8], [2.3, 0.38, 3.6])} mat="deck" at={T.deck} />
      <Block {...P} box={b([9.85, 0.19, 7.8], [2.3, 0.38, 3.6])} mat="deck" at={T.deck} />
      <Block {...P} box={b([0, 0.395, 3.9], [18.8, 0.03, 1.0])} mat="timber" at={T.deck} mode="fade" cast={false} />
      {[-6.3, -5.2, 3.9, 5].map(lounger)}
      <Parasol {...P} pos={[-0.6, 0.38, 5.1]} />

      {/* Planters with lavender along the pool */}
      {[-9.85, 9.85].map((x) => (
        <group key={x}>
          <Block {...P} box={b([x, 0.65, 7.8], [1.6, 0.55, 2.6])} mat="rawConcrete" at={T.garden} />
          <Lavender {...P} center={[x, 0.95, 7.8]} w={1.3} d={2.3} />
        </group>
      ))}

      {/* Interior: living room */}
      <Block {...P} box={b([5, GF + 0.03, -0.8], [5, 0.02, 3.8])} mat="rug" at={F} mode="fade" cast={false} />
      <Block {...P} box={b([5, 0.58, -3.4], [4.4, 0.34, 1.05])} mat="fabric" at={F} mode="pop" round={0.08} />
      <Block {...P} box={b([5, 0.98, -3.86], [4.4, 0.55, 0.3])} mat="cushion" at={F} mode="pop" round={0.1} />
      {[3.6, 5, 6.4].map((x) => <Block key={x} {...P} box={b([x, 0.82, -3.3], [1.3, 0.16, 0.85])} mat="cushion" at={F} mode="pop" round={0.07} />)}
      <Block {...P} box={b([7.5, 0.58, -2.1], [1.05, 0.34, 2.6])} mat="fabric" at={F} mode="pop" round={0.08} />
      <Block {...P} box={b([4.8, 0.62, -1.2], [1.9, 0.08, 1.0])} mat="timber" at={F} mode="pop" />
      <Block {...P} box={b([4.8, 0.5, -1.2], [1.6, 0.2, 0.7])} mat="dark" at={F} mode="pop" />
      <Block {...P} box={b([3.1, 0.66, 1.3], [0.95, 0.4, 0.95])} mat="timber" at={F} mode="pop" round={0.06} />
      <Block {...P} box={b([3.1, 0.92, 1.3], [0.85, 0.14, 0.85])} mat="cushion" at={F} mode="pop" round={0.06} />
      <Block {...P} box={b([5.9, 0.66, 1.5], [0.95, 0.4, 0.95])} mat="timber" at={F} mode="pop" round={0.06} />
      <Block {...P} box={b([5.9, 0.92, 1.5], [0.85, 0.14, 0.85])} mat="cushion" at={F} mode="pop" round={0.06} />
      <Block {...P} box={b([5, 2.3, -4.78], [2.4, 1.3, 0.04])} mat="art" at={F} mode="pop" cast={false} />
      <Block {...P} box={b([8.6, 1.9, -2.5], [0.3, 0.05, 3.2])} mat="timber" at={F} mode="pop" cast={false} />
      <Block {...P} box={b([8.6, 2.5, -2.5], [0.3, 0.05, 3.2])} mat="timber" at={F} mode="pop" cast={false} />
      <PottedPlant {...P} pos={[8.2, GF, 2.2]} />
      <PottedPlant {...P} pos={[1.6, GF, -4.2]} />
      {/* Kitchen and dining */}
      <Block {...P} box={b([-4.2, 0.85, -2], [3.4, 0.9, 1.1])} mat="coping" at={F} mode="pop" />
      <Block {...P} box={b([-4.2, 1.6, -4.55], [6, 1.2, 0.5])} mat="timber" at={F} mode="pop" cast={false} />
      <Block {...P} box={b([-4.2, 1.15, 1.2], [2.6, 0.06, 1.1])} mat="timber" at={F} mode="pop" />
      <Block {...P} box={b([-4.2, 0.78, 1.2], [0.3, 0.75, 0.3])} mat="bronze" at={F} mode="pop" />
      {/* Upstairs bedroom */}
      <Block {...P} box={b([-3, F1 + 0.3, -2.6], [2.2, 0.5, 2.3])} mat="fabric" at={F} mode="pop" round={0.08} />
      <Block {...P} box={b([-3, F1 + 0.9, -3.85], [2.6, 1.2, 0.15])} mat="timber" at={F} mode="pop" />
      <Block {...P} box={b([-7.1, (F1 + L2) / 2, 1.9], [0.9, L2 - F1 - 0.1, 0.05])} mat="curtain" at={F} mode="fade" cast={false} />
      <Block {...P} box={b([2.9, (F1 + L2) / 2, 1.9], [0.9, L2 - F1 - 0.1, 0.05])} mat="curtain" at={F} mode="fade" cast={false} />
    </group>
  )
}

function WaterSurface({ progress, mats }: { progress: MutableRefObject<number>; mats: Mats }) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame((_, dt) => {
    const t = smooth(win(progress.current, T.water[0], T.water[1]))
    ref.current!.visible = t > 0.01
    ref.current!.position.y = 0.04 + t * 0.32
    mats.water.normalMap!.offset.x += dt * 0.015
    mats.water.normalMap!.offset.y += dt * 0.008
  })
  return (
    <mesh ref={ref} material={mats.water} position={[0, 0.36, 7.8]} rotation={[-Math.PI / 2, 0, 0]} visible={false} receiveShadow>
      <planeGeometry args={[17, 3.6]} />
    </mesh>
  )
}

function Parasol({ progress, mats, pos }: { progress: MutableRefObject<number>; mats: Mats; pos: V3 }) {
  const g = useRef<THREE.Group>(null)
  useFrame(() => {
    const e = easeOut(win(progress.current, T.furniture[0] + 0.02, T.furniture[1] + 0.02))
    g.current!.visible = e > 0.01
    g.current!.scale.set(Math.max(0.001, e), 1, Math.max(0.001, e))
  })
  return (
    <group ref={g} position={pos} visible={false}>
      <mesh material={mats.bronze} position={[0, 1.2, 0]} castShadow><cylinderGeometry args={[0.03, 0.03, 2.4, 8]} /></mesh>
      <mesh material={mats.canvas} position={[0, 2.35, 0]} castShadow><coneGeometry args={[1.5, 0.45, 8, 1, true]} /></mesh>
      <mesh material={mats.dark} position={[0, 0.05, 0]} castShadow><cylinderGeometry args={[0.3, 0.3, 0.1, 16]} /></mesh>
    </group>
  )
}

function PottedPlant({ progress, mats, pos }: { progress: MutableRefObject<number>; mats: Mats; pos: V3 }) {
  const g = useRef<THREE.Group>(null)
  useFrame(() => {
    const e = easeOut(win(progress.current, T.furniture[0], T.furniture[1]))
    g.current!.visible = e > 0.01
    g.current!.scale.setScalar(Math.max(0.001, e))
  })
  return (
    <group ref={g} position={pos} visible={false}>
      <mesh material={mats.rawConcrete} position={[0, 0.3, 0]} castShadow><cylinderGeometry args={[0.32, 0.25, 0.6, 16]} /></mesh>
      {[[0, 1.1, 0, 0.45], [0.2, 1.5, 0.1, 0.32], [-0.18, 1.35, -0.1, 0.3]].map(([x, y, z, r], i) => (
        <mesh key={i} material={i % 2 ? mats.olive : mats.olive2} position={[x, y, z]} castShadow><icosahedronGeometry args={[r, 1]} /></mesh>
      ))}
      <mesh material={mats.bark} position={[0, 0.8, 0]}><cylinderGeometry args={[0.03, 0.04, 0.6, 5]} /></mesh>
    </group>
  )
}

function Lavender({ progress, mats, center, w, d }: { progress: MutableRefObject<number>; mats: Mats; center: V3; w: number; d: number }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const n = 26
  useEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3()
    for (let i = 0; i < n; i++) {
      const k = 0.18 + ((i * 37) % 10) / 60
      p.set(center[0] + (((i * 0.618) % 1) - 0.5) * w, center[1] + k * 0.6, center[2] + (((i * 0.382 + i / n) % 1) - 0.5) * d)
      s.set(k, k * 1.4, k)
      ref.current!.setMatrixAt(i, m.compose(p, q, s))
    }
    ref.current!.instanceMatrix.needsUpdate = true
  }, [center, w, d])
  useFrame(() => {
    const e = easeOut(win(progress.current, T.garden[0] + 0.03, T.garden[1] + 0.03))
    ref.current!.visible = e > 0.01
  })
  return (
    <instancedMesh ref={ref} args={[undefined, mats.lavender, n]} castShadow visible={false}>
      <icosahedronGeometry args={[1, 0]} />
    </instancedMesh>
  )
}

/* Warm lamps: soffit downlights, pendants, pool lights and the interior point lights. */
function Lamps({ progress, mats }: { progress: MutableRefObject<number>; mats: Mats }) {
  const lights = useRef<(THREE.PointLight | null)[]>([])
  const spec: [V3, string, number, number][] = [
    [[4.5, 2.9, -1], '#ffb46a', 14, 11],
    [[-4.2, 2.9, -0.5], '#ffb46a', 14, 11],
    [[-3, 5.9, -1.5], '#ffbf7a', 16, 10],
    [[3.5, 5.9, -1.5], '#ffbf7a', 16, 10],
    [[0, 0.6, 7.8], '#6fe0ff', 12, 9],
    [[0, 3.2, 3.9], '#ffc68a', 10, 9],
  ]
  useFrame(() => {
    const p = progress.current
    const k = smooth(win(p, T.lights[0], T.lights[1]))
    mats.lamp.opacity = k
    mats.poolLamp.opacity = k
    mats.glass.emissiveIntensity = k * 0.42
    mats.plaster.emissiveIntensity = k * 0.12
    mats.art.emissiveIntensity = k * 0.25
    mats.water.emissiveIntensity = 0.05 + k * 0.55
    // Frame stage reads as grey concrete; finishing tints it to white render.
    const r = smooth(win(p, T.render[0], T.render[1]))
    mats.slab.color.set('#a39d94').lerp(new THREE.Color('#ffffff'), r)
    mats.slab.bumpScale = 0.8 * (1 - r) + 0.3 * r
    lights.current.forEach((l, i) => { if (l) l.intensity = k * spec[i][2] })
  })
  return (
    <>
      {mullions(-8.4, 8.4, 7).map((x) => (
        <mesh key={x} position={[x, L1 - 0.01, 3.9]} rotation={[Math.PI / 2, 0, 0]} material={mats.lamp}><circleGeometry args={[0.1, 16]} /></mesh>
      ))}
      {[-4.9, -4.2, -3.5].map((x) => (
        <group key={x}>
          <mesh position={[x, 2.55, 1.2]} material={mats.lamp}><sphereGeometry args={[0.12, 16, 12]} /></mesh>
          <mesh position={[x, 3.1, 1.2]} material={mats.bronze}><cylinderGeometry args={[0.005, 0.005, 1, 4]} /></mesh>
        </group>
      ))}
      <mesh position={[0, L2 - 0.02, 1.8]} rotation={[Math.PI / 2, 0, 0]} material={mats.lamp}><planeGeometry args={[14.6, 0.06]} /></mesh>
      {mullions(-7, 7, 4).map((x) => (
        <mesh key={x} position={[x, 0.2, 9.55]} material={mats.poolLamp}><boxGeometry args={[0.3, 0.12, 0.05]} /></mesh>
      ))}
      {/* Garden bollards */}
      {[[-11.6, 3.5], [-11.6, 9], [11.6, 3.5], [11.6, 9], [-6, 11.9], [0, 11.9], [6, 11.9]].map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <mesh material={mats.dark} position={[0, 0.3, 0]}><boxGeometry args={[0.12, 0.6, 0.12]} /></mesh>
          <mesh material={mats.lamp} position={[0, 0.55, 0.065]}><planeGeometry args={[0.08, 0.08]} /></mesh>
        </group>
      ))}
      {spec.map(([pos, color, , dist], i) => (
        <pointLight key={i} ref={(l) => { lights.current[i] = l }} position={pos} color={color} distance={dist} decay={1.4} intensity={0} />
      ))}
    </>
  )
}

/* ---------------- landscape ---------------- */
const COAST = new THREE.Vector2(0.72, -0.69).normalize()
function noise(x: number, z: number) {
  return Math.sin(x * 0.11 + z * 0.07) * 0.9 + Math.sin(x * 0.27 - z * 0.19) * 0.45 + Math.sin(x * 0.61 + z * 0.53) * 0.18
}
function terrainHeight(x: number, z: number) {
  const dx = Math.max(Math.abs(x) - 14, 0)
  const dz = Math.max(z - 13, -10 - z, 0)
  const blend = smooth(clamp(Math.hypot(dx, dz) / 9))
  const s = x * COAST.x + z * COAST.y
  let h = noise(x, z) * 0.9
  if (s > 17) h -= Math.min(16, (s - 17) * 0.42 + Math.pow(Math.max(0, s - 40), 1.3) * 0.08)
  if (s < -20) h += (-20 - s) * 0.12
  return h * blend
}

function Terrain() {
  const { geo, map } = useMemo(() => {
    const g = new THREE.PlaneGeometry(420, 420, 210, 210)
    g.rotateX(-Math.PI / 2)
    const pos = g.attributes.position
    const col = new Float32Array(pos.count * 3)
    const dry = new THREE.Color('#a88c52'), dark = new THREE.Color('#6b5a37'), green = new THREE.Color('#6f7444'), rock = new THREE.Color('#8f877a'), gravel = new THREE.Color('#c9bda6')
    const c = new THREE.Color()
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i)
      const y = terrainHeight(x, z)
      pos.setY(i, y)
      const n = (noise(x * 2.3, z * 2.1) + 1.5) / 3
      c.copy(dry).lerp(dark, clamp(n * 0.8)).lerp(green, clamp(Math.sin(x * 0.9) * Math.sin(z * 0.7)) * 0.5)
      const slope = Math.abs(terrainHeight(x + 1, z) - y) + Math.abs(terrainHeight(x, z + 1) - y)
      c.lerp(rock, clamp((slope - 0.35) * 1.5))
      // pale gravel apron around the house
      if (Math.abs(x) < 13 && z > -8 && z < 12.5) c.lerp(gravel, 0.75)
      col.set([c.r, c.g, c.b], i * 3)
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    g.computeVertexNormals()
    const map = grassTex()
    map.repeat.set(120, 120)
    return { geo: g, map }
  }, [])
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial vertexColors map={map} roughness={1} />
    </mesh>
  )
}

/** Ground distance to the line the camera travels along on its approach and pull-back. */
function distToCameraPath(x: number, z: number) {
  const ax = -3, az = 9, bx = -36, bz = 42
  const t = clamp(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2))
  return Math.hypot(x - (ax + t * (bx - ax)), z - (az + t * (bz - az)))
}

function Shrubs({ mats }: { mats: Mats }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const count = 1600
  useEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3()
    const palette = ['#6d7448', '#5f6a3e', '#7c8152', '#8a8458', '#56603a'].map((h) => new THREE.Color(h))
    let seed = 7
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
    let n = 0
    for (let tries = 0; n < count && tries < 8000; tries++) {
      const r = 13 + Math.pow(rnd(), 1.7) * 110, a = rnd() * Math.PI * 2
      const x = Math.cos(a) * r * 1.2, z = Math.sin(a) * r
      if (Math.abs(x) < 13.5 && z > -9.5 && z < 12.5) continue
      if (distToCameraPath(x, z) < 9) continue // keep the lens clear on the fly-ins
      const y = terrainHeight(x, z)
      if (y < -6) continue
      const k = 0.4 + rnd() * 1.0
      p.set(x, y + k * 0.3, z)
      q.setFromEuler(new THREE.Euler(rnd() * 0.3, rnd() * 6.28, rnd() * 0.3))
      s.set(k * (1 + rnd() * 0.6), k * (0.55 + rnd() * 0.3), k)
      ref.current!.setMatrixAt(n, m.compose(p, q, s))
      ref.current!.setColorAt(n, palette[Math.floor(rnd() * palette.length)])
      n++
    }
    ref.current!.count = n
    ref.current!.instanceMatrix.needsUpdate = true
    if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true
  }, [])
  return (
    <instancedMesh ref={ref} args={[undefined, mats.shrub, count]} castShadow receiveShadow>
      <dodecahedronGeometry args={[1, 1]} />
    </instancedMesh>
  )
}

function OliveTree({ pos, s = 1, mats, progress, at }: { pos: V3; s?: number; mats: Mats; progress: MutableRefObject<number>; at: readonly [number, number] }) {
  const g = useRef<THREE.Group>(null)
  const clusters = useMemo(() => {
    let seed = Math.abs(Math.round(pos[0] * 97 + pos[2] * 13)) + 3
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
    return Array.from({ length: 11 }, () => ({
      p: [(rnd() - 0.5) * 2.6, 2.2 + rnd() * 1.1, (rnd() - 0.5) * 2.4] as V3,
      s: [0.6 + rnd() * 0.5, 0.4 + rnd() * 0.25, 0.6 + rnd() * 0.5] as V3,
      alt: rnd() > 0.5,
    }))
  }, [pos])
  useFrame((st) => {
    const e = easeOut(win(progress.current, at[0], at[1]))
    g.current!.visible = e > 0.01
    g.current!.scale.setScalar(Math.max(0.001, e * s))
    g.current!.rotation.z = Math.sin(st.clock.elapsedTime * 0.7 + pos[0]) * 0.012
  })
  return (
    <group ref={g} position={pos} visible={false}>
      <mesh material={mats.bark} position={[0, 0.9, 0]} rotation={[0, 0, 0.18]} castShadow><cylinderGeometry args={[0.14, 0.32, 1.9, 7]} /></mesh>
      <mesh material={mats.bark} position={[0.4, 1.9, 0.1]} rotation={[0.2, 0, -0.55]} castShadow><cylinderGeometry args={[0.07, 0.13, 1.3, 6]} /></mesh>
      <mesh material={mats.bark} position={[-0.35, 1.85, -0.1]} rotation={[-0.2, 0, 0.6]} castShadow><cylinderGeometry args={[0.06, 0.12, 1.2, 6]} /></mesh>
      {clusters.map((c, i) => (
        <mesh key={i} material={c.alt ? mats.olive : mats.olive2} position={c.p} scale={c.s} castShadow><icosahedronGeometry args={[1, 1]} /></mesh>
      ))}
    </group>
  )
}

function Cypress({ pos, h = 7, mats, progress, at }: { pos: V3; h?: number; mats: Mats; progress: MutableRefObject<number>; at: readonly [number, number] }) {
  const g = useRef<THREE.Group>(null)
  useFrame(() => {
    const e = easeOut(win(progress.current, at[0], at[1]))
    g.current!.visible = e > 0.01
    g.current!.scale.set(1, Math.max(0.001, e), 1)
  })
  return (
    <group ref={g} position={pos} visible={false}>
      <mesh material={mats.cypress} position={[0, h * 0.5, 0]} scale={[0.75, h * 0.5, 0.75]} castShadow><sphereGeometry args={[1, 10, 14]} /></mesh>
      <mesh material={mats.cypress} position={[0, h * 0.78, 0]} scale={[0.5, h * 0.25, 0.5]} castShadow><sphereGeometry args={[1, 8, 10]} /></mesh>
    </group>
  )
}

/* ---------------- sky, sea, light ---------------- */
const col = (hex: string) => new THREE.Color(hex) // linear, so post-processing treats it like the rest of the scene
const SKY = {
  golden: { top: col('#1b3a8c'), mid: col('#4f78c8'), glow: col('#e9917a'), horizon: col('#ff9c45') },
  dusk: { top: col('#0b1433'), mid: col('#283a7a'), glow: col('#a0577a'), horizon: col('#f07a34') },
}
function Sky({ progress }: { progress: MutableRefObject<number> }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      top: { value: SKY.golden.top.clone() }, mid: { value: SKY.golden.mid.clone() },
      glow: { value: SKY.golden.glow.clone() }, horizon: { value: SKY.golden.horizon.clone() },
      sunDir: { value: new THREE.Vector3(0.78, 0.02, -0.62).normalize() },
    },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }',
    fragmentShader: `
      uniform vec3 top, mid, glow, horizon, sunDir; varying vec3 vDir;
      void main(){
        vec3 d = normalize(vDir); float h = d.y;
        vec3 c = mix(horizon, glow, smoothstep(-0.01, 0.045, h));
        c = mix(c, mid, smoothstep(0.03, 0.14, h));
        c = mix(c, top, smoothstep(0.12, 0.5, h));
        float s = max(dot(d, sunDir), 0.0);
        c += horizon * (pow(s, 16.0) * 0.5 + pow(s, 400.0) * 3.0) * (1.0 - smoothstep(0.0, 0.25, h));
        if (h < -0.01) c = mix(horizon * 0.8, glow * 0.5, smoothstep(-0.01, -0.2, h));
        gl_FragColor = vec4(c, 1.0);
      }`,
  }), [])
  useFrame(() => {
    const k = smooth(win(progress.current, T.dusk[0], T.dusk[1]))
    const u = mat.uniforms
    ;(['top', 'mid', 'glow', 'horizon'] as const).forEach((n) => (u[n].value as THREE.Color).copy(SKY.golden[n]).lerp(SKY.dusk[n], k))
  })
  return <mesh material={mat} frustumCulled={false} renderOrder={-1}><sphereGeometry args={[500, 32, 16]} /></mesh>
}

/** Image-based lighting for reflections in the glass, water and polished floors. */
function Reflections() {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={['#3b4f86']} />
      <Lightformer form="rect" intensity={3} color="#ffb070" position={[60, 4, -45]} scale={[140, 14]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={1.2} color="#f6a083" position={[-50, 6, -50]} scale={[120, 10]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={0.9} color="#6d8fd6" position={[0, 60, 0]} rotation-x={Math.PI / 2} scale={[200, 200]} />
      <Lightformer form="rect" intensity={0.35} color="#7a5d3a" position={[0, -10, 0]} rotation-x={-Math.PI / 2} scale={[200, 200]} />
    </Environment>
  )
}

function Atmosphere({ progress }: { progress: MutableRefObject<number> }) {
  const sun = useRef<THREE.DirectionalLight>(null)
  const hemi = useRef<THREE.HemisphereLight>(null)
  const sea = useRef<THREE.MeshPhysicalMaterial>(null)
  const { scene } = useThree()
  const c = useMemo(() => ({
    fogGold: new THREE.Color('#d9a072'), fogDusk: new THREE.Color('#4d4566'),
    seaGold: new THREE.Color('#3a6aa3'), seaDusk: new THREE.Color('#1c2c56'),
    sunGold: new THREE.Color('#ffc58a'), sunDusk: new THREE.Color('#ff8c5a'),
  }), [])
  useEffect(() => { scene.fog = new THREE.Fog('#d9a072', 140, 620) }, [scene])
  useFrame(() => {
    const k = smooth(win(progress.current, T.dusk[0], T.dusk[1]))
    sun.current!.intensity = THREE.MathUtils.lerp(3.2, 0.3, k)
    sun.current!.color.copy(c.sunGold).lerp(c.sunDusk, k)
    hemi.current!.intensity = THREE.MathUtils.lerp(0.7, 0.22, k)
    scene.environmentIntensity = THREE.MathUtils.lerp(0.9, 0.3, k)
    ;(scene.fog as THREE.Fog).color.copy(c.fogGold).lerp(c.fogDusk, k)
    sea.current!.color.copy(c.seaGold).lerp(c.seaDusk, k)
  })
  return (
    <>
      <hemisphereLight ref={hemi} args={['#a9bde8', '#6b5236', 0.7]} />
      <directionalLight
        ref={sun}
        position={[40, 22, 18]}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-26} shadow-camera-right={26} shadow-camera-top={26} shadow-camera-bottom={-26}
        shadow-camera-far={120}
        shadow-bias={-0.0003}
        shadow-normalBias={0.03}
        shadow-radius={4}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -9.5, 0]}>
        <planeGeometry args={[1400, 1400]} />
        <meshPhysicalMaterial ref={sea} color="#3a6aa3" roughness={0.12} metalness={0.1} clearcoat={1} envMapIntensity={1.5} />
      </mesh>
      {([[150, -230, 70, 14], [40, -320, 120, 20], [-120, -300, 90, 16], [260, -120, 60, 10]] as const).map(([x, z, r, h], i) => (
        <mesh key={i} position={[x, -9.5, z]} scale={[r, h, r * 0.6]}>
          <sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#5b5f78" roughness={1} />
        </mesh>
      ))}
    </>
  )
}

/* ---------------- camera rig ---------------- */
function CameraRig({ progress, shift }: { progress: MutableRefObject<number>; shift: number }) {
  const { camera, size, pointer } = useThree()
  const v = useMemo(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3(), right: new THREE.Vector3(), off: new THREE.Vector3() }), [])
  useFrame(() => {
    const p = progress.current
    let i = 0
    while (i < CAM.length - 2 && p > CAM[i + 1][0]) i++
    const [t0, p0, l0] = CAM[i]
    const [t1, p1, l1] = CAM[i + 1]
    const u = smooth(win(p, t0, t1))
    v.pos.set(...p0).lerp(v.a.set(...p1), u)
    v.look.set(...l0).lerp(v.b.set(...l1), u)

    const cam = camera as THREE.PerspectiveCamera
    const portrait = size.width < size.height
    const dist = v.pos.distanceTo(v.look)
    const outside = smooth(clamp((dist - 7) / 12)) // 0 inside the house, 1 on wide shots
    if (portrait) {
      // Phones: step back a little and rise above the shrubs; aim low so the house sits above the caption.
      v.off.subVectors(v.pos, v.look).multiplyScalar(1 + 0.25 * outside)
      v.pos.copy(v.look).add(v.off)
      v.pos.y += 5 * outside
      v.look.y -= 5 * outside
    }
    const fov = portrait ? THREE.MathUtils.lerp(62, 50, outside) : THREE.MathUtils.lerp(58, 38, outside)
    if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix() }
    // Pan so the house sits right of the headline on wide screens,
    // and to the left while the right-aligned caption (0.46–0.61) is up.
    const side = 1 - 2 * smooth(win(p, 0.42, 0.47)) * (1 - smooth(win(p, 0.6, 0.66)))
    v.right.subVectors(v.look, v.pos).cross(cam.up).normalize()
    v.pos.addScaledVector(v.right, -shift * side * outside)
    v.look.addScaledVector(v.right, -shift * side * outside)
    v.pos.x += pointer.x * 0.35 * outside
    v.pos.y += pointer.y * 0.25 * outside
    cam.position.copy(v.pos)
    cam.lookAt(v.look)
  }, -1)
  return null
}

/** Eases the raw scroll value so the build feels weighty. */
function Smoother({ target, out }: { target: MutableRefObject<number>; out: MutableRefObject<number> }) {
  useFrame((_, dt) => {
    out.current += (target.current - out.current) * (1 - Math.exp(-dt * 5))
    if (Math.abs(target.current - out.current) < 0.0004) out.current = target.current
  }, -2)
  return null
}

/** Saves one frame of the finished dusk shot for the sections below (HOME mask, CTA). */
function Snapshot({ progress }: { progress: MutableRefObject<number> }) {
  const { gl } = useThree()
  const done = useRef(false)
  useFrame(() => {
    if (done.current || progress.current < 0.995) return
    done.current = true
    try { villaShot.set(gl.domElement.toDataURL('image/jpeg', 0.88)) } catch { /* ignore */ }
  })
  return null
}

/** Tells the page once real frames are on screen (shader compilation can take a few seconds). */
function Ready({ onReady }: { onReady?: () => void }) {
  const n = useRef(0)
  useFrame(() => { if (++n.current === 3) onReady?.() })
  return null
}

/** Ambient occlusion, glow on the lamps, filmic tone mapping. AO is skipped on small screens. */
function Effects() {
  const { size } = useThree()
  const light = size.width < 768
  return light ? (
    <EffectComposer multisampling={0}>
      <Bloom mipmapBlur intensity={0.6} luminanceThreshold={0.9} luminanceSmoothing={0.2} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.3} darkness={0.5} />
      <SMAA />
    </EffectComposer>
  ) : (
    <EffectComposer multisampling={0}>
      <N8AO aoRadius={1.4} intensity={2.4} distanceFalloff={0.8} halfRes quality="medium" />
      <Bloom mipmapBlur intensity={0.6} luminanceThreshold={0.9} luminanceSmoothing={0.2} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.3} darkness={0.5} />
      <SMAA />
    </EffectComposer>
  )
}

function Scene({ progress, shift, onReady }: { progress: MutableRefObject<number>; shift: number; onReady?: () => void }) {
  const smoothP = useRef(progress.current)
  const mats = useMaterials()
  const P = { progress: smoothP, mats }
  return (
    <>
      <Smoother target={progress} out={smoothP} />
      <CameraRig progress={smoothP} shift={shift} />
      <Sky progress={smoothP} />
      <Reflections />
      <Atmosphere progress={smoothP} />
      <Terrain />
      <Shrubs mats={mats} />
      <Footprint progress={smoothP} />
      <Wireframe progress={smoothP} />
      <Villa {...P} />
      <Lamps {...P} />
      {([[-14.5, 0, 7, 1.2], [14.8, 0, 3, 1.05], [-13.5, 0, -7, 1.3], [15.5, 0, 11, 0.9], [-15, 0, 12.5, 0.85], [12, 0, -8.5, 1.1]] as const).map(([x, y, z, s], i) => (
        <OliveTree key={i} {...P} pos={[x, y, z]} s={s} at={[T.garden[0] + i * 0.012, T.garden[1] + i * 0.01]} />
      ))}
      {([[-12.2, -9.5, 8], [-10.6, -10.2, 6.5], [11, -10, 7.5], [12.6, -9.2, 6], [17, 6, 7]] as const).map(([x, z, h], i) => (
        <Cypress key={i} {...P} pos={[x, 0, z]} h={h} at={[T.garden[0] + 0.02 + i * 0.01, T.garden[1] + 0.02 + i * 0.01]} />
      ))}
      <BlueprintSheet progress={smoothP} />
      <Snapshot progress={smoothP} />
      <Effects />
      <Ready onReady={onReady} />
    </>
  )
}

export default function CoastVilla({ progress, shift = 0, onReady }: { progress: MutableRefObject<number>; shift?: number; onReady?: () => void }) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ fov: 38, position: [-25, 7.5, 31], near: 0.1, far: 1200 }}
      gl={{ antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true }}
    >
      <Scene progress={progress} shift={shift} onReady={onReady} />
    </Canvas>
  )
}
