import { useEffect, useMemo, useRef } from 'react'
import { applyProps, Canvas, useFrame, useThree } from '@react-three/fiber'
import { DoubleSide, Group, PMREMGenerator, Vector3 } from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { PrintAssembly, PrintBed } from './PrintBed'
import { createFlight } from './flight'
import { buildScene } from './architecture'
import { printAtlas } from './atlas'
import { destinations, routeStart, smooth } from './destinations'

import type { JourneyScroll } from './scroll'
function StudioLight() {
  const { gl, scene, invalidate } = useThree()
  useEffect(() => {
    const generator = new PMREMGenerator(gl)
    const studio = new RoomEnvironment()
    const target = generator.fromScene(studio, 0.06, 0.1, 40, { size: 64 })
    const previous = { environment: scene.environment, environmentIntensity: scene.environmentIntensity }
    applyProps(scene, { environment: target.texture, environmentIntensity: 0.38 })
    studio.dispose()
    generator.dispose()
    invalidate()
    return () => {
      applyProps(scene, previous)
      target.dispose()
    }
  }, [gl, scene, invalidate])
  return null
}

function World({ signal, compact }: { signal: JourneyScroll; compact: boolean }) {
  const marker = useRef<Group>(null)
  const { invalidate, size, camera } = useThree()
  const flight = useMemo(() => createFlight(compact), [compact])
  const atlas = useMemo(() => printAtlas(flight, compact), [flight, compact])
  const models = useMemo(() => destinations.map(stop => buildScene(stop.id)), [])
  const vectors = useMemo(
    () => ({
      eye: new Vector3(),
      look: new Vector3(),
      offset: new Vector3(),
      focus: new Vector3(),
      previous: new Vector3(),
    }),
    [],
  )
  useEffect(() => {
    const draw = () => invalidate()
    signal.addEventListener('change', draw)
    invalidate()
    return () => signal.removeEventListener('change', draw)
  }, [signal, invalidate])
  useEffect(() => () => atlas.dispose(), [atlas])
  useEffect(() => () => models.forEach(model => model.dispose()), [models])

  useFrame(() => {
    if (!marker.current || !('setViewOffset' in camera)) return
    const p = signal.progress
    const settle = smooth(p / 0.13)
    const { index, travel, point } = flight.sample(p)
    marker.current.position.set(point.x, 0.009, point.z)
    // Keep the map in frame on narrow screens, then dolly into the route.
    const aspect = size.width / size.height
    const overview = Math.max(1, (compact ? 0.96 : 1.55) / aspect)
    const follow = smooth((p - routeStart) / 0.08)
    const { eye, look, offset, focus, previous } = vectors
    if (compact) offset.set(13.8, 11.8, 2.8)
    else offset.set(3.3, 10.3, 12.4)
    eye.copy(offset).multiplyScalar(overview * (1.06 - 0.06 * settle))
    look.set(0, 0, 0)
    previous.copy(flight.locations[Math.max(0, index - 1)])
    focus.copy(previous).lerp(flight.locations[index], travel)
    const flying = Math.sin(travel * Math.PI)
    focus.lerp(point, 0.55 * flying)
    const lastStop = destinations[Math.max(0, index - 1)]
    const nextStop = destinations[index]
    focus.setY((lastStop.focusHeight ?? 1.38) * (1 - travel) + (nextStop.focusHeight ?? 1.38) * travel)
    // Follow an arc between views so a reverse-angle cut never travels through the model.
    const [ax, ay, az] = lastStop.view, [bx, by, bz] = nextStop.view
    const start = Math.atan2(ax, az)
    const delta = Math.atan2(bx, bz) - start
    const yaw = start + Math.atan2(Math.sin(delta), Math.cos(delta)) * travel
    const radius = Math.hypot(ax, az) * (1 - travel) + Math.hypot(bx, bz) * travel
    offset.set(radius * Math.sin(yaw), ay * (1 - travel) + by * travel, radius * Math.cos(yaw))
    offset.multiplyScalar(compact ? Math.max(1.55, 1.14 / aspect) : 1.18)
    offset.setY(offset.y + 0.85 * flying)
    eye.lerp(offset.add(focus), follow)
    look.lerp(focus, follow)
    camera.position.copy(eye)
    camera.lookAt(look)
    camera.setViewOffset(
      size.width,
      size.height,
      compact ? 0 : -size.width * 0.16 * follow,
      compact ? -size.height * 0.14 * follow : 0,
      size.width,
      size.height,
    )
  })
  return (
    <>
      <StudioLight />
      <mesh rotation-x={-Math.PI / 2} position-y={-0.24} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <shadowMaterial transparent opacity={0.16} />
      </mesh>
      <group>
        <PrintBed />
        <mesh rotation-x={-Math.PI / 2} position-y={0.004}>
          <planeGeometry args={[14, 8.5]} />
          <meshBasicMaterial map={atlas} transparent depthWrite={false} />
        </mesh>
          <PrintAssembly signal={signal} stations={flight.locations}>
            {destinations.map(({ id }, i) => (
              <group key={id} position={flight.locations[i]}>
                <mesh position-y={0.041} castShadow receiveShadow>
                  <boxGeometry args={[flight.widths[i], 0.082, 1.8]} />
                  <meshStandardMaterial name="print-plinth" color="#c7c6bf" roughness={0.88} />
                </mesh>
                <group position-y={0.082}>
                  <mesh geometry={models[i]} rotation-y={id === 'shop' ? Math.PI : id === 'demo' ? Math.PI / 2 : 0} castShadow receiveShadow>
                    <meshStandardMaterial name={id} vertexColors roughness={0.82} side={DoubleSide} />
                  </mesh>
                </group>
              </group>
            ))}
          </PrintAssembly>
        <group ref={marker}>
          <mesh rotation-x={-Math.PI / 2}>
            <circleGeometry args={[0.067, 32]} />
            <meshBasicMaterial color="#1b1c1c" />
          </mesh>
          <mesh rotation-x={-Math.PI / 2} position-y={0.001}>
            <ringGeometry args={[0.067, 0.081, 32]} />
            <meshBasicMaterial color="#fafafa" />
          </mesh>
        </group>
      </group>
    </>
  )
}

export default function JourneyScene({ signal, compact }: { signal: JourneyScroll; compact: boolean }) {
  return (
    <Canvas
      aria-hidden="true"
      frameloop="demand"
      shadows={compact ? 'percentage' : 'variance'}
      dpr={[1, compact ? 1.3 : 1.6]}
      camera={{ fov: 42, near: 0.1, far: 140 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
    >
      <fog attach="fog" args={['#ffffff', compact ? 40 : 21, compact ? 110 : 80]} />
      <hemisphereLight args={['#f6f8ff', '#b5afa4', 0.73]} />
      <directionalLight
        castShadow
        position={[-5, 9, 4]}
        color="#fff6e7"
        intensity={2.1}
        shadow-radius={3.5}
        shadow-mapSize={compact ? [1024, 1024] : [2048, 2048]}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-normalBias={0.009}
        shadow-bias={-0.0003}
      />
      <World signal={signal} compact={compact} />
    </Canvas>
  )
}
