import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'

/**
 * Outline of a square jigsaw piece, matching the 2D LogoMark in ui.tsx.
 * Edges run clockwise from the top: 1 = knob out, -1 = socket in, 0 = flat.
 * Works in y-up coordinates; (x, y) is the piece's top-left corner.
 */
function pieceShape(x: number, y: number, s: number, edges: [number, number, number, number]) {
  const corners = [[x, y], [x + s, y], [x + s, y - s], [x, y - s]]
  const w = 0.06 * s // neck half-width
  const r = 0.12 * s // knob radius
  const c = 0.16 * s // knob centre distance from the edge
  const h = c - Math.sqrt(r * r - w * w)
  const shape = new THREE.Shape()
  shape.moveTo(corners[0][0], corners[0][1])
  edges.forEach((kind, i) => {
    const [ax, ay] = corners[i]
    const [bx, by] = corners[(i + 1) % 4]
    if (kind !== 0) {
      const dx = (bx - ax) / s, dy = (by - ay) / s
      // Outward normal for a clockwise (in y-up: clockwise) outline, flipped for sockets.
      const nx = -dy * kind, ny = dx * kind
      const mx = (ax + bx) / 2, my = (ay + by) / 2
      const cx = mx + nx * c, cy = my + ny * c
      const p2 = [mx - dx * w + nx * h, my - dy * w + ny * h]
      const p3 = [mx + dx * w + nx * h, my + dy * w + ny * h]
      shape.lineTo(mx - dx * w, my - dy * w)
      shape.lineTo(p2[0], p2[1])
      // Go the long way round the circle from p2 to p3.
      const a0 = Math.atan2(p2[1] - cy, p2[0] - cx)
      let d = Math.atan2(p3[1] - cy, p3[0] - cx) - a0
      d = Math.atan2(Math.sin(d), Math.cos(d))
      d -= Math.sign(d) * Math.PI * 2
      for (let k = 1; k <= 40; k++) {
        const a = a0 + (d * k) / 40
        shape.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
      }
      shape.lineTo(mx + dx * w, my + dy * w)
    }
    shape.lineTo(bx, by)
  })
  return shape
}

/** The two interlocking puzzle pieces from the Design Homes logo, extruded in 3D. */
function usePieces() {
  return useMemo(() => {
    const s = 1.6
    const red = pieceShape(0, 0, s, [-1, 1, -1, -1])
    const blue = pieceShape(s, 0, s, [1, 1, -1, -1])
    const opts: THREE.ExtrudeGeometryOptions = { depth: 0.36, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.035, bevelSegments: 4, curveSegments: 24 }
    const r = new THREE.ExtrudeGeometry(red, opts)
    const b = new THREE.ExtrudeGeometry(blue, opts)
    // Centre the pair (logo is 2.28s wide, 1.28s tall incl. the blue top knob).
    const ox = -1.14 * s, oy = 0.5 * s - 0.14 * s
    r.translate(ox, oy, -0.2)
    b.translate(ox, oy, -0.2)
    return { r, b }
  }, [])
}

function Pieces() {
  const { r, b } = usePieces()
  const group = useRef<THREE.Group>(null)
  const blue = useRef<THREE.Mesh>(null)
  const red = useRef<THREE.Mesh>(null)
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    // Pieces drift apart and snap back together on a slow loop.
    const apart = Math.pow(Math.max(0, Math.sin(t * 0.7)), 3)
    blue.current!.position.set(apart * 1.4, apart * 0.5, apart * 0.6)
    blue.current!.rotation.set(apart * 0.4, -apart * 0.6, apart * 0.25)
    red.current!.position.set(-apart * 0.5, -apart * 0.2, 0)
    red.current!.rotation.set(0, apart * 0.3, -apart * 0.1)
    const g = group.current!
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, -0.22 + state.pointer.x * 0.45, 1 - Math.exp(-dt * 3))
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, 0.18 - state.pointer.y * 0.25, 1 - Math.exp(-dt * 3))
  })
  return (
    <group ref={group}>
      <mesh ref={red} geometry={r} castShadow>
        <meshStandardMaterial color="#f20707" roughness={0.38} metalness={0.02} />
      </mesh>
      <mesh ref={blue} geometry={b} castShadow>
        <meshStandardMaterial color="#1510a8" roughness={0.35} metalness={0.05} />
      </mesh>
    </group>
  )
}

export default function PuzzleScene() {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 5.6], fov: 35 }} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 6, 6]} intensity={2.4} />
      <directionalLight position={[-6, -2, 3]} intensity={0.8} color="#ffd9c7" />
      <Float speed={1.4} rotationIntensity={0.3} floatIntensity={0.8}>
        <Pieces />
      </Float>
    </Canvas>
  )
}
