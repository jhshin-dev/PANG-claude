# Phase 4 설계 — Wire 발사

## 목표 요약

`Space` 키를 누르면 플레이어 위치에서 Wire를 수직 위로 발사한다.
Wire는 화면에 동시에 1개만 존재하며, 천장에 닿으면 소멸한다.
Block·Bubble 충돌은 이후 Phase에서 처리한다.

---

## Wire 동작 명세

### 발사

| 항목 | 내용 |
|------|------|
| 트리거 | `Space` keydown |
| 발사 위치 | 플레이어 x 중심, 플레이어 상단 (`playerY - PLAYER_HEIGHT / 2`) |
| 발사 방향 | 수직 위쪽 고정 |
| 중복 제한 | Wire가 이미 존재하면 발사 무시 |

### 이동

```ts
WIRE_SPEED = 10  // px / frame, 위쪽 방향
```

매 프레임마다 Wire의 y를 `WIRE_SPEED`만큼 감소시킨다.

### 소멸 조건 (Phase 4 범위)

| 조건 | 내용 |
|------|------|
| 천장 도달 | Wire 상단 y ≤ CEILING 이면 소멸 |

Block 충돌(Phase 5), Bubble 명중(Phase 7)은 이후 Phase에서 추가한다.

---

## Wire 상태 구조

Wire는 `null`(없음) 또는 위치 객체로 표현한다.

```ts
type Wire = { x: number; y: number } | null

const wire = useRef<Wire>(null)
```

- `wire.current === null` → 화면에 Wire 없음, Space 발사 가능
- `wire.current !== null` → Wire 비행 중, Space 무시

---

## Wire 렌더링

| 항목 | 내용 |
|------|------|
| 형태 | 세로 선분 (플레이어 상단 ~ wire.y 까지) |
| 색상 | `#ffffff` |
| 굵기 | 3px (`lineWidth = 3`) |

```
천장
 │
 │  ← wire.y (선 상단)
 │
 │
[P]  ← 플레이어 상단 (선 하단, 고정)
```

선의 하단은 항상 플레이어 상단에 고정되고, 상단(wire.y)만 매 프레임 위로 올라간다.

---

## 파일 변경 목록

```
src/
├── game/
│   └── constants.ts     # WIRE_SPEED, COLOR_WIRE 추가
└── screens/
    └── GameScreen.tsx   # Wire 상태·발사·이동·소멸·렌더링 추가
```

새로 생성하는 파일 없음. 그 외 파일 변경 없음.

---

## constants.ts 추가 항목

```ts
WIRE_SPEED  = 10
COLOR_WIRE  = '#ffffff'
```

---

## GameScreen 변경 명세

### 추가

| 항목 | 내용 |
|------|------|
| `wire` ref | `Wire` 타입, 초기값 `null` |
| Space keydown 처리 | `wire.current === null` 일 때만 Wire 생성 |
| 루프 내 Wire 이동 | `wire.current.y -= WIRE_SPEED` |
| 루프 내 천장 소멸 | `wire.current.y ≤ CEILING` 이면 `null` 로 초기화 |
| Wire 드로잉 | `wire.current !== null` 일 때 선분 렌더링 |

### 드로잉 순서 (매 프레임)

```
1. 배경
2. 천장·바닥·좌벽·우벽
3. Wire  (존재할 때만)
4. 플레이어
```

---

## 완료 조건

- [ ] `Space`를 누르면 플레이어 위치에서 Wire가 위로 올라간다
- [ ] Wire가 천장에 닿으면 사라진다
- [ ] Wire 비행 중 `Space`를 눌러도 추가 Wire가 생기지 않는다
- [ ] Wire가 사라진 후 `Space`를 누르면 다시 발사된다
- [ ] 플레이어 이동 중 발사해도 Wire가 발사 시점의 x 위치에서 올라간다
- [ ] 기존 플레이어 이동·HUD·벽 렌더링이 그대로 유지된다
