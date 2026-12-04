import { CurvePath, LineCurve3, QuadraticBezierCurve3, Vector3 } from 'three'
import { destinations, itinerary } from './destinations'

export function createFlight(compact: boolean) {
  const locations = destinations.map(({ position: [x, z] }) => new Vector3(x * (compact ? 0.83 : 1), 0, z))
  const widths = destinations.map(stop => stop.width)
  // Change rows in the aisle beside the nearer plinth.
  const aisles = locations.slice(1).map((next, i) => {
    const previous = locations[i]
    return previous.z > next.z
      ? previous.x + widths[i] / 2 + 0.42
      : next.x - widths[i + 1] / 2 - 0.42
  })
  const stops = locations.map((location, i) => {
    const x = i > 0 && i < locations.length - 1 ? (aisles[i - 1] + aisles[i]) / 2 : location.x
    return new Vector3(x, 0, location.z + 1.32)
  })
  const legs = stops.map((stop, i) => {
    const path = new CurvePath<Vector3>()
    if (i === 0) {
      path.add(new LineCurve3(stop.clone().add(new Vector3(-0.78, 0, 0)), stop))
      return path
    }
    const from = stops[i - 1]
    const x = aisles[i - 1]
    const sign = Math.sign(stop.z - from.z)
    const radius = Math.min(0.38, (x - from.x) * 0.85, (stop.x - x) * 0.85, Math.abs(stop.z - from.z) / 2)
    const a = new Vector3(x - radius, 0, from.z)
    const b = new Vector3(x, 0, from.z + sign * radius)
    const c = new Vector3(x, 0, stop.z - sign * radius)
    const d = new Vector3(x + radius, 0, stop.z)
    path.add(new LineCurve3(from, a))
    path.add(new QuadraticBezierCurve3(a, new Vector3(x, 0, from.z), b))
    path.add(new LineCurve3(b, c))
    path.add(new QuadraticBezierCurve3(c, new Vector3(x, 0, stop.z), d))
    path.add(new LineCurve3(d, stop))
    return path
  })
  const point = new Vector3()
  return {
    locations,
    widths,
    stops,
    legs,
    sample(progress: number) {
      const { index, local, travel } = itinerary(progress)
      legs[index].getPoint(travel, point)
      return { point, index, local, travel }
    },
  }
}
