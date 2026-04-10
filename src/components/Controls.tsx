import type { Stats } from '../types'

interface Props {
  onSnapshot: () => void
  onFlip?: () => void
  onToggleSettings: () => void
  onToggleGallery: () => void
  showFlip: boolean
  stats?: Stats
  snapshotCount: number
}

export function Controls({
  onSnapshot,
  onFlip,
  onToggleSettings,
  onToggleGallery,
  showFlip,
  stats,
  snapshotCount,
}: Props) {
  return (
    <div className="absolute bottom-0 left-0 right-0 z-10 flex items-center justify-between px-4 py-3 bg-gradient-to-t from-black/80 to-transparent">
      {/* Left: FPS */}
      <div className="text-xs font-mono text-green-400/60 w-20">
        {stats ? `${Math.round(stats.fps)}fps` : ''}
      </div>

      {/* Center: main actions */}
      <div className="flex items-center gap-4">
        {/* Gallery */}
        <button
          onClick={onToggleGallery}
          className="relative flex flex-col items-center gap-0.5 text-gray-400 hover:text-white transition-colors"
          title="Gallery"
        >
          <span className="text-xl">▤</span>
          {snapshotCount > 0 && (
            <span className="absolute -top-1 -right-2 bg-green-500 text-black text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
              {snapshotCount > 9 ? '9+' : snapshotCount}
            </span>
          )}
        </button>

        {/* Shutter */}
        <button
          onClick={onSnapshot}
          className="w-14 h-14 rounded-full border-2 border-white flex items-center justify-center hover:bg-white/10 active:scale-95 transition-all"
          title="Take snapshot"
        >
          <span className="w-10 h-10 rounded-full bg-white/90 block" />
        </button>

        {/* Flip camera */}
        {showFlip && (
          <button
            onClick={onFlip}
            className="flex flex-col items-center gap-0.5 text-gray-400 hover:text-white transition-colors"
            title="Flip camera"
          >
            <span className="text-xl">⇄</span>
          </button>
        )}
        {!showFlip && <div className="w-8" />}
      </div>

      {/* Right: Settings */}
      <div className="flex justify-end w-20">
        <button
          onClick={onToggleSettings}
          className="text-gray-400 hover:text-white transition-colors text-xl"
          title="Settings"
        >
          ⚙
        </button>
      </div>
    </div>
  )
}
