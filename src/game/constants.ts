export const CANVAS_WIDTH = 800
export const CANVAS_HEIGHT = 560

export const WALL = 16
export const FLOOR = 16
export const CEILING = 16

export const PLAYER_WIDTH = 32
export const PLAYER_HEIGHT = 32

export const PLAYER_INITIAL_X = CANVAS_WIDTH / 2
export const PLAYER_INITIAL_Y = CANVAS_HEIGHT - FLOOR - PLAYER_HEIGHT / 2

export const PLAYER_SPEED = 4

export const WIRE_SPEED = 10
export const INVINCIBLE_FRAMES = 120

export type Block = { x: number; y: number; w: number; h: number }

export const MISSION1_BLOCKS: Block[] = [
  { x: 96,  y: 260, w: 160, h: 20 },
  { x: 544, y: 260, w: 160, h: 20 },
]

export const GRAVITY = 0.3

export type BubbleSize = 'large' | 'medium' | 'small'

export interface BubbleSizeConfig {
  radius: number
  speed: number
  bounceVy: number
  color: string
}

export const BUBBLE_CONFIG: Record<BubbleSize, BubbleSizeConfig> = {
  large:  { radius: 30, speed: 2, bounceVy: 15, color: '#f44336' },
  medium: { radius: 20, speed: 3, bounceVy: 11, color: '#ff9800' },
  small:  { radius: 12, speed: 4, bounceVy:  8, color: '#ffeb3b' },
}

export type Bubble = {
  x: number
  y: number
  vx: number
  vy: number
  size: BubbleSize
}

export const COLOR_BG = '#1a1a2e'
export const COLOR_WALL = '#4a90d9'
export const COLOR_PLAYER = '#00e676'
export const COLOR_WIRE = '#ffffff'
export const COLOR_BLOCK = '#e0a030'
