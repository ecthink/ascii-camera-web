export type CharSet = 'standard' | 'simple' | 'blocks' | 'matrix' | 'dense'

export interface Settings {
  charSet: CharSet
  fontSize: number
  contrast: number
  brightness: number
  colorMode: boolean
  invert: boolean
  mirror: boolean
}

export interface Snapshot {
  id: string
  dataUrl: string
  timestamp: number
}

export interface Stats {
  fps: number
  renderTime: number
}

export const CHAR_SETS: Record<CharSet, string> = {
  standard: " `.-':_,^=;><+!rc*/z?sLTv)J7(|Fi{C}fI31tlu[neoZ5Yxjya]2ESwqkP6h9d4VpOGbUAKXHm8RD#$Bg0MNWQ%&@",
  simple:   ' .:-=+*#%@',
  blocks:   ' ░▒▓█',
  matrix:   ' .:│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀',
  dense:    ' !\"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ',
}

export const DEFAULT_SETTINGS: Settings = {
  charSet: 'standard',
  fontSize: 10,
  contrast: 1.2,
  brightness: 0,
  colorMode: false,
  invert: false,
  mirror: true,
}
