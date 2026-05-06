# Phase 5 설계 — Block 배치 + 충돌

## 목표 요약

Mission 1 Block 2개를 화면에 배치한다.
플레이어 측면 충돌과 Wire 상단 충돌 판정을 구현한다.

---

## Block 레이아웃 (Mission 1)

```
╠════════════════════════════════════════════════╣  ← 천장 (y=16)
║                                                ║
║                                                ║
║    ████████████████    ████████████████        ║  ← Block (y=260)
║                                                ║
║                                                ║
║                    [P]                         ║  ← 플레이어 (y=512~544)
╚════════════════════════════════════════════════╝  ← 바닥 (y=544)
```

- Block은 화면 좌우에 대칭 배치된 공중 플랫폼
- 플레이어(y: 512~544)와 Block(y: 260~280)은 Y 범위가 겹치지 않음
  → Mission 1에서 플레이어는 Block 아래를 자유롭게 이동
- 플레이어 측면 충돌 코드는 구현하며, Block이 플레이어 Y 레벨에 있는 레이아웃에서 자동 동작

---

## Block 타입 및 상수

```ts
// src/game/constants.ts 추가

export type Block = { x: number; y: number; w: number; h: number }

export const MISSION1_BLOCKS: Block[] = [
  { x: 96,  y: 260, w: 160, h: 20 },   // 좌측 Block
  { x: 544, y: 260, w: 160, h: 20 },   // 우측 Block
]

export const COLOR_BLOCK = '#e0a030'
```

---

## 충돌 판정

### Wire → Block (상단 충돌)

Wire가 Block의 하단면(block.y + block.h)에 도달하면 소멸한다.

```
조건:
  wire.x >= block.x  AND  wire.x <= block.x + block.w   ← X 범위 내
  wire.y <= block.y + block.h                            ← 하단면 도달
→ wire.current = null
```

블록 순서대로 순회하여 하나라도 조건을 만족하면 즉시 소멸.

**테스트 방법:** 플레이어를 Block 아래 X 범위 안으로 이동 후 `Space` 발사.
좌측 Block X 범위: 96~256 / 우측 Block X 범위: 544~704.

### Player → Block (측면 충돌)

이동 후 AABB 겹침을 검사하고, 겹치면 플레이어를 Block 바깥으로 밀어낸다.

```
겹침 조건 (두 rect가 겹치는지):
  playerLeft  < block.x + block.w
  playerRight > block.x
  playerTop   < block.y + block.h
  playerBottom > block.y

겹침 해소:
  이동 방향이 오른쪽 → playerX = block.x - PLAYER_WIDTH / 2
  이동 방향이 왼쪽  → playerX = block.x + block.w + PLAYER_WIDTH / 2
```

Mission 1에서 Block Y(260~280)와 Player Y(512~544)는 겹치지 않으므로
이 조건은 자연스럽게 false가 되어 충돌이 발생하지 않는다.

---

## 드로잉 순서 (매 프레임)

```
1. 배경
2. 천장·바닥·좌벽·우벽
3. Block  (MISSION1_BLOCKS 순회)
4. Wire   (존재할 때만)
5. 플레이어
```

---

## 파일 변경 목록

```
src/
├── game/
│   └── constants.ts      # Block 타입, MISSION1_BLOCKS, COLOR_BLOCK 추가
└── screens/
    └── GameScreen.tsx    # Block 드로잉, Wire-Block 충돌, Player-Block 충돌 추가
```

새로 생성하는 파일 없음. 그 외 파일 변경 없음.

---

## 완료 조건

- [ ] 화면 좌우에 주황색 Block 2개가 보인다
- [ ] 플레이어를 좌측 Block 아래(x: 96~256)로 이동 후 `Space`를 누르면 Wire가 Block에 막혀 사라진다
- [ ] 우측 Block(x: 544~704)에서도 동일하게 동작한다
- [ ] Block 범위 밖(중앙 등)에서 발사한 Wire는 천장까지 도달한다
- [ ] 기존 플레이어 이동·Wire 발사·HUD 렌더링이 그대로 유지된다
