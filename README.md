# 끄적

부담없이 끄적끄적, 오늘 한 줄 영어 일기. 기획은 [PRD.md](./PRD.md)를 참고하세요.

## 실행

Node.js 20.9 이상이 필요합니다.

```bash
npm install
cp .env.example .env.local   # 값을 채운 뒤
npm run dev                  # http://localhost:3000
```

## 환경 변수

| 이름 | 값 | 비고 |
|---|---|---|
| `ANTHROPIC_API_KEY` | Claude API 키 | 서버에서만 사용 |
| `AI_MODEL` | `claude-sonnet-5-5` | 필수. 코드에는 모델명이 없음 |
| `UPSTASH_REDIS_REST_URL` | Upstash REST URL | Vercel 배포 시 필수 |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash REST 토큰 | Vercel 배포 시 필수 |

- Vercel의 Upstash 연동이 만드는 `KV_REST_API_URL`, `KV_REST_API_TOKEN`도 인식합니다.
- 로컬에서 Upstash 값을 비워 두면 호출 횟수를 메모리에 셉니다.
- `AI_MODEL`을 바꿀 때는 새 모델이 `effort`와 구조화 출력을 지원하는지 확인하세요.

## 명령어

| 명령 | 설명 |
|---|---|
| `npm run dev` | 개발 서버 |
| `npm run build` / `npm start` | 프로덕션 빌드 / 실행 |
| `npm test` | 단위 테스트 (실제 AI를 호출하지 않음) |
| `npm run typecheck` | 타입 검사 |
| `npm run lint` | 린트 |

## 구조

```
app/
  layout.tsx            공통 레이아웃
  globals.css           디자인 토큰과 공통 클래스
  page.tsx              홈 (캘린더)
  write/page.tsx        쓰기와 결과 단계
  saved/page.tsx        표현 노트
  api/correct/route.ts  첨삭 API (입력 검사 → 호출 제한 → AI)
components/             화면 구성 요소
  navigation.ts         탭 이름, 경로, 아이콘
lib/                    날짜, 질문, 저장, 강조, 이벤트 등 로직
  server/               Claude 호출, 호출 제한 (서버 전용)
data/questions.json     오늘의 질문
tests/                  단위 테스트
```

## 자주 바꾸는 것

- **비주얼**: `DESIGN.md`를 고친 뒤 `theme.css`를 다시 내보내고(`npx @google/design.md export --format css-tailwind DESIGN.md > theme.css`), `app/globals.css`의 `@theme static` 블록을 맞춥니다. 컴포넌트 모양은 `@layer components` 클래스에서 수정합니다.
- **질문**: `data/questions.json`에 `{ "id", "type", "en", "ko", "example" }`를 둡니다. `type`은 `fact`, `feeling`, `pick`이며 날짜마다 유형별로 1개씩 보여줍니다(PRD 6.8). 개수를 바꾸면 날짜별 질문 순서가 달라집니다.
- **탭과 아이콘**: `components/navigation.ts`를 수정합니다.
- **이벤트 수집**: `lib/track.ts`의 `track` 함수를 바꿉니다. 지금은 콘솔에만 기록합니다.

## Vercel 배포

1. 저장소를 Vercel 프로젝트로 연결합니다.
2. Upstash Redis를 만들고 위 환경 변수 4개를 등록합니다. 저장소가 없으면 첨삭 API가 503을 반환합니다.
3. Anthropic 콘솔에서 월 사용액 상한을 설정합니다.
