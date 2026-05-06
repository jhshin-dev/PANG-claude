# PANG

1989년 출시된 아케이드 게임 **PANG**의 웹 구현입니다.
React + TypeScript + Vite 기반으로 HTML Canvas를 사용해 개발했습니다.

---

## 플레이 방법

| 키 | 동작 |
|----|------|
| `←` `→` | 플레이어 좌우 이동 |
| `Space` | Wire 발사 (수직 위 방향) |

### 목표

화면 안의 모든 Bubble을 Wire로 소멸시키면 클리어.
Bubble에 닿으면 목숨 1 감소 — 목숨이 모두 없어지면 게임 오버.

### Bubble 분열 규칙

```
Large → Wire 피격 → Medium × 2
Medium → Wire 피격 → Small  × 2
Small  → Wire 피격 → 소멸
```

---

## 기술 스택

| 항목 | 버전 |
|------|------|
| React | 19 |
| TypeScript | 5.7 |
| Vite | 6 |
| 렌더링 | HTML Canvas API |

---

## 실행

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev

# 프로덕션 빌드
npm run build
```

---

## 프로젝트 구조

```
src/
├── App.tsx                  # 화면 전환 (main ↔ game)
├── game/
│   └── constants.ts         # 게임 수치 상수 및 타입 정의
├── screens/
│   ├── MainScreen.tsx        # 메인 화면
│   └── GameScreen.tsx        # 게임 화면 (Canvas + 게임 루프)
└── components/
    ├── Button.tsx            # 공통 버튼
    └── HUD.tsx               # 목숨 표시

docs/
├── PRD.md                   # 오브젝트 명세 및 구현 범위
├── PLAN.md                  # Phase별 개발 계획
└── FEATURES/                # 기능별 상세 문서
    ├── main.md
    ├── game_rule.md
    └── mission1.md
```

---

## 문서

- [PRD](docs/PRD.md) — 게임 규칙 및 오브젝트 명세
- [개발 계획](docs/PLAN.md) — Phase 1~9 목표 및 테스트 포인트
- [설계 문서](docs/design/) — Phase별 상세 설계
