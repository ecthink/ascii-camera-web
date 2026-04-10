import { useRef, useEffect, useState } from 'react'
import { useAsciiRenderer } from '../hooks/useAsciiRenderer'
import type { Settings, Stats } from '../types'

interface Props {
  videoRef: React.RefObject<HTMLVideoElement | null>
  settings: Settings
  onStats?: (s: Stats) => void
  onSnapshot?: (dataUrl: string) => void
  snapshotTrigger?: number
}

export function AsciiCanvas({ videoRef, settings, onStats, onSnapshot, snapshotTrigger }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight })

  // Ref passed into the renderer — set when a snapshot is requested,
  // cleared by the renderer after it captures at end of a completed frame
  const snapshotCallbackRef = useRef<((dataUrl: string) => void) | null>(null)

  // Keep onSnapshot in a ref so the trigger effect doesn't need it as a dependency
  const onSnapshotRef = useRef(onSnapshot)
  useEffect(() => { onSnapshotRef.current = onSnapshot }, [onSnapshot])

  // Track container size
  useEffect(() => {
    const obs = new ResizeObserver(entries => {
      const e = entries[0]
      setSize({ width: e.contentRect.width, height: e.contentRect.height })
    })
    if (containerRef.current) obs.observe(containerRef.current)
    return () => obs.disconnect()
  }, [])

  // Schedule a snapshot on the next completed frame — only depends on snapshotTrigger
  useEffect(() => {
    if (!snapshotTrigger) return
    snapshotCallbackRef.current = (dataUrl: string) => {
      onSnapshotRef.current?.(dataUrl)
    }
  }, [snapshotTrigger])

  useAsciiRenderer(canvasRef, videoRef, settings, onStats, undefined, snapshotCallbackRef)

  return (
    <div ref={containerRef} className="absolute inset-0 flex items-center justify-center bg-black">
      <canvas
        ref={canvasRef}
        width={size.width}
        height={size.height}
        className="block"
      />
    </div>
  )
}
