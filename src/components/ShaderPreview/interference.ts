import { MeshBasicNodeMaterial } from 'three/webgpu'
import { float, mix, normalLocal, normalView, normalize, positionLocal, positionView, sin, smoothstep, uniform, vec3 } from 'three/tsl'

export function createInterferenceMaterial() {
  const phase = uniform(0)
  const material = new MeshBasicNodeMaterial({ toneMapped: false })
  const p = positionLocal

  const wave = sin(p.y.mul(6).add(p.x.mul(3)).sub(phase))
  const crossWave = sin(p.z.mul(9).sub(p.y.mul(4)).add(phase.mul(0.7)))
  const displacement = wave.mul(0.1).add(crossWave.mul(0.035))
  material.positionNode = p.add(normalLocal.mul(displacement))

  const n = normalize(normalView)
  const eye = normalize(positionView.negate())
  const light = normalize(vec3(-0.45, 0.7, 1))
  const fill = normalize(vec3(0.8, -0.3, -0.45))

  const stripes = sin(p.y.mul(27).add(wave.mul(2)).add(crossWave).sub(phase.mul(1.4)))
  const groove = smoothstep(-0.32, 0.55, stripes)
  const diffuse = n.dot(light).max(0)
  const edge = float(1).sub(n.dot(eye).clamp(0, 1)).pow(2)
  const specular = n.dot(normalize(light.add(eye))).max(0).pow(22)
  const reflectedFill = n.dot(fill).max(0).pow(2)

  const base = mix(vec3(0.024, 0.018, 0.055), vec3(0.38, 0.40, 0.54), groove)
  material.colorNode = base
    .mul(diffuse.mul(0.85).add(0.16))
    .add(vec3(0.28, 0.17, 0.96).mul(edge.mul(0.42).add(reflectedFill.mul(0.28))))
    .add(vec3(0.95, 0.86, 1).mul(specular.mul(groove.mul(0.65).add(0.3))))

  return {
    material,
    advance(delta: number) {
      phase.value += delta * 0.8
      return phase.value
    },
  }
}
