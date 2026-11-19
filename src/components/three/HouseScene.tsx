import { createContext, useContext, useMemo, useRef, type MutableRefObject, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Grid } from '@react-three/drei'
import * as THREE from 'three'

/**
 * A procedurally modelled tropical-modern villa that assembles itself as the
 * visitor scrolls: blueprint outline → foundation → structure → finishes → handover.
 * `progress` is a ref (0..1) written by the scroll handler, so scrolling never re-renders React.
 */

type Vec3 = [number, number, number]
const Progress = createContext<MutableRefObject<number>>({ current: 0 })

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
const easeBack = (t: number) => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2) }
const win = (p: number, a: number, b: number) => clamp((p - a) / (b - a))

/* ---------- materials (shared) ---------- */
function useMaterials() {
  return useMemo(() => {
    const std = (color: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
      new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o })
    return {
      concrete: std('#f2eee7'),
      slab: std('#e3ddd2'),
      dark: std('#2a2f38', { roughness: 0.6 }),
      brick: std('#b4442f', { roughness: 0.95 }),
      timber: std('#a0703f', { roughness: 0.7 }),
      coping: std('#e9ecef'),
      glass: new THREE.MeshStandardMaterial({ color: '#9cc0e8', roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.5, emissive: new THREE.Color('#ffc173'), emissiveIntensity: 0 }),
      water: new THREE.MeshStandardMaterial({ color: '#36b3dc', roughness: 0.1, emissive: new THREE.Color('#1b9cc6'), emissiveIntensity: 0, transparent: true, opacity: 0.92 }),
      leaf: std('#4d7f58', { flatShading: true }),
      leaf2: std('#5f9468', { flatShading: true }),
      trunk: std('#5b4330'),
      lawn: std('#37603f', { transparent: true, opacity: 0 }),
    }
  }, [])
}
type Mats = ReturnType<typeof useMaterials>
const MatCtx = createContext<Mats | null>(null)
const useMats = () => useContext(MatCtx)!

/* ---------- an animated box with a blueprint "ghost" outline ---------- */
function Piece({
  pos, size, mat, at, mode = 'drop', ghost = true,
}: { pos: Vec3; size: Vec3; mat: keyof Mats; at: [number, number]; mode?: 'drop' | 'grow' | 'pop'; ghost?: boolean }) {
  const progress = useContext(Progress)
  const mats = useMats()
  const solid = useRef<THREE.Group>(null)
  const lines = useRef<THREE.LineSegments>(null)
  const geo = useMemo(() => new THREE.BoxGeometry(...size), [size])
  const edges = useMemo(() => new THREE.EdgesGeometry(geo), [geo])
  const lineMat = useMemo(() => new THREE.LineBasicMaterial({ color: '#8fbcff', transparent: true, opacity: 0.85 }), [])

  useFrame((state) => {
    const p = progress.current
    const t = win(p, at[0], at[1])
    const g = solid.current!
    g.visible = t > 0.001
    if (mode === 'drop') {
      const e = easeOut(t)
      g.position.set(pos[0], pos[1] + (1 - e) * 5, pos[2])
      g.scale.setScalar(1)
    } else if (mode === 'grow') {
      const e = easeOut(t)
      g.position.set(pos[0], pos[1] - size[1] / 2, pos[2])
      g.scale.set(1, Math.max(0.001, e), 1)
    } else {
      const e = easeBack(t)
      g.position.set(pos[0], pos[1], pos[2])
      g.scale.setScalar(Math.max(0.001, e))
    }
    if (lines.current) {
      // Blueprint outline draws itself in on load, then fades as each solid piece arrives.
      const draw = easeOut(clamp((state.clock.elapsedTime - 0.3 - Math.abs(pos[0]) * 0.04) / 1.8))
      lineMat.opacity = 0.85 * draw * (1 - t) * (1 - win(p, 0.86, 1))
      lines.current.visible = lineMat.opacity > 0.01
    }
  })

  return (
    <>
      <group ref={solid}>
        <mesh geometry={geo} material={mats[mat]} position={mode === 'grow' ? [0, size[1] / 2, 0] : [0, 0, 0]} castShadow receiveShadow />
      </group>
      {ghost && <lineSegments ref={lines} geometry={edges} material={lineMat} position={pos} />}
    </>
  )
}

function Tree({ pos, s = 1, at }: { pos: Vec3; s?: number; at: [number, number] }) {
  const progress = useContext(Progress)
  const mats = useMats()
  const g = useRef<THREE.Group>(null)
  useFrame(() => {
    const e = easeBack(win(progress.current, at[0], at[1]))
    g.current!.scale.setScalar(Math.max(0.001, e * s))
    g.current!.visible = e > 0.01
  })
  return (
    <group ref={g} position={pos}>
      <mesh material={mats.trunk} position={[0, 1, 0]} castShadow><cylinderGeometry args={[0.14, 0.2, 2, 6]} /></mesh>
      <mesh material={mats.leaf} position={[0, 2.6, 0]} castShadow><icosahedronGeometry args={[1.25, 0]} /></mesh>
      <mesh material={mats.leaf2} position={[0.55, 3.3, 0.2]} castShadow><icosahedronGeometry args={[0.8, 0]} /></mesh>
    </group>
  )
}

function Palm({ pos, at }: { pos: Vec3; at: [number, number] }) {
  const progress = useContext(Progress)
  const mats = useMats()
  const g = useRef<THREE.Group>(null)
  useFrame((state) => {
    const e = easeBack(win(progress.current, at[0], at[1]))
    g.current!.scale.setScalar(Math.max(0.001, e))
    g.current!.visible = e > 0.01
    g.current!.rotation.z = Math.sin(state.clock.elapsedTime * 0.8 + pos[0]) * 0.02
  })
  return (
    <group ref={g} position={pos}>
      <mesh material={mats.trunk} position={[0, 2.2, 0]} rotation={[0, 0, 0.08]} castShadow><cylinderGeometry args={[0.1, 0.16, 4.4, 6]} /></mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh key={i} material={mats.leaf} position={[0.18, 4.4, 0]} rotation={[0, (i * Math.PI) / 3, -0.55]} castShadow>
          <coneGeometry args={[0.3, 2.4, 4]} />
        </mesh>
      ))}
    </group>
  )
}

/* ---------- the villa ---------- */
const S = { found: [0.1, 0.26], struct: [0.26, 0.5], fin: [0.5, 0.74], hand: [0.74, 0.92] } as const
const step = (range: readonly [number, number], i: number, n: number): [number, number] => {
  const w = (range[1] - range[0]) / n
  const a = range[0] + i * w
  return [a, Math.min(range[1], a + w * 1.8)]
}

function Villa() {
  const slats = Array.from({ length: 13 }, (_, i) => -2.4 + i * 0.24)
  return (
    <group>
      {/* Foundation */}
      <Piece pos={[0, 0.25, 0]} size={[16, 0.5, 10]} mat="slab" at={step(S.found, 0, 2)} mode="grow" />
      <Piece pos={[-3, 0.56, 5.8]} size={[6, 0.12, 3.6]} mat="timber" at={step(S.found, 1, 2)} mode="grow" />
      <Piece pos={[3.6, 0.35, 6.4]} size={[7, 0.7, 3.4]} mat="coping" at={step(S.found, 1, 2)} mode="grow" />

      {/* Ground-floor structure */}
      <Piece pos={[-1, 2.1, -4.3]} size={[12, 3.2, 0.4]} mat="concrete" at={step(S.struct, 0, 6)} mode="grow" />
      <Piece pos={[-6.9, 2.1, -1]} size={[0.5, 3.2, 6.8]} mat="brick" at={step(S.struct, 1, 6)} mode="grow" />
      <Piece pos={[4.6, 2.1, -1.4]} size={[5, 3.2, 5.6]} mat="concrete" at={step(S.struct, 1, 6)} mode="grow" />
      <Piece pos={[-6.4, 2.1, 3.2]} size={[0.35, 3.2, 0.35]} mat="dark" at={step(S.struct, 2, 6)} mode="grow" />
      <Piece pos={[-1.6, 2.1, 3.2]} size={[0.35, 3.2, 0.35]} mat="dark" at={step(S.struct, 2, 6)} mode="grow" />
      {/* First-floor slab (cantilevers over the deck) */}
      <Piece pos={[0.6, 3.88, -0.4]} size={[14.6, 0.36, 9.6]} mat="slab" at={step(S.struct, 3, 6)} />
      {/* Upper white volume */}
      <Piece pos={[2.2, 5.5, -1.1]} size={[9.6, 2.9, 7]} mat="concrete" at={step(S.struct, 4, 6)} mode="grow" />
      <Piece pos={[-5.2, 4.6, -1.2]} size={[3.4, 1.1, 5.6]} mat="brick" at={step(S.struct, 5, 6)} mode="grow" />

      {/* Finishes: glazing, screen, roof */}
      <Piece pos={[-2.9, 2.05, 1.1]} size={[7.4, 2.9, 0.12]} mat="glass" at={step(S.fin, 0, 5)} mode="pop" />
      <Piece pos={[-6.55, 2.05, 1.1]} size={[0.12, 2.9, 4]} mat="glass" at={step(S.fin, 0, 5)} mode="pop" ghost={false} />
      <Piece pos={[3.7, 5.5, 2.46]} size={[6.2, 2.0, 0.1]} mat="glass" at={step(S.fin, 1, 5)} mode="pop" />
      <Piece pos={[4.6, 2.0, 1.36]} size={[3.6, 2.4, 0.1]} mat="glass" at={step(S.fin, 1, 5)} mode="pop" />
      {slats.map((x, i) => (
        <Piece key={x} pos={[x, 5.5, 2.62]} size={[0.1, 2.7, 0.18]} mat="timber" at={[S.fin[0] + 0.07 + i * 0.006, S.fin[0] + 0.15 + i * 0.006]} mode="grow" ghost={false} />
      ))}
      <Piece pos={[1.8, 7.1, -0.9]} size={[11.6, 0.3, 8.8]} mat="dark" at={step(S.fin, 3, 5)} />
      <Piece pos={[7.1, 5.5, -1.1]} size={[0.3, 2.9, 7.2]} mat="dark" at={step(S.fin, 4, 5)} mode="grow" ghost={false} />

      {/* Handover: water, garden */}
      <Piece pos={[3.6, 0.66, 6.4]} size={[6.4, 0.08, 2.8]} mat="water" at={step(S.hand, 0, 4)} mode="grow" ghost={false} />
      <Palm pos={[-8.6, 0, 6.2]} at={step(S.hand, 1, 4)} />
      <Palm pos={[8.6, 0, 6.6]} at={step(S.hand, 2, 4)} />
      <Tree pos={[-9.6, 0, -3]} s={1.1} at={step(S.hand, 1, 4)} />
      <Tree pos={[9.8, 0, -3.6]} s={1.3} at={step(S.hand, 2, 4)} />
      <Tree pos={[10.6, 0, 1.8]} s={0.8} at={step(S.hand, 3, 4)} />
      <Tree pos={[-10.4, 0, 2.2]} s={0.75} at={step(S.hand, 3, 4)} />
    </group>
  )
}

/* ---------- lights, ground, camera ---------- */
function World({ shift }: { shift: number }) {
  const progress = useContext(Progress)
  const mats = useMats()
  const warm = useRef<THREE.PointLight>(null)
  const warm2 = useRef<THREE.PointLight>(null)
  const grid = useRef<THREE.Group>(null)
  const { camera, pointer, size } = useThree()
  const look = useMemo(() => new THREE.Vector3(), [])
  const right = useMemo(() => new THREE.Vector3(), [])

  useFrame((_, dt) => {
    const p = progress.current
    const lights = easeOut(win(p, 0.76, 0.95))
    mats.glass.emissiveIntensity = lights * 0.9
    mats.water.emissiveIntensity = lights * 0.8
    mats.lawn.opacity = easeOut(win(p, 0.72, 0.88))
    warm.current!.intensity = lights * 30
    warm2.current!.intensity = lights * 22
    grid.current!.position.y = 0.02 - mats.lawn.opacity * 0.05

    // Orbiting camera, pulled in as the house completes; nudged by the pointer.
    const portrait = size.width < size.height
    const angle = THREE.MathUtils.lerp(-0.95, 0.45, easeOut(p)) + pointer.x * 0.08
    const radius = THREE.MathUtils.lerp(40, 31, easeOut(p)) * (portrait ? 1.5 : 1)
    const height = THREE.MathUtils.lerp(24, 9, easeOut(p)) + pointer.y * 0.8
    // Portrait phones: wider lens, and aim below the house so it sits above the caption card.
    const cam = camera as THREE.PerspectiveCamera
    const fov = portrait ? 50 : 32
    if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix() }
    const target = new THREE.Vector3(0.5, THREE.MathUtils.lerp(0.5, 2.6, p) - (portrait ? 3.2 : 0), 0.8)
    const desired = new THREE.Vector3(target.x + Math.sin(angle) * radius, height, target.z + Math.cos(angle) * radius)
    // Pan the frame so the house sits to the right of the headline on wide screens.
    right.subVectors(target, desired).cross(camera.up).normalize()
    desired.addScaledVector(right, -shift)
    target.addScaledVector(right, -shift)
    camera.position.lerp(desired, 1 - Math.exp(-dt * 5))
    look.lerp(target, 1 - Math.exp(-dt * 5))
    camera.lookAt(look)
  })

  return (
    <>
      <color attach="background" args={['#14223f']} />
      <fog attach="fog" args={['#14223f', 40, 90]} />
      <hemisphereLight args={['#c9d6ff', '#1a2846', 0.9]} />
      <ambientLight intensity={0.25} />
      <directionalLight
        position={[14, 22, 12]}
        intensity={2.2}
        color="#fff3e0"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-bias={-0.0005}
      />
      <pointLight ref={warm} position={[-3, 2.2, 0]} color="#ffb766" distance={14} decay={1.6} intensity={0} />
      <pointLight ref={warm2} position={[3.5, 5.4, 0.5]} color="#ffc27a" distance={12} decay={1.6} intensity={0} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#1a2b4c" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0.5]} material={mats.lawn} receiveShadow>
        <planeGeometry args={[30, 22]} />
      </mesh>
      <group ref={grid}>
        <Grid
          args={[60, 60]}
          cellSize={1}
          cellThickness={0.5}
          cellColor="#2e4a7d"
          sectionSize={5}
          sectionThickness={1}
          sectionColor="#4d74b8"
          fadeDistance={55}
          fadeStrength={1.5}
          infiniteGrid
        />
      </group>
    </>
  )
}

/** Eases the raw scroll value so the build feels weighty instead of jittery. Runs before other frame callbacks. */
function Smoother({ target, out }: { target: MutableRefObject<number>; out: MutableRefObject<number> }) {
  useFrame((_, dt) => {
    out.current += (target.current - out.current) * (1 - Math.exp(-dt * 6))
    if (Math.abs(target.current - out.current) < 0.0005) out.current = target.current
  }, -1)
  return null
}

export default function HouseScene({ progress, shift = 0, children }: { progress: MutableRefObject<number>; shift?: number; children?: ReactNode }) {
  const smooth = useRef(progress.current)
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ fov: 32, position: [-20, 22, 28], near: 0.5, far: 200 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <Smoother target={progress} out={smooth} />
      <Progress.Provider value={smooth}>
        <MatsProvider>
          <World shift={shift} />
          <Villa />
          {children}
        </MatsProvider>
      </Progress.Provider>
    </Canvas>
  )
}

function MatsProvider({ children }: { children: ReactNode }) {
  const mats = useMaterials()
  return <MatCtx.Provider value={mats}>{children}</MatCtx.Provider>
}
