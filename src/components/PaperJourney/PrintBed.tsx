import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import type { ReactNode } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { DoubleSide, Group, Material, Mesh, MeshDepthMaterial, RGBADepthPacking, Vector3, Vector4 } from 'three'
import type { JourneyScroll } from './scroll'
import { itinerary, screenFocus, smooth } from './destinations'
import bayer from '../DitherVeil/bayer.glsl?raw'
import { RevealTrail, trailShader } from './RevealTrail'
import { brushedBackplate } from './underside'

// An odd number of alternating strokes leaves the bridge in its right-hand dock.
const passes = 7
const course = 0.28
const travel = 6.86
const printEnd = 0.215
const dockedAt = printEnd + 0.032
const returnStartsAt = 0.79

export function PrintBed() {
  const backplate = useMemo(() => brushedBackplate(), [])
  useEffect(() => () => backplate.dispose(), [backplate])
  return (
    <group>
      <mesh position-y={-0.158} castShadow receiveShadow>
        <boxGeometry args={[14.12, 0.16, 8.66]} />
        <meshStandardMaterial color="#3f4243" metalness={0.62} roughness={0.42} />
      </mesh>
      <mesh position-y={-0.238} rotation-x={Math.PI / 2}>
        <planeGeometry args={[14.12, 8.66]} />
        <meshStandardMaterial map={backplate} emissiveMap={backplate} emissive="#fff" emissiveIntensity={0.52}
          roughness={0.56} metalness={0.42} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-2} />
      </mesh>
      <mesh position-y={-0.044} receiveShadow>
        <boxGeometry args={[14, 0.088, 8.5]} />
        <meshStandardMaterial color="#e0e2de" metalness={0.19} roughness={0.67} />
      </mesh>
      {[-1, 1].map(side => (
        <group key={side}>
          <mesh position={[0, 0.021, side * 4.2]}>
            <boxGeometry args={[13.93, 0.042, 0.072]} />
            <meshStandardMaterial color="#515858" metalness={0.69} roughness={0.35} />
          </mesh>
          {[-1, 1].map(end => (
            <group key={end} position={[end * 6.8, 0, side * 3.97]}>
              <mesh position-y={0.006}>
                <cylinderGeometry args={[0.066, 0.066, 0.012, 16]} />
                <meshStandardMaterial color="#818581" metalness={0.66} roughness={0.38} />
              </mesh>
              <mesh position-y={0.013}>
                <cylinderGeometry args={[0.025, 0.025, 0.003, 6]} />
                <meshBasicMaterial color="#353837" />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </group>
  )
}

// The same build front cuts both the visible surfaces and the directional shadow map.
// x = carriage position, y = travel direction, z = preceding layer height, w = course height.
function applyPrintShader(material: Material, stroke: Vector4, surface: boolean, veil?: RevealTrail, ceiling?: { value: number }, displayReveal?: { value: number }) {
  material.onBeforeCompile = shader => {
    shader.uniforms.uStroke = { value: stroke }
    shader.vertexShader = 'varying vec2 vBedXY;\n' + shader.vertexShader.replace(
      '#include <project_vertex>',
      '#include <project_vertex>\n vBedXY = (modelMatrix * vec4(transformed, 1.0)).xy;',
    )
    shader.fragmentShader = 'varying vec2 vBedXY;\nuniform vec4 uStroke;\n' + shader.fragmentShader.replace(
      '#include <clipping_planes_fragment>',
      `#include <clipping_planes_fragment>
      float sweep = smoothstep(-0.72, 0.72, (uStroke.x - vBedXY.x) * uStroke.y);
      float buildHeight = uStroke.z + floor(24.0 * sweep) * (uStroke.w / 24.0);
      float belowFront = buildHeight - vBedXY.y;
      if (belowFront < 0.0) discard;`,
    )
    if (ceiling) {
      shader.uniforms.uCeiling = ceiling
      shader.fragmentShader = 'uniform float uCeiling;\n' + shader.fragmentShader.replace(
        'float belowFront = buildHeight', 'float belowFront = min(buildHeight, uCeiling)',
      )
    }
    if (surface) shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `float hot = 1.0 - smoothstep(0.012, 0.069, belowFront);
      float fresh = 1.0 - smoothstep(0.04, 0.32, belowFront);
      float line = cos(vBedXY.y * 269.28) * (1.0 - smoothstep(0.004, 0.023, fwidth(vBedXY.y)));
      outgoingLight *= 1.0 - fresh * (0.10 + 0.09 * line);
      outgoingLight = mix(outgoingLight, vec3(1.0, 0.31, 0.045), hot * 0.92);
      #include <opaque_fragment>`,
    )
    if (veil) {
      Object.assign(shader.uniforms, veil.uniforms)
      shader.uniforms.uDisplayReveal = displayReveal ?? { value: 0 }
      // Quantize the lit, tone-mapped image so carvings and cast shadows become ink.
      shader.fragmentShader = bayer + trailShader + '\nuniform float uDisplayReveal;\n' + shader.fragmentShader.replace(
        '#include <colorspace_fragment>',
        `#include <colorspace_fragment>
        vec2 pixel = gl_FragCoord.xy / uPixelRatio;
        vec2 cell = floor(pixel);
        float lightness = dot(gl_FragColor.rgb, vec3(0.2126, 0.7152, 0.0722));
        float grade = clamp(lightness, 0.0, 1.0) * 6.0;
        float tone = (floor(grade) + step(bayer(cell), fract(grade))) / 6.0;
        vec3 ink = mix(vec3(0.094, 0.094, 0.106), vec3(0.94), tone);
        float reveal = max(trailMask(pixel), uDisplayReveal);
        gl_FragColor.rgb = mix(ink, gl_FragColor.rgb, max(hot, step(bayer(cell.yx), reveal)));`,
      )
    }
  }
  material.customProgramCacheKey = () => [Boolean(veil), surface, Boolean(ceiling)].join('-')
}

export function PrintAssembly({ signal, stations, children }: {
  signal: JourneyScroll
  stations: Vector3[]
  children: ReactNode
}) {
  const models = useRef<Group>(null)
  const bridge = useRef<Group>(null)
  const beam = useRef<Group>(null)
  const struts = useRef<Group>(null)
  const lamp = useRef<Mesh>(null)
  const head = useRef<Group>(null)
  const stroke = useRef(new Vector4(-travel, 1, -0.002, course))
  const ceiling = useRef({ value: 1.27 })
  const displayReveal = useRef({ value: 0 })
  const veil = useRef(new RevealTrail())
  const lastPrinterProgress = useRef(-1)
  const { gl, invalidate } = useThree()

  useEffect(() => {
    const stage = gl.domElement.closest('.journey-stage')
    if (!(stage instanceof HTMLElement)) return
    function reveal(event: PointerEvent) {
      const rect = gl.domElement.getBoundingClientRect()
      veil.current.paint(event.clientX - rect.left, rect.bottom - event.clientY, performance.now())
      invalidate()
    }
    function lift() {
      veil.current.lift(performance.now())
      invalidate()
    }
    function release(event: PointerEvent) {
      if (event.pointerType === 'touch') lift()
    }
    stage.addEventListener('pointerenter', reveal, { passive: true })
    stage.addEventListener('pointermove', reveal, { passive: true })
    stage.addEventListener('pointerdown', reveal, { passive: true })
    stage.addEventListener('pointerleave', lift)
    stage.addEventListener('pointercancel', lift)
    stage.addEventListener('pointerup', release)
    window.addEventListener('blur', lift)
    return () => {
      stage.removeEventListener('pointerenter', reveal)
      stage.removeEventListener('pointermove', reveal)
      stage.removeEventListener('pointerdown', reveal)
      stage.removeEventListener('pointerleave', lift)
      stage.removeEventListener('pointercancel', lift)
      stage.removeEventListener('pointerup', release)
      window.removeEventListener('blur', lift)
    }
  }, [gl, invalidate])

  useLayoutEffect(() => {
    lastPrinterProgress.current = -1
    const surfaceCopies = new Map<Material, Material>()
    const depth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: DoubleSide })
    applyPrintShader(depth, stroke.current, false)
    const prototypeDepth = depth.clone()
    applyPrintShader(prototypeDepth, stroke.current, false, undefined, ceiling.current)
    const restore: (() => void)[] = []
    function copy(original: Material) {
      const cached = surfaceCopies.get(original)
      if (cached) return cached
      const material = original.clone()
      material.side = DoubleSide
      const limit = original.name === 'workbench' ? ceiling.current : undefined
      applyPrintShader(material, stroke.current, true, original.name === 'print-plinth' ? undefined : veil.current, limit, original.name === 'screen-pixels' ? displayReveal.current : undefined)
      surfaceCopies.set(original, material)
      return material
    }
    models.current?.traverse(object => {
      if (!(object instanceof Mesh)) return
      const original = object.material
      const previousDepth = object.customDepthMaterial
      object.material = Array.isArray(original) ? original.map(copy) : copy(original)
      object.customDepthMaterial = original.name === 'workbench' ? prototypeDepth : depth
      restore.push(() => {
        object.material = original
        object.customDepthMaterial = previousDepth
      })
    })
    return () => {
      restore.forEach(reset => reset())
      surfaceCopies.forEach(material => material.dispose())
      depth.dispose()
      prototypeDepth.dispose()
    }
  }, [children])

  useFrame(({ gl }) => {
    if (!bridge.current || !beam.current || !struts.current || !lamp.current || !head.current) return
    const p = signal.progress
    const stop = itinerary(p)
    displayReveal.current.value = screenFocus(stop.index, stop.local)
    if (veil.current.update(performance.now(), gl.getPixelRatio())) invalidate()
    // During the tour only the camera and the unlit route marker move.
    // Reuse the parked printer's transforms and shadow map in both scroll directions.
    const printerProgress = p >= dockedAt && p <= returnStartsAt ? dockedAt : p
    if (printerProgress === lastPrinterProgress.current) return
    lastPrinterProgress.current = printerProgress
    gl.shadowMap.needsUpdate = true
    const position = Math.min(1, p / printEnd) * passes
    const pass = Math.min(passes - 1, Math.floor(position))
    const phase = position - pass
    const direction = pass % 2 === 0 ? 1 : -1
    const x = direction * travel * (2 * smooth(phase) - 1)
    const dock = smooth((p - printEnd) / (dockedAt - printEnd))
    // Lift at the ends of the rails, clear each course, then lower into the dock.
    const lift = 0.56 + course * (pass + smooth((phase - 0.9) / 0.1))
    const height = lift * (1 - dock) + 0.27 * dock
    bridge.current.position.x = x
    beam.current.position.y = height
    struts.current.scale.y = height
    // The tool follows each footprint across the bed, then parks at the rear stop.
    let weight = 0
    let z = 0
    for (const station of stations) {
      const proximity = Math.exp(-((x - station.x) ** 2) / 1.2)
      z += station.z * proximity
      weight += proximity
    }
    const trackZ = z / Math.max(weight, 1e-9) + Math.sin(x * 3.1) * 0.26
    head.current.position.z = trackZ * (1 - dock) - 4.03 * dock
    lamp.current.visible = p < printEnd
    stroke.current.set(x, direction, p >= printEnd ? 100 : pass * course - 0.002, course)
    // Return to the team's prototype for one last course. The print stays open at the exit.
    const lastStation = stations[stations.length - 1]
    const returnToBench = smooth((p - returnStartsAt) / 0.065)
    const finish = smooth((p - 0.855) / 0.145)
    const layer = 1.27 + finish * 0.35
    ceiling.current.value = layer
    if (returnToBench > 0) {
      const toolX = lastStation.x + 0.55 + Math.cos(finish * 2 * Math.PI) * 0.19
      bridge.current.position.x += (toolX - x) * returnToBench
      beam.current.position.y += (layer + 0.26 - height) * returnToBench
      struts.current.scale.y = beam.current.position.y
      head.current.position.z += (lastStation.z - 0.07 + Math.sin(finish * 2 * Math.PI) * 0.14 - head.current.position.z) * returnToBench
      lamp.current.visible = true
    }
  })

  return (
    <>
      <group ref={models}>{children}</group>
      <group ref={bridge}>
        {[-4.2, 4.2].map(z => (
          <mesh key={z} position={[0, 0.087, z]} castShadow>
            <boxGeometry args={[0.27, 0.11, 0.19]} />
            <meshStandardMaterial color="#3c4143" metalness={0.54} roughness={0.35} />
          </mesh>
        ))}
        <group ref={struts}>
          {[-4.2, 4.2].map(z => (
            <mesh key={z} position={[0, 0.5, z]}>
              <boxGeometry args={[0.091, 1, 0.105]} />
              <meshStandardMaterial color="#8e9797" metalness={0.75} roughness={0.32} />
            </mesh>
          ))}
        </group>
        <group ref={beam}>
          <mesh position-y={0.08} castShadow>
            <boxGeometry args={[0.14, 0.15, 8.56]} />
            <meshStandardMaterial color="#42494a" roughness={0.39} metalness={0.65} />
          </mesh>
          <mesh ref={lamp} position-y={0.008}>
            <boxGeometry args={[0.151, 0.025, 8.29]} />
            <meshBasicMaterial color="#ff9948" toneMapped={false} />
          </mesh>
          <group ref={head}>
            <mesh position-y={0.12} castShadow>
              <boxGeometry args={[0.38, 0.27, 0.47]} />
              <meshStandardMaterial color="#3a4042" metalness={0.55} roughness={0.36} />
            </mesh>
            {[-0.029, -0.067, -0.105].map(y => (
              <mesh key={y} position-y={y}>
                <cylinderGeometry args={[0.137, 0.137, 0.029, 12]} />
                <meshStandardMaterial color="#adb5b5" metalness={0.74} roughness={0.3} />
              </mesh>
            ))}
            <mesh position-y={-0.186}>
              <cylinderGeometry args={[0.096, 0.016, 0.144, 8]} />
              <meshStandardMaterial color="#c58e44" metalness={0.65} roughness={0.31} />
            </mesh>
          </group>
        </group>
      </group>
    </>
  )
}
