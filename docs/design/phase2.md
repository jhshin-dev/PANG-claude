# Phase 2 설계 — 게임 화면 기본 레이아웃

## 목표 요약

Game Start 후 진입하는 게임 화면의 기본 골격을 구성한다.
이동·발사 등 게임 로직은 없으며, **영역 렌더링 · HUD · 플레이어 정적 표시**만 다룬다.

---

## 화면 레이아웃

```
┌──────────────────────────────────────────┐
│ ♥ ♥ ♥                                    │  ← HUD (목숨 3개)
╠══════════════════════════════════════════╣  ← 천장
║                                          ║
║                                          ║  ← 게임 영역 (Canvas)
║                                          ║
║                  [P]                     ║  ← 플레이어 (하단 중앙, 정적)
╚══════════════════════════════════════════╝  ← 바닥
  ▲벽                                    벽▲
```

- HUD는 Canvas 위 별도 영역에 React로 렌더링
- 게임 영역(Canvas)은 고정 크기로 화면 중앙에 배치
- 바닥·천장·좌우 벽은 Canvas 내부에 그림

---

## 치수 상수

```ts
// src/game/constants.ts
CANVAS_WIDTH  = 800
CANVAS_HEIGHT = 560
WALL          = 16   // 좌/우 벽 두께
FLOOR         = 16   // 바닥 두께
CEILING       = 16   // 천장 두께
```

플레이어 초기 위치:
```
x = CANVAS_WIDTH / 2
y = CANVAS_HEIGHT - FLOOR - PLAYER_HEIGHT / 2
```

---

## 컴포넌트 구조

```
App
├── MainScreen   (기존)
└── GameScreen   (신규)
    ├── HUD            ← 목숨 표시 (React div)
    └── canvas ref     ← 게임 영역 직접 그리기
```

### App.tsx

- `scene === 'game'` 일 때 기존 "준비 중" div를 `<GameScreen>`으로 교체
- `onBackToMain` 콜백을 GameScreen에 전달 (추후 게임 오버/클리어 시 사용)

### GameScreen.tsx

- `useRef<HTMLCanvasElement>`로 canvas 참조
- `useEffect`에서 `canvas.getContext('2d')`로 초기 프레임을 한 번 그림
- 그리는 순서: 배경 → 벽/천장/바닥 → 플레이어

내부 상태:
```ts
lives: number = 3   // 목숨 (UI 표시용, Phase 2에서는 변경 없음)
```

### HUD.tsx

props:
```ts
lives: number
```

- 목숨 수만큼 `♥` 아이콘을 반복 렌더링
- Canvas 위 절대 위치가 아닌 Canvas 바깥 상단 영역에 배치

---

## Canvas 드로잉 명세

| 요소 | 색상 | 위치·크기 |
|------|------|-----------|
| 배경 | `#1a1a2e` | `(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)` |
| 천장 | `#4a90d9` | `(0, 0, CANVAS_WIDTH, CEILING)` |
| 바닥 | `#4a90d9` | `(0, CANVAS_HEIGHT - FLOOR, CANVAS_WIDTH, FLOOR)` |
| 좌벽 | `#4a90d9` | `(0, 0, WALL, CANVAS_HEIGHT)` |
| 우벽 | `#4a90d9` | `(CANVAS_WIDTH - WALL, 0, WALL, CANVAS_HEIGHT)` |
| 플레이어 | `#00e676` | 하단 중앙, 32×32 사각형 |

---

## 파일 목록

```
src/
├── App.tsx                      # GameScreen import 추가
├── screens/
│   ├── MainScreen.tsx           # 기존 (변경 없음)
│   └── GameScreen.tsx           # 신규
├── components/
│   ├── Button.tsx               # 기존 (변경 없음)
│   └── HUD.tsx                  # 신규 (목숨 표시)
└── game/
    └── constants.ts             # 신규 (캔버스 크기, 두께 등 상수)
```

---

## 스타일 방향

- HUD 영역: 인라인 스타일, 검정 배경 (`#000000`)
- Canvas 테두리: `2px solid #4a90d9`로 게임 영역 경계 강조
- 전체 래퍼: 화면 중앙 정렬 (flexbox)

---

## 완료 조건

- [ ] Game Start 클릭 후 게임 화면으로 전환된다
- [ ] 상단 HUD에 ♥ 3개가 표시된다
- [ ] Canvas에 배경·천장·바닥·좌우 벽이 색상으로 구분되어 보인다
- [ ] 플레이어가 Canvas 하단 중앙에 표시된다
- [ ] 플레이어는 아무 키를 눌러도 이동하지 않는다 (정적)
