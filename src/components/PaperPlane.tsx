import { useEffect } from 'react'
import { Canvas, useLoader, useThree } from '@react-three/fiber'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import './PaperPlane.css'

function Plane() {
  const { scene } = useLoader(GLTFLoader, '/paper-plane.glb')
  const { camera, gl, invalidate, size } = useThree()
  useEffect(() => {
    const orbit = new OrbitControls(camera, gl.domElement)
    orbit.enablePan = false
    orbit.enableZoom = false

    orbit.target.set(-0.45, 0, 0)
    orbit.update()
    orbit.addEventListener('change', () => invalidate())
    return () => orbit.dispose()
  }, [camera, gl, invalidate])

  return <group position={[-0.45, 0, 0]} scale={Math.min(1, size.width / (size.height * 1.5))}>
    <primitive object={scene} position={[0.45, 0, 0]} />
  </group>
}

export default function PaperPlane() {
  return (
    <main aria-label="3D paper plane" className="paper-plane-preview">
      <Canvas frameloop="demand" camera={{ position: [-3.6, 3.35, 5.8], fov: 45 }} dpr={[1, 2]}>
        <hemisphereLight args={['#fff9ed', '#97999f', 1.25]} />
        <directionalLight position={[-3, 5, -4]} intensity={2.1} />
        <Plane />
      </Canvas>
      <a href="/paper-plane.glb" download className="paper-plane-download">Download 3D model ↓</a>
    </main>
  )
}
