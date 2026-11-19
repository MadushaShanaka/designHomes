import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'

/** The two interlocking puzzle pieces from the Design Homes logo, extruded in 3D. */
function usePieces() {
  return useMemo(() => {
    const red = new THREE.Shape()
    red.moveTo(0, 0); red.lineTo(2, 0); red.lineTo(2, 0.62)
    red.absarc(2, 1, 0.38, -Math.PI / 2, Math.PI / 2, false)
    red.lineTo(2, 2); red.lineTo(0, 2); red.lineTo(0, 0)

    const blue = new THREE.Shape()
    blue.moveTo(2, 0); blue.lineTo(4, 0); blue.lineTo(4, 2); blue.lineTo(2, 2); blue.lineTo(2, 1.38)
    blue.absarc(2, 1, 0.38, Math.PI / 2, -Math.PI / 2, true)
    blue.lineTo(2, 0)

    const opts: THREE.ExtrudeGeometryOptions = { depth: 0.45, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 4, curveSegments: 32 }
    const r = new THREE.ExtrudeGeometry(red, opts)
    const b = new THREE.ExtrudeGeometry(blue, opts)
    r.translate(-2, -1, -0.27)
    b.translate(-2, -1, -0.27)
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
        <meshStandardMaterial color="#f4efe6" roughness={0.4} metalness={0.02} />
      </mesh>
      <mesh ref={blue} geometry={b} castShadow>
        <meshStandardMaterial color="#2458b3" roughness={0.35} metalness={0.05} />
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
