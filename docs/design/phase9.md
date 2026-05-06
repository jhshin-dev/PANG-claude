# Phase 9 설계 — 게임 오버 / 클리어 + 전체 루프 완성

## 목표 요약

목숨 소진 시 게임 오버, 모든 Bubble 소멸 시 클리어 화면을 표시한다.
두 화면 모두 메인 화면으로 복귀할 수 있으며, 전체 게임 순환이 완성된다.

---

## 게임 상태 정의

```ts
type GameState = 'playing' | 'gameover' | 'clear'
```

| 상태 | 전환 조건 | 동작 |
|------|-----------|------|
| `playing` | 초기값 | 게임 루프 실행 |
| `gameover` | `livesRef.current <= 0` | 루프 중단, 오버레이 표시 |
| `clear` | `bubbles.current.length === 0` | 루프 중단, 오버레이 표시 |

---

## 상태 관리

게임 루프(ref)와 오버레이 렌더링(state)을 분리한다.

```ts
const gameStateRef = useRef<GameState>('playing')
const [gameStateDisplay, setGameStateDisplay] = useState<GameState>('playing')
```

전환 시:
```ts
gameStateRef.current = 'gameover'   // 루프 내에서 즉시 반영
setGameStateDisplay('gameover')     // React 오버레이 리렌더
```

---

## 게임 루프 변경

루프 최상단에서 `gameStateRef.current`를 확인한다.
`playing`이 아니면 RAF를 예약하지 않고 즉시 종료한다.

```ts
const loop = () => {
  if (gameStateRef.current !== 'playing') return  // 루프 중단

  // ... 기존 업데이트 ...

  // 클리어 체크 (Wire-Bubble 충돌 이후)
  if (bubbles.current.length === 0) {
    gameStateRef.current = 'clear'
    setGameStateDisplay('clear')
    return
  }

  // 게임 오버 체크 (플레이어-Bubble 충돌 이후)
  if (livesRef.current <= 0) {
    gameStateRef.current = 'gameover'
    setGameStateDisplay('gameover')
    return
  }

  rafId = requestAnimationFrame(loop)
}
```

---

## 오버레이 UI

Canvas 위에 절대 위치 div로 오버레이를 렌더링한다.
`gameStateDisplay !== 'playing'` 일 때만 표시한다.

```
┌──────────────────────────────────────┐
│                                      │
│         GAME OVER  /  CLEAR!         │  ← 상태별 타이틀
│                                      │
│         [ 메인으로 돌아가기 ]          │  ← 버튼
│                                      │
└──────────────────────────────────────┘
```

| 상태 | 타이틀 텍스트 | 타이틀 색상 |
|------|--------------|------------|
| `gameover` | `GAME OVER` | `#f44336` (빨간색) |
| `clear` | `CLEAR!` | `#00e676` (초록색) |

오버레이 스타일:
- Canvas를 감싸는 `position: relative` 컨테이너
- 오버레이: `position: absolute`, `inset: 0`, 반투명 검정 배경 (`rgba(0,0,0,0.7)`)
- 내용: flexbox 중앙 정렬

---

## 메인 복귀

버튼 클릭 또는 `Enter` 키 → `onBackToMain()` 호출 → App의 `scene`이 `'main'`으로 전환.

`Enter` 키 리스너는 `gameStateDisplay !== 'playing'` 상태에서만 동작.

---

## 파일 변경 목록

```
src/
└── screens/
    └── GameScreen.tsx   # gameStateRef·gameStateDisplay 추가,
                         # 루프 내 clear·gameover 체크,
                         # 오버레이 UI 렌더링,
                         # Enter 키 메인 복귀 처리
```

`constants.ts` 변경 없음. 그 외 파일 변경 없음.

---

## 완료 조건

- [ ] 모든 Bubble을 없애면 `CLEAR!` 오버레이가 표시된다
- [ ] 목숨이 0이 되면 `GAME OVER` 오버레이가 표시된다
- [ ] 오버레이가 표시된 후 게임 루프가 멈춘다 (Bubble·Wire가 정지)
- [ ] 버튼 클릭 또는 `Enter`로 메인 화면으로 돌아간다
- [ ] 메인 화면에서 다시 Game Start 시 게임이 처음부터 시작된다
- [ ] 메인 → 게임 → 클리어/오버 → 메인 전체 순환이 끊기지 않는다
