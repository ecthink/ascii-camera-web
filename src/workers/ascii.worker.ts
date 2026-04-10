import { CHAR_SETS } from '../types'
import type { Settings } from '../types'

interface WorkerInput {
  pixels: Uint8ClampedArray
  width: number
  height: number
  settings: Settings
}

interface CharBlock {
  char: string
  r: number
  g: number
  b: number
  x: number
  y: number
}

self.onmessage = (e: MessageEvent<WorkerInput>) => {
  const { pixels, width, height, settings } = e.data
  const { charSet, contrast, brightness, colorMode, invert } = settings

  const chars = CHAR_SETS[charSet]
  const len = chars.length

  // Pre-build brightness lookup table (0-255 → char index)
  const brightnessMap: string[] = new Array(256)
  for (let i = 0; i < 256; i++) {
    const idx = Math.floor((i / 256) * len)
    brightnessMap[i] = chars[Math.min(idx, len - 1)]
  }

  const blocks: CharBlock[] = []
  let prevColor = ''

  for (let i = 0; i < width * height; i++) {
    const pi = i * 4
    const r = pixels[pi]
    const g = pixels[pi + 1]
    const b = pixels[pi + 2]

    // Weighted luminance (perceptual)
    let l = 0.299 * r + 0.587 * g + 0.114 * b

    // Contrast + brightness
    l = contrast * (l - 128) + 128 + brightness
    l = Math.max(0, Math.min(255, l))

    const idx = invert ? 255 - Math.floor(l) : Math.floor(l)
    const char = brightnessMap[Math.max(0, Math.min(255, idx))]

    const x = i % width
    const y = Math.floor(i / width)

    // Only emit a new color entry when color actually changes (batching)
    const colorKey = colorMode ? `${r},${g},${b}` : ''
    const emitColor = colorMode ? (colorKey !== prevColor) : false
    if (colorMode) prevColor = colorKey

    blocks.push({ char, r, g, b, x, y, ...(emitColor || !colorMode ? {} : {}) })
  }

  self.postMessage({ blocks, width, height })
}
