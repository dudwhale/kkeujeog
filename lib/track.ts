import type { TabId } from "@/components/navigation";
import type { ErrorType } from "./api-client";
import type { Category } from "./category";
import { dayNumber, toDateKey } from "./date";
import type { InputLang } from "./input-lang";
import type { Mood } from "./mood";
import type { Csat, Level, PainPoint, ReviewTrigger } from "./review";
import type { QuestionType, Rating } from "./types";

export const FIRST_VISIT_KEY = "kkeujeokk:firstVisit";

export type PreviewLocation = "done" | "today_view";

/** 속성이 없는 이벤트는 undefined */
type Events = {
  landing_viewed: undefined;
  write_cta_clicked: { source: "home_card"; state: "not_written" | "written" };
  question_viewed: undefined;
  example_toggled: { question_id: number };
  question_selected: { question_id: number; question_type: QuestionType; position: number };
  mood_selected: { mood: Mood };
  input_started: { input_lang: "ko" | "en" };
  entry_submitted: { input_lang?: InputLang; char_count: number; time_to_submit?: number };
  correction_viewed: { highlight_count: number };
  correction_failed: { error_type: ErrorType };
  correction_rated: { rating: Rating | "none" };
  expressions_viewed: undefined;
  expressions_skipped: undefined;
  expression_saved: { expression_index: number }; // 카드 순서 1~3
  expression_unsaved: { expression_index: number };
  tomorrow_preview_viewed: { location: PreviewLocation };
  calendar_viewed: undefined;
  entry_detail_viewed: { days_ago: number };
  saved_list_viewed: undefined;
  saved_search_used: undefined;
  saved_filter_used: { category: Category };
  tab_clicked: { tab: TabId };
  review_prompt_shown: { trigger: ReviewTrigger; minutes_since_written?: number };
  review_submitted: {
    csat: Csat;
    meaning_match?: Level;
    self_efficacy?: Level;
    pain_points: PainPoint[];
    minutes_since_written?: number;
  };
  review_dismissed: { answered_count: number };
};

type Args<Name extends keyof Events> = Events[Name] extends undefined
  ? []
  : [properties: Events[Name]];

/** 첫 방문일은 값이 없을 때만 쓴다. 저장소를 쓸 수 없으면 0 */
function daysSinceFirstVisit(): number {
  try {
    const today = toDateKey(new Date());
    let first = window.localStorage.getItem(FIRST_VISIT_KEY);
    if (!first || !/^\d{4}-\d{2}-\d{2}$/.test(first)) {
      window.localStorage.setItem(FIRST_VISIT_KEY, today);
      first = today;
    }
    return Math.max(0, dayNumber(today) - dayNumber(first));
  } catch {
    return 0;
  }
}

/**
 * 이벤트 전송 지점. 수집 도구를 바꿀 때는 이 함수만 바꾼다.
 * 일기 원문이나 표현 내용은 담지 않는다.
 */
export function track<Name extends keyof Events>(name: Name, ...[properties]: Args<Name>): void {
  console.info("[event]", name, {
    ...(properties as object | undefined),
    days_since_first_visit: daysSinceFirstVisit(),
  });
}

const sent = new Set<string>();

/** 페이지 로드당 key별로 1회만 보낸다. */
export function trackOncePer<Name extends keyof Events>(
  key: string,
  name: Name,
  ...args: Args<Name>
): void {
  const id = `${name}:${key}`;
  if (sent.has(id)) return;
  sent.add(id);
  track(name, ...args);
}

/** 페이지 로드당 1회만 보낸다. */
export function trackOnce<Name extends keyof Events>(name: Name, ...args: Args<Name>): void {
  trackOncePer("", name, ...args);
}
