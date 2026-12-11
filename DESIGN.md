---
version: alpha
name: 끄적
description: 한국어로 써도 영어 일기가 되는 한 줄 일기 모바일 웹앱. 흰 바탕에 노란색 하나, 글자는 회색 단계로 구분한다.
colors:
  primary: "#ffe336"
  on-primary: "#1b1b1e"
  primary-subtle: "#fff8cf"
  secondary: "#efefef"
  on-secondary: "#1b1b1e"
  background: "#ffffff"
  surface: "#f8f8fa"
  foreground: "#111111"
  text-body: "#333333"
  muted-foreground: "#717171"
  placeholder: "#b3b3b3"
  border: "#d9d9d9"
  inverse-surface: "#333333"
  on-inverse: "#ffffff"
  danger: "#fd6868"
  on-danger: "#ffffff"
  overlay: "#00000066"
  mood-great: "#70aaff"
  mood-good: "#79c884"
  mood-neutral: "#b8bdc8"
  mood-bad: "#ffc170"
  mood-awful: "#fd6868"
typography:
  headline-lg:
    fontFamily: "Pretendard Variable, Pretendard, -apple-system, BlinkMacSystemFont, Apple SD Gothic Neo, Malgun Gothic, Roboto, sans-serif"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 1.4
  headline-md:
    fontFamily: "Pretendard Variable, Pretendard, -apple-system, BlinkMacSystemFont, Apple SD Gothic Neo, Malgun Gothic, Roboto, sans-serif"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.4
  title-md:
    fontFamily: "Pretendard Variable, Pretendard, -apple-system, BlinkMacSystemFont, Apple SD Gothic Neo, Malgun Gothic, Roboto, sans-serif"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.5
  body-md:
    fontFamily: "Pretendard Variable, Pretendard, -apple-system, BlinkMacSystemFont, Apple SD Gothic Neo, Malgun Gothic, Roboto, sans-serif"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: "Pretendard Variable, Pretendard, -apple-system, BlinkMacSystemFont, Apple SD Gothic Neo, Malgun Gothic, Roboto, sans-serif"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  label-lg:
    fontFamily: "Pretendard Variable, Pretendard, -apple-system, BlinkMacSystemFont, Apple SD Gothic Neo, Malgun Gothic, Roboto, sans-serif"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.25
  label-md:
    fontFamily: "Pretendard Variable, Pretendard, -apple-system, BlinkMacSystemFont, Apple SD Gothic Neo, Malgun Gothic, Roboto, sans-serif"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.25
  label-sm:
    fontFamily: "Pretendard Variable, Pretendard, -apple-system, BlinkMacSystemFont, Apple SD Gothic Neo, Malgun Gothic, Roboto, sans-serif"
    fontSize: 10px
    fontWeight: 500
    lineHeight: 1.25
  caption:
    fontFamily: "Pretendard Variable, Pretendard, -apple-system, BlinkMacSystemFont, Apple SD Gothic Neo, Malgun Gothic, Roboto, sans-serif"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  page-gutter: 20px
  card-padding: 16px
  touch-target: 44px
  tabbar-height: 65px
  app-max: 430px
rounded:
  sm: 4px
  md: 8px
  lg: 12px
  xl: 16px
  sheet: 24px
  full: 9999px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.md}"
    height: 48px
    padding: 16px
  button-primary-inline:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 16px
  button-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.on-secondary}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.md}"
    height: 48px
    padding: 16px
  chip:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: 32px
    padding: 16px
  chip-selected:
    backgroundColor: "{colors.foreground}"
    textColor: "{colors.on-inverse}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: 32px
    padding: 16px
  category-tag:
    backgroundColor: "{colors.background}"
    textColor: "{colors.muted-foreground}"
    typography: "{typography.caption}"
    rounded: "{rounded.sm}"
    padding: 8px
  search-input:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    height: 52px
    padding: 16px
  textarea:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: 16px
  card:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text-body}"
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: 16px
  card-info:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.muted-foreground}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    padding: 16px
  mood-option-selected:
    backgroundColor: "{colors.primary-subtle}"
    textColor: "{colors.foreground}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 8px
  nav-tab-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.xl}"
    width: 56px
    height: 50px
  toast:
    backgroundColor: "{colors.inverse-surface}"
    textColor: "{colors.on-inverse}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 16px
  review-dialog:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text-body}"
    typography: "{typography.headline-md}"
    rounded: "{rounded.xl}"
    padding: 16px
  rating-star:
    backgroundColor: "{colors.primary}"
    size: 40px
    height: 44px
    width: 44px
  choice-icon-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.text-body}"
    rounded: "{rounded.full}"
    size: 40px
  swipe-delete:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.on-danger}"
    rounded: "{rounded.md}"
    width: 96px
  bottom-sheet:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    typography: "{typography.headline-md}"
    rounded: "{rounded.sheet}"
    padding: 16px
  bottom-sheet-option-selected:
    backgroundColor: "{colors.primary-subtle}"
    textColor: "{colors.foreground}"
    typography: "{typography.headline-lg}"
    rounded: "{rounded.lg}"
  text-highlight:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.foreground}"
    typography: "{typography.body-md}"
  mood-face-great:
    textColor: "{colors.mood-great}"
    size: 30px
  mood-face-good:
    textColor: "{colors.mood-good}"
    size: 30px
  mood-face-neutral:
    textColor: "{colors.mood-neutral}"
    size: 30px
  mood-face-bad:
    textColor: "{colors.mood-bad}"
    size: 30px
  mood-face-awful:
    textColor: "{colors.mood-awful}"
    size: 30px
---

# 끄적 디자인 시스템

기준은 `design/` 폴더의 시안 20장입니다(홈 5장, 일기 쓰기 10장, 표현 노트 5장). 값은 시안 PNG(780px, 2배 해상도)에서 색은 픽셀로, 크기는 CSS px(시안 값의 절반)로 읽었습니다. 글자 크기는 눈으로 가늠한 값이라 코드에 옮길 때 시안과 겹쳐 보고 ±1px을 조정합니다. 시안과 `app/globals.css`가 다르면 시안이 맞고 코드를 바꿉니다.

## Overview

끄적은 하루 한 줄을 부담 없이 끄적이는 영어 일기 앱입니다. 화면은 조용합니다. 바탕은 흰색과 아주 옅은 회색이고, 글자는 검정에서 회색까지 네 단계이며, 노란색은 "지금 여기, 지금 이것"을 가리킬 때만 나옵니다. 문구는 "~해요" 체로 부드럽게 말하고, 빈 화면도 다음 행동을 알려 줍니다("오늘 한 줄부터 끄적여 보세요!").

끄적은 **모바일 전용 웹앱**입니다. 시안은 휴대폰 화면(390px 폭)만 있고, 그 시안이 곧 전체 기준입니다. 지원 폭은 360~430px이고 디자인 기준은 390px입니다. 화면이 430px보다 넓으면(PC, 태블릿) 앱 영역을 최대 430px로 가운데 두고, 바깥은 `surface`로 채웁니다. 구성은 이렇습니다.

- 하단 탭 4개: 홈, 오늘 일기, 표현노트, 마이페이지. 현재 탭은 노란 캡슐 안에 진한 아이콘과 굵은 글자로 표시합니다. 아이콘 모양은 현재 탭과 아닌 탭이 같습니다.
- 홈은 왼쪽 로고와 오른쪽 알림 아이콘이 머리글입니다. 나머지 화면은 가운데 제목이고, 오늘 일기 화면만 오른쪽에 안내(i) 아이콘이 있습니다. 표현 노트에는 없습니다.
- 화면 안은 옅은 회색 띠(`surface`)로 구역을 나눕니다(홈의 인사말, 캘린더, 선택한 날의 일기).

## Colors

노란색은 하나뿐입니다. 색 이름이 아니라 역할로 부릅니다.

- **primary (#ffe336):** 한 화면의 가장 중요한 동작(저장, 다음, 확인), 현재 탭 캡슐, 캘린더의 오늘 표시, 일기 속 핵심 표현을 칠하는 형광펜, 평가 모달에서 고른 별과 고른 아이콘 원입니다. 모두 "지금 여기"를 뜻합니다. 그 위의 글자는 반드시 `on-primary`(#1b1b1e)입니다.
- **primary-subtle (#fff8cf):** 고른 것의 은은한 바탕입니다. 선택한 기분, 연월 선택 시트의 선택 행, 좋아요 버튼, 선택한 날짜 칸에 씁니다. 비활성 primary 버튼 바탕으로도 쓰는데(#fff9d7), 이때 글자는 #d1d1d2로 흐리게 합니다.
- **secondary (#efefef):** 보조 동작입니다("취소", "건너뛰기"). 글자는 `on-secondary`입니다.
- **background / surface (#ffffff / #f8f8fa):** 바탕과 한 단계 낮은 영역입니다. 안내 박스, 질문 카드, 예문 박스, 구역 구분 띠, 라디오의 빈 원, 430px보다 넓은 화면에서 앱 영역 바깥 바탕이 surface입니다.
- **글자 네 단계:** `foreground`(#111111, 제목·아이콘·고른 칩), `text-body`(#333333, 표현 이름·질문), `muted-foreground`(#717171, 뜻·날짜·개수·라벨), `placeholder`(#b3b3b3, 입력 안내와 개인정보 안내). 제목 글자는 순검정(#000)에 가깝게 씁니다.
- **border (#d9d9d9):** 카드, 입력창, 칩, 카테고리 태그의 1px 테두리입니다. 선택한 카드와 입력 중인 검색창은 테두리가 `foreground` 쪽으로 진해집니다.
- **inverse-surface (#333333):** 토스트("표현이 삭제되었어요!", "고마워요! 더 좋은 끄적을 만들게요") 바탕이고 글자는 `on-inverse`(흰색)입니다.
- **danger (#fd6868):** 스와이프해서 나오는 삭제 칸의 바탕이고 흰 휴지통 아이콘을 얹습니다. 삭제 말고는 쓰지 않습니다.
- **overlay (#00000066):** 시트와 평가 모달이 열릴 때 뒤 화면을 40% 어둡게 합니다.
- **mood-\*:** 기분 얼굴 5단계입니다. Lucide 얼굴 아이콘의 색(선 색)으로 씁니다. 최고예요(파랑 #70aaff), 좋아요(초록 #79c884), 그저 그래요(회색 #b8bdc8), 별로예요(주황 #ffc170), 최악이에요(빨강 #fd6868). 기분 아이콘에서만 쓰고, 캘린더 날짜와 일기 제목 옆에도 같은 얼굴을 씁니다.

## Typography

폰트는 **Pretendard**입니다. 한글과 영문 모두 같은 서체로 읽히고, 영어 표현("night person")과 한국어 뜻이 한 줄에 같이 나와도 어색하지 않습니다. 폰트가 없는 환경에서는 시스템 폰트(`-apple-system`, Apple SD Gothic Neo, Malgun Gothic)로 대신합니다. 줄바꿈은 `word-break: keep-all`로 단어 단위를 지킵니다. 자간은 모든 글자에 -0.4%(`letter-spacing: -0.004em`) 하나를 씁니다.

- **headline-lg (22px, 600):** 화면 첫머리의 안내 문장("한국어로 한 줄만 써도 오늘의 영어 일기가 돼요")과 일기 제목("12월 9일 수요일의 일기").
- **headline-md (18px, 600):** 가운데 화면 제목("표현 노트"), 구역 제목("오늘의 질문들", "2026년 12월").
- **title-md (16px, 600):** 질문 카드의 영어 질문, 홈 버튼.
- **body-md (16px, 400):** 일기 본문, 고친 문장(줄 높이 24px), 입력 앞의 이름("오늘 기분은 어때요?", "일기 작성"), 입력창 글자. 입력창은 시안이 14px이지만 16px 아래로 내리지 않습니다. iOS가 입력할 때 화면을 확대합니다.
- **body-sm (14px, 400):** 한국어 뜻(질문 카드), 고친 이유, 핵심 표현 단계 안내, 안내 문구, 토스트, 표현 카드의 영어 표현(600).
- **label-lg (16px, 600):** 버튼 글자.
- **label-md (13px, 400):** 칩, 상자 안팎의 이름표("질문", "고친 이유", "첨삭이 어땠나요?"), 핵심 표현 카드의 뜻, 표현 노트의 예문.
- **label-sm (10px, 500):** 탭 바 라벨.
- **caption (12px, 400):** 글자 수(0/200자), 카테고리 태그, 표현 노트의 뜻과 날짜와 개수, "예시 답변 보기", 기분 라벨.
- **calendar:** 요일 12px, 날짜 숫자 14px(오늘은 20×20px, 모서리 4px의 노랑 박스), 연월 18px(표현 노트의 연월은 16px).

시안의 글자 크기는 시안 이미지의 글자 폭을 같은 글꼴로 잰 값에 맞춘 것입니다. 화면 제목을 뺀 대부분의 본문은 14px 안팎이고, 16px 이상은 제목과 버튼, 일기 본문에만 씁니다.

굵기는 400, 500, 600 세 가지만 씁니다.

## Layout

간격의 기본 단위는 4px입니다. 시안 기준으로 정리하면 이렇습니다.

- 화면 좌우 여백은 20px, 카드 안쪽 여백은 16px입니다. 구역 구분 띠는 이 여백을 뚫고 화면 폭을 꽉 채웁니다.
- 카드와 카드 사이는 8~10px, 구역 사이는 24~32px입니다. 구역을 가르는 옅은 회색 띠(divider)는 높이 8px이고, 그 아래 간격은 16px입니다.
- 버튼은 화면 폭을 꽉 채우는 CTA(높이 48px)와 글자 길이만큼의 인라인 버튼(높이 40px) 두 가지입니다. 칩은 높이 32px이고 한 줄로 두고 넘치면 가로로 스크롤합니다(스크롤 막대는 숨깁니다).
- 하단 탭 바는 높이 65px입니다. 위쪽 선에서 캡슐까지 8px, 캡슐 50px, 아래 7px이고, 현재 탭 캡슐은 56×50px입니다. 내비게이션은 화면 폭과 상관없이 이 하단 탭 바 하나입니다.
- 앱 영역은 최대 430px(`app-max`)이고 가운데에 둡니다. 브레이크포인트, 사이드바, 넓은 화면용 틀과 콘텐츠 폭, 2열 배치는 없습니다.
- 화면에 고정된 요소(하단 탭 바, 시트, 딤드, 토스트)는 브라우저 전체 폭이 아니라 앱 영역 안에 맞춥니다. PC에서도 앱 영역 밖으로 넓게 펼쳐지지 않습니다.
- 손가락으로 누르는 요소는 높이와 너비를 44px 이상으로 둡니다. 시안의 칩(32px)은 눈에 보이는 크기이고, 누를 수 있는 영역은 44px까지 넓힙니다.

## Elevation & Depth

그림자를 쓰지 않습니다. 구분은 1px 테두리와 `surface` 바탕으로 합니다.

- 눌러서 고르는 카드와 입력창은 `border` 테두리, 읽기만 하는 안내와 질문은 테두리 없는 `surface` 박스입니다.
- 고른 카드는 테두리를 `foreground` 색으로 진하게 합니다(그림자나 색 채움 대신).
- 위에 뜨는 것은 하단 시트(연월 선택, 안내), 가운데 모달(만족도 평가), 토스트뿐입니다. 시트는 `overlay`로 뒤를 가리고 위쪽 모서리를 24px 둥글게 하며 손잡이 막대를 둡니다. 모달도 `overlay`로 뒤를 가리지만 손잡이 막대 없이 모서리를 16px 둥글게 합니다. 토스트는 탭 바 바로 위에 뜹니다. 시트, 모달, 딤드, 토스트는 앱 영역 안에만 보입니다.
- 모달에는 그림자도 `ring`도 쓰지 않습니다(shadcn `Dialog` 기본값의 `ring-1`을 지웁니다).
- shadcn 기본 `Card`의 `shadow-xs`와 `ring-1`은 시안에 없으므로 쓰지 않습니다.

## Shapes

모서리는 네 단계와 원입니다.

- **sm (4px):** 카테고리 태그("일상", "기타").
- **md (8px):** 버튼, 칩, 기분 선택 버튼, 토스트.
- **lg (12px):** 카드, 입력창, 안내 박스, 선택 행.
- **xl (16px):** 탭 바의 현재 탭 캡슐.
- **sheet (24px):** 하단 시트의 위쪽 모서리.
- **xl (16px)**은 평가 모달의 모서리에도 씁니다.
- **full:** 완료 화면 그림의 노란 원, 라디오 버튼, 평가의 아이콘 원.
- 캘린더의 오늘 표시는 20×20px 박스이고 모서리는 4px(`sm`)입니다.

## Components

shadcn 컴포넌트(`components/ui`)의 기본값은 시안과 다릅니다(버튼 높이 36px, 카드 그림자 등). 쓸 때 시안 값으로 덮어씁니다. Base UI 기반이라 `asChild` 대신 `render` prop을 씁니다.

- **Button:** primary(노랑), secondary(옅은 회색) 두 종류가 시안에 있습니다. 비활성 primary는 옅은 노랑 바탕에 흐린 글자입니다. 링크 형태(`예시 답변 보기`, `되돌리기`)는 밑줄 글자입니다.
- **Chip:** 카테고리 필터와 평가의 "아쉬웠던 점"(여러 개 선택). 선택하면 `foreground` 바탕에 흰 글자입니다.
- **Input:** 검색창은 왼쪽 돋보기, 입력 중에는 오른쪽 지우기(X) 버튼과 진한 테두리입니다. 일기 입력창은 여러 줄이고 오른쪽 아래에 글자 수를 보여 줍니다.
- **Card:** 고를 수 있는 질문 카드는 왼쪽 라디오 + 영어 질문 + 한국어 뜻 + "예시 답변 보기" 링크입니다. 표현 카드는 카테고리 태그, 영어 표현, 뜻, 오른쪽 펼침(V) 또는 북마크 아이콘입니다. 펼치면 예문 박스(핵심 표현은 형광펜)와 날짜가 나옵니다.
- **Radio:** 질문 카드의 라디오는 지름 20px 원입니다. 선택하지 않으면 `surface` 바탕에 옅은 회색 테두리(`border` 60%)이고, 선택하면 `foreground` 색의 원 한가운데에 지름 9px의 흰 구멍이 있는 도넛 모양입니다. 카드 테두리도 함께 진해집니다.
- **Bottom sheet:** 연월 선택과 오늘 일기 안내(ⓘ)가 같은 틀을 씁니다. 연월 선택은 두 열 목록에서 가운데 행이 `primary-subtle`로 칠해지고, 아래에 취소(secondary)와 확인(primary)이 나란히 있습니다. 안내 시트(`design/write-info.png`)는 손잡이 막대(32×4px), 가운데 제목(18px, 600), 항목 3개, 안내 박스, 확인(primary) 버튼입니다. 항목은 52px `primary-subtle` 원 안의 Lucide 아이콘(24px) + 제목(14px, 600, `text-body`) + 설명 2줄(13px, 줄 높이 18px, `muted-foreground`)이고, 항목 사이는 22px입니다. 안내 박스는 `surface` 바탕, 12px 모서리, 12px 글자 2줄을 가운데 정렬해 `placeholder` 색으로 씁니다. 둘 다 `overlay`가 뒤를 가립니다. shadcn `Dialog`는 가운데에 뜨는 창이라 시트에는 쓰지 않고(시트는 `Sheet`, `components/ui/sheet.tsx`), 만족도 평가 모달에만 씁니다.
- **Calendar day:** 날짜 숫자 14px, 기분 아이콘 18px입니다. 오늘은 숫자를 20×20px, 모서리 4px의 `primary` 박스로 감쌉니다. 일기가 없는 날도 오늘까지는 눌러서 선택할 수 있고(`primary-subtle` 칸, 기분 아이콘 자리는 비움), 오늘 이후 날짜는 선택할 수 없습니다. 선택한 날에 일기가 없으면 아래 안내 박스에 "이 날은 끄적이지 않았어요."가 나옵니다.
- **Swipe delete:** 카드를 왼쪽으로 밀면 47px 폭의 `danger` 칸이 나옵니다. 칸은 오른쪽 모서리만 12px 둥글고 왼쪽은 직각이며, 열린 카드의 오른쪽 모서리도 직각이 됩니다.
- **Icons:** 아이콘은 `lucide-react` 하나만 씁니다(로고 `logo.png`만 예외). 선 굵기는 2 하나, 크기는 탭·머리글·평가·북마크 24px처럼 정해 둔 값, 색은 글자색(`currentColor`)입니다. 탭은 `House`·`PencilLine`·`Bookmark`·`User`, 머리글은 `Bell`·`Info`, 평가는 `ThumbsUp`·`ThumbsDown`, 검색은 `Search`·`CircleX`, 펼침과 달력 이동은 `ChevronDown`·`ChevronLeft`·`ChevronRight`, 삭제는 `Trash2`입니다. 북마크와 선택한 👍/👎만 `fill="currentColor"`로 채워 상태를 보여 줍니다.
- **Mood icons:** 최고예요 `Laugh`, 좋아요 `Smile`, 그저 그래요 `Meh`, 별로예요 `Frown`, 최악이에요 `Angry`를 `mood-*` 색으로 씁니다. 달력 칸 18px, 제목 옆 20px, 선택·이미 쓴 일기 30px에서 모두 같은 아이콘입니다. "오늘은 이미 한 줄 일기를 끄적였어요" 화면에서 기분 아이콘과 라벨 사이는 8px입니다.
- **Done illustration:** `PencilLine` 64px을 `primary` 배경 원 위에 둡니다.
- **Review dialog (만족도 평가 및 리뷰):** 가운데에 뜨는 모달로 시안 `design/write-feedback.png`, `write-feedback-bad.png`를 따릅니다. 390px에서 폭 326px(좌우 32px), 모서리 16px, 안쪽 여백 16px(위 23px)입니다. 위에서부터 제목(18px, 600, 가운데), 별, (Q4 박스), 질문 2개(14px, `text-body`, 가운데), "보내기"(primary, 높이 40px), "다음에 할게요"(글자 버튼)입니다. 내용이 길면 모달 안에서 스크롤합니다(최대 높이 화면의 85%). 모두 Lucide·역할 토큰만 씁니다.
- **Rating star:** 44×44px 버튼 5개를 가운데에 두고 별은 `Star` 40px입니다. 테두리 없이 색만 채웁니다. 고른 별과 그 앞의 별은 `primary`, 나머지는 `secondary`입니다. 별 아래에 글자는 없습니다(점수 라벨은 스크린리더용).
- **Icon choice:** 질문 아래에 3열로 지름 40px 원과 라벨(13px, `muted-foreground`)을 둡니다. 원 안은 Lucide 아이콘 24px입니다. 고르지 않은 원은 `secondary` 바탕에 `muted-foreground` 아이콘, 고른 원은 `primary` 바탕에 `text-body` 아이콘입니다. 별과 원은 `radiogroup`으로 화살표 키로도 고릅니다.
- **Pain-point box:** 평점 2 이하일 때만 별 아래에 나오는 `surface` 박스(모서리 12px)입니다. 제목은 14px `muted-foreground`, 칩은 높이 28px·모서리 6px·글자 12px·간격 6px이며 `background` 바탕, 선택하면 `foreground` 바탕에 흰 글자입니다. 하나만 고릅니다.
- **Toast:** 삭제 직후 "표현이 삭제되었어요!"와 `되돌리기` 링크. 평가를 보내면 "고마워요! 더 좋은 끄적을 만들게요"가 3초 뜹니다(링크 없음).
- **Badge:** 시안에 없어서 현재 shadcn 기본값을 쓰되, 색은 이 문서의 역할 토큰으로 맞춥니다.

## Do's and Don'ts

- Do primary 버튼은 한 화면에 하나만 둡니다. 시트와 확인 단계에서도 하나이고, 짝이 되는 동작은 `secondary`입니다(취소/확인, 건너뛰기/다음).
- Don't 색을 hex나 `bg-yellow-400`처럼 직접 쓰지 않습니다. 항상 `bg-primary`, `text-muted-foreground` 같은 역할 이름을 씁니다.
- Do 노란색은 배경으로만 쓰고, 그 위 글자는 `on-primary`나 `foreground`로 둡니다. 노란 글자는 쓰지 않습니다.
- Don't 삭제 때 확인 창을 띄우지 않습니다. 스와이프로 `danger` 칸을 보여 주고, 지운 뒤 토스트의 "되돌리기"로 되살릴 수 있게 합니다.
- Do 눌러야 하는 요소는 44px 이상으로, 입력창 글자는 16px 이상으로 둡니다.
