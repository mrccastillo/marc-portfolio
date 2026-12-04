import { Component, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { MathUtils, WebGPURenderer } from 'three/webgpu'
import type { Mesh } from 'three/webgpu'
import { createInterferenceMaterial } from './interference'
import './ShaderPreview.css'

const motionQuery = '(prefers-reduced-motion: reduce)'

function Interference({ paused }: { paused: boolean }) {
  const mesh = useRef<Mesh>(null)
  const [{ material, advance }] = useState(createInterferenceMaterial)
  const aspect = useThree(state => state.size.width / Math.max(1, state.size.height))
  const scale = Math.min(1, aspect / 1.08)

  useEffect(() => () => material.dispose(), [material])

  useFrame(({ pointer }, delta) => {
    if (paused || !mesh.current) return
    const step = Math.min(delta, 0.05)
    const phase = advance(step)
    mesh.current.rotation.x = MathUtils.damp(mesh.current.rotation.x, 0.36 - pointer.y * 0.24, 4, step)
    mesh.current.rotation.y = MathUtils.damp(mesh.current.rotation.y, 0.16 + pointer.x * 0.34, 4, step)
    mesh.current.rotation.z = -0.28 + Math.sin(phase * 0.35) * 0.12
  })

  return (
    <mesh ref={mesh} rotation={[0.36, 0.16, -0.28]} scale={scale}>
      <torusKnotGeometry args={[1.07, 0.37, 256, 48, 2, 3]} />
      <primitive object={material} attach="material" />
    </mesh>
  )
}

function PreviewFallback() {
  return <p className="shader-fallback" role="status">This browser couldn’t start the 3D renderer.</p>
}

class RendererBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? <PreviewFallback /> : this.props.children
  }
}

export default function ShaderPreview() {
  const [paused, setPaused] = useState(() => window.matchMedia(motionQuery).matches)
  const [backend, setBackend] = useState<'WebGPU' | 'WebGL 2' | null>(null)

  useEffect(() => {
    const query = window.matchMedia(motionQuery)
    const syncMotion = () => setPaused(query.matches)
    query.addEventListener('change', syncMotion)
    return () => query.removeEventListener('change', syncMotion)
  }, [])

  return (
    <main className="shader-preview">
      <header className="shader-header">
        <a href={import.meta.env.BASE_URL}><span aria-hidden="true">←</span> Portfolio</a>
        {backend && <span className="shader-backend" role="status">{backend}</span>}
      </header>

      <div className="shader-study">
        <div className="shader-copy">
          <h1>Interference</h1>
          <p>A real-time study in surface waves and reflected light.</p>
          {backend && (
            <button type="button" onClick={() => setPaused(value => !value)}>
              {paused ? 'Play motion' : 'Pause motion'}
            </button>
          )}
        </div>

        <div className="shader-stage">
          <RendererBoundary>
            <Canvas
              aria-label="Metallic knot with violet light"
              role="img"
              camera={{ position: [0, 0, 6.7], fov: 39 }}
              dpr={[1, 1.5]}
              frameloop={paused ? 'demand' : 'always'}
              gl={async ({ canvas }) => {
                const renderer = new WebGPURenderer({ canvas: canvas as HTMLCanvasElement, antialias: true, alpha: true })
                await renderer.init()
                setBackend('isWebGPUBackend' in renderer.backend ? 'WebGPU' : 'WebGL 2')
                return renderer
              }}
              fallback={<PreviewFallback />}
            >
              <Interference paused={paused} />
            </Canvas>
          </RendererBoundary>
        </div>
      </div>
    </main>
  )
}
