# AGENTS.md

이 파일은 프로젝트의 기획 문서 구조를 기록한다.
Claude Code 및 AI 에이전트가 문서 위치를 빠르게 파악할 수 있도록 유지한다.

---

## 문서 구조

```
docs/
├── PRD.md                   # 게임 전체 요구사항 정의 (오브젝트 명세, 구현 범위)
├── PLAN.md                  # Phase별 개발 목표 및 계획
└── FEATURES/
    ├── main.md              # 메인 화면 구성 및 인터랙션
    ├── game_rule.md         # 게임 룰 상세 (Player / Wire / Bubble / Block 명세)
    └── mission1.md          # Mission 1 난이도 및 스테이지 규칙
```

---

## 문서별 역할

| 파일 | 역할 |
|------|------|
| `docs/PRD.md` | 게임 전반의 오브젝트 정의, 물리 규칙, 구현 범위를 단일 문서로 정리 |
| `docs/PLAN.md` | Phase별 개발 목표를 세운 계획 문서 |
| `docs/FEATURES/main.md` | 게임 최초 진입 화면(타이틀/시작 버튼) 레이아웃과 인터랙션 |
| `docs/FEATURES/game_rule.md` | Player·Wire·Bubble·Block 각각의 동작 규칙과 게임 흐름 |
| `docs/FEATURES/mission1.md` | Mission 1 한정 스테이지 구성, 초기 Bubble 배치, 난이도 수치 |

---

## 작성 규칙

- 새 Feature 문서는 `docs/FEATURES/` 하위에 추가하고 이 파일의 표에 행을 추가한다.
- 새 Mission 문서는 `docs/FEATURES/mission{N}.md` 형식으로 생성한다.
- PRD는 오브젝트 명세 및 구현 범위의 단일 진실 공급원(Single Source of Truth)이다.
  - 구현 범위가 바뀌면 `PRD.md`를 먼저 수정한다.
