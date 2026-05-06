# Phase 1 설계 — 메인 화면

## 목표 요약

브라우저 실행 시 가장 먼저 보이는 화면을 구현한다.
게임 로직은 없으며, **화면 구성 · 버튼 동작 · 화면 전환**만 다룬다.

---

## 화면 레이아웃

```
┌──────────────────────────────────────┐
│                                      │
│                                      │
│             P  A  N  G               │  ← 타이틀
│                                      │
│                                      │
│          ▶ [ Game Start ]            │  ← 포커스된 메뉴 (▶ 마커)
│             [  Exit    ]             │  ← 비활성 메뉴
│                                      │
│                                      │
│   ← → : 이동        SPACE : 발사     │  ← 조작 안내
│                                      │
└──────────────────────────────────────┘
```

- 전체 화면을 꽉 채우는 단색 배경 (검정)
- 모든 요소는 가로 중앙 정렬
- 타이틀은 상단, 버튼은 중앙, 조작 안내는 하단 고정

---

## 컴포넌트 구조

```
App
└── MainScreen
    ├── Title          ("PANG")
    ├── ButtonGroup
    │   ├── Button     ("Game Start")
    │   └── Button     ("Exit")
    └── ControlsGuide  (← → / SPACE 안내)
```

### App.tsx

- `scene` 상태를 관리한다 : `'main' | 'game'`
- `scene === 'main'` 이면 `<MainScreen>` 렌더링
- `scene === 'game'` 이면 추후 `<GameScreen>` 렌더링 (Phase 2에서 구현)
- `onStart` 콜백을 `MainScreen`에 전달해 scene 전환을 처리

```ts
type Scene = 'main' | 'game'
```

### MainScreen.tsx

props:
- `onStart: () => void` — Game Start 선택 시 호출
- `onExit: () => void` — Exit 선택 시 호출

내부 상태:
- `focusedIndex: number` — 현재 포커스된 메뉴 인덱스 (초기값 `0`)
- `exitConfirm: boolean` — Exit 선택 후 안내 문구 표시 여부

메뉴 정의:
```ts
const MENU_ITEMS = [
  { label: 'Game Start', action: onStart },
  { label: 'Exit',       action: handleExit },
]
```

### Button.tsx

공통 버튼 컴포넌트. props:
- `label: string`
- `onClick: () => void`

---

## 인터랙션 상세

### 메뉴 포커스 이동

- `↑` 키 → `focusedIndex` 1 감소 (0 미만으로 내려가지 않음)
- `↓` 키 → `focusedIndex` 1 증가 (마지막 인덱스 초과하지 않음)
- 메뉴는 순환하지 않는다
- 포커스된 항목 왼쪽에 `▶` 마커 표시, 텍스트 색상 강조 (`#FFFFFF`)
- 비포커스 항목 텍스트 색상 (`#888888`)

### Game Start

- 포커스 상태에서 `Enter` 키 또는 마우스 클릭
- → `onStart()` 호출 → `App`의 `scene`이 `'game'`으로 변경
- Phase 1에서 game scene은 "준비 중" 텍스트 표시

### Exit

- 포커스 상태에서 `Enter` 키 또는 마우스 클릭
- → `exitConfirm` 토글 (숨김/표시 반복)
- 버튼 영역 아래에 안내 문구 노출:
  > "게임을 종료하려면 브라우저 탭을 닫아주세요."

### 키보드 요약

| 키 | 동작 |
|----|------|
| `↑` | 이전 메뉴로 포커스 이동 |
| `↓` | 다음 메뉴로 포커스 이동 |
| `Enter` | 현재 포커스 메뉴 실행 |
| 마우스 클릭 | 해당 메뉴 즉시 실행 + 포커스 이동 |

---

## 파일 목록

```
src/
├── App.tsx                      # scene 상태 관리 및 라우팅
├── screens/
│   └── MainScreen.tsx           # 메인 화면 전체
└── components/
    └── Button.tsx               # 공통 버튼
```

---

## 스타일 방향

- 별도 CSS 파일 없이 **인라인 스타일**로 처리 (Phase 1 한정, 추후 리팩터링 가능)
- 색상

| 요소 | 색상 |
|------|------|
| 배경 | `#000000` |
| 타이틀 텍스트 | `#FFFFFF` |
| 포커스 메뉴 텍스트 | `#FFFFFF` |
| 비포커스 메뉴 텍스트 | `#888888` |
| 포커스 마커 (`▶`) | `#FFFFFF` |
| 버튼 배경 | `#222222` |
| 버튼 hover | `#444444` |
| 조작 안내 텍스트 | `#888888` |

---

## 완료 조건

- [ ] 브라우저 실행 시 메인 화면이 바로 뜬다
- [ ] 타이틀 "PANG"이 표시된다
- [ ] 초기 포커스가 Game Start에 있고 `▶` 마커가 보인다
- [ ] `↑` `↓` 키로 메뉴 간 포커스가 이동한다
- [ ] 첫 항목에서 `↑`, 마지막 항목에서 `↓`를 눌러도 범위를 벗어나지 않는다
- [ ] `Enter` 키로 포커스된 메뉴가 실행된다
- [ ] 마우스 클릭으로도 각 메뉴가 실행된다
- [ ] Game Start 실행 시 화면이 전환된다
- [ ] Exit 실행 시 종료 안내 문구가 토글된다
- [ ] 조작 안내(← → / SPACE)가 하단에 표시된다
