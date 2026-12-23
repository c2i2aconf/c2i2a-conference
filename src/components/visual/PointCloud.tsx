'use client'

import { useEffect, useRef } from 'react'

import { cn } from '@/lib/utils'
import { sampleShape, type ShapeName } from './shapes'

interface PointCloudProps {
  shape: ShapeName
  /** Colour of the points and of the few highlighted ones. */
  color?: string
  highlight?: string
  className?: string
}

/** A slowly turning point-cloud drawing that morphs whenever `shape` changes. Decorative. */
export function PointCloud({
  shape,
  color = '#dfe6ff',
  highlight = '#ffc94d',
  className,
}: PointCloudProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  const morphTo = useRef<((shape: ShapeName) => void) | null>(null)
  const initialShape = useRef(shape)

  useEffect(() => {
    const canvas = ref.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const count = canvas.clientWidth < 260 ? 900 : canvas.clientWidth < 420 ? 2200 : 3800
    let target = sampleShape(initialShape.current, count)
    const current = new Float32Array(count * 3)
    for (let i = 0; i < count * 3; i++) {
      current[i] = still ? target[i] : target[i] * 0.4 + (Math.random() - 0.5) * 2.6
    }
    let frame = 0
    let onScreen = false
    let ratio = 1
    let size = 1
    let width = 0
    let height = 0
    const start = performance.now()

    const draw = () => {
      const time = (performance.now() - start) / 1000
      const turn = still ? -0.35 : Math.sin(time * 0.45) * 0.55
      const sin = Math.sin(turn)
      const cos = Math.cos(turn)
      context.clearRect(0, 0, width, height)
      for (let i = 0; i < count; i++) {
        const j = i * 3
        if (!still) {
          const speed = 0.045 + (i % 13) * 0.004
          current[j] += (target[j] - current[j]) * speed
          current[j + 1] += (target[j + 1] - current[j + 1]) * speed
          current[j + 2] += (target[j + 2] - current[j + 2]) * speed
        }
        const x = current[j] * cos + current[j + 2] * sin
        const z = current[j + 2] * cos - current[j] * sin
        const scale = 3.6 / (3.6 + z)
        const bright = i % 11 === 0
        context.globalAlpha = Math.min(1, Math.max(0.16, 0.62 - z * 0.55 + (bright ? 0.35 : 0)))
        context.fillStyle = bright ? highlight : color
        const dot = (bright ? 2.3 : 1.55) * (count < 1000 ? 0.75 : 1) * ratio * scale
        context.fillRect(
          width / 2 + x * scale * size,
          height / 2 - current[j + 1] * scale * size,
          dot,
          dot,
        )
      }
      context.globalAlpha = 1
    }
    const loop = () => {
      draw()
      frame = onScreen && !document.hidden ? requestAnimationFrame(loop) : 0
    }
    const wake = () => {
      if (!frame && !still && onScreen && !document.hidden) frame = requestAnimationFrame(loop)
    }
    const resize = () => {
      ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = canvas.width = Math.round(canvas.clientWidth * ratio)
      height = canvas.height = Math.round(canvas.clientHeight * ratio)
      size = Math.min(width / 2.65, height / 2.4)
      draw()
    }

    morphTo.current = (next) => {
      target = sampleShape(next, count)
      if (still) {
        current.set(target)
        draw()
      }
    }
    const resizer = new ResizeObserver(resize)
    resizer.observe(canvas)
    const watcher = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      wake()
    })
    watcher.observe(canvas)
    document.addEventListener('visibilitychange', wake)

    return () => {
      cancelAnimationFrame(frame)
      resizer.disconnect()
      watcher.disconnect()
      document.removeEventListener('visibilitychange', wake)
      morphTo.current = null
    }
  }, [color, highlight])

  useEffect(() => {
    initialShape.current = shape
    morphTo.current?.(shape)
  }, [shape])

  return <canvas ref={ref} aria-hidden className={cn('block h-full w-full', className)} />
}
