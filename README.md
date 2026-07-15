# MAISON Task Atelier

MAISON Task Atelier는 Supabase 기반으로 동작하는 개인용 할 일 관리 웹 애플리케이션입니다. 로그인/회원가입, 카테고리 기반 정리, 할 일 추가/완료/삭제, 필터링, 진행 상황 통계를 한 화면에서 관리할 수 있습니다.

## 주요 기능

- 이메일 기반 로그인 및 회원가입
- 카테고리 생성 및 삭제
- 할 일 생성, 완료 처리, 삭제
- 전체 / 진행 중 / 완료 상태 필터링
- 카테고리별 필터링
- 사용자의 할 일과 카테고리 상태 요약 표시
- Supabase를 활용한 데이터 저장 및 인증

## 기술 스택

- React
- TypeScript
- Vite
- Tailwind CSS
- Supabase
- lucide-react

## 프로젝트 구조

- src/components: 인증 화면, 대시보드 UI
- src/context: 인증 상태 관리
- src/lib: Supabase 클라이언트 설정
- supabase/migrations: 데이터베이스 스키마 마이그레이션

## 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경 변수 설정

프로젝트 루트에 .env 파일을 생성하고 아래 값을 설정하세요.

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Supabase 데이터베이스 설정

Supabase 프로젝트에서 아래 마이그레이션을 적용하세요.

```bash
supabase db push
```

또는 마이그레이션 파일을 직접 적용해도 됩니다.

- supabase/migrations/20260715053328_create_categories_and_todos.sql

### 4. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 https://sb-bolt-todo-app.vercel.app/ 으로 접속하면 앱을 확인할 수 있습니다.

## available scripts

```bash
npm run dev
npm run build
npm run lint
npm run typecheck
```

## 참고 사항

- 인증 및 데이터는 Supabase를 사용합니다.
- 각 사용자는 자신의 카테고리와 할 일만 조회/수정할 수 있도록 설계되어 있습니다.
- 카테고리를 삭제해도 할 일은 유지되며, 카테고리 없음 상태로 표시됩니다.
