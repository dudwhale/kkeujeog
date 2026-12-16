# 끄적 이벤트 추적 (TRACKING)

분석 도구(Amplitude)로 보내는 이벤트의 목록입니다. 기준은 `PRD.md` 6.7이고, 이 문서는 "어떤 이벤트가 언제 어떤 속성으로 나가고 어느 지표에 쓰이는지"를 한곳에 모은 것입니다. 이벤트를 더하거나 고치면 PRD 6.7, `lib/track.ts`의 `Events` 타입, 이 문서를 함께 고칩니다. `tests/events.test.ts`가 세 곳이 어긋나면 실패합니다.

## 1. 보내는 방식

- 화면 코드는 `track("이벤트", { 속성 })`만 부릅니다. 수집 도구는 `lib/track.ts` 안에서만 다룹니다.
- 환경 변수 `NEXT_PUBLIC_AMPLITUDE_API_KEY`(Browser SDK용 프로젝트 키)에 따라 달라집니다.

| 상황 | 동작 |
|---|---|
| 키가 없음 | 콘솔에만 기록 (`[event] 이름 {속성}`) |
| 로컬 개발(`NODE_ENV=development`) | 키가 있어도 콘솔에만 기록 |
| 프로덕션 + 키 있음 | Amplitude로 전송. 콘솔에는 기록하지 않음 |

- 키는 빌드할 때 코드에 들어갑니다. Vercel 환경 변수에 설정한 **뒤에 다시 배포**해야 적용됩니다.
- 자동 수집은 모두 끕니다: 페이지뷰, 세션, 클릭, 폼, 파일 다운로드, 네트워크, 웹 바이탈, 마케팅 출처. Amplitude 화면에서 켜도 적용되지 않게 원격 설정과 진단도 끕니다. 세션 리플레이는 쓰지 않습니다.
- 그래서 Amplitude에는 `[Amplitude] ...`로 시작하는 자동 이벤트가 없고, 아래 25개만 보입니다.

## 2. 사용자 구분과 공통 속성

- 로그인이 없어서 사용자 ID는 두지 않고 Amplitude **device ID**(브라우저 기준)를 그대로 씁니다. 같은 사람이 다른 브라우저로 오거나 저장 데이터를 지우면 다른 사용자로 셉니다.

| 공통 속성 | 값 | 설명 |
|---|---|---|
| `days_since_first_visit` | 0, 1, 2, … | 첫 방문한 날이 0. 첫 방문일은 `localStorage`의 `kkeujeokk:firstVisit`. **날짜는 한국 시간(KST) 기준**이라 한국 시간 자정에 하루가 바뀌고, 기기 시간대와 상관없다 |
| `is_internal` | `true` / `false` | 내부 트래픽 표시. 아래 3번 |
| `app_version` | `v1`, `v2`, … | 이벤트를 보낸 배포의 버전. `lib/constants.ts`의 `APP_VERSION` 하나로 관리한다. 2차 개선을 배포할 때 `v2`로 바꾼다 |
| `first_version` | `v1`, `v2`, … | 첫 방문 때의 버전. `localStorage`의 `kkeujeokk:firstVersion`에 저장하고 덮어쓰지 않는다. 버전을 저장하기 전에 이미 방문 기록(`kkeujeokk:firstVisit`)이 있던 사용자는 `v1` |
| `referrer` | 도메인(예: `google.com`) | 첫 방문 때의 유입 경로. 직접 접속이면 없음. 아래 3-1 |
| `utm_source` | 이름표(예: `instagram`) | 첫 방문 주소의 `?utm_source=` 값. 없으면 없음. 아래 3-1 |

- 두 버전 속성은 2026-12-16 배포부터 붙습니다. 그 전의 이벤트에는 없지만 Amplitude의 값 매핑(`(none)` → `v1`)으로 `v1`로 보입니다. 매핑 정보와 비교 방법은 `DASHBOARD.md` 6번.

## 3. 내부 트래픽(is_internal)

- 팀이나 친구가 써 보는 접속을 지표에서 빼기 위한 표시입니다.
- `https://kkeujeokk.vercel.app/?internal=1`로 한 번 접속하면 그 브라우저의 `localStorage` `kkeujeokk:internal`에 `true`가 저장되고, 이후 그 기기의 모든 이벤트가 `is_internal: true`입니다.
- `?internal=0`으로 접속하면 표시를 지웁니다.
- 내부 트래픽도 Amplitude로 보냅니다. 지표를 볼 때 `is_internal = false`로 거릅니다.
- 브라우저마다(시크릿 창 포함) 따로 켜야 합니다.
- **주의**: `?internal=1` 없이 접속한 테스트 기기는 `is_internal: false`로 보내져 **실사용자로 집계됩니다.** 시크릿 창을 열거나 브라우저 저장소(`localStorage`)를 지운 뒤에는 표시가 사라지므로, 지표에 넣지 않을 테스트는 먼저 `?internal=1`로 접속하세요. 12/11 밤의 테스트 기기 2대가 이 경우이고, 일부러 실사용자로 둡니다(`DASHBOARD.md`).

## 3-1. 유입 경로(referrer, utm_source)

- 첫 방문 때 값을 `localStorage` `kkeujeokk:source`에 저장하고, 이후 모든 이벤트에 같은 값을 붙입니다. 나중에 다른 링크로 다시 들어와도 바뀌지 않습니다. (직접 접속한 첫 방문도 "없음"으로 저장합니다)
- `referrer`는 주소 전체가 아니라 **도메인만** 담습니다. `www.`는 떼고, 우리 사이트 안에서 온 경우는 없는 것으로 봅니다.
- `utm_source`는 소문자로 바꿔 담고, 영문 소문자·숫자·`_`·`.`·`-` 64자 이내가 아니면 버립니다.
- 공유 링크에는 `?utm_source=instagram`처럼 붙여 두면 앱 안 브라우저처럼 referrer가 비는 경로도 구분할 수 있습니다.
- 이 기능을 넣기 전에 이미 방문한 사람은 다음에 이벤트가 나갈 때 그때의 값이 저장됩니다. 첫 방문의 출처가 아닐 수 있습니다.

## 3-2. 봇 제외

- 사용자 에이전트가 검색 크롤러, 링크 미리보기(메신저·SNS), 헤드리스 브라우저, 스크립트로 보이면 이벤트를 **보내지 않습니다**. 콘솔 기록과 `localStorage` 쓰기도 하지 않습니다.
- 카카오톡·인스타그램 같은 앱 안 브라우저는 실제 사용자라 그대로 보냅니다.
- 사용자 에이전트를 속이는 봇은 거르지 못합니다. 이상한 수치가 보이면 Amplitude에서 `referrer`·플랫폼별로 나눠 확인합니다.

## 4. 개인정보 규칙

- 일기 원문, 고친 문장, 표현 내용, 검색어는 어떤 이벤트에도 담지 않습니다.
- `referrer`와 `utm_source`는 위 3-1 규칙으로 따로 거릅니다. 주소의 경로와 검색어는 담지 않습니다.
- `track()`이 속성 값을 한 번 더 거릅니다. 숫자, 참/거짓, 짧은 이름표(영문 소문자·숫자·밑줄 32자 이내)만 나가고, 그 밖의 값(문장, 한글, 긴 글, 값 없음)은 빠집니다.
- 속성 이름에 `text`, `query`, `expression` 같은 이름을 쓰지 않습니다. (테스트가 확인)
- Amplitude가 기본으로 붙이는 값(IP로 짐작한 지역, 브라우저 언어, 플랫폼)은 그대로 받습니다.

## 5. 이벤트 (25개)

"쓰이는 지표"의 번호는 PRD 8장입니다. `—`는 정해 둔 지표가 없고 탐색용으로 보는 이벤트입니다.

### 접속·쓰기 흐름

| 이벤트 | 발생 시점 | 속성 | 코드 | 쓰이는 지표 |
|---|---|---|---|---|
| `landing_viewed` | 접속해 첫 화면이 열릴 때(페이지 로드당 1회) | — | `AppNav` | 메인 지표(8.1)의 분모, 퍼널 1단계(8.2) |
| `question_viewed` | 쓰기 화면에 질문 카드 3개가 보일 때(페이지 로드당 1회) | — | `QuestionCards` | 퍼널 2단계 |
| `example_toggled` | "예시 답변 보기"를 펼칠 때(접을 때는 안 보냄) | `question_id`: 질문 번호 | `QuestionCards` | — |
| `question_selected` | 질문 카드를 고를 때(이미 고른 카드를 다시 누르면 안 보냄) | `question_id`, `question_type`(`fact`/`feeling`/`pick`), `position`(1~3) | `QuestionCards` | — |
| `write_cta_clicked` | 홈 상단 버튼을 누를 때 | `source`(`home_card`), `state`(`not_written`/`written`) | `TodayCard` | 쓰기 진입 경로(8.2) |
| `mood_selected` | 기분을 고를 때마다(해제는 없음) | `mood`: 1~5 | `MoodPicker` | — |
| `input_started` | 입력창에 처음 한글·영문자가 들어올 때(페이지 로드당 1회) | `input_lang`(`ko`/`en`) | `DiaryForm` | 퍼널 3단계 |
| `entry_submitted` | 제출 버튼을 누를 때 | `input_lang`(`ko`/`en`/`mixed`, 없으면 생략), `char_count`, `char_count_bucket`(`1_20`/`21_50`/`51_100`/`101_plus`), `mood`(1~5, 제출한 일기의 기분), `time_to_submit`(초, `input_started`가 없으면 생략) | `DiaryForm` | 퍼널 4단계 |
| `correction_viewed` | 방금 제출한 첨삭 결과(1단계)가 보일 때(첨삭 1건당 1회) | `highlight_count`, `latency_ms`(첨삭 요청부터 응답까지, 밀리초) | `WriteScreen` | **메인 지표 "첫 일기 완성률", D1·D3 재작성률**, 퍼널 5단계 |
| `correction_failed` | 첨삭 실패 안내가 보일 때 | `error_type`(`timeout`/`network`/`server`/`rate_limited`/`global_limit`/`billing`/`overloaded`/`invalid_input`), `latency_ms`(요청부터 실패까지, 밀리초) | `DiaryForm` | 실패율·실패 원인(AI 품질) |
| `correction_rated` | 👍/👎를 누를 때마다(해제 포함) | `rating`(`up`/`down`/`none`) | `RatingButtons` | — |
| `expressions_viewed` | 2단계(핵심 표현)가 보일 때(첨삭 1건당 1회) | — | `WriteScreen` | 퍼널 6단계 |
| `expressions_skipped` | 2단계에서 "건너뛰기"를 누를 때(저장한 표현이 있어 "다음"이면 안 보냄) | — | `ExpressionPicker` | 퍼널 이탈 구분 |
| `expression_saved` | 북마크로 표현 저장에 성공할 때 | `expression_index`(1~3) | `ExpressionPicker` | 퍼널 7단계(사용자 수) |
| `expression_unsaved` | 북마크를 다시 눌러 저장 해제에 성공할 때 | `expression_index`(1~3) | `ExpressionPicker` | — |
| `tomorrow_preview_viewed` | 내일의 질문 카드가 화면에 보일 때(위치별 페이지 로드당 1회) | `location`(`done`/`today_view`) | `TomorrowCard` | — |

### 홈·표현 노트·탭

| 이벤트 | 발생 시점 | 속성 | 코드 | 쓰이는 지표 |
|---|---|---|---|---|
| `calendar_viewed` | 홈(캘린더)에 들어올 때 1회(달을 넘길 때는 안 보냄) | — | `CalendarScreen` | — |
| `entry_detail_viewed` | 캘린더에서 일기가 있는 날짜를 눌러 상세를 열 때(없는 날은 안 보냄) | `days_ago`(오늘 = 0) | `CalendarScreen` | — |
| `saved_list_viewed` | 표현 노트 화면에 들어올 때 | — | `SavedList` | — |
| `saved_search_used` | 표현 노트에서 검색어를 처음 입력할 때(화면 진입당 1회) | — | `SavedList` | — |
| `saved_filter_used` | 주제 칩을 고를 때("전체"와 이미 고른 칩 제외) | `category`: 고른 주제 | `SavedList` | — |
| `tab_clicked` | 다른 탭을 누를 때(현재 탭은 안 보냄) | `tab`(`home`/`write`/`saved`) | `AppNav` | 쓰기 진입 경로(8.2) |

### 다시 볼 때 만족도 평가(F5)

| 이벤트 | 발생 시점 | 속성 | 코드 | 쓰이는 지표 |
|---|---|---|---|---|
| `review_prompt_shown` | 평가 모달이 실제로 뜰 때(0.8초 뒤) | `trigger`(`calendar`/`today_view`), `minutes_since_written`(`writtenAt`이 없으면 생략) | `ReviewPrompt` | 모달 응답률의 분모 |
| `review_submitted` | "보내기"에 성공할 때 | `csat`(1~5), `meaning_match`(1~3, 안 골랐으면 생략), `self_efficacy`(1~3, 안 골랐으면 생략), `pain_points`(배열, 0~1개), `minutes_since_written` | `ReviewPrompt` | CSAT 평균·4점 이상 비율, 의미 일치율, 학습 자신감, 모달 응답률의 분자 |
| `review_dismissed` | "다음에 할게요", 딤드 누르기, Esc로 닫을 때 | `answered_count`(0~4) | `ReviewPrompt` | 답하다 만 사람과 바로 닫은 사람 구분 |

## 6. 지표를 계산하는 방법

사용자 수로 세고, 모든 지표에서 `is_internal = false`로 거릅니다. (PRD 8장이 기준)

| 지표 | 계산 |
|---|---|
| 첫 일기 완성률 (메인) | `days_since_first_visit = 0`인 사용자 중 `correction_viewed`가 있는 수 ÷ `landing_viewed`가 있는 수 |
| D1 재작성률 | 첫 방문일에 `correction_viewed`가 있는 사용자 중 `days_since_first_visit = 1`에 다시 있는 비율. **날짜 기준 퍼널**(1단계 `days_since_first_visit = 0`, 2단계 `= 1`, 전환 기간 2일)이 공식 값. 리텐션 차트는 24시간 단위로 세어 참고용 |
| D3 재작성률 | 같은 방식. **D3 퍼널**(2단계 `= 3`, 전환 기간 4일). D1과 D3를 한 퍼널 단계로 묶지 않는다 |
| 첨삭 응답 시간 | `correction_viewed.latency_ms`의 p50, p90 |
| 첨삭 실패율 | `correction_failed` ÷ `entry_submitted`(이벤트 수) |
| 실패 원인 | `correction_failed.error_type`별 비율(`rate_limited`는 IP당, `global_limit`은 서비스 전체, `billing`은 AI 지출 한도·결제, `overloaded`는 AI 과부하·분당 제한으로 서버가 1회 재시도한 뒤에도 실패한 경우) |
| 기분 분포 | `entry_submitted.mood` |
| 입력 길이 구간 | `entry_submitted.char_count_bucket` |
| 퍼널 | `landing_viewed` → `question_viewed` → `input_started` → `entry_submitted` → `correction_viewed` → `expressions_viewed` → `expression_saved` |
| 쓰기 진입 경로 | `write_cta_clicked`(`state = not_written`)와 `tab_clicked`(`tab = write`) 비교 |
| CSAT 평균 | `review_submitted.csat` 평균 |
| CSAT 4점 이상 비율 | `csat ≥ 4`인 `review_submitted` ÷ 전체 `review_submitted` |
| 의미 일치율 | `meaning_match = 3`인 건 ÷ `meaning_match`가 있는 `review_submitted` |
| 학습 자신감 | `self_efficacy = 3`인 건 ÷ `self_efficacy`가 있는 `review_submitted` |
| 모달 응답률 | `review_submitted` ÷ `review_prompt_shown` |
| 아쉬웠던 점 | `csat ≤ 2`인 `review_submitted`의 `pain_points` 값별 비율 |

## 7. 확인하는 방법

- **콘솔(로컬)**: `npm run dev`로 열고 브라우저 개발자 도구 Console에서 `[event]`로 시작하는 줄을 봅니다.
- **시간대**: Amplitude 프로젝트 설정에서 시간대를 `Asia/Seoul`로 맞춥니다. 앱의 `days_since_first_visit`이 한국 시간 날짜이기 때문에, 이 설정이 달라지면 Amplitude 화면의 날짜와 어긋납니다.
- **Amplitude(프로덕션)**: 키를 설정하고 다시 배포한 뒤, `?internal=1`로 접속해 쓰면 `is_internal = true`로 들어옵니다. Amplitude의 사용자 활동(User Lookup)이나 실시간 보기에서 이벤트 이름과 속성이 위 표와 같은지 봅니다.
- **표와 코드가 맞는지**: `npm test`의 `tests/events.test.ts`가 PRD 6.7, `Events` 타입, 화면 코드, 이 문서의 이벤트 이름이 서로 같은지 확인합니다.

## 8. 점검 기록 (2026-12-11)

PRD 6.7의 이벤트 25개를 코드와 대조했습니다.

- 이벤트 이름: 25개 모두 PRD, `Events` 타입, 화면 코드에서 같습니다.
- 속성 이름: 25개 모두 PRD와 `Events` 타입이 같습니다.
- 발생 시점의 조건(한 번만 보내기, 해제는 안 보내기 등)도 코드가 PRD와 같게 동작함을 확인했습니다.
- 다른 점은 없었고, 한 가지만 손봤습니다. `entry_submitted`는 `input_lang`·`time_to_submit`이 없을 때 값 없는 속성을 넘기고 있었는데, 이제 `track()`이 값 없는 속성을 빼고 보냅니다. (PRD의 "담지 않는다"와 같은 뜻)
