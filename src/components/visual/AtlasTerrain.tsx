'use client'

import { useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

/**
 * The Atlas range drawn as a live point scan (WebGL2, no library).
 *
 * Decorative only: a static SVG ridge is always rendered underneath, so the
 * scene still reads without WebGL, before hydration and with scripts disabled.
 * The loop stops when the canvas is off screen or the tab is hidden, and
 * reduced-motion visitors get a single still frame.
 */

const FOCAL = 1.8
const Z_NEAR = 1.7
const Z_FAR = 9
const CAMERA_Y = 1.1

const MESH_VERTEX = `#version 300 es
in vec3 aPosition; in float aLight;
uniform float uAspect, uHorizon, uRise, uPan;
out float vDepth; out float vLight; out float vHeight;
void main() {
  vec3 p = aPosition; p.y *= uRise; p.x += uPan;
  vDepth = (p.z - ${Z_NEAR.toFixed(1)}) / ${(Z_FAR - Z_NEAR).toFixed(1)};
  vLight = aLight; vHeight = p.y;
  gl_Position = vec4(p.x * ${FOCAL} / uAspect, (p.y - ${CAMERA_Y}) * ${FOCAL} + uHorizon * p.z, (vDepth * 1.8 - 0.9) * p.z, p.z);
}`

const MESH_FRAGMENT = `#version 300 es
precision mediump float;
in float vDepth; in float vLight; in float vHeight;
out vec4 color;
void main() {
  vec3 near = vec3(0.020, 0.045, 0.200);
  vec3 far = vec3(0.150, 0.170, 0.560);
  vec3 sun = vec3(0.930, 0.450, 0.300);
  vec3 base = mix(near, far, smoothstep(0.1, 1.0, vDepth));
  float glow = vLight * smoothstep(0.35, 0.95, vDepth) * smoothstep(0.2, 1.6, vHeight);
  base = mix(base, sun, min(glow * 0.95, 0.85));
  color = vec4(base, 1.0);
}`

const POINT_VERTEX = `#version 300 es
in vec3 aPosition; in float aLight; in float aSeed;
uniform float uAspect, uHorizon, uRise, uPan, uTime, uScale;
out vec4 vColor;
void main() {
  vec3 p = aPosition; p.y = p.y * uRise + 0.012; p.x += uPan;
  float depth = (p.z - ${Z_NEAR.toFixed(1)}) / ${(Z_FAR - Z_NEAR).toFixed(1)};
  gl_Position = vec4(p.x * ${FOCAL} / uAspect, (p.y - ${CAMERA_Y}) * ${FOCAL} + uHorizon * p.z, (depth * 1.8 - 0.9) * p.z - 0.02, p.z);
  float sweep = pow(0.5 + 0.5 * sin(p.z * 1.5 + p.x * 0.45 - uTime * 0.7), 10.0);
  float twinkle = step(0.985, aSeed) * (0.5 + 0.5 * sin(uTime * 1.6 + aSeed * 900.0));
  vec3 cool = mix(vec3(0.36, 0.50, 1.0), vec3(0.72, 0.78, 1.0), aLight);
  vec3 gold = vec3(1.0, 0.80, 0.36);
  float hot = clamp(sweep * 0.9 + twinkle, 0.0, 1.0);
  float alpha = mix(0.30, 0.62, aLight) + hot * 0.5;
  vColor = vec4(mix(cool, gold, hot), min(alpha, 1.0));
  gl_PointSize = uScale * (mix(2.1, 1.25, depth) + hot * 0.7 + twinkle * 2.0);
}`

const ARC_VERTEX = `#version 300 es
in vec3 aPosition; in float aProgress; in float aSeed;
uniform float uAspect, uHorizon, uRise, uPan, uTime, uScale;
out vec4 vColor;
void main() {
  vec3 p = aPosition; p.y *= uRise; p.x += uPan;
  gl_Position = vec4(p.x * ${FOCAL} / uAspect, (p.y - ${CAMERA_Y}) * ${FOCAL} + uHorizon * p.z, -0.9 * p.z, p.z);
  float head = fract(uTime * 0.11 + aSeed);
  float tail = head * 1.4 - aProgress;
  float pulse = tail > 0.0 ? exp(-tail * 9.0) : 0.0;
  vColor = vec4(1.0, 0.82, 0.42, (0.10 + pulse) * uRise);
  gl_PointSize = uScale * (1.0 + pulse * 1.7);
}`

const POINT_FRAGMENT = `#version 300 es
precision mediump float;
in vec4 vColor; out vec4 color;
void main() {
  float d = length(gl_PointCoord - 0.5);
  color = vec4(vColor.rgb, vColor.a * smoothstep(0.5, 0.32, d));
}`

function hash(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}

function noise(x: number, y: number) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const u = (x - xi) * (x - xi) * (3 - 2 * (x - xi))
  const v = (y - yi) * (y - yi) * (3 - 2 * (y - yi))
  const top = hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u
  const bottom = hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u
  return top * (1 - v) + bottom * v
}

/** Low plain in front, ridged peaks towards the back. */
function elevation(x: number, z: number, seed: number) {
  let ridge = 0
  let amplitude = 0.55
  let frequency = 0.42
  for (let octave = 0; octave < 5; octave++) {
    const n = 1 - Math.abs(2 * noise(x * frequency + seed, z * frequency + seed * 1.7) - 1)
    ridge += n * n * amplitude
    amplitude *= 0.48
    frequency *= 2.05
  }
  const t = Math.min(1, Math.max(0, (z - 3.2) / 3.6))
  const range = t * t * (3 - 2 * t)
  return ridge * (0.16 + range * 2.05)
}

function compile(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram()!
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null
}

interface AtlasTerrainProps {
  /** Id of an element the ridge should rise in front of (the hero wordmark). */
  anchorId?: string
  /** Horizon in clip space (-1 bottom … 1 top) when there is no anchor. */
  horizon?: number
  /** Picks a different stretch of the range. */
  seed?: number
  className?: string
}

export function AtlasTerrain({ anchorId, horizon = -0.2, seed = 3, className }: AtlasTerrainProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [live, setLive] = useState(false)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
    })
    if (!gl) return
    const mesh = compile(gl, MESH_VERTEX, MESH_FRAGMENT)
    const points = compile(gl, POINT_VERTEX, POINT_FRAGMENT)
    const arcs = compile(gl, ARC_VERTEX, POINT_FRAGMENT)
    if (!mesh || !points || !arcs) return

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const buffers = {
      position: gl.createBuffer(),
      light: gl.createBuffer(),
      seed: gl.createBuffer(),
      index: gl.createBuffer(),
      arcPosition: gl.createBuffer(),
      arcProgress: gl.createBuffer(),
      arcSeed: gl.createBuffer(),
    }
    let vertexCount = 0
    let indexCount = 0
    let arcCount = 0
    let aspect = 1
    let ridgeLine = horizon
    let ratio = 1
    let builtWidth = 0
    let frame = 0
    let onScreen = true
    let pan = 0
    let panTarget = 0
    const start = performance.now()

    const fill = (buffer: WebGLBuffer | null, data: Float32Array) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    }

    const build = (width: number) => {
      const columns = Math.max(110, Math.min(340, Math.round(width / 5)))
      const rows = width < 640 ? 95 : 130
      const spread = (aspect / FOCAL) * 1.12
      vertexCount = columns * rows
      const position = new Float32Array(vertexCount * 3)
      const light = new Float32Array(vertexCount)
      const seeds = new Float32Array(vertexCount)
      const index = new Uint32Array((columns - 1) * (rows - 1) * 6)
      const peaks: [number, number, number][] = []

      for (let row = 0; row < rows; row++) {
        const rowDepth = Z_NEAR * (Z_FAR / Z_NEAR) ** (row / (rows - 1))
        for (let column = 0; column < columns; column++) {
          const i = row * columns + column
          const jitter = hash(column, row) - 0.5
          const z = rowDepth * (1 + (hash(row, column) - 0.5) * 0.008)
          const x = ((column + jitter * 0.7) / (columns - 1) - 0.5) * 2 * spread * z
          const y = elevation(x, z, seed)
          position.set([x, y, z], i * 3)
          // Low sun from the right: lit where the slope rises towards the left.
          const slope = (elevation(x - 0.06, z, seed) - elevation(x + 0.06, z, seed)) / 0.12
          light[i] = Math.min(1, Math.max(0, 0.18 + slope * 0.62))
          seeds[i] = hash(column * 3.3, row * 7.7)
          if (row > rows * 0.72 && y > 1.25 && hash(i, 4) > 0.9) peaks.push([x, y, z])
        }
      }
      let n = 0
      for (let row = 0; row < rows - 1; row++) {
        for (let column = 0; column < columns - 1; column++) {
          const a = row * columns + column
          index.set([a, a + 1, a + columns, a + 1, a + columns + 1, a + columns], n)
          n += 6
        }
      }
      indexCount = n
      fill(buffers.position, position)
      fill(buffers.light, light)
      fill(buffers.seed, seeds)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers.index)
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW)

      // Signals between summits.
      const arcPoints: number[] = []
      const arcProgress: number[] = []
      const arcSeeds: number[] = []
      peaks.sort((a, b) => a[0] / a[2] - b[0] / b[2])
      const hop = Math.max(1, Math.floor(peaks.length / 9))
      for (let i = 0; i + hop < peaks.length; i += hop) {
        const from = peaks[i]
        const to = peaks[i + hop]
        const steps = 150
        for (let s = 0; s <= steps; s++) {
          const k = s / steps
          arcPoints.push(
            from[0] + (to[0] - from[0]) * k,
            from[1] + (to[1] - from[1]) * k + Math.sin(k * Math.PI) * 0.55,
            from[2] + (to[2] - from[2]) * k,
          )
          arcProgress.push(k)
          arcSeeds.push(hash(i, 9))
        }
      }
      arcCount = arcProgress.length
      fill(buffers.arcPosition, new Float32Array(arcPoints))
      fill(buffers.arcProgress, new Float32Array(arcProgress))
      fill(buffers.arcSeed, new Float32Array(arcSeeds))
    }

    const bind = (
      program: WebGLProgram,
      name: string,
      buffer: WebGLBuffer | null,
      size: number,
    ) => {
      const location = gl.getAttribLocation(program, name)
      if (location < 0) return
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.enableVertexAttribArray(location)
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0)
    }

    const activate = (program: WebGLProgram, time: number, rise: number) => {
      gl.useProgram(program)
      const set = (name: string, value: number) =>
        gl.uniform1f(gl.getUniformLocation(program, name), value)
      set('uAspect', aspect)
      set('uHorizon', ridgeLine)
      set('uRise', rise)
      set('uPan', pan)
      set('uTime', time)
      set('uScale', ratio)
    }

    const draw = () => {
      const elapsed = (performance.now() - start) / 1000
      const grow = still ? 1 : Math.min(1, elapsed / 2.2)
      const rise = 1 - (1 - grow) ** 4
      const time = still ? 4 : elapsed
      pan += (panTarget - pan) * 0.04

      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.enable(gl.DEPTH_TEST)
      gl.disable(gl.BLEND)
      activate(mesh, time, rise)
      bind(mesh, 'aPosition', buffers.position, 3)
      bind(mesh, 'aLight', buffers.light, 1)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers.index)
      gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_INT, 0)

      gl.enable(gl.BLEND)
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      gl.depthMask(false)
      activate(points, time, rise)
      bind(points, 'aPosition', buffers.position, 3)
      bind(points, 'aLight', buffers.light, 1)
      bind(points, 'aSeed', buffers.seed, 1)
      gl.drawArrays(gl.POINTS, 0, vertexCount)

      activate(arcs, time, rise)
      bind(arcs, 'aPosition', buffers.arcPosition, 3)
      bind(arcs, 'aProgress', buffers.arcProgress, 1)
      bind(arcs, 'aSeed', buffers.arcSeed, 1)
      gl.drawArrays(gl.POINTS, 0, arcCount)
      gl.depthMask(true)
    }

    const loop = () => {
      draw()
      frame = onScreen && !document.hidden && !still ? requestAnimationFrame(loop) : 0
    }
    const wake = () => {
      if (!frame && !still && onScreen && !document.hidden) frame = requestAnimationFrame(loop)
    }

    const resize = () => {
      const { width, height, top } = canvas.getBoundingClientRect()
      if (!width || !height) return
      ratio = Math.min(window.devicePixelRatio || 1, 1.75)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      aspect = width / height
      const anchor = anchorId ? document.getElementById(anchorId) : null
      if (anchor) {
        const box = anchor.getBoundingClientRect()
        const letters = (2 * box.height) / height
        // Cover a thin slice of the letters, whatever their size on this screen.
        ridgeLine = 1 - (2 * (box.bottom - top)) / height - 0.25 + letters * 0.22
      }
      if (Math.abs(width - builtWidth) > 1) {
        build(width)
        builtWidth = width
      }
      draw()
    }

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') panTarget = (0.5 - event.clientX / window.innerWidth) * 0.3
    }
    const onContextLost = () => {
      cancelAnimationFrame(frame)
      frame = 0
      setLive(false)
    }

    const resizer = new ResizeObserver(resize)
    resizer.observe(canvas)
    const watcher = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      wake()
    })
    watcher.observe(canvas)
    document.addEventListener('visibilitychange', wake)
    window.addEventListener('pointermove', onPointer, { passive: true })
    canvas.addEventListener('webglcontextlost', onContextLost)
    // The wordmark's height changes once the display font is in.
    void document.fonts?.ready.then(resize)
    resize()
    setLive(true)
    wake()

    return () => {
      cancelAnimationFrame(frame)
      resizer.disconnect()
      watcher.disconnect()
      document.removeEventListener('visibilitychange', wake)
      window.removeEventListener('pointermove', onPointer)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      Object.values(buffers).forEach((buffer) => gl.deleteBuffer(buffer))
      ;[mesh, points, arcs].forEach((program) => gl.deleteProgram(program))
    }
  }, [anchorId, horizon, seed])

  return (
    <div aria-hidden className={cn('pointer-events-none absolute inset-0', className)}>
      <svg
        viewBox="0 0 1440 400"
        preserveAspectRatio="none"
        className={cn(
          'absolute inset-x-0 bottom-0 h-[45%] w-full transition-opacity duration-700',
          live && 'opacity-0',
        )}
      >
        <path
          fill="#252f92"
          d="M0 120 90 70l70 44 96-80 84 66 72-38 110 72 88-90 92 78 70-34 104 60 96-96 88 70 76-40 104 66 90-74 110 60v346H0Z"
        />
        <path
          fill="#0b1550"
          d="M0 210 130 168l120 40 150-58 140 62 170-48 150 52 160-60 150 54 130-34 140 40v174H0Z"
        />
      </svg>
      <canvas
        ref={ref}
        className={cn(
          'absolute inset-0 h-full w-full transition-opacity duration-700',
          live ? 'opacity-100' : 'opacity-0',
        )}
      />
    </div>
  )
}
