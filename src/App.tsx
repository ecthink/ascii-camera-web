import { useState } from 'react'
import { DEFAULT_SETTINGS } from './types'
import type { Settings, Stats } from './types'
import { useCamera } from './hooks/useCamera'
import { useGallery } from './hooks/useGallery'
import { AsciiCanvas } from './components/AsciiCanvas'
import { Controls } from './components/Controls'
import { SettingsPanel } from './components/SettingsPanel'
import { Gallery } from './components/Gallery'

export default function App() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const [showSettings, setShowSettings] = useState(false)
  const [showGallery, setShowGallery] = useState(false)
  const [stats, setStats] = useState<Stats>()
  const [snapshotTrigger, setSnapshotTrigger] = useState(0)

  const { videoRef, hasMultipleCameras, error, flipCamera } = useCamera()
  const { snapshots, addSnapshot, removeSnapshot, downloadSnapshot } = useGallery()

  const updateSettings = (patch: Partial<Settings>) => {
    setSettings(prev => ({ ...prev, ...patch }))
  }

  const handleSnapshot = () => {
    setSnapshotTrigger(t => t + 1)
  }

  if (error) {
    return (
      <div className="w-full h-dvh bg-black flex items-center justify-center">
        <div className="text-center font-mono">
          <div className="text-4xl mb-4">[ ! ]</div>
          <p className="text-red-400 text-sm">{error}</p>
          <p className="text-gray-600 text-xs mt-2">Check browser permissions and reload</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full h-dvh bg-black overflow-hidden">
      {/* Hidden video element */}
      <video
        ref={videoRef}
        className="hidden"
        playsInline
        muted
        autoPlay
      />

      {/* ASCII canvas */}
      <AsciiCanvas
        videoRef={videoRef}
        settings={settings}
        onStats={setStats}
        onSnapshot={addSnapshot}
        snapshotTrigger={snapshotTrigger}
      />

      {/* Controls bar */}
      {!showGallery && (
        <Controls
          onSnapshot={handleSnapshot}
          onFlip={flipCamera}
          onToggleSettings={() => setShowSettings(s => !s)}
          onToggleGallery={() => setShowGallery(true)}
          showFlip={hasMultipleCameras}
          stats={stats}
          snapshotCount={snapshots.length}
        />
      )}

      {/* Settings panel */}
      {showSettings && !showGallery && (
        <SettingsPanel
          settings={settings}
          onChange={updateSettings}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* Gallery overlay */}
      {showGallery && (
        <Gallery
          snapshots={snapshots}
          onClose={() => setShowGallery(false)}
          onDownload={downloadSnapshot}
          onDelete={removeSnapshot}
        />
      )}
    </div>
  )
}
