# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 기술 스택

| 항목 | 버전 |
|------|------|
| React | 19 |
| TypeScript | 5.7 |
| Vite | 6 |
| 빌드 도구 | `@vitejs/plugin-react` (Babel 기반 Fast Refresh) |

TypeScript는 프로젝트 루트(`tsconfig.json`)에서 `tsconfig.app.json`(소스 코드)과 `tsconfig.node.json`(Vite 설정) 두 참조로 분리되어 있다. `strict: true`에 더해 `noUnusedLocals`, `noUnusedParameters`, `noUncheckedSideEffectImports`가 활성화되어 있다.

## 주요 명령어

```bash
# 개발 서버 실행 (http://localhost:5173)
npm run dev

# 타입 검사 + 프로덕션 빌드
npm run build

# 빌드 결과물 미리보기
npm run preview

# 타입 검사만 단독 실행
npx tsc -b --noEmit
```

## 테스트

현재 테스트 프레임워크가 설정되어 있지 않다. 테스트를 추가하려면 아래를 권장한다.

**Vitest + React Testing Library 추가 방법:**

```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```

`vite.config.ts`에 추가:
```ts
test: {
  environment: 'jsdom',
  setupFiles: ['./src/test/setup.ts'],
}
```

추가 후 테스트 실행:
```bash
npx vitest          # watch 모드
npx vitest run      # 단일 실행
npx vitest run src/App.test.tsx  # 특정 파일만
```

## 코드 구조

```
src/
  main.tsx   # React 앱 진입점, #root에 마운트
  App.tsx    # 루트 컴포넌트
```

진입점(`main.tsx`)은 `StrictMode`로 `App`을 감싸 렌더링한다. 컴포넌트를 추가할 때는 `src/` 하위에 파일을 생성하고 필요한 곳에서 import한다.

## 기획 문서

| 문서 | 내용 |
|------|------|
| [docs/PRD.md](docs/PRD.md) | 오브젝트 명세(Player·Wire·Bubble·Block), 구현 범위 |
| [docs/PLAN.md](docs/PLAN.md) | Phase 1~9 개발 계획 및 고객 테스트 포인트 |
| [docs/FEATURES/main.md](docs/FEATURES/main.md) | 메인 화면 레이아웃, 조작 안내, 시작 인터랙션 |
| [docs/FEATURES/game_rule.md](docs/FEATURES/game_rule.md) | 게임 룰 상세 — 물리 규칙, 분열 규칙, 게임 흐름 |
| [docs/FEATURES/mission1.md](docs/FEATURES/mission1.md) | Mission 1 스테이지 구성, 난이도, 클리어 조건 |

## 설계 문서

Phase별 상세 설계는 `docs/design/phase{N}.md` 형식으로 관리한다.
현재 작성된 설계 문서는 [docs/design/](docs/design/) 디렉터리에서 확인한다.

문서 구조 전체는 [AGENTS.md](AGENTS.md)에서 관리한다.
