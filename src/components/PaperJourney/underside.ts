import { CanvasTexture, SRGBColorSpace } from 'three'

export function brushedBackplate() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 628
  const ctx = canvas.getContext('2d')!
  const { width, height } = canvas
  const sheen = ctx.createLinearGradient(0, height, width, 0)
  for (const [at, color] of [[0, '#54595b'], [0.32, '#939899'], [0.58, '#757b7d'], [1, '#4c5254']] as const) {
    sheen.addColorStop(at, color)
  }
  ctx.fillStyle = sheen
  ctx.fillRect(0, 0, width, height)

  // Short, overlapping strokes give the sheet a directional brushed finish at every zoom.
  let seed = 19
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  for (let i = 0; i < 18000; i++) {
    ctx.fillStyle = random() < 0.5 ? '#e5e9e917' : '#10161819'
    ctx.fillRect(random() * (width + 60) - 60, random() * height, 4 + random() * 56, 0.65)
  }

  // A recessed service cover with paired exhaust slots and captive screws.
  ctx.beginPath()
  ctx.roundRect(21, 21, width - 42, height - 42, 10)
  ctx.strokeStyle = '#313638'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.beginPath()
  ctx.roundRect(21, 22.5, width - 42, height - 42, 10)
  ctx.strokeStyle = '#bbc2c27a'
  ctx.lineWidth = 1
  ctx.stroke()
  for (const x of [51, width - 137]) {
    for (let row = 0; row < 7; row++) {
      ctx.beginPath()
      ctx.roundRect(x, height * 0.5 - 30 + row * 10, 86, 3.5, 1.75)
      ctx.fillStyle = '#303537'
      ctx.fill()
    }
  }
  for (const x of [37, width / 2, width - 37]) {
    for (const y of [37, height - 37]) {
      ctx.fillStyle = '#494e50'
      ctx.beginPath()
      ctx.arc(x, y, 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#202526'
      ctx.fillRect(x - 2.5, y - 0.8, 5, 1.6)
    }
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}
