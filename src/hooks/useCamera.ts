import { useState, useRef, useCallback, useEffect } from 'react'

export type FacingMode = 'user' | 'environment'

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [facingMode, setFacingMode] = useState<FacingMode>('user')
  const [hasMultipleCameras, setHasMultipleCameras] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isReady, setIsReady] = useState(false)

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach(t => t.stop())
    streamRef.current = null
    setIsReady(false)
  }, [])

  const startCamera = useCallback(async (mode: FacingMode) => {
    stopStream()
    setError(null)
    setIsReady(false)

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: mode,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      })

      streamRef.current = stream

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play()
          setIsReady(true)
        }
      }
    } catch (err) {
      setError('Camera access denied. Please allow camera permission.')
      console.error(err)
    }
  }, [stopStream])

  const flipCamera = useCallback(() => {
    const next: FacingMode = facingMode === 'user' ? 'environment' : 'user'
    setFacingMode(next)
    startCamera(next)
  }, [facingMode, startCamera])

  // Check if device has multiple cameras
  useEffect(() => {
    navigator.mediaDevices.enumerateDevices().then(devices => {
      const cams = devices.filter(d => d.kind === 'videoinput')
      setHasMultipleCameras(cams.length > 1)
    }).catch(() => {})
  }, [])

  // Start on mount
  useEffect(() => {
    startCamera(facingMode)
    return stopStream
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return {
    videoRef,
    facingMode,
    hasMultipleCameras,
    error,
    isReady,
    flipCamera,
  }
}
