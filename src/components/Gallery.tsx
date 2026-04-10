import type { Snapshot } from '../types'

interface Props {
  snapshots: Snapshot[]
  onClose: () => void
  onDownload: (snap: Snapshot) => void
  onDelete: (id: string) => void
}

export function Gallery({ snapshots, onClose, onDownload, onDelete }: Props) {
  return (
    <div className="absolute inset-0 z-30 bg-black flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 shrink-0">
        <span className="text-white font-mono text-sm tracking-widest uppercase">
          Gallery <span className="text-green-400">({snapshots.length})</span>
        </span>
        <button onClick={onClose} className="text-gray-400 hover:text-white text-xl leading-none">×</button>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        {snapshots.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-600 font-mono text-sm">
            <span className="text-4xl mb-3">[ ]</span>
            <span>No snapshots yet</span>
            <span className="text-xs mt-1">Press the shutter button to capture</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {snapshots.map(snap => (
              <div key={snap.id} className="relative group rounded overflow-hidden border border-white/10">
                <img
                  src={snap.dataUrl}
                  alt={`Snapshot ${new Date(snap.timestamp).toLocaleTimeString()}`}
                  className="w-full aspect-video object-cover block"
                />
                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <button
                    onClick={() => onDownload(snap)}
                    className="bg-green-500/20 border border-green-500/40 text-green-400 text-xs font-mono px-3 py-1.5 rounded hover:bg-green-500/30 transition-colors"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => onDelete(snap.id)}
                    className="bg-red-500/20 border border-red-500/40 text-red-400 text-xs font-mono px-3 py-1.5 rounded hover:bg-red-500/30 transition-colors"
                  >
                    Del
                  </button>
                </div>
                {/* Timestamp */}
                <div className="absolute bottom-0 left-0 right-0 text-[10px] font-mono text-white/50 bg-black/60 px-1.5 py-0.5">
                  {new Date(snap.timestamp).toLocaleTimeString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
