import { Vector2, Vector4 } from 'three'
import { smooth } from './destinations'

const sampleMs = 90
const holdMs = 90
const fadeMs = 210
const capacity = Math.ceil((holdMs + fadeMs) / sampleMs) + 1

export const trailShader = `
uniform float uPixelRatio;
uniform bool uTrailActive;
uniform bool uHovering;
uniform vec2 uHoverPoint;
uniform vec4 uSegments[${capacity}];
uniform float uOpacity[${capacity}];

float trailMask(vec2 pixel) {
  float mask = uHovering ? 1.0 - smoothstep(34.0, 155.0, distance(pixel, uHoverPoint)) : 0.0;
  if (uTrailActive) {
    for (int i = 0; i < ${capacity}; i++) {
      if (uOpacity[i] <= mask) continue;
      vec2 from = uSegments[i].xy;
      vec2 path = uSegments[i].zw - from;
      float t = clamp(dot(pixel - from, path) / max(dot(path, path), 0.001), 0.0, 1.0);
      float brush = 1.0 - smoothstep(34.0, 155.0, distance(pixel, from + t * path));
      mask = max(mask, brush * uOpacity[i]);
    }
  }
  return mask;
}`

export class RevealTrail {
  readonly uniforms = {
    uPixelRatio: { value: 1 },
    uTrailActive: { value: false },
    uHovering: { value: false },
    uHoverPoint: { value: new Vector2() },
    uSegments: { value: Array.from({ length: capacity }, () => new Vector4()) },
    uOpacity: { value: new Float32Array(capacity) },
  }
  private touched = new Float64Array(capacity).fill(-Infinity)
  private index = capacity - 1
  private started = -Infinity
  private connected = false

  lift(now: number) {
    if (!this.connected) return
    const { x, y } = this.uniforms.uHoverPoint.value
    // Leave one fading dot at the release point, even after a long stationary hover.
    this.index = (this.index + 1) % capacity
    this.uniforms.uSegments.value[this.index].set(x, y, x, y)
    this.touched[this.index] = now
    this.connected = false
    this.uniforms.uHovering.value = false
  }

  paint(x: number, y: number, now: number) {
    this.uniforms.uHoverPoint.value.set(x, y)
    this.uniforms.uHovering.value = true
    const segments = this.uniforms.uSegments.value
    const previous = segments[this.index]
    const join = this.connected && now - this.touched[this.index] < 220
    if (!join || now - this.started >= sampleMs) {
      this.index = (this.index + 1) % capacity
      segments[this.index].set(join ? previous.z : x, join ? previous.w : y, x, y)
      this.started = now
    } else {
      previous.z = x
      previous.w = y
    }
    this.touched[this.index] = now
    this.connected = true
  }

  update(now: number, pixelRatio: number) {
    const active = now - this.touched[this.index] < holdMs + fadeMs
    this.uniforms.uPixelRatio.value = pixelRatio
    this.uniforms.uTrailActive.value = active
    if (active) {
      for (let i = 0; i < capacity; i++) {
        this.uniforms.uOpacity.value[i] = 1 - smooth((now - this.touched[i] - holdMs) / fadeMs)
      }
    }
    return active
  }
}
