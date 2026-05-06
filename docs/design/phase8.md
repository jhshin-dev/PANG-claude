# Phase 8 설계 — 플레이어-Bubble 충돌 + 목숨 감소

## 목표 요약

플레이어가 Bubble에 닿으면 목숨 1 감소, 플레이어 위치 초기화(부활)한다.
HUD의 목숨 수가 실시간으로 갱신된다.
목숨이 0이 되는 Game Over 처리는 Phase 9에서 구현한다.

---

## 충돌 판정

플레이어(사각형)와 Bubble(원)의 충돌은 **AABB-Circle** 방식으로 판정한다.

```ts
// 사각형 위에서 원 중심과 가장 가까운 점을 구한 뒤 거리 비교
const closestX = Math.max(pLeft,  Math.min(b.x, pRight))
const closestY = Math.max(pTop,   Math.min(b.y, pBottom))
const dist     = Math.hypot(b.x - closestX, b.y - closestY)
const hit      = dist <= BUBBLE_CONFIG[b.size].radius
```

---

## 피격 처리

```
피격 발생 시:
  1. livesRef.current -= 1
  2. setLivesDisplay(livesRef.current)  → HUD 즉시 갱신
  3. playerX.current = PLAYER_INITIAL_X  → 위치 초기화
  4. wire.current = null                 → 발사 중인 Wire 제거
  5. invincible.current = INVINCIBLE_FRAMES  → 무적 프레임 시작
```

---

## 무적 프레임 (Invincibility)

피격 직후 연속 피격을 방지하기 위해 일정 프레임 동안 충돌 판정을 건너뛴다.

```ts
const INVINCIBLE_FRAMES = 120  // 약 2초 (60fps 기준)
```

매 프레임:
```ts
if (invincible.current > 0) {
  invincible.current -= 1
  // 플레이어 깜빡임 렌더링 (2프레임 단위 토글)
}
// else: 충돌 판정 수행
```

무적 중 플레이어를 **2프레임마다 깜빡임**으로 표시해 시각적 피드백 제공.

---

## 상태 관리

목숨은 게임 루프(ref)와 HUD(state) 두 곳에서 관리한다.

| 변수 | 타입 | 용도 |
|------|------|------|
| `livesRef` | `useRef<number>` | 게임 루프 내 빠른 읽기/쓰기 |
| `livesDisplay` | `useState<number>` | HUD 리렌더링 트리거 |
| `invincible` | `useRef<number>` | 무적 잔여 프레임 카운트 |

기존 `const [lives] = useState(3)` → `livesRef` + `livesDisplay` 로 교체.

---

## 게임 루프 내 처리 순서

```
1. 플레이어 이동
2. 플레이어-Block 충돌
3. Wire 이동 및 천장·Block 소멸
4. Bubble 물리 업데이트
5. Wire-Bubble 충돌
6. 플레이어-Bubble 충돌   ← 신규 (무적 프레임 체크 포함)
7. 드로잉 (배경 → 벽 → Block → Bubble → Wire → 플레이어)
```

---

## 드로잉 변경

무적 중 플레이어 깜빡임:
```ts
const showPlayer = invincible.current === 0 || Math.floor(invincible.current / 4) % 2 === 0
if (showPlayer) {
  ctx.fillStyle = COLOR_PLAYER
  ctx.fillRect(...)
}
```

---

## 파일 변경 목록

```
src/
└── screens/
    └── GameScreen.tsx   # livesRef·livesDisplay·invincible 추가,
                         # 플레이어-Bubble 충돌 판정 + 무적 프레임 추가,
                         # 플레이어 깜빡임 렌더링 추가
```

`constants.ts`에 `INVINCIBLE_FRAMES = 120` 추가.
그 외 파일 변경 없음.

---

## 완료 조건

- [ ] Bubble에 닿으면 목숨이 1 감소한다
- [ ] 피격 후 플레이어가 화면 하단 중앙으로 돌아온다
- [ ] HUD의 ♥ 개수가 즉시 줄어든다
- [ ] 피격 직후 약 2초간 플레이어가 깜빡이며 재피격되지 않는다
- [ ] 목숨이 0이 되어도 게임이 멈추지 않는다 (Game Over는 Phase 9)
- [ ] 기존 Wire 발사·Bubble 물리·분열이 그대로 유지된다
