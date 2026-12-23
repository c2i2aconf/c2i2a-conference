/** Line drawings sampled into 3D point clouds. Coordinates: x right, y up, roughly -1…1. */

type Point = [number, number]
/** A polyline, how deep it is extruded, and how densely it is sampled. */
type Stroke = { path: Point[]; depth: number; weight?: number }

const line = (path: Point[], depth = 0.12, weight = 1): Stroke => ({ path, depth, weight })
const box = (x0: number, y0: number, x1: number, y1: number, depth = 0.12, weight = 1): Stroke =>
  line([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], depth, weight) // prettier-ignore
const arc = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  from: number,
  to: number,
  depth = 0.12,
  weight = 1,
): Stroke => {
  const steps = 40
  return line(
    Array.from({ length: steps + 1 }, (_, i): Point => {
      const angle = ((from + ((to - from) * i) / steps) * Math.PI) / 180
      return [cx + Math.cos(angle) * rx, cy + Math.sin(angle) * ry]
    }),
    depth,
    weight,
  )
}
/** Horizontal hatching that gives a rectangle a solid face. */
const hatch = (
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  rows: number,
  depth = 0.12,
  weight = 0.5,
) =>
  Array.from({ length: rows }, (_, i) => {
    const y = y0 + ((y1 - y0) * (i + 0.5)) / rows
    return line([[x0, y], [x1, y]], depth, weight) // prettier-ignore
  })

function chip(): Stroke[] {
  const pins = [-0.45, -0.15, 0.15, 0.45].flatMap((p) => [
    line([[p, 0.68], [p, 0.98]], 0.03), // prettier-ignore
    line([[p, -0.68], [p, -0.98]], 0.03), // prettier-ignore
    line([[0.68, p], [0.98, p]], 0.03), // prettier-ignore
    line([[-0.68, p], [-0.98, p]], 0.03), // prettier-ignore
  ])
  return [
    box(-0.68, -0.68, 0.68, 0.68, 0.14, 1.5),
    box(-0.34, -0.34, 0.34, 0.34, 0.2, 1.4),
    ...hatch(-0.3, -0.3, 0.3, 0.3, 7, 0.2, 0.7),
    line([[-0.34, 0.2], [-0.5, 0.2], [-0.5, 0.52]], 0.02), // prettier-ignore
    line([[0.34, 0.2], [0.52, 0.2], [0.52, 0.52]], 0.02), // prettier-ignore
    line([[0.34, -0.18], [0.5, -0.18], [0.5, -0.54]], 0.02), // prettier-ignore
    line([[-0.34, -0.18], [-0.52, -0.18], [-0.52, -0.54]], 0.02), // prettier-ignore
    ...pins,
  ]
}

function padlock(): Stroke[] {
  return [
    box(-0.62, -0.85, 0.62, 0.12, 0.24, 1.7),
    ...hatch(-0.58, -0.8, 0.58, 0.08, 10, 0.24, 0.42),
    arc(0, 0.12, 0.42, 0.68, 0, 180, 0.07, 2),
    arc(0, 0.12, 0.28, 0.52, 0, 180, 0.07, 1.6),
    arc(0, -0.3, 0.13, 0.13, 0, 360, 0.26, 2.2),
    line([[-0.05, -0.42], [-0.09, -0.64], [0.09, -0.64], [0.05, -0.42]], 0.26, 1.8), // prettier-ignore
  ]
}

function leaf(): Stroke[] {
  // Tilted blade with a midrib and paired veins.
  const tilt = (x: number, y: number): Point => {
    const a = -0.55
    return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]
  }
  const halfWidth = (y: number) => 0.56 * Math.sin((Math.PI * (y + 0.72)) / 1.68) ** 0.8
  const side = (sign: number) =>
    Array.from({ length: 41 }, (_, i): Point => {
      const y = -0.72 + (1.68 * i) / 40
      return tilt(sign * (halfWidth(Math.min(0.96, Math.max(-0.72, y))) || 0), y)
    })
  const veins = [-0.45, -0.22, 0.01, 0.24, 0.47].flatMap((y) =>
    [-1, 1].map((sign) => {
      const tipY = y + 0.3
      return line([tilt(0, y), tilt(sign * halfWidth(tipY) * 0.92, tipY)], 0.04, 1.1)
    }),
  )
  return [
    line(side(1), 0.05, 2),
    line(side(-1), 0.05, 2),
    line([tilt(0.06, -1.08), tilt(0, -0.72), tilt(0, 0.94)], 0.04, 2),
    ...veins,
  ]
}

function people(): Stroke[] {
  const person = (x: number, y: number, s: number, weight: number): Stroke[] => [
    arc(x, y + 0.42 * s, 0.2 * s, 0.22 * s, 0, 360, 0.16 * s, 1.5 * weight),
    arc(x, y + 0.42 * s, 0.1 * s, 0.11 * s, 0, 360, 0.16 * s, weight),
    arc(x, y - 0.42 * s, 0.4 * s, 0.52 * s, 0, 180, 0.16 * s, 1.6 * weight),
    arc(x, y - 0.42 * s, 0.24 * s, 0.32 * s, 0, 180, 0.16 * s, weight),
    line([[x - 0.4 * s, y - 0.42 * s], [x + 0.4 * s, y - 0.42 * s]], 0.16 * s, weight), // prettier-ignore
  ]
  return [
    ...person(0, 0.02, 1.15, 1.2),
    ...person(-0.72, -0.12, 0.85, 1),
    ...person(0.72, -0.12, 0.85, 1),
    arc(0, -0.62, 1.12, 0.2, 180, 360, 0.02, 1),
  ]
}

function institution(): Stroke[] {
  const columns = [-0.66, -0.33, 0, 0.33, 0.66].flatMap((x) => [
    line([[x - 0.06, -0.5], [x - 0.06, 0.22]], 0.12, 1.1), // prettier-ignore
    line([[x + 0.06, -0.5], [x + 0.06, 0.22]], 0.12, 1.1), // prettier-ignore
    line([[x, -0.5], [x, 0.22]], 0.16, 0.6), // prettier-ignore
  ])
  return [
    line([[-0.92, 0.36], [0, 0.86], [0.92, 0.36], [-0.92, 0.36]], 0.2, 1.7), // prettier-ignore
    arc(0, 0.54, 0.11, 0.11, 0, 360, 0.22, 1.6),
    box(-0.86, 0.22, 0.86, 0.34, 0.2, 1),
    ...columns,
    box(-0.88, -0.62, 0.88, -0.5, 0.24, 1),
    box(-1, -0.76, 1, -0.62, 0.3, 1),
  ]
}

function bridge(): Stroke[] {
  const cable = (from: number, to: number, high: number, low: number, sag: boolean) =>
    Array.from({ length: 31 }, (_, i): Point => {
      const k = i / 30
      const y = sag ? low + (high - low) * (2 * k - 1) ** 2 : low + (high - low) * (1 - k) ** 1.6
      return [from + (to - from) * k, y]
    })
  const hangers = Array.from({ length: 11 }, (_, i) => {
    const k = (i + 1) / 12
    const x = -0.56 + 1.12 * k
    return line([[x, -0.22], [x, -0.08 + 0.68 * (2 * k - 1) ** 2]], 0.15, 0.7) // prettier-ignore
  })
  const tower = (x: number): Stroke[] => [
    line([[x - 0.05, -0.8], [x - 0.04, 0.68]], 0.17, 1.5), // prettier-ignore
    line([[x + 0.05, -0.8], [x + 0.04, 0.68]], 0.17, 1.5), // prettier-ignore
    line([[x - 0.05, 0.66], [x + 0.05, 0.66]], 0.17, 1.5), // prettier-ignore
    line([[x - 0.05, 0.25], [x + 0.05, 0.25]], 0.17, 1.5), // prettier-ignore
  ]
  return [
    line([[-1.2, -0.22], [1.2, -0.22]], 0.17, 1.6), // prettier-ignore
    line([[-1.2, -0.3], [1.2, -0.3]], 0.17, 1.4), // prettier-ignore
    line(cable(-0.56, 0.56, 0.62, -0.1, true), 0.15, 1.7),
    line(cable(-0.56, -1.2, 0.62, -0.2, false), 0.15, 1.6),
    line(cable(0.56, 1.2, 0.62, -0.2, false), 0.15, 1.6),
    ...hangers,
    ...tower(-0.56),
    ...tower(0.56),
    arc(-0.6, -0.86, 0.5, 0.05, 0, 180, 0.3, 0.9),
    arc(0.35, -0.86, 0.6, 0.05, 0, 180, 0.3, 0.9),
  ]
}

/** Marrakech: the Koutoubia minaret, its walls and two palms. */
function koutoubia(): Stroke[] {
  const palm = (x: number, base: number, height: number, lean: number): Stroke[] => {
    const top: Point = [x + lean, base + height]
    const fronds = [-165, -140, -200, -20, -40, 20, 75, 110].map((degrees) => {
      const a = (degrees * Math.PI) / 180
      return line(
        Array.from({ length: 12 }, (_, i): Point => {
          const k = i / 11
          return [
            top[0] + Math.cos(a) * 0.26 * k,
            top[1] + Math.sin(a) * 0.1 * k + 0.12 * k - 0.24 * k * k,
          ]
        }),
        0.06,
        1.3,
      )
    })
    return [line([[x, base], [x + lean * 0.3, base + height * 0.5], top], 0.02, 2), ...fronds] // prettier-ignore
  }
  const merlons = (x0: number, x1: number, y: number, count: number, size: number, depth: number) =>
    Array.from({ length: count }, (_, i) => {
      const x = x0 + ((x1 - x0) * (i + 0.5)) / count
      return line([[x - size, y], [x - size, y + size * 1.7], [x + size, y + size * 1.7], [x + size, y]], depth, 1.1) // prettier-ignore
    })
  return [
    box(-0.22, -0.9, 0.22, 0.52, 0.22, 1.8),
    ...hatch(-0.21, -0.88, 0.21, 0.5, 26, 0.22, 0.32),
    ...merlons(-0.22, 0.22, 0.52, 5, 0.025, 0.22),
    arc(0, 0.2, 0.1, 0.14, 0, 180, 0.23, 1.8),
    line([[-0.1, 0.2], [-0.1, 0.02], [0.1, 0.02], [0.1, 0.2]], 0.23, 1.5), // prettier-ignore
    arc(-0.09, -0.3, 0.05, 0.08, 0, 180, 0.23, 1.8),
    arc(0.09, -0.3, 0.05, 0.08, 0, 180, 0.23, 1.8),
    box(-0.1, 0.57, 0.1, 0.8, 0.1, 1.7),
    arc(0, 0.8, 0.09, 0.12, 0, 180, 0.08, 1.7),
    arc(0, 0.965, 0.028, 0.028, 0, 360, 0.03, 2),
    arc(0, 1.03, 0.02, 0.02, 0, 360, 0.02, 2),
    line([[0, 0.92], [0, 1.12]], 0.005, 2), // prettier-ignore
    line([[-1.25, -0.9], [1.25, -0.9]], 0.3, 1), // prettier-ignore
    line([[-1.25, -0.58], [-0.22, -0.58]], 0.12, 1.4), // prettier-ignore
    line([[0.22, -0.58], [1.25, -0.58]], 0.12, 1.4), // prettier-ignore
    ...hatch(-1.25, -0.88, -0.22, -0.6, 4, 0.12, 0.35),
    ...hatch(0.22, -0.88, 1.25, -0.6, 4, 0.12, 0.35),
    ...merlons(-1.25, -0.22, -0.58, 10, 0.026, 0.12),
    ...merlons(0.22, 1.25, -0.58, 10, 0.026, 0.12),
    ...palm(-0.78, -0.9, 0.98, -0.06),
    ...palm(0.72, -0.9, 0.8, 0.05),
    ...palm(0.98, -0.9, 0.58, 0.05),
  ]
}

export const TRACK_SHAPES = ['chip', 'padlock', 'leaf', 'people', 'institution', 'bridge'] as const
export type ShapeName = (typeof TRACK_SHAPES)[number] | 'koutoubia'

const DRAWINGS: Record<ShapeName, () => Stroke[]> = {
  chip,
  padlock,
  leaf,
  people,
  institution,
  bridge,
  koutoubia,
}

/** Samples a drawing into `count` points, flat [x, y, z, …]. */
export function sampleShape(name: ShapeName, count: number): Float32Array {
  const segments: { a: Point; b: Point; depth: number; end: number }[] = []
  let total = 0
  for (const { path, depth, weight = 1 } of DRAWINGS[name]()) {
    for (let i = 1; i < path.length; i++) {
      total += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]) * weight
      segments.push({ a: path[i - 1], b: path[i], depth, end: total })
    }
  }
  // Seeded, so the cloud is the same on every visit.
  let state = 7
  const random = () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }
  const out = new Float32Array(count * 3)
  let index = 0
  for (let i = 0; i < count; i++) {
    const target = ((i + random()) / count) * total
    while (index < segments.length - 1 && segments[index].end < target) index++
    const { a, b, depth } = segments[index]
    const k = random()
    // Most points sit on the front and back faces, which keeps edges crisp.
    const side = random()
    const z = side < 0.42 ? depth : side < 0.84 ? -depth : (random() * 2 - 1) * depth
    out[i * 3] = a[0] + (b[0] - a[0]) * k + (random() - 0.5) * 0.012
    out[i * 3 + 1] = a[1] + (b[1] - a[1]) * k + (random() - 0.5) * 0.012
    out[i * 3 + 2] = z
  }
  return out
}
