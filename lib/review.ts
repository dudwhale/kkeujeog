/** 다시 볼 때 만족도 평가(PRD F5)의 값과 규칙. 화면 코드는 여기 있는 규칙만 따른다. */

export type Csat = 1 | 2 | 3 | 4 | 5;
export type Level = 1 | 2 | 3;
export type PainPoint = "awkward" | "reason_hard" | "question" | "slow" | "etc";

export type Review = {
  csat: Csat;
  meaningMatch?: Level;
  selfEfficacy?: Level;
  painPoints?: PainPoint[];
  reviewedAt: string; // ISO 8601
};

/** 모달을 띄운 기록. 일기와 따로 보관한다. */
export type ReviewPromptState = {
  lastShownDate: string | null; // YYYY-MM-DD
  dismissCount: number;
};

export type ReviewTrigger = "calendar" | "today_view";

/** 상세가 보인 뒤 모달이 뜰 때까지 */
export const REVIEW_DELAY_MS = 800;
/** "다음에 할게요"로 이만큼 닫으면 더 띄우지 않는다. */
export const MAX_REVIEW_DISMISSALS = 3;
/** 보낸 뒤 토스트가 떠 있는 시간 */
export const REVIEW_TOAST_MS = 3000;
export const REVIEW_TOAST_TEXT = "고마워요! 더 좋은 끄적을 만들게요";

/** Q1이 이 점수 이하일 때만 Q4(아쉬웠던 점)를 묻는다. */
export const PAIN_POINT_MAX_CSAT = 3;

export const CSAT_OPTIONS: { value: Csat; label: string }[] = [
  { value: 1, label: "별로예요" },
  { value: 2, label: "아쉬워요" },
  { value: 3, label: "괜찮아요" },
  { value: 4, label: "좋아요" },
  { value: 5, label: "최고예요" },
];

export const MEANING_MATCH_OPTIONS: { value: Level; label: string }[] = [
  { value: 1, label: "달라요" },
  { value: 2, label: "조금 달라요" },
  { value: 3, label: "똑같아요" },
];

export const SELF_EFFICACY_OPTIONS: { value: Level; label: string }[] = [
  { value: 1, label: "어려워요" },
  { value: 2, label: "잘 모르겠어요" },
  { value: 3, label: "쓸 수 있어요" },
];

export const PAIN_POINT_OPTIONS: { value: PainPoint; label: string }[] = [
  { value: "awkward", label: "첨삭이 어색해요" },
  { value: "reason_hard", label: "이유가 어려워요" },
  { value: "question", label: "질문이 별로예요" },
  { value: "slow", label: "오래 기다렸어요" },
  { value: "etc", label: "기타" },
];

export const isCsat = (value: unknown): value is Csat =>
  typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 5;

export const isLevel = (value: unknown): value is Level =>
  typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 3;

export const isPainPoint = (value: unknown): value is PainPoint =>
  PAIN_POINT_OPTIONS.some((option) => option.value === value);

export const EMPTY_PROMPT_STATE: ReviewPromptState = { lastShownDate: null, dismissCount: 0 };

/** 읽을 수 없는 값은 아직 한 번도 띄우지 않은 것으로 본다. */
export function parseReviewPromptState(raw: string | null): ReviewPromptState {
  if (!raw) return EMPTY_PROMPT_STATE;
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== "object" || data === null) return EMPTY_PROMPT_STATE;
    const { lastShownDate, dismissCount } = data as Record<string, unknown>;
    return {
      lastShownDate:
        typeof lastShownDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(lastShownDate)
          ? lastShownDate
          : null,
      dismissCount:
        typeof dismissCount === "number" && Number.isFinite(dismissCount) && dismissCount > 0
          ? Math.floor(dismissCount)
          : 0,
    };
  } catch {
    return EMPTY_PROMPT_STATE;
  }
}

/** 저장된 값에서 쓸 수 있는 평가만 꺼낸다. 값이 깨졌으면 없는 것으로 본다. */
export function parseReview(value: unknown): Review | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const data = value as Record<string, unknown>;
  if (!isCsat(data.csat) || typeof data.reviewedAt !== "string") return undefined;
  const review: Review = { csat: data.csat, reviewedAt: data.reviewedAt };
  if (isLevel(data.meaningMatch)) review.meaningMatch = data.meaningMatch;
  if (isLevel(data.selfEfficacy)) review.selfEfficacy = data.selfEfficacy;
  if (Array.isArray(data.painPoints)) {
    const points = data.painPoints.filter(isPainPoint);
    if (points.length > 0) review.painPoints = points;
  }
  return review;
}

/**
 * 오늘 작성한 일기를 다시 볼 때 평가 모달을 띄울지.
 * 작성 흐름(로딩·1·2단계·완료)과 "홈으로"는 이 함수를 부르지 않는다. 호출하는 곳이 두 곳(trigger)뿐이다.
 */
export function canPromptReview(input: {
  entryDate: string; // 보고 있는 일기의 날짜
  reviewed: boolean; // 이미 평가를 보낸 일기인지
  today: string;
  state: ReviewPromptState;
}): boolean {
  const { entryDate, reviewed, today, state } = input;
  if (entryDate !== today) return false; // 오늘 일기만
  if (reviewed) return false; // 이미 평가한 일기
  if (state.lastShownDate === today) return false; // 하루 최대 1번(같은 일기는 1번)
  return state.dismissCount < MAX_REVIEW_DISMISSALS;
}

/** 모달이 뜬 것을 기록한다. */
export function afterShown(state: ReviewPromptState, today: string): ReviewPromptState {
  return { ...state, lastShownDate: today };
}

/** "다음에 할게요", 딤드 누르기, Esc로 닫은 것을 기록한다. */
export function afterDismissed(state: ReviewPromptState): ReviewPromptState {
  return { ...state, dismissCount: state.dismissCount + 1 };
}

/** 작성 후 지난 분(내림). 작성 시각이 없거나 읽을 수 없으면 undefined */
export function minutesSinceWritten(writtenAt: string | undefined, now: Date): number | undefined {
  if (!writtenAt) return undefined;
  const written = Date.parse(writtenAt);
  if (Number.isNaN(written)) return undefined;
  return Math.max(0, Math.floor((now.getTime() - written) / 60_000));
}

/** 모달에서 고르고 있는 값 */
export type ReviewDraft = {
  csat: Csat | null;
  meaningMatch: Level | null;
  selfEfficacy: Level | null;
  painPoints: PainPoint[];
};

export const EMPTY_DRAFT: ReviewDraft = {
  csat: null,
  meaningMatch: null,
  selfEfficacy: null,
  painPoints: [],
};

export const showsPainPoints = (csat: Csat | null): boolean =>
  csat !== null && csat <= PAIN_POINT_MAX_CSAT;

/** Q1을 바꿀 때. 4점 이상이 되면 Q4의 값을 지운다. */
export function setCsat(draft: ReviewDraft, csat: Csat): ReviewDraft {
  return { ...draft, csat, painPoints: showsPainPoints(csat) ? draft.painPoints : [] };
}

/** 칩을 켜고 끈다. 순서는 목록 순서로 유지한다. */
export function togglePainPoint(draft: ReviewDraft, point: PainPoint): ReviewDraft {
  const chosen = new Set(draft.painPoints);
  if (chosen.has(point)) chosen.delete(point);
  else chosen.add(point);
  return {
    ...draft,
    painPoints: PAIN_POINT_OPTIONS.map((option) => option.value).filter((value) => chosen.has(value)),
  };
}

/** 닫기 전에 답한 질문 수(0~4). Q4는 칩을 하나 이상 골랐을 때만 센다. */
export function answeredCount(draft: ReviewDraft): number {
  return (
    (draft.csat !== null ? 1 : 0) +
    (draft.meaningMatch !== null ? 1 : 0) +
    (draft.selfEfficacy !== null ? 1 : 0) +
    (showsPainPoints(draft.csat) && draft.painPoints.length > 0 ? 1 : 0)
  );
}

/** Q1을 고르지 않았으면 null. 고르지 않은 선택 질문은 담지 않는다. */
export function toReview(draft: ReviewDraft, now: Date): Review | null {
  if (draft.csat === null) return null;
  const review: Review = { csat: draft.csat, reviewedAt: now.toISOString() };
  if (draft.meaningMatch !== null) review.meaningMatch = draft.meaningMatch;
  if (draft.selfEfficacy !== null) review.selfEfficacy = draft.selfEfficacy;
  if (showsPainPoints(draft.csat) && draft.painPoints.length > 0) review.painPoints = draft.painPoints;
  return review;
}
