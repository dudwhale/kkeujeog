import { readFileSync, readdirSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  EMPTY_DRAFT,
  EMPTY_PROMPT_STATE,
  MAX_REVIEW_DISMISSALS,
  afterDismissed,
  afterShown,
  answeredCount,
  canPromptReview,
  minutesSinceWritten,
  parseReview,
  parseReviewPromptState,
  setCsat,
  toReview,
  choosePainPoint,
  showsPainPoints,
  type ReviewPromptState,
} from "@/lib/review";
import {
  DIARIES_KEY,
  REVIEW_PROMPT_KEY,
  parseDiaries,
  readReviewPrompt,
  saveDiary,
  saveReview,
  writeReviewPrompt,
} from "@/lib/storage";
import type { DiaryEntry } from "@/lib/types";

const TODAY = "2026-12-11";

const entry: DiaryEntry = {
  date: TODAY,
  questionId: 1,
  question: "q",
  questionKo: "질문",
  original: "원문",
  corrected: "Corrected.",
  highlights: [],
  reasons: ["이유"],
  expressions: [],
  mood: 3,
  writtenAt: "2026-12-11T01:00:00.000Z",
};

const can = (over: Partial<Parameters<typeof canPromptReview>[0]> = {}) =>
  canPromptReview({ entryDate: TODAY, reviewed: false, today: TODAY, state: EMPTY_PROMPT_STATE, ...over });

describe("평가 모달을 띄울 조건", () => {
  it("오늘 일기이고 아직 평가하지 않았으면 띄운다", () => {
    expect(can()).toBe(true);
  });

  it("지난 날짜의 일기에서는 띄우지 않는다", () => {
    expect(can({ entryDate: "2026-12-10" })).toBe(false);
  });

  it("이미 평가한 일기에서는 띄우지 않는다", () => {
    expect(can({ reviewed: true })).toBe(false);
  });

  it("하루에 한 번만 띄운다. 다음 날에는 다시 띄운다", () => {
    const state = afterShown(EMPTY_PROMPT_STATE, TODAY);
    expect(state.lastShownDate).toBe(TODAY);
    expect(can({ state })).toBe(false);
    expect(can({ state, today: "2026-12-12", entryDate: "2026-12-12" })).toBe(true);
  });

  it("\"다음에 할게요\"를 누적 3번 누르면 더 띄우지 않는다", () => {
    let state: ReviewPromptState = EMPTY_PROMPT_STATE;
    for (let day = 1; day <= MAX_REVIEW_DISMISSALS; day++) {
      const date = `2026-12-${String(10 + day).padStart(2, "0")}`;
      expect(can({ today: date, entryDate: date, state })).toBe(true);
      state = afterDismissed(afterShown(state, date));
    }
    expect(state.dismissCount).toBe(3);
    expect(can({ today: "2026-12-14", entryDate: "2026-12-14", state })).toBe(false);
    expect(can({ today: "2027-01-01", entryDate: "2027-01-01", state })).toBe(false);
  });

  it("모달을 띄우기만 하고 닫지 않았으면 닫은 횟수는 늘지 않는다", () => {
    expect(afterShown(EMPTY_PROMPT_STATE, TODAY).dismissCount).toBe(0);
  });
});

describe("띄운 기록 저장", () => {
  let data: Map<string, string>;
  beforeEach(() => {
    data = new Map();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) => data.get(key) ?? null,
        setItem: (key: string, value: string) => void data.set(key, value),
        removeItem: (key: string) => void data.delete(key),
      },
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("기록이 없거나 깨졌으면 한 번도 띄우지 않은 것으로 본다", () => {
    expect(readReviewPrompt()).toEqual(EMPTY_PROMPT_STATE);
    data.set(REVIEW_PROMPT_KEY, "{oops");
    expect(readReviewPrompt()).toEqual(EMPTY_PROMPT_STATE);
    expect(parseReviewPromptState('{"lastShownDate":5,"dismissCount":"2"}')).toEqual(EMPTY_PROMPT_STATE);
    expect(parseReviewPromptState('{"lastShownDate":"2026-12-11","dismissCount":2.9}')).toEqual({
      lastShownDate: "2026-12-11",
      dismissCount: 2,
    });
  });

  it("저장한 기록을 다시 읽는다", () => {
    expect(writeReviewPrompt({ lastShownDate: TODAY, dismissCount: 2 })).toBe(true);
    expect(readReviewPrompt()).toEqual({ lastShownDate: TODAY, dismissCount: 2 });
  });

  it("평가를 일기에 저장하고, 새로 읽어도 남으며, 다른 값은 그대로다", () => {
    saveDiary(entry);
    saveDiary({ ...entry, date: "2026-12-10" });
    const review = toReview({ ...EMPTY_DRAFT, csat: 2, meaningMatch: 1, painPoint: "hard_reason" }, new Date("2026-12-11T02:00:00Z"))!;
    expect(saveReview(TODAY, review)).toBe(true);

    const store = parseDiaries(data.get(DIARIES_KEY) ?? null);
    expect(store[TODAY].review).toEqual(review);
    expect(store[TODAY].writtenAt).toBe(entry.writtenAt);
    expect(store[TODAY].corrected).toBe("Corrected.");
    expect(store["2026-12-10"].review).toBeUndefined();
  });

  it("없는 날짜에는 저장하지 못한다", () => {
    expect(saveReview(TODAY, { csat: 5, reviewedAt: "2026-12-11T00:00:00.000Z" })).toBe(false);
  });

  it("읽을 수 없는 평가는 없는 것으로 보고 일기는 그대로 읽는다", () => {
    data.set(
      DIARIES_KEY,
      JSON.stringify({ [TODAY]: { ...entry, review: { csat: 9, reviewedAt: "x" }, writtenAt: "아님" } }),
    );
    const read = parseDiaries(data.get(DIARIES_KEY) ?? null)[TODAY];
    expect(read.corrected).toBe("Corrected.");
    expect(read.review).toBeUndefined();
    expect(read.writtenAt).toBeUndefined();
  });

  it("평가와 작성 시각이 없는 이전 일기도 읽는다", () => {
    const old: Partial<DiaryEntry> = { ...entry };
    delete old.writtenAt;
    data.set(DIARIES_KEY, JSON.stringify({ [TODAY]: old }));
    const read = parseDiaries(data.get(DIARIES_KEY) ?? null)[TODAY];
    expect(read.review).toBeUndefined();
    expect(read.writtenAt).toBeUndefined();
  });
});

describe("평가 응답", () => {
  it("Q4는 Q1이 2점 이하일 때만 묻고, 3점 이상으로 바꾸면 고른 칩을 지운다", () => {
    expect(showsPainPoints(1)).toBe(true);
    expect(showsPainPoints(2)).toBe(true);
    expect(showsPainPoints(3)).toBe(false);
    expect(showsPainPoints(null)).toBe(false);

    const draft = choosePainPoint(setCsat(EMPTY_DRAFT, 2), "too_hard");
    expect(draft.painPoint).toBe("too_hard");
    expect(setCsat(draft, 1).painPoint).toBe("too_hard");
    expect(setCsat(draft, 3).painPoint).toBeNull();
    // 다시 2점 이하로 돌아가도 지운 값은 되살아나지 않는다.
    expect(setCsat(setCsat(draft, 5), 1).painPoint).toBeNull();
  });

  it("Q4는 하나만 고른다. 다른 칩을 누르면 바뀌고, 같은 칩을 다시 누르면 해제된다", () => {
    let draft = setCsat(EMPTY_DRAFT, 1);
    draft = choosePainPoint(draft, "awkward_english");
    draft = choosePainPoint(draft, "over_corrected");
    expect(draft.painPoint).toBe("over_corrected");
    expect(choosePainPoint(draft, "over_corrected").painPoint).toBeNull();
  });

  it("Q1이 없으면 보낼 수 없다", () => {
    expect(toReview({ ...EMPTY_DRAFT, meaningMatch: 3 }, new Date())).toBeNull();
  });

  it("고른 질문만 담고, 3점 이상이면 아쉬운 점은 담지 않는다", () => {
    const now = new Date("2026-12-11T03:00:00Z");
    expect(toReview(setCsat(EMPTY_DRAFT, 5), now)).toEqual({ csat: 5, reviewedAt: now.toISOString() });
    expect(toReview({ ...setCsat(EMPTY_DRAFT, 3), selfEfficacy: 3, painPoint: "etc" }, now)).toEqual({
      csat: 3,
      selfEfficacy: 3,
      reviewedAt: now.toISOString(),
    });
    expect(toReview({ ...setCsat(EMPTY_DRAFT, 2), painPoint: "etc" }, now)?.painPoints).toEqual(["etc"]);
  });

  it("닫기 전에 답한 질문 수를 센다", () => {
    expect(answeredCount(EMPTY_DRAFT)).toBe(0);
    expect(answeredCount(setCsat(EMPTY_DRAFT, 2))).toBe(1);
    expect(answeredCount({ ...setCsat(EMPTY_DRAFT, 2), meaningMatch: 1, selfEfficacy: 2 })).toBe(3);
    expect(answeredCount(choosePainPoint({ ...setCsat(EMPTY_DRAFT, 2), meaningMatch: 1, selfEfficacy: 2 }, "etc"))).toBe(4);
    expect(answeredCount({ ...EMPTY_DRAFT, meaningMatch: 3 })).toBe(1); // Q1 없이 선택 질문만 답한 경우
  });

  it("저장된 평가에서 쓸 수 있는 값만 읽는다", () => {
    expect(parseReview({ csat: 3, meaningMatch: 5, selfEfficacy: 2, painPoints: ["nope", "too_easy", "etc"], reviewedAt: "t" })).toEqual({
      csat: 3,
      selfEfficacy: 2,
      painPoints: ["too_easy"], // 하나만 읽는다
      reviewedAt: "t",
    });
    expect(parseReview({ csat: 0, reviewedAt: "t" })).toBeUndefined();
    expect(parseReview(null)).toBeUndefined();
  });

  it("작성 후 지난 분을 내림해서 구하고, 작성 시각이 없으면 생략한다", () => {
    const now = new Date("2026-12-11T01:07:59Z");
    expect(minutesSinceWritten(entry.writtenAt, now)).toBe(7);
    expect(minutesSinceWritten("2026-12-11T01:08:00Z", now)).toBe(0); // 시계가 어긋나도 음수는 없다
    expect(minutesSinceWritten(undefined, now)).toBeUndefined();
    expect(minutesSinceWritten("아님", now)).toBeUndefined();
  });
});

describe("띄우는 곳 규칙 (작성 흐름과 \"홈으로\"에서는 띄우지 않는다)", () => {
  it("평가 모달은 홈 캘린더와 \"이미 작성한 오늘 일기\" 화면에만 붙어 있다", () => {
    const users = readdirSync("components")
      .filter((file) => file.endsWith(".tsx") && file !== "ReviewPrompt.tsx")
      .filter((file) => readFileSync(`components/${file}`, "utf8").includes("<ReviewPrompt"))
      .sort();
    expect(users).toEqual(["CalendarScreen.tsx", "WriteSteps.tsx"]);

    // WriteSteps에서는 AlreadyWritten 안에만 있다. 결과·완료 단계에는 없다.
    const steps = readFileSync("components/WriteSteps.tsx", "utf8");
    expect(steps.indexOf("<ReviewPrompt")).toBeGreaterThan(steps.indexOf("export function AlreadyWritten"));
    expect(steps.match(/<ReviewPrompt/g)).toHaveLength(1);
    expect(steps).toContain('trigger="today_view"');
    expect(readFileSync("components/CalendarScreen.tsx", "utf8")).toContain('trigger="calendar"');
  });

  it("완료 화면의 \"홈으로\"는 날짜를 싣지 않아 오늘 일기가 저절로 열리지 않는다", () => {
    const steps = readFileSync("components/WriteSteps.tsx", "utf8");
    expect(steps).toMatch(/<Link href="\/" className="btn-primary mt-6">\s*홈으로/);
    // 홈(캘린더)은 주소의 날짜로 선택하지 않고 선택 없이 시작한다.
    const calendar = readFileSync("components/CalendarScreen.tsx", "utf8");
    expect(calendar).not.toContain("useSearchParams");
    expect(calendar).toContain("useState<string | null>(null)");
  });
});
