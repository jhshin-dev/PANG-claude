# Phase 7 설계 — Wire-Bubble 충돌 + 분열

## 목표 요약

Wire가 Bubble에 명중하면 Bubble을 분열(또는 소멸)시키고, Wire도 즉시 소멸한다.
분열 규칙: Large → Medium ×2 / Medium → Small ×2 / Small → 소멸

---

## 분열 규칙

```
Large  → Wire 피격 → Medium 2개 (좌/우로 퍼짐)
Medium → Wire 피격 → Small  2개 (좌/우로 퍼짐)
Small  → Wire 피격 → 소멸
```

분열 시 생성되는 두 Bubble:
- 위치: 피격된 Bubble의 중심 (x, y)
- vx: 각각 `-cfg.speed` (좌) / `+cfg.speed` (우)
- vy: `-cfg.bounceVy` (위로 튀어 오름)

---

## 충돌 판정

Wire(점)와 Bubble(원)의 충돌:
```
조건: distance(wire, bubble_center) <= bubble.radius
  → Math.hypot(wire.x - b.x, wire.y - b.y) <= BUBBLE_CONFIG[b.size].radius
```

매 프레임, `bubbles` 배열을 순회하며 현재 Wire와 충돌 검사.
첫 번째 충돌한 Bubble에서만 처리하고 즉시 루프 종료.

---

## 분열 처리 로직

```ts
function splitBubble(b: Bubble): Bubble[] {
  if (b.size === 'small') return []   // 소멸

  const nextSize: BubbleSize = b.size === 'large' ? 'medium' : 'small'
  const cfg = BUBBLE_CONFIG[nextSize]

  return [
    { x: b.x, y: b.y, vx: -cfg.speed, vy: -cfg.bounceVy, size: nextSize },
    { x: b.x, y: b.y, vx:  cfg.speed, vy: -cfg.bounceVy, size: nextSize },
  ]
}
```

충돌 발생 시:
1. `splitBubble(hit)` 호출 → 새 Bubble 배열 반환
2. `bubbles`에서 피격 Bubble 제거 후 새 Bubble들 추가
3. `wire.current = null`

---

## 게임 루프 내 처리 순서

Wire-Bubble 충돌 체크는 Bubble 물리 업데이트 **이후**, 드로잉 **이전**에 실행한다.

```
1. 플레이어 이동
2. 플레이어-Block 충돌
3. Wire 이동 및 천장·Block 소멸
4. Bubble 물리 업데이트          ← 기존
5. Wire-Bubble 충돌 체크         ← 신규
6. 드로잉 (배경 → 벽 → Block → Bubble → Wire → 플레이어)
```

---

## 파일 변경 목록

```
src/
└── screens/
    └── GameScreen.tsx   # Wire-Bubble 충돌 체크 + splitBubble 함수 추가
```

`constants.ts` 변경 없음. 그 외 파일 변경 없음.

---

## 완료 조건

- [ ] Wire가 Large Bubble에 닿으면 Medium Bubble 2개가 좌우로 퍼진다
- [ ] Wire가 Medium Bubble에 닿으면 Small Bubble 2개가 좌우로 퍼진다
- [ ] Wire가 Small Bubble에 닿으면 Bubble이 사라진다
- [ ] 충돌한 Wire도 즉시 사라진다
- [ ] 분열된 Bubble이 기존 물리(중력·바운스·벽 반사)를 그대로 따른다
- [ ] 기존 플레이어 이동·HUD·Block 렌더링이 그대로 유지된다
