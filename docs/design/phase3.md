# Phase 3 설계 — 플레이어 이동

## 목표 요약

`←` `→` 방향키로 플레이어를 좌우로 이동시킨다.
좌우 벽(WALL 영역) 안쪽에서만 이동 가능하며, 벽을 통과할 수 없다.
이 Phase에서 **게임 루프(requestAnimationFrame)** 를 도입한다.

---

## 게임 루프 도입 이유

Phase 2는 `useEffect`에서 Canvas를 한 번만 그렸다.
플레이어 이동처럼 매 프레임마다 위치가 바뀌는 요소가 생기면
`requestAnimationFrame` 기반 루프로 전환해야 한다.

```
루프 구조:
  게임 상태(state) 갱신
    → Canvas 전체 클리어
    → 배경·벽·플레이어 순서로 다시 그리기
    → 다음 프레임 예약 (requestAnimationFrame)
```

---

## 플레이어 이동 명세

### 입력

| 키 | 동작 |
|----|------|
| `ArrowLeft` (누르는 동안) | 플레이어 x 감소 |
| `ArrowRight` (누르는 동안) | 플레이어 x 증가 |

- `keydown` / `keyup` 이벤트로 키 누름 상태를 `Set`으로 관리
- 매 프레임마다 `Set`을 확인해 이동 여부 결정 (입력 폴링 방식)

### 이동 속도

```ts
PLAYER_SPEED = 4  // px / frame
```

### 이동 범위 (벽 막힘)

플레이어 x는 아래 범위를 벗어날 수 없다.

```
최솟값: WALL + PLAYER_WIDTH / 2
최댓값: CANVAS_WIDTH - WALL - PLAYER_WIDTH / 2
```

플레이어 x는 **중심 좌표** 기준이다.

---

## 상태 구조

Phase 3에서 게임 상태를 `useRef`로 관리한다.
(`useState`는 리렌더링을 유발하여 Canvas 게임 루프와 맞지 않음)

```ts
// GameScreen 내부
const playerX = useRef(PLAYER_INITIAL_X)
const keys    = useRef<Set<string>>(new Set())
```

---

## GameScreen 변경 명세

### 추가할 것

| 항목 | 내용 |
|------|------|
| `PLAYER_SPEED` 상수 | `src/game/constants.ts`에 추가 |
| `keys` ref | 현재 눌린 키 Set |
| `playerX` ref | 플레이어 x 중심 좌표 |
| `keydown` 리스너 | `keys`에 키 추가 |
| `keyup` 리스너 | `keys`에서 키 제거 |
| `requestAnimationFrame` 루프 | 매 프레임 상태 갱신 + 전체 재드로잉 |

### 제거할 것

| 항목 | 이유 |
|------|------|
| 기존 `useEffect` 단순 드로잉 | 게임 루프로 대체 |

### 드로잉 순서 (매 프레임)

```
1. 배경 fillRect  (전체 클리어 겸용)
2. 천장 fillRect
3. 바닥 fillRect
4. 좌벽 fillRect
5. 우벽 fillRect
6. 플레이어 fillRect  (playerX.current 기준)
```

---

## 파일 변경 목록

```
src/
├── game/
│   └── constants.ts     # PLAYER_SPEED 추가
└── screens/
    └── GameScreen.tsx   # 게임 루프 + 키 입력 + 플레이어 이동
```

새로 생성하는 파일 없음. `MainScreen.tsx` · `HUD.tsx` · `Button.tsx` · `App.tsx` 변경 없음.

---

## 완료 조건

- [ ] `←` 키를 누르는 동안 플레이어가 왼쪽으로 부드럽게 이동한다
- [ ] `→` 키를 누르는 동안 플레이어가 오른쪽으로 부드럽게 이동한다
- [ ] 좌벽에 닿으면 더 이상 왼쪽으로 이동하지 않는다
- [ ] 우벽에 닿으면 더 이상 오른쪽으로 이동하지 않는다
- [ ] 키를 떼면 즉시 멈춘다
- [ ] 기존 HUD(♥ 3개)·벽·바닥·천장 렌더링이 그대로 유지된다
