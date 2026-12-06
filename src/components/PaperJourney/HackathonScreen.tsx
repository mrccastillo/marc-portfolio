import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CanvasTexture, Mesh, MeshBasicMaterial, SRGBColorSpace } from 'three'
import type { PlaneGeometry, Texture } from 'three'
import { destinations, hackathonPhotos, itinerary, panelCenter } from './destinations'
import type { JourneyScroll } from './scroll'

const demoIndex = destinations.findIndex(stop => stop.id === 'demo')

function makeSlide(image: HTMLImageElement, index: number) {
  const photo = hackathonPhotos[index]
  const canvas = document.createElement('canvas')
  canvas.width = 1600
  canvas.height = 900
  const ctx = canvas.getContext('2d')!
  const scale = Math.max(canvas.width / image.width, canvas.height / image.height)
  const w = image.width * scale, h = image.height * scale
  ctx.translate(canvas.width / 2, canvas.height / 2)
  ctx.rotate((photo.rotation ?? 0) * Math.PI / 180)
  ctx.drawImage(image, -w / 2, -h / 2, w, h)
  ctx.resetTransform()
  const shade = ctx.createLinearGradient(0, 530, 0, 900)
  shade.addColorStop(0, 'rgba(9,12,13,0)')
  shade.addColorStop(1, 'rgba(9,12,13,0.9)')
  ctx.fillStyle = shade
  ctx.fillRect(0, 530, 1600, 370)
  ctx.fillStyle = '#fff'
  const face = getComputedStyle(document.documentElement).getPropertyValue('--font-sans').trim() || 'sans-serif'
  ctx.font = '700 92px ' + face
  ctx.fillText('Hackathons', 58, 777)
  ctx.font = '42px ' + face
  ctx.fillText(photo.caption, 62, 844)
  ctx.textAlign = 'right'
  ctx.fillText((index + 1) + ' / ' + hackathonPhotos.length, 1538, 844)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

export default function HackathonScreen({ signal, photos }: { signal: JourneyScroll; photos: Texture<HTMLImageElement>[] }) {
  const panel = useRef<Mesh<PlaneGeometry, MeshBasicMaterial>>(null)
  const slides = useMemo(() => photos.map((photo, i) => makeSlide(photo.image, i)), [photos])
  useEffect(() => () => slides.forEach(slide => slide.dispose()), [slides])
  useFrame(() => {
    if (!panel.current) return
    const { index, local } = itinerary(signal.progress)
    const demoProgress = index + local - demoIndex
    const t = Math.max(0, (demoProgress - 0.50) / 0.40)
    panel.current.material.map = slides[Math.min(slides.length - 1, Math.floor(t * slides.length))]
  })
  return (
    <mesh ref={panel} position={[0, panelCenter.y, panelCenter.z]}>
      <planeGeometry args={[2.495, 1.415]} />
      <meshBasicMaterial name="screen-pixels" map={slides[0]} toneMapped={false} />
    </mesh>
  )
}
