import {
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  Float32BufferAttribute,
  Matrix4,
  Quaternion,
  Vector3,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

import type { SceneKind } from './destinations'

type P = [number, number, number]
const stone = '#c9c4b8', timber = '#a97950', ink = '#33393b'
const glass = '#708c91', enamel = '#eae7d9', metal = '#969b99'
const up = new Vector3(0, 1, 0)

// Batch each miniature so its many small architectural details share one draw call.
export function buildScene(kind: SceneKind) {
  const parts: BufferGeometry[] = []
  function add(
    source: BufferGeometry,
    at: P,
    color: string,
    rotation = new Quaternion(),
    scale: P = [1, 1, 1],
  ) {
    const g = source.index ? source.toNonIndexed() : source
    if (g !== source) source.dispose()
    g.deleteAttribute('uv')
    g.applyMatrix4(new Matrix4().compose(new Vector3(...at), rotation, new Vector3(...scale)))
    const tone = new Color(color),
      colors = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < colors.length; i += 3) tone.toArray(colors, i)
    g.setAttribute('color', new Float32BufferAttribute(colors, 3))
    parts.push(g)
  }
  function box(x: number, y: number, z: number, w: number, h: number, d: number, color = stone) {
    add(new BoxGeometry(w, h, d), [x, y, z], color)
  }
  function drum(at: P, top: number, bottom: number, height: number, sides: number, color: string, twist = 0) {
    add(
      new CylinderGeometry(top, bottom, height, sides),
      at,
      color,
      new Quaternion().setFromAxisAngle(up, twist),
    )
  }
  function table(x: number, z: number, w: number, d: number, y = 0.54) {
    box(x, y, z, w, 0.065, d, timber)
    for (const i of [-1, 1]) for (const j of [-1, 1]) {
      box(x + i * (w / 2 - 0.07), y / 2, z + j * (d / 2 - 0.06), 0.045, y, 0.045, ink)
    }
  }
  function display(x: number, y: number, z: number, w: number, h: number) {
    box(x, y, z, w, h, 0.055, ink)
    box(x, y, z + 0.032, w - 0.045, h - 0.05, 0.012, glass)
    for (let i = 0; i < 4; i++) {
      const length = w * [0.49, 0.31, 0.57, 0.38][i]
      box(x - w * 0.36 + length / 2, y + h * (0.24 - i * 0.15), z + 0.041, length, 0.014, 0.008, enamel)
    }
  }
  function chair(x: number, z: number) {
    drum([x, 0.055, z], 0.15, 0.16, 0.05, 12, ink)
    drum([x, 0.19, z], 0.032, 0.043, 0.24, 10, metal)
    box(x, 0.33, z, 0.34, 0.07, 0.34, ink)
    box(x, 0.50, z + 0.15, 0.34, 0.31, 0.045, ink)
  }
  function keys(x: number, y: number, z: number) {
    box(x, y, z, 0.48, 0.023, 0.19, metal)
    for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) {
      box(x - 0.196 + k * 0.049, y + 0.016, z - 0.051 + r * 0.051, 0.038, 0.011, 0.034, ink)
    }
  }
  if (kind === 'campus') {
    box(0, 0.61, -0.10, 1.74, 1.18, 1.04, stone)
    for (let floor = 0; floor < 3; floor++) {
      const y = 0.21 + floor * 0.37
      for (const side of [-1, 1]) {
        box(side * 0.873, y, -0.1, 0.015, 0.23, 0.86, glass)
        for (let k = 0; k < 4; k++) box(side * 0.89, y, -0.46 + k * 0.24, 0.035, 0.26, 0.025, enamel)
      }
      for (let bay = 0; bay < 8; bay++) {
        box(-0.75 + bay * 0.214, y, 0.425, 0.165, 0.24, 0.018, glass)
      }
      box(0, y + 0.15, -0.08, 1.84, 0.048, 1.12, enamel)
    }
    box(0, 1.24, -0.1, 1.85, 0.09, 1.12, enamel)
    box(0.49, 1.36, -0.18, 0.47, 0.17, 0.49, metal)
    box(0, 0.39, 0.51, 0.8, 0.055, 0.48, enamel)
    for (const x of [-0.34, 0.34]) box(x, 0.2, 0.69, 0.045, 0.38, 0.045, ink)
    for (let i = 0; i < 3; i++) box(0, 0.025 + i * 0.044, 0.70 - i * 0.063, 0.84, 0.05, 0.23, stone)
  } else if (kind === 'demo') {
    box(0, 0.055, 0, 1.82, 0.11, 1.46, ink)
    for (const x of [-0.73, 0.73]) box(x, 0.83, -0.52, 0.055, 1.48, 0.055, metal)
    display(0, 1.02, -0.5, 1.66, 0.86)
    box(-0.51, 0.43, 0.35, 0.36, 0.62, 0.30, timber)
    box(-0.51, 0.75, 0.35, 0.52, 0.055, 0.37, ink)
    display(-0.51, 0.89, 0.3, 0.36, 0.22)
    for (const x of [0.23, 0.65]) {
      box(x, 0.26, 0.39, 0.28, 0.24, 0.29, ink)
      for (const y of [0.216, 0.304]) box(x, y, 0.541, 0.23, 0.016, 0.014, metal)
    }
  } else if (kind === 'studio') {
    table(0, -0.15, 1.72, 0.86)
    box(0, 0.60, -0.32, 0.38, 0.035, 0.23, metal)
    box(0, 0.72, -0.35, 0.09, 0.26, 0.06, metal)
    display(0, 1.03, -0.38, 0.99, 0.54)
    keys(0, 0.585, 0.09)
    box(0.58, 0.30, -0.2, 0.32, 0.47, 0.46, metal)
    chair(-0.22, 0.52)
  } else if (kind === 'shop') {
    box(0, 0.66, -0.12, 1.65, 1.26, 1.0, stone)
    box(0, 1.31, -0.12, 1.78, 0.08, 1.12, enamel)
    box(-0.28, 0.54, 0.386, 0.94, 0.72, 0.025, glass)
    box(0.49, 0.46, 0.392, 0.41, 0.86, 0.028, ink)
    box(0.49, 0.54, 0.413, 0.33, 0.61, 0.02, glass)
    box(0.62, 0.43, 0.443, 0.025, 0.15, 0.039, enamel)
    for (let i = 0; i < 11; i++) {
      const x = (i - 5) * 0.15, fabric = i % 2 ? '#667f71' : enamel
      add(new BoxGeometry(0.15, 0.048, 0.40), [x, 0.99, 0.55], fabric, new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 0.22))
      box(x, 0.90, 0.74, 0.15, 0.09, 0.025, fabric)
    }
    box(-0.28, 0.16, 0.43, 0.99, 0.055, 0.14, enamel)
    box(-0.28, 0.55, 0.415, 0.032, 0.73, 0.032, metal)
  } else {
    table(0, -0.05, 2.19, 0.94)
    chair(-0.62, 0.53)
    chair(0.62, 0.53)
    display(-0.57, 0.77, -0.26, 0.60, 0.36)
    keys(-0.57, 0.586, -0.02)
    // A prototype on the shared bench is still taking shape at the final stop.
    box(0.55, 0.61, -0.07, 0.72, 0.07, 0.62, metal)
    for (let layer = 0; layer < 17; layer++) {
      const r = 0.31 - layer * 0.007
      for (const sign of [-1, 1]) {
        box(0.55, 0.66 + layer * 0.042, -0.07 + sign * r * 0.76, 2*r, 0.035, 0.045, enamel)
        box(0.55 + sign*r, 0.66 + layer * 0.042, -0.07, 0.045, 0.035, r*1.52, enamel)
      }
    }
  }
  const geometry = mergeGeometries(parts)
  parts.forEach(part => part.dispose())
  return geometry
}