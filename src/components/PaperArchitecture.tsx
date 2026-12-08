import { useEffect, useMemo } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

type Point = [number, number, number]

function Card({ at, size, color }: { at: Point; size: Point; color: string }) {
  return <mesh position={at} castShadow receiveShadow>
    <boxGeometry args={size} /><meshStandardMaterial color={color} roughness={1} />
  </mesh>
}

function printTexture(draw: (ctx: CanvasRenderingContext2D) => void) {
  const sheet = document.createElement('canvas')
  sheet.width = sheet.height = 512
  draw(sheet.getContext('2d')!)
  const map = new CanvasTexture(sheet)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  return map
}

const posters = [
  ['#aa4436', '#fbdfb3', 'JAZZ'],
  ['#334f5a', '#e6dbc1', 'NITE'],
  ['#e4b25d', '#633629', '47TH'],
  ['#a5b3ab', '#293938', 'ON AIR'],
]

function poster(index: number) {
  const [ink, paper, name] = posters[index]
  return printTexture(ctx => {
    ctx.fillStyle = paper
    ctx.fillRect(0, 0, 512, 512)
    ctx.fillStyle = ink
    ctx.fillRect(12, 12, 488, 488)
    ctx.strokeStyle = paper
    ctx.lineWidth = 10
    for (let j = 0; j < 7; j++) {
      ctx.beginPath()
      ctx.arc(115 + index * 60, 112, 23 + j * 24, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.fillStyle = ink
    ctx.fillRect(12, 300, 488, 200)
    ctx.fillStyle = paper
    ctx.font = 'bold 110px Arial'
    ctx.fillText(name, 28, 440, 453)
  })
}

function facade() {
  return printTexture(ctx => {
    ctx.fillStyle = '#ddcfb7'
    ctx.fillRect(0, 0, 512, 512)
    for (let floor = 0; floor < 16; floor++) {
      for (let col = 0; col < 7; col++) {
        const x = 13 + col * 71, y = 7 + floor * 32
        ctx.fillStyle = '#827969'
        ctx.fillRect(x, y, 48, 19)
        ctx.fillStyle = (floor + col) % 5 === 0 ? '#dfd5bd' : '#b7b0a0'
        ctx.fillRect(x + 4, y + 3, 44, 16)
      }
    }
  })
}

// The two rows splay out around a narrow billboard tower at the fork.
const towers = [
  [-7.6, 4, 4, 12, 4, .22], [-6.2, -1, 3.7, 15, 4, .22],
  [-5.2, -6, 3.7, 10, 4, .22], [-5.8, -12, 4, 17, 5, .08],
  [7.7, 3, 4.4, 13, 4, -.19], [6.5, -2, 4, 10, 4, -.19],
  [5.6, -7, 3.8, 16, 4, -.14], [6.1, -13, 4.5, 13, 5, -.1],
  [0, -6, 2.4, 9, 3.6, -.18], [-.3, -15, 3.1, 14, 4, .05],
  [-3.5, -22, 4, 19, 4, 0], [3, -23, 4, 17, 4, 0],
]

function City() {
  const { camera, gl, invalidate, size } = useThree()
  const windows = useMemo(() => facade(), [])
  const signs = useMemo(() => posters.map((_, i) => poster(i)), [])
  useEffect(() => () => { windows.dispose(); signs.forEach(sign => sign.dispose()) }, [windows, signs])
  useEffect(() => {
    camera.position.set(1.3, 6.5, size.width < size.height ? 29 : 21)
    const controls = new OrbitControls(camera, gl.domElement)
    controls.target.set(0, 6.4, -4)
    controls.minAzimuthAngle = -.45
    controls.maxAzimuthAngle = .45
    controls.maxPolarAngle = Math.PI * .53
    controls.minPolarAngle = .85
    controls.enablePan = controls.enableZoom = false
    controls.update()
    controls.addEventListener('change', () => invalidate())
    invalidate()
    return () => controls.dispose()
  }, [camera, gl, invalidate, size.width, size.height])

  return <>
    <Card at={[0,-.14,0]} size={[150,.25,150]} color="#b6ac9e" />
    {towers.map(([x,z,w,h,d,angle], i) => <group key={i} position={[x,0,z]} rotation-y={angle}>
      <Card at={[0,.08,0]} size={[w+.8,.16,d+.8]} color="#e5dac4" />
      <mesh position={[0,h/2,0]} castShadow receiveShadow>
        <boxGeometry args={[w,h,d]} /><meshStandardMaterial map={windows} />
      </mesh>
      <Card at={[0,h,0]} size={[w+.16,.16,d+.16]} color="#eee1cb" />
      <Card at={[0,h+.45,0]} size={[w*.7,.9,d*.68]} color="#c7baa3" />
      {i === 8 && <Card at={[0,h+1.8,0]} size={[.07,2.6,.07]} color="#695f53" />}
      {(i < 9 ? [0,1,2] : []).map((row) => <group key={row} position={[0,1.7 + row*2.55,d/2+.10]}>
        <Card at={[0,0,0]} size={[w*.95,2.48,.15]} color="#726654" />
        <mesh position-z={.082}><planeGeometry args={[w*.93,2.4]} /><meshStandardMaterial map={signs[(i+row)%signs.length]} /></mesh>
      </group>)}
    </group>)}
    {[-1,1].map(side => <group key={side} rotation-y={side*.14}>
      {Array.from({length:10}, (_,i) => <Card key={i} at={[side*2.6,.008,12-i*3.2]} size={[.08,.015,1.2]} color="#eee3c9" />)}
    </group>)}
    {Array.from({length:12}, (_,i) => <Card key={i} at={[-5+i*.92,.018,6.6]} size={[.48,.018,1.4]} color="#e5ddcc" />)}
  </>
}

export default function PaperArchitecture() {
  return <main aria-label="Times Square inspired paper city" style={{height:'100svh',background:'#ede3d3'}}>
    <Canvas shadows frameloop="demand" dpr={[1,1.5]} camera={{fov:49}}>
      <color attach="background" args={['#ede3d3']} />
      <fog attach="fog" args={['#ede3d3',24,58]} />
      <ambientLight intensity={1.35} />
      <directionalLight castShadow position={[-10,21,12]} intensity={2} shadow-mapSize={[2048,2048]}
        shadow-camera-left={-22} shadow-camera-right={22} shadow-camera-top={25} shadow-camera-bottom={-22} shadow-normalBias={.024} />
      <City />
    </Canvas>
  </main>
}
