# Phase 6 설계 — Bubble 등장 + 물리

## 목표 요약

Large Bubble 1개를 화면 상단에 등장시키고 물리 시뮬레이션을 구현한다.
Wire·Bubble 충돌 및 분열은 Phase 7에서 처리한다.

---

## Bubble 물리 원칙

| 항목 | 규칙 |
|------|------|
| 중력 | 매 프레임 vy에 GRAVITY를 더함 (vy 증가 = 아래로 가속) |
| 바닥·Block 윗면 반사 | `vy = -bounceVy` (고정값) → **항상 동일한 높이**로 올라감 |
| 좌/우 벽·Block 측면 반사 | `vx = -vx` |
| 천장 반사 | `vy = Math.abs(vy)` (아래 방향 전환) |
| Block 위 이동 | Block 윗면에서 튕긴 뒤 vx에 의해 가장자리를 넘어 자연스럽게 낙하 |

바닥 반사에 `vy = -bounceVy`를 사용하는 이유:
실제 중력 시뮬레이션에서 `vy = -vy`를 쓰면 가속 누적으로 높이가 달라진다.
고정값을 대입하면 에너지를 항상 초기화하므로 동일 높이가 보장된다.

---

## 타입 및 상수

### constants.ts 추가 항목

```ts
export const GRAVITY = 0.3

export type BubbleSize = 'large' | 'medium' | 'small'

export interface BubbleSizeConfig {
  radius: number    // 반지름 (px)
  speed: number     // 수평 속도 (px/frame, 양수)
  bounceVy: number  // 바닥·Block 반사 시 고정 상향 속도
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
  vx: number   // 음수=왼쪽, 양수=오른쪽
  vy: number   // 음수=위, 양수=아래
  size: BubbleSize
}
```

### 초기 Bubble (Mission 1)

```ts
const cfg = BUBBLE_CONFIG.large
const initialBubble: Bubble = {
  x:    CANVAS_WIDTH / 2,
  y:    CEILING + cfg.radius + 5,
  vx:   cfg.speed,   // 오른쪽 방향 시작
  vy:   0,
  size: 'large',
}
```

---

## 물리 업데이트 순서 (매 프레임, 버블 1개 기준)

```
1. vy += GRAVITY              // 중력 적용
2. x  += vx                  // 수평 이동
3. y  += vy                  // 수직 이동
4. 천장 충돌 해소
5. 바닥 충돌 해소
6. 좌벽 충돌 해소
7. 우벽 충돌 해소
8. Block 충돌 해소 (각 Block 순회)
```

---

## 충돌 해소 알고리즘

### 화면 경계

```ts
// 천장
if (y - r <= CEILING)               { y = CEILING + r;              vy =  Math.abs(vy) }
// 바닥
if (y + r >= CANVAS_HEIGHT - FLOOR) { y = CANVAS_HEIGHT-FLOOR - r;  vy = -bounceVy     }
// 좌벽
if (x - r <= WALL)                  { x = WALL + r;                 vx =  Math.abs(vx) }
// 우벽
if (x + r >= CANVAS_WIDTH - WALL)   { x = CANVAS_WIDTH-WALL - r;   vx = -Math.abs(vx) }
```

### Block 충돌 (AABB + 최소 침투 방향)

Bubble(원)과 Block(직사각형)이 겹칠 때, 침투 깊이가 가장 작은 면을 기준으로 밀어낸다.

```
겹침 여부:
  x + r > block.x  AND  x - r < block.x + block.w
  y + r > block.y  AND  y - r < block.y + block.h

침투 깊이 계산:
  fromTop    = (y + r) - block.y              // 위에서 진입
  fromBottom = (block.y + block.h) - (y - r)  // 아래에서 진입
  fromLeft   = (x + r) - block.x              // 왼쪽에서 진입
  fromRight  = (block.x + block.w) - (x - r)  // 오른쪽에서 진입

최소 침투 방향으로 해소:
  fromTop    최소 → y = block.y - r,             vy = -bounceVy     (윗면 바운스)
  fromBottom 최소 → y = block.y + block.h + r,   vy = Math.abs(vy)  (아랫면 반사)
  fromLeft   최소 → x = block.x - r,             vx = -Math.abs(vx) (왼쪽면 반사)
  fromRight  최소 → x = block.x + block.w + r,   vx =  Math.abs(vx) (오른쪽면 반사)
```

---

## 드로잉 순서 (매 프레임)

```
1. 배경
2. 천장·바닥·좌벽·우벽
3. Block
4. Bubble  ← 신규 (원 + 테두리)
5. Wire
6. 플레이어
```

Bubble 렌더링:
```ts
ctx.beginPath()
ctx.arc(b.x, b.y, cfg.radius, 0, Math.PI * 2)
ctx.fillStyle = cfg.color
ctx.fill()
ctx.strokeStyle = '#ffffff'
ctx.lineWidth = 2
ctx.stroke()
```

---

## 파일 변경 목록

```
src/
├── game/
│   └── constants.ts      # GRAVITY, BubbleSize, BubbleSizeConfig, BUBBLE_CONFIG, Bubble 타입 추가
└── screens/
    └── GameScreen.tsx    # bubbles ref, 물리 업데이트, 충돌 해소, Bubble 렌더링 추가
```

새로 생성하는 파일 없음. 그 외 파일 변경 없음.

---

## 완료 조건

- [ ] 게임 시작 시 빨간 원(Large Bubble)이 화면 상단 중앙에 등장한다
- [ ] Bubble이 아래로 떨어진다 (중력)
- [ ] 바닥에서 튕기며 항상 같은 높이까지 올라간다
- [ ] 좌우 벽에 닿으면 방향이 반전된다
- [ ] Block 윗면에서 튕긴다
- [ ] Block 측면에 닿으면 수평 방향이 반전된다
- [ ] 기존 플레이어 이동·Wire·HUD·Block 렌더링이 그대로 유지된다
