import type { Settings, CharSet } from '../types'
import { CHAR_SETS } from '../types'

interface Props {
  settings: Settings
  onChange: (s: Partial<Settings>) => void
  onClose: () => void
}

function Slider({ label, value, min, max, step, onChange }: {
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (v: number) => void
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between text-xs text-gray-400">
        <span>{label}</span>
        <span>{value.toFixed(step < 1 ? 1 : 0)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        className="w-full accent-green-400 h-1 cursor-pointer"
      />
    </div>
  )
}

function Toggle({ label, value, onChange }: {
  label: string
  value: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <button
      onClick={() => onChange(!value)}
      className={`flex items-center justify-between w-full px-3 py-2 rounded text-sm transition-colors ${
        value ? 'bg-green-500/20 text-green-400 border border-green-500/40' : 'bg-white/5 text-gray-400 border border-white/10'
      }`}
    >
      <span>{label}</span>
      <span className={`text-xs font-mono ${value ? 'text-green-400' : 'text-gray-600'}`}>
        {value ? 'ON' : 'OFF'}
      </span>
    </button>
  )
}

export function SettingsPanel({ settings, onChange, onClose }: Props) {
  return (
    <div className="absolute top-0 right-0 h-full w-72 bg-black/90 backdrop-blur border-l border-white/10 flex flex-col z-20 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <span className="text-white font-mono text-sm tracking-widest uppercase">Settings</span>
        <button onClick={onClose} className="text-gray-400 hover:text-white text-xl leading-none">×</button>
      </div>

      <div className="flex flex-col gap-5 p-4">
        {/* Character Set */}
        <div className="flex flex-col gap-2">
          <span className="text-xs text-gray-400 uppercase tracking-wider">Character Set</span>
          <div className="grid grid-cols-2 gap-1">
            {(Object.keys(CHAR_SETS) as CharSet[]).map(key => (
              <button
                key={key}
                onClick={() => onChange({ charSet: key })}
                className={`px-2 py-1.5 rounded text-xs font-mono transition-colors ${
                  settings.charSet === key
                    ? 'bg-green-500/20 text-green-400 border border-green-500/40'
                    : 'bg-white/5 text-gray-400 border border-white/10 hover:border-white/20'
                }`}
              >
                {key}
              </button>
            ))}
          </div>
        </div>

        {/* Font Size */}
        <Slider label="Font Size" value={settings.fontSize} min={6} max={20} step={1}
          onChange={v => onChange({ fontSize: v })} />

        {/* Contrast */}
        <Slider label="Contrast" value={settings.contrast} min={0.5} max={3} step={0.1}
          onChange={v => onChange({ contrast: v })} />

        {/* Brightness */}
        <Slider label="Brightness" value={settings.brightness} min={-80} max={80} step={1}
          onChange={v => onChange({ brightness: v })} />

        {/* Toggles */}
        <div className="flex flex-col gap-2">
          <span className="text-xs text-gray-400 uppercase tracking-wider">Options</span>
          <Toggle label="Color Mode" value={settings.colorMode} onChange={v => onChange({ colorMode: v })} />
          <Toggle label="Invert" value={settings.invert} onChange={v => onChange({ invert: v })} />
          <Toggle label="Mirror" value={settings.mirror} onChange={v => onChange({ mirror: v })} />
        </div>
      </div>
    </div>
  )
}
