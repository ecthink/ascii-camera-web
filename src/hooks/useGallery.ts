import { useState, useEffect, useCallback } from 'react'
import type { Snapshot } from '../types'

const SESSION_KEY = 'ascii-cam-gallery'

function loadFromSession(): Snapshot[] {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function useGallery() {
  const [snapshots, setSnapshots] = useState<Snapshot[]>(loadFromSession)

  // Persist to sessionStorage whenever snapshots change
  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(snapshots))
    } catch {
      // sessionStorage full — remove oldest
      if (snapshots.length > 1) {
        setSnapshots(prev => prev.slice(0, -1))
      }
    }
  }, [snapshots])

  const addSnapshot = useCallback((dataUrl: string) => {
    const snap: Snapshot = {
      id: crypto.randomUUID(),
      dataUrl,
      timestamp: Date.now(),
    }
    setSnapshots(prev => [snap, ...prev])
  }, [])

  const removeSnapshot = useCallback((id: string) => {
    setSnapshots(prev => prev.filter(s => s.id !== id))
  }, [])

  const downloadSnapshot = useCallback((snap: Snapshot) => {
    const a = document.createElement('a')
    a.href = snap.dataUrl
    a.download = `ascii-cam-${new Date(snap.timestamp).toISOString().slice(0, 19).replace(/:/g, '-')}.png`
    a.click()
  }, [])

  return { snapshots, addSnapshot, removeSnapshot, downloadSnapshot }
}
