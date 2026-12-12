import { useEffect, useMemo, useRef } from 'react'
import { addAfterEffect, applyProps, Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { Group, LoadingManager, Mesh, PCFShadowMap, PMREMGenerator, TextureLoader, Vector3, VSMShadowMap } from 'three'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import HackathonScreen from './HackathonScreen'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { PrintAssembly, PrintBed } from './PrintBed'
import { createFlight } from './flight'
import { printAtlas } from './atlas'
import { destinations, hackathonPhotos, panelCenter, routeStart, screenFocus, smooth } from './destinations'

import type { JourneyScroll } from './scroll'
const stationFiles = {
  campus: 'academic-pavilion', studio: 'workstation', demo: 'oled', shop: 'corner-shop', workbench: 'prototype-studio',
}
const stationUrls = destinations.map(stop => import.meta.env.BASE_URL + 'models/journey/' + stationFiles[stop.id] + '.glb')
const photoUrls = hackathonPhotos.map(photo => photo.src)

type SceneProps = {
  signal: JourneyScroll
  compact: boolean
  onReady: () => void
  onFailure: () => void
}

// Fiber's after-effects run across all canvases. Wait for World to participate
// in a frame, then check the GPU fence without blocking the splash animation.
function useFirstFrame(onReady: () => void, onFailure: () => void) {
  const { gl, invalidate } = useThree()
  const drawing = useRef(false)
  useFrame(() => { drawing.current = true })

  useEffect(() => {
    const context = gl.getContext() as WebGL2RenderingContext
    drawing.current = false
    let fence: WebGLSync | null = null
    let frame = 0

    function checkFrame() {
      if (!fence) return
      const status = context.clientWaitSync(fence, 0, 0)
      if (status === context.TIMEOUT_EXPIRED) {
        frame = requestAnimationFrame(checkFrame)
        return
      }
      context.deleteSync(fence)
      fence = null
      if (status === context.WAIT_FAILED || context.isContextLost()) onFailure()
      else onReady()
    }

    const unsubscribe = addAfterEffect(() => {
      if (!drawing.current) return
      unsubscribe()
      fence = context.fenceSync(context.SYNC_GPU_COMMANDS_COMPLETE, 0)
      if (!fence) return onFailure()
      context.flush()
      frame = requestAnimationFrame(checkFrame)
    })
    invalidate()
    return () => {
      unsubscribe()
      cancelAnimationFrame(frame)
      if (fence) context.deleteSync(fence)
    }
  }, [gl, invalidate, onReady, onFailure])
}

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

function World({ signal, compact, modelLoader, photoLoader, onReady, onFailure }: SceneProps & {
  modelLoader: GLTFLoader
  photoLoader: TextureLoader
}) {
  const marker = useRef<Group>(null)
  const { invalidate, size, camera } = useThree()
  const flight = useMemo(() => createFlight(compact), [compact])
  const assets = useLoader(modelLoader, stationUrls)
  const photos = useLoader(photoLoader, photoUrls)
  useFirstFrame(onReady, onFailure)
  const atlas = useMemo(() => printAtlas(flight, compact), [flight, compact])
  const models = useMemo(() => assets.map(asset => {
    const model = asset.scene.clone()
    model.traverse(part => {
      if (part instanceof Mesh) part.castShadow = part.receiveShadow = true
    })
    return model
  }), [assets])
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

  useFrame(() => {
    if (!marker.current || !('fov' in camera)) return
    const p = signal.progress
    const settle = smooth(p / 0.13)
    const { index, local, travel, point } = flight.sample(p)
    marker.current.position.set(point.x, 0.009, point.z)
    // Keep the map in frame on narrow screens, then dolly into the route.
    const aspect = size.width / size.height
    const overview = Math.max(1, (compact ? 0.96 : 1.55) / aspect)
    const follow = smooth((p - routeStart) / 0.08)
    const { eye, look, offset, focus, previous } = vectors
    if (compact) offset.set(13.8, 11.8, 2.8)
    else offset.set(3.3, 10.3, 12.4)
    eye.copy(offset).multiplyScalar(overview * (1.06 - 0.06 * settle))
    if (signal.openingProgress < 1) {
      const descend = smooth(signal.openingProgress / 0.48)
      const tilt = smooth((signal.openingProgress - 0.3) / 0.7)
      // Rotate the plan on portrait screens so its long side follows the viewport.
      const planSpan = compact ? Math.max(14.12, 8.66 / aspect) : Math.max(8.66, 14.12 / aspect)
      const planHeight = Math.max(eye.y, planSpan * 0.54 / Math.tan(camera.fov * Math.PI / 360))
      const overviewYaw = Math.atan2(eye.x, eye.z)
      const planYaw = compact ? Math.PI / 2 : 0
      const yaw = planYaw + (overviewYaw - planYaw) * tilt
      // A tiny horizontal offset gives lookAt a stable up direction at the pole.
      const run = 0.0001 + (Math.hypot(eye.x, eye.z) - 0.0001) * tilt
      const height = planHeight * (1.12 - 0.12 * descend)
      eye.set(run * Math.sin(yaw), height + (eye.y - height) * tilt, run * Math.cos(yaw))
    }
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
    offset.multiplyScalar(compact ? Math.max(1.55, 1.14 / aspect) : Math.max(1.18, 2.05 / aspect))
    offset.setY(offset.y + 0.85 * flying)
    eye.lerp(offset.add(focus), follow)
    look.lerp(focus, follow)
    // Frame the entire display through its slideshow, including on portrait screens.
    const displayFocus = screenFocus(index, local)
    if (displayFocus > 0) {
      const target = previous.copy(flight.locations[index])
      target.y += 0.082 + panelCenter.y
      target.z -= panelCenter.z // The display faces the rear aisle.
      const distance = Math.max(2.48, (compact ? 3.57 : 6.15) / aspect)
      look.lerp(target, displayFocus)
      eye.lerp(target.add(offset.set(0, 0.025, -distance)), displayFocus)
    }
    const exit = signal.exitProgress
    const pullback = smooth(exit / 0.43)
    camera.up.set(0, 1, 0)
    if (exit > 0) {
      const flip = smooth((exit - 0.22) / 0.44)
      const zoom = smooth((exit - 0.76) / 0.24)
      const entryBearing = Math.atan2(eye.x - look.x, eye.z - look.z)
      const alignedBearing = Math.round(entryBearing / Math.PI) * Math.PI
      const bearing = entryBearing + (alignedBearing - entryBearing) * flip
      const pitch = 0.56 - (Math.PI / 2 + 0.56) * flip
      // Fit the plate's underside inside 80% of the viewport before pushing in.
      const fitDistance = 0.238 + Math.max(8.66, 14.12 / aspect) / (1.6 * Math.tan(camera.fov * Math.PI / 360))
      const orbitDistance = overview * 18 * (1 - flip) + fitDistance * flip
      const distance = orbitDistance * (1 - zoom) + 2.8 * zoom
      offset.set(Math.sin(bearing) * Math.cos(pitch), Math.sin(pitch), Math.cos(bearing) * Math.cos(pitch))
      eye.lerp(offset.multiplyScalar(distance), pullback)
      look.multiplyScalar(1 - pullback)
      // At the bottom pole world-up is parallel to the sightline. Use the orbit tangent to keep the edges level.
      if (pullback === 1) {
        camera.up.set(-Math.sin(bearing) * Math.sin(pitch), Math.cos(pitch), -Math.cos(bearing) * Math.sin(pitch))
      }
    }
    camera.position.copy(eye)
    camera.lookAt(look)
    const horizontalOffset = (lastStop.desktopViewOffset ?? 0.21) * (1 - travel)
      + (nextStop.desktopViewOffset ?? 0.21) * travel
    camera.setViewOffset(
      size.width,
      size.height,
      compact ? 0 : -size.width * horizontalOffset * follow * (1 - displayFocus) * (1 - pullback),
      compact ? -size.height * 0.14 * follow * (1 - displayFocus) * (1 - pullback) : 0,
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
              <group position-y={0.082} rotation-y={id === 'demo' || id === 'shop' ? Math.PI : 0}>
                <primitive object={models[i]} />
                {id === 'demo' && <HackathonScreen signal={signal} photos={photos} />}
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

export default function JourneyScene({ signal, compact, onProgress, onReady, onFailure }: SceneProps & {
  onProgress: (progress: number) => void
}) {
  const { modelLoader, photoLoader } = useMemo(() => {
    const pending = new Set([...stationUrls, ...photoUrls])
    const total = pending.size
    const manager = new LoadingManager()
    manager.onLoad = () => onProgress(95)
    manager.onProgress = url => {
      if (pending.delete(url)) onProgress(Math.floor(100 * (total - pending.size) / (total + 1)))
    }
    return {
      modelLoader: new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder),
      photoLoader: new TextureLoader(manager),
    }
  }, [onProgress])

  useEffect(() => {
    useLoader.preload(modelLoader, stationUrls)
    useLoader.preload(photoLoader, photoUrls)
  }, [modelLoader, photoLoader])

  return (
    <Canvas
      aria-hidden="true"
      frameloop="demand"
      shadows={{ type: compact ? PCFShadowMap : VSMShadowMap, autoUpdate: false }}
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
      <World signal={signal} compact={compact} modelLoader={modelLoader} photoLoader={photoLoader}
        onReady={onReady} onFailure={onFailure} />
    </Canvas>
  )
}
