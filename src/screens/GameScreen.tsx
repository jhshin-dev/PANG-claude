import { useEffect, useRef, useState } from 'react'
import HUD from '../components/HUD'
import {
  CANVAS_WIDTH, CANVAS_HEIGHT,
  WALL, FLOOR, CEILING,
  PLAYER_WIDTH, PLAYER_HEIGHT,
  PLAYER_INITIAL_X, PLAYER_INITIAL_Y,
  PLAYER_SPEED, WIRE_SPEED,
  GRAVITY, BUBBLE_CONFIG,
  INVINCIBLE_FRAMES,
  MISSION1_BLOCKS,
  COLOR_BG, COLOR_WALL, COLOR_PLAYER, COLOR_WIRE, COLOR_BLOCK,
  type Bubble, type BubbleSize,
} from '../game/constants'

interface GameScreenProps {
  onBackToMain: () => void
}

type Wire = { x: number; y: number } | null
type GameState = 'playing' | 'gameover' | 'clear'

const PLAYER_MIN_X = WALL + PLAYER_WIDTH / 2
const PLAYER_MAX_X = CANVAS_WIDTH - WALL - PLAYER_WIDTH / 2
const PLAYER_TOP_Y = PLAYER_INITIAL_Y - PLAYER_HEIGHT / 2

function splitBubble(b: Bubble): Bubble[] {
  if (b.size === 'small') return []
  const nextSize: BubbleSize = b.size === 'large' ? 'medium' : 'small'
  const cfg = BUBBLE_CONFIG[nextSize]
  return [
    { x: b.x, y: b.y, vx: -cfg.speed, vy: -cfg.bounceVy, size: nextSize },
    { x: b.x, y: b.y, vx:  cfg.speed, vy: -cfg.bounceVy, size: nextSize },
  ]
}

function makeInitialBubbles(): Bubble[] {
  const cfg = BUBBLE_CONFIG.large
  return [{
    x: CANVAS_WIDTH / 2,
    y: CEILING + cfg.radius + 5,
    vx: cfg.speed,
    vy: 0,
    size: 'large',
  }]
}

function updateBubble(b: Bubble): Bubble {
  const { radius, bounceVy } = BUBBLE_CONFIG[b.size]
  let { x, y, vx, vy } = b

  vy += GRAVITY
  x  += vx
  y  += vy

  if (y - radius <= CEILING)               { y = CEILING + radius;               vy = Math.abs(vy)  }
  if (y + radius >= CANVAS_HEIGHT - FLOOR) { y = CANVAS_HEIGHT - FLOOR - radius; vy = -bounceVy     }
  if (x - radius <= WALL)                  { x = WALL + radius;                  vx = Math.abs(vx)  }
  if (x + radius >= CANVAS_WIDTH - WALL)   { x = CANVAS_WIDTH - WALL - radius;  vx = -Math.abs(vx) }

  for (const block of MISSION1_BLOCKS) {
    const overlapX = x + radius > block.x && x - radius < block.x + block.w
    const overlapY = y + radius > block.y && y - radius < block.y + block.h
    if (!overlapX || !overlapY) continue

    const fromTop    = (y + radius) - block.y
    const fromBottom = (block.y + block.h) - (y - radius)
    const fromLeft   = (x + radius) - block.x
    const fromRight  = (block.x + block.w) - (x - radius)
    const min = Math.min(fromTop, fromBottom, fromLeft, fromRight)

    if (min === fromTop)         { y = block.y - radius;             vy = -bounceVy     }
    else if (min === fromBottom) { y = block.y + block.h + radius;   vy = Math.abs(vy)  }
    else if (min === fromLeft)   { x = block.x - radius;             vx = -Math.abs(vx) }
    else                         { x = block.x + block.w + radius;   vx = Math.abs(vx)  }
  }

  return { ...b, x, y, vx, vy }
}

export default function GameScreen({ onBackToMain }: GameScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const gameStateRef = useRef<GameState>('playing')
  const [gameStateDisplay, setGameStateDisplay] = useState<GameState>('playing')

  const livesRef  = useRef(3)
  const [livesDisplay, setLivesDisplay] = useState(3)

  const playerX    = useRef(PLAYER_INITIAL_X)
  const wire       = useRef<Wire>(null)
  const keys       = useRef<Set<string>>(new Set())
  const bubbles    = useRef<Bubble[]>(makeInitialBubbles())
  const invincible = useRef(0)

  const onBackToMainRef = useRef(onBackToMain)
  onBackToMainRef.current = onBackToMain

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameStateRef.current !== 'playing') {
        if (e.key === 'Enter') onBackToMainRef.current()
        return
      }
      if (['ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault()
      if (e.key === ' ' && wire.current === null) {
        wire.current = { x: playerX.current, y: PLAYER_TOP_Y }
      }
      keys.current.add(e.key)
    }
    const handleKeyUp = (e: KeyboardEvent) => keys.current.delete(e.key)

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId: number

    const loop = () => {
      if (gameStateRef.current !== 'playing') return

      // 플레이어 이동
      const movingLeft  = keys.current.has('ArrowLeft')
      const movingRight = keys.current.has('ArrowRight')
      if (movingLeft)  playerX.current = Math.max(PLAYER_MIN_X, playerX.current - PLAYER_SPEED)
      if (movingRight) playerX.current = Math.min(PLAYER_MAX_X, playerX.current + PLAYER_SPEED)

      // 플레이어-Block 측면 충돌
      const pLeft   = playerX.current - PLAYER_WIDTH / 2
      const pRight  = playerX.current + PLAYER_WIDTH / 2
      const pTop    = PLAYER_INITIAL_Y - PLAYER_HEIGHT / 2
      const pBottom = PLAYER_INITIAL_Y + PLAYER_HEIGHT / 2
      for (const block of MISSION1_BLOCKS) {
        if (pRight > block.x && pLeft < block.x + block.w &&
            pBottom > block.y && pTop < block.y + block.h) {
          if (movingRight) playerX.current = block.x - PLAYER_WIDTH / 2
          else if (movingLeft) playerX.current = block.x + block.w + PLAYER_WIDTH / 2
        }
      }

      // Wire 이동 및 소멸
      if (wire.current !== null) {
        wire.current.y -= WIRE_SPEED
        if (wire.current.y <= CEILING) {
          wire.current = null
        } else {
          for (const block of MISSION1_BLOCKS) {
            if (wire.current !== null &&
                wire.current.x >= block.x &&
                wire.current.x <= block.x + block.w &&
                wire.current.y <= block.y + block.h) {
              wire.current = null
              break
            }
          }
        }
      }

      // Bubble 물리 업데이트
      bubbles.current = bubbles.current.map(updateBubble)

      // Wire-Bubble 충돌
      if (wire.current !== null) {
        const wx = wire.current.x
        const wy = wire.current.y
        let hitIndex = -1
        for (let i = 0; i < bubbles.current.length; i++) {
          const b = bubbles.current[i]
          if (Math.hypot(wx - b.x, wy - b.y) <= BUBBLE_CONFIG[b.size].radius) {
            hitIndex = i
            break
          }
        }
        if (hitIndex !== -1) {
          const hit = bubbles.current[hitIndex]
          bubbles.current = [
            ...bubbles.current.slice(0, hitIndex),
            ...bubbles.current.slice(hitIndex + 1),
            ...splitBubble(hit),
          ]
          wire.current = null
        }
      }

      // 클리어 체크
      if (bubbles.current.length === 0) {
        gameStateRef.current = 'clear'
        setGameStateDisplay('clear')
        return
      }

      // 플레이어-Bubble 충돌
      if (invincible.current > 0) {
        invincible.current -= 1
      } else {
        const pl = playerX.current - PLAYER_WIDTH / 2
        const pr = playerX.current + PLAYER_WIDTH / 2
        const pt = PLAYER_INITIAL_Y - PLAYER_HEIGHT / 2
        const pb = PLAYER_INITIAL_Y + PLAYER_HEIGHT / 2
        for (const b of bubbles.current) {
          const r  = BUBBLE_CONFIG[b.size].radius
          const cx = Math.max(pl, Math.min(b.x, pr))
          const cy = Math.max(pt, Math.min(b.y, pb))
          if (Math.hypot(b.x - cx, b.y - cy) <= r) {
            livesRef.current -= 1
            setLivesDisplay(livesRef.current)
            playerX.current    = PLAYER_INITIAL_X
            wire.current       = null
            invincible.current = INVINCIBLE_FRAMES
            break
          }
        }
      }

      // 게임 오버 체크
      if (livesRef.current <= 0) {
        gameStateRef.current = 'gameover'
        setGameStateDisplay('gameover')
        return
      }

      // 드로잉
      ctx.fillStyle = COLOR_BG
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

      ctx.fillStyle = COLOR_WALL
      ctx.fillRect(0, 0, CANVAS_WIDTH, CEILING)
      ctx.fillRect(0, CANVAS_HEIGHT - FLOOR, CANVAS_WIDTH, FLOOR)
      ctx.fillRect(0, 0, WALL, CANVAS_HEIGHT)
      ctx.fillRect(CANVAS_WIDTH - WALL, 0, WALL, CANVAS_HEIGHT)

      ctx.fillStyle = COLOR_BLOCK
      for (const block of MISSION1_BLOCKS) {
        ctx.fillRect(block.x, block.y, block.w, block.h)
      }

      for (const b of bubbles.current) {
        const cfg = BUBBLE_CONFIG[b.size]
        ctx.beginPath()
        ctx.arc(b.x, b.y, cfg.radius, 0, Math.PI * 2)
        ctx.fillStyle = cfg.color
        ctx.fill()
        ctx.strokeStyle = '#ffffff'
        ctx.lineWidth = 2
        ctx.stroke()
      }

      if (wire.current !== null) {
        ctx.strokeStyle = COLOR_WIRE
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.moveTo(wire.current.x, PLAYER_TOP_Y)
        ctx.lineTo(wire.current.x, wire.current.y)
        ctx.stroke()
      }

      const showPlayer = invincible.current === 0 || Math.floor(invincible.current / 4) % 2 === 0
      if (showPlayer) {
        ctx.fillStyle = COLOR_PLAYER
        ctx.fillRect(
          playerX.current - PLAYER_WIDTH / 2,
          PLAYER_INITIAL_Y - PLAYER_HEIGHT / 2,
          PLAYER_WIDTH,
          PLAYER_HEIGHT,
        )
      }

      rafId = requestAnimationFrame(loop)
    }

    rafId = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafId)
  }, [])

  const isOver  = gameStateDisplay === 'gameover'
  const isClear = gameStateDisplay === 'clear'

  return (
    <div
      style={{
        backgroundColor: '#000000',
        width: '100vw',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <HUD lives={livesDisplay} />

      <div style={{ position: 'relative' }}>
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          style={{ border: '2px solid #4a90d9', display: 'block' }}
        />

        {(isOver || isClear) && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: 'rgba(0,0,0,0.7)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '32px',
            }}
          >
            <h2
              style={{
                color: isClear ? '#00e676' : '#f44336',
                fontSize: '56px',
                letterSpacing: '8px',
                margin: 0,
              }}
            >
              {isClear ? 'CLEAR!' : 'GAME OVER'}
            </h2>
            <button
              onClick={onBackToMain}
              style={{
                backgroundColor: '#222222',
                color: '#ffffff',
                border: '1px solid #555555',
                padding: '12px 40px',
                fontSize: '18px',
                letterSpacing: '2px',
                cursor: 'pointer',
              }}
            >
              메인으로 돌아가기
            </button>
            <p style={{ color: '#888888', fontSize: '14px', margin: 0 }}>
              Enter 키로도 돌아갈 수 있습니다
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
