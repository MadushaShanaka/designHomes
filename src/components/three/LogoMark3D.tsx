import { useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import { BLUE_PIECE, RED_PIECE } from '../ui'

/**
 * The Design Homes mark as two solid, bevelled puzzle pieces. Their front faces carry the villa
 * render; the sides are glossy brand red and blue. As `progress` goes 0 → 0.5 the pieces swing in
 * from either side and lock together; after that the logo tilts gently towards the pointer.
 */

const UNIT = 0.05 // SVG units → world units
const DEPTH = 18

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const win = (p: number, a: number, b: number) => clamp((p - a) / (b - a))
const easeOutBack = (t: number) => { const c = 1.5; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2) }
const smooth = (t: number) => t * t * (3 - 2 * t)

function extrude(d: string) {
  const data = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`)
  const shapes = data.paths.flatMap((p) => SVGLoader.createShapes(p))
  return new THREE.ExtrudeGeometry(shapes, {
    depth: DEPTH, curveSegments: 40,
    bevelEnabled: true, bevelThickness: 2.4, bevelSize: 1.8, bevelSegments: 6,
  })
}

/** Resting pose is turned a little to the left and down, so the depth and bevels read. */
/** Builds both pieces, centred together, with the front/back faces UV-mapped across the whole mark. */
function useLogoGeometry() {
  return useMemo(() => {
    const red = extrude(RED_PIECE), blue = extrude(BLUE_PIECE)
    const box = new THREE.Box3()
    red.computeBoundingBox(); blue.computeBoundingBox()
    box.copy(red.boundingBox!).union(blue.boundingBox!)
    const size = box.getSize(new THREE.Vector3()), center = box.getCenter(new THREE.Vector3())
    for (const g of [red, blue]) {
      const pos = g.attributes.position, uv = g.attributes.uv
      const caps = g.groups[0]
      for (let i = caps.start; i < caps.start + caps.count; i++) {
        uv.setXY(i, (pos.getX(i) - box.min.x) / size.x, 1 - (pos.getY(i) - box.min.y) / size.y)
      }
      uv.needsUpdate = true
      g.translate(-center.x, -center.y, -DEPTH / 2)
      g.computeVertexNormals()
    }
    return { red, blue, aspect: size.x / size.y, width: size.x * UNIT, height: size.y * UNIT }
  }, [])
}

function Mark({ progress, shot, pointer }: { progress: MutableRefObject<number>; shot: string; pointer: MutableRefObject<[number, number]> }) {
  const geo = useLogoGeometry()
  const root = useRef<THREE.Group>(null)
  const red = useRef<THREE.Mesh>(null)
  const blue = useRef<THREE.Mesh>(null)
  const tilt = useRef({ x: 0, y: 0 })
  const { camera, size } = useThree()

  const mats = useMemo(() => {
    const face = (tint: string) => new THREE.MeshPhysicalMaterial({
      color: tint, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12,
      emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.55,
    })
    const side = (color: string) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.08 })
    return { redFace: face('#ffd6d2'), blueFace: face('#d7d8ff'), redSide: side('#e3141b'), blueSide: side('#1d17c4') }
  }, [])

  // Put the villa image on both faces, cropped to cover the mark like CSS `object-fit: cover`.
  useEffect(() => {
    let alive = true
    new THREE.TextureLoader().load(shot, (t) => {
      if (!alive) return
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = 8
      const ia = (t.image as HTMLImageElement).width / (t.image as HTMLImageElement).height
      if (ia > geo.aspect) { t.repeat.set(geo.aspect / ia, 1); t.offset.set((1 - geo.aspect / ia) / 2, 0) }
      else { t.repeat.set(1, ia / geo.aspect); t.offset.set(0, (1 - ia / geo.aspect) / 2) }
      for (const m of [mats.redFace, mats.blueFace]) {
        m.map?.dispose()
        m.map = t; m.emissiveMap = t; m.needsUpdate = true
      }
    })
    return () => { alive = false }
  }, [shot, geo.aspect, mats])

  useFrame((state, dt) => {
    // Fit the assembled mark to ~75% of the canvas, leaving room for the tilt.
    const cam = camera as THREE.PerspectiveCamera
    const vis = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))
    const z = Math.max(geo.height / 0.66, geo.width / (0.76 * (size.width / size.height))) / vis
    cam.position.set(0, 0, z + DEPTH * UNIT)
    cam.lookAt(0, 0, 0)

    const p = progress.current
    const a = win(p, 0.04, 0.5)
    const k = 1 - easeOutBack(a) // 1 apart → 0 locked (overshoots slightly for a "click")
    const s = 1 - smooth(a)
    red.current!.position.set(-geo.width * 0.75 * k, -geo.height * 0.15 * s, -6 * s)
    red.current!.rotation.set(0.25 * s, 1.1 * s, -0.35 * s)
    blue.current!.position.set(geo.width * 0.75 * k, geo.height * 0.2 * s, -6 * s)
    blue.current!.rotation.set(-0.3 * s, -1.1 * s, 0.3 * s)

    const [px, py] = pointer.current
    const t = state.clock.elapsedTime
    tilt.current.x += (0.16 - py * 0.18 + Math.sin(t * 0.6) * 0.03 - tilt.current.x) * (1 - Math.exp(-dt * 4))
    tilt.current.y += (-0.34 + px * 0.3 + Math.sin(t * 0.4) * 0.07 - tilt.current.y) * (1 - Math.exp(-dt * 4))
    root.current!.rotation.set(tilt.current.x, tilt.current.y + s * 0.4, 0)
    root.current!.position.y = Math.sin(t * 0.8) * 0.08
  })

  return (
    <group ref={root}>
      {/* SVG is y-down; flip so the mark stands upright (three.js handles the mirrored winding). */}
      <group scale={[UNIT, -UNIT, UNIT]}>
        <mesh ref={red} geometry={geo.red} material={[mats.redFace, mats.redSide]} />
        <mesh ref={blue} geometry={geo.blue} material={[mats.blueFace, mats.blueSide]} />
      </group>
    </group>
  )
}

export default function LogoMark3D({ progress, shot }: { progress: MutableRefObject<number>; shot: string }) {
  const pointer = useRef<[number, number]>([0, 0])
  useEffect(() => {
    const on = (e: PointerEvent) => { pointer.current = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1] }
    window.addEventListener('pointermove', on, { passive: true })
    return () => window.removeEventListener('pointermove', on)
  }, [])
  return (
    <Canvas flat dpr={[1, 2]} camera={{ fov: 30, position: [0, 0, 30] }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.35} />
      <directionalLight position={[6, 8, 10]} intensity={1.6} color="#ffe2c2" />
      <directionalLight position={[-8, -4, 6]} intensity={0.6} color="#8fa8ff" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={4} color="#ffd3a1" position={[6, 6, 8]} scale={[8, 3]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2} color="#a9b8ff" position={[-8, -2, 6]} scale={[6, 6]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={1.5} color="#ffffff" position={[0, 10, -4]} scale={6} target={[0, 0, 0]} />
      </Environment>
      <Mark progress={progress} shot={shot} pointer={pointer} />
    </Canvas>
  )
}
