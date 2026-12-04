import { CanvasTexture, SRGBColorSpace } from 'three'
import type { createFlight } from './flight'
import { destinations } from './destinations'

export function printAtlas(flight: ReturnType<typeof createFlight>, compact: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = compact ? 1024 : 2048
  canvas.height = Math.round((canvas.width * 8.5) / 14)
  const ctx = canvas.getContext('2d')!
  ctx.scale(canvas.width / 1400, canvas.height / 850)

  const left = 29
  const top = 29
  const right = 1371
  const bottom = 821
  ctx.beginPath()
  for (let x = left; x < right; x += 48) {
    ctx.moveTo(x, top)
    ctx.lineTo(x, bottom)
  }
  for (let y = top; y < bottom; y += 48) {
    ctx.moveTo(left, y)
    ctx.lineTo(right, y)
  }
  ctx.strokeStyle = '#4f5b602c'
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.strokeStyle = '#525d6066'
  ctx.strokeRect(left, top, right - left, bottom - top)

  // Etched graduations along the build surface's two datum edges.
  ctx.beginPath()
  for (let i = 0; left + i * 12 <= right; i++) {
    const x = left + i * 12
    ctx.moveTo(x, bottom)
    ctx.lineTo(x, bottom + (i % 4 ? 3.5 : 8))
  }
  for (let i = 0; top + i * 12 <= bottom; i++) {
    const y = top + i * 12
    ctx.moveTo(left, y)
    ctx.lineTo(left - (i % 4 ? 3.5 : 8), y)
  }
  ctx.stroke()

  const px = (x: number) => (x + 7) * 100
  const py = (z: number) => (z + 4.25) * 100
  ctx.fillStyle = '#282b2ae0'
  flight.legs.forEach(leg => {
    const intervals = Math.max(1, Math.round(leg.getLength() / 0.105))
    ctx.beginPath()
    for (let i = 0; i < intervals; i++) {
      const point = leg.getPoint(i / intervals)
      const x = px(point.x), y = py(point.z)
      ctx.moveTo(x + 2.25, y)
      ctx.arc(x, y, 2.25, 0, Math.PI * 2)
    }
    ctx.fill()
  })

  flight.locations.forEach((point, index) => {
    const x = px(point.x)
    const y = py(point.z)
    ctx.strokeStyle = '#41494b80'
    ctx.lineWidth = 1
    const halfWidth = flight.widths[index] * 50 + 4
    ctx.strokeRect(x - halfWidth, y - 93, halfWidth * 2, 186)
    // Each empty model footprint doubles as a registration target at the opening.
    ctx.beginPath()
    for (const dx of [-1, 1]) for (const dy of [-1, 1]) {
      const cx = x + dx * halfWidth, cy = y + dy * 93
      ctx.moveTo(cx - dx * 13, cy)
      ctx.lineTo(cx, cy)
      ctx.lineTo(cx, cy - dy * 13)
    }
    ctx.lineWidth = 2.4
    ctx.strokeStyle = '#333a3bcc'
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(x - 7, y)
    ctx.lineTo(x + 7, y)
    ctx.moveTo(x, y - 7)
    ctx.lineTo(x, y + 7)
    ctx.lineWidth = 1.25
    ctx.stroke()
    const stop = flight.stops[index]
    ctx.beginPath()
    ctx.arc(px(stop.x), py(stop.z), 9, 0, Math.PI * 2)
    ctx.fillStyle = '#fafaf7'
    ctx.fill()
    ctx.strokeStyle = '#292b29'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fillStyle = '#292b29'
    ctx.font = '700 20px Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(destinations[index].label.toUpperCase(), px(stop.x), py(stop.z) + 35)
  })

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}
