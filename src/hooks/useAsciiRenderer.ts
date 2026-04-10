import { useEffect, useRef, useCallback } from 'react'
import { CHAR_SETS } from '../types'
import type { Settings, Stats } from '../types'

const isMobile = () => /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)
const TARGET_FPS = isMobile() ? 24 : 60
const FRAME_INTERVAL = 1000 / TARGET_FPS

// Build brightness → char lookup (0-255)
function buildBrightnessMap(chars: string): string[] {
  const map: string[] = new Array(256)
  const len = chars.length
  for (let i = 0; i < 256; i++) {
    map[i] = chars[Math.min(Math.floor((i / 256) * len), len - 1)]
  }
  return map
}

// Simple CLAHE-equivalent: local contrast stretch per tile
function applyCLAHE(gray: Uint8Array, width: number, height: number): Uint8Array {
  const out = new Uint8Array(gray.length)
  const tileW = Math.max(1, Math.floor(width / 8))
  const tileH = Math.max(1, Math.floor(height / 8))

  for (let ty = 0; ty < height; ty += tileH) {
    for (let tx = 0; tx < width; tx += tileW) {
      // Find min/max in tile
      let min = 255, max = 0
      for (let dy = 0; dy < tileH && ty + dy < height; dy++) {
        for (let dx = 0; dx < tileW && tx + dx < width; dx++) {
          const v = gray[(ty + dy) * width + (tx + dx)]
          if (v < min) min = v
          if (v > max) max = v
        }
      }
      const range = max - min || 1
      // Stretch tile
      for (let dy = 0; dy < tileH && ty + dy < height; dy++) {
        for (let dx = 0; dx < tileW && tx + dx < width; dx++) {
          const idx = (ty + dy) * width + (tx + dx)
          out[idx] = Math.round(((gray[idx] - min) / range) * 255)
        }
      }
    }
  }
  return out
}

export function useAsciiRenderer(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  videoRef: React.RefObject<HTMLVideoElement | null>,
  settings: Settings,
  onStats?: (s: Stats) => void,
  onReady?: () => void,
  snapshotCallbackRef?: React.MutableRefObject<((dataUrl: string) => void) | null>,
) {
  const rafRef = useRef<number | null>(null)
  const lastTimeRef = useRef(0)
  const hiddenCanvasRef = useRef<HTMLCanvasElement>(document.createElement('canvas'))
  const prevWidthRef = useRef(0)
  const prevHeightRef = useRef(0)

  const render = useCallback((time: number) => {
    rafRef.current = requestAnimationFrame(render)

    // Throttle to target FPS
    if (time - lastTimeRef.current < FRAME_INTERVAL) return
    const delta = time - lastTimeRef.current
    lastTimeRef.current = time

    const canvas = canvasRef.current
    const video = videoRef.current
    if (!canvas || !video || video.readyState < 2) return

    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return

    const start = performance.now()
    const { fontSize, charSet, contrast, brightness, colorMode, invert, mirror } = settings
    const chars = CHAR_SETS[charSet]
    const brightnessMap = buildBrightnessMap(chars)

    // Number of chars that fit on screen
    const cols = Math.floor(canvas.width / fontSize)
    const rows = Math.floor(canvas.height / fontSize)
    if (cols <= 0 || rows <= 0) return

    // Only resize hidden canvas when dimensions change
    const hidden = hiddenCanvasRef.current
    if (hidden.width !== cols || hidden.height !== rows) {
      hidden.width = cols
      hidden.height = rows
      prevWidthRef.current = cols
      prevHeightRef.current = rows
    }

    const hiddenCtx = hidden.getContext('2d', { willReadFrequently: true })
    if (!hiddenCtx) return

    // Draw video frame at char resolution
    if (mirror) {
      hiddenCtx.save()
      hiddenCtx.scale(-1, 1)
      hiddenCtx.drawImage(video, -cols, 0, cols, rows)
      hiddenCtx.restore()
    } else {
      hiddenCtx.drawImage(video, 0, 0, cols, rows)
    }

    const imageData = hiddenCtx.getImageData(0, 0, cols, rows)
    const pixels = imageData.data

    // Extract grayscale
    const gray = new Uint8Array(cols * rows)
    for (let i = 0; i < cols * rows; i++) {
      const pi = i * 4
      gray[i] = Math.round(0.299 * pixels[pi] + 0.587 * pixels[pi + 1] + 0.114 * pixels[pi + 2])
    }

    // Apply CLAHE for better face contrast
    const enhanced = applyCLAHE(gray, cols, rows)

    // Only resize visible canvas when dimensions actually change
    const targetW = cols * fontSize
    const targetH = rows * fontSize
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW
      canvas.height = targetH
    }

    // Clear
    ctx.fillStyle = invert ? '#fff' : '#000'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.font = `${fontSize}px 'Courier New', monospace`
    ctx.textBaseline = 'top'

    // Render — batch by color to minimise fillStyle changes
    let currentColor = ''

    for (let i = 0; i < cols * rows; i++) {
      const pi = i * 4
      const r = pixels[pi]
      const g = pixels[pi + 1]
      const b = pixels[pi + 2]

      let l = enhanced[i]
      // Apply contrast/brightness on top of CLAHE
      l = contrast * (l - 128) + 128 + brightness
      l = Math.max(0, Math.min(255, l))

      const charIdx = invert ? 255 - Math.floor(l) : Math.floor(l)
      const char = brightnessMap[Math.max(0, Math.min(255, charIdx))]

      const x = (i % cols) * fontSize
      const y = Math.floor(i / cols) * fontSize

      // Only update fillStyle when color changes (big perf win)
      let newColor: string
      if (colorMode) {
        newColor = `rgb(${r},${g},${b})`
      } else {
        newColor = invert ? '#000' : '#0f0'
      }

      if (newColor !== currentColor) {
        ctx.fillStyle = newColor
        currentColor = newColor
      }

      ctx.fillText(char, x, y)
    }

    const renderTime = performance.now() - start
    const fps = 1000 / delta

    if (onStats && Math.random() > 0.9) {
      onStats({ fps, renderTime })
    }

    // Snapshot — captured here (end of frame) so canvas is guaranteed to have content
    if (snapshotCallbackRef?.current) {
      const cb = snapshotCallbackRef.current
      snapshotCallbackRef.current = null
      cb(canvas.toDataURL('image/png'))
    }

    if (onReady) onReady()
  }, [canvasRef, videoRef, settings, onStats, onReady, snapshotCallbackRef])

  useEffect(() => {
    rafRef.current = requestAnimationFrame(render)
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [render])
}
