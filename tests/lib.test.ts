import { describe, expect, it } from "vitest";
import questions from "@/data/questions.json";
import { isUsefulExpression, NOTHING_TO_FIX, normalizeCorrection } from "@/lib/correction";
import { toCategory } from "@/lib/category";
import { addDays, formatKoreanDate, toDateKey, toKstDateKey } from "@/lib/date";
import { expressionHighlights, splitByHighlights } from "@/lib/highlight";
import { charCountBucket, isSubmittable, toSingleLine } from "@/lib/input";
import { BASE_DATE, getDailyQuestions, getTomorrowQuestion } from "@/lib/questions";
import {
  addExpressions,
  cardItems,
  cardsInMonth,
  filterCards,
  mergeSaved,
  removeCard,
  removeExpression,
  restoreItems,
  sortByNewest,
} from "@/lib/saved";
import { parseDiary, parseSaved } from "@/lib/storage";
import type { DiaryEntry } from "@/lib/types";

const raw = {
  corrected: "Talking with my friend cheered me up.",
  highlights: ["my friend"], // 모델이 보내도 쓰지 않는다.
  reasons: ["하나", "둘", "셋", "넷"],
  expressions: [
    { expression: "cheer someone up", match: "cheered me up", meaning: "기분을 좋게 하다" },
  ],
};

const entry: DiaryEntry = {
  date: "2026-12-07",
  questionId: questions[0].id,
  question: questions[0].en,
  questionKo: questions[0].ko,
  original: "친구 덕분에 기분이 좋아졌어",
  corrected: raw.corrected,
  highlights: ["cheered me up"],
  reasons: ["하나"],
  expressions: [
    { expression: "cheer someone up", meaning: "기분을 좋게 하다", category: "emotion" },
    { expression: "talk with", meaning: "~와 이야기하다", category: "people" },
  ],
  mood: null,
};

describe("날짜와 질문", () => {
  it("월, 연도 경계를 넘긴다", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(toDateKey(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
    expect(formatKoreanDate("2026-12-07")).toContain("12월 7일");
  });

  it("한국 시간 자정에 날짜가 바뀐다", () => {
    expect(toKstDateKey(new Date("2026-12-07T14:59:59Z"))).toBe("2026-12-07");
    expect(toKstDateKey(new Date("2026-12-07T15:00:00Z"))).toBe("2026-12-08");
  });

  it("fact, feeling, pick 순서로 하나씩 고른다", () => {
    const today = getDailyQuestions(BASE_DATE);
    expect(today.map((question) => question.type)).toEqual(["fact", "feeling", "pick"]);
    expect(today.map((question) => question.id)).toEqual(
      ["fact", "feeling", "pick"].map((type) => questions.find((q) => q.type === type)?.id),
    );
  });

  it("유형별 15개를 돌고 다시 처음부터, 기준일 이전도 고른다", () => {
    const today = getDailyQuestions(BASE_DATE);
    expect(getDailyQuestions(addDays(BASE_DATE, 15))).toEqual(today);
    expect(getDailyQuestions(addDays(BASE_DATE, 1))).not.toEqual(today);
    expect(getDailyQuestions(addDays(BASE_DATE, -1))).toEqual(
      getDailyQuestions(addDays(BASE_DATE, 14)),
    );
  });

  it("내일 미리 보기는 다음 날의 첫 번째 카드", () => {
    expect(getTomorrowQuestion("2026-12-08")).toEqual(getDailyQuestions("2026-12-09")[0]);
  });
});

describe("입력", () => {
  it("공백만 있거나 200자를 넘으면 제출할 수 없다", () => {
    expect(isSubmittable("   ")).toBe(false);
    expect(isSubmittable("가".repeat(200))).toBe(true);
    expect(isSubmittable("가".repeat(201))).toBe(false);
    expect(toSingleLine("a\r\n\nb")).toBe("a b");
  });
});

describe("첨삭 응답 정리", () => {
  it("이유는 3개까지, 강조는 표현이 쓰인 곳만", () => {
    const result = normalizeCorrection(raw, "친구");
    expect(result?.reasons).toEqual(["하나", "둘", "셋"]);
    expect(result?.highlights).toEqual(["cheered me up"]);
  });

  it("고친 곳이 없어도 표현은 강조하고 안내한다", () => {
    const result = normalizeCorrection(raw, raw.corrected);
    expect(result?.highlights).toEqual(["cheered me up"]);
    expect(result?.reasons).toEqual([NOTHING_TO_FIX]);
  });

  it("표현이나 이유가 없으면 실패로 처리한다", () => {
    // 표현이 하나도 없어도 첨삭은 성공이다.
    expect(normalizeCorrection({ ...raw, expressions: [] }, "친구")?.expressions).toEqual([]);
    expect(normalizeCorrection({ ...raw, reasons: [] }, "친구")).toBeNull();
    expect(normalizeCorrection(null, "친구")).toBeNull();
  });

  it("문장에 없는 match와 걸러 낸 표현은 강조하지 않는다", () => {
    const result = normalizeCorrection(
      {
        ...raw,
        expressions: [
          { expression: "so", match: "Talking", meaning: "그래서" },
          { expression: "talk with", match: "talked with", meaning: "~와 이야기하다" },
        ],
      },
      "친구",
    );
    expect(result?.highlights).toEqual([]);
    expect(result?.expressions).toHaveLength(1);
    expect(result?.expressions[0].match).toBeUndefined();
  });
});

describe("형광펜", () => {
  const marked = (text: string, highlights: string[]) =>
    splitByHighlights(text, highlights)
      .filter((segment) => segment.marked)
      .map((segment) => segment.text);

  it("단어 중간은 건너뛴다", () => {
    expect(splitByHighlights("It is a cat", ["a"])).toEqual([
      { text: "It is ", marked: false },
      { text: "a", marked: true },
      { text: " cat", marked: false },
    ]);
  });

  it("표현 구간은 대소문자를 무시하고 최대 3개, match가 없으면 글자 그대로 찾는다", () => {
    const text = "Stay home and doze off all day long.";
    expect(
      expressionHighlights(text, [
        { expression: "stay home" },
        { expression: "doze off", match: "doze off" },
        { expression: "cheer someone up" },
        { expression: "all day" },
        { expression: "day long" },
      ]),
    ).toEqual(["Stay home", "doze off", "all day"]);
  });

  it("겹치는 구간이 있어도 원문이 유지된다", () => {
    const text = "She cheered me up today.";
    const segments = splitByHighlights(text, ["cheered me", "me up"]);
    expect(segments.map((segment) => segment.text).join("")).toBe(text);
    expect(marked(text, ["cheered me", "me up"])).toEqual(["cheered me", " up"]);
  });
});

describe("저장", () => {
  it("선택한 표현만, 예문과 함께, 중복 없이 저장한다", () => {
    const selected = new Set(["cheer someone up"]);
    const once = addExpressions([], entry, selected);
    expect(once).toHaveLength(1);
    expect(once[0]).toMatchObject({ date: entry.date, example: entry.corrected });
    expect(addExpressions(once, entry, selected)).toHaveLength(1);
    expect(removeCard(once, "cheer someone up")).toEqual([]);
    expect(removeExpression(once, once[0].id)).toEqual([]);
  });

  it("최신 날짜가 위로 온다", () => {
    const older = addExpressions([], entry, new Set(["talk with"]));
    const newer = addExpressions([], { ...entry, date: "2026-12-08" }, new Set(["talk with"]));
    expect(sortByNewest([...older, ...newer])[0].date).toBe("2026-12-08");
  });

  it("깨진 저장 값은 무시한다", () => {
    expect(parseDiary("{")).toBeNull();
    expect(parseDiary("{}")).toBeNull();
    expect(parseSaved('{"a":1}')).toEqual([]);
    expect(parseSaved('[null,{"id":"x"}]')).toEqual([]);
  });
});

describe("표현 필터", () => {
  it("문장형과 접속어 단독만 제거한다", () => {
    const removed = ["so", "But", "because", "and", "It rains.", "How are you?", "So good!"];
    const kept = ["so long", "even though", "oversleep", "and so on", "so I just", "stay home"];
    expect(removed.filter(isUsefulExpression)).toEqual([]);
    expect(kept.filter(isUsefulExpression)).toEqual(kept);
  });

  it("걸러서 0개가 되면 빈 목록으로 성공한다", () => {
    const only = { ...raw, expressions: [{ expression: "so", meaning: "그래서" }] };
    expect(normalizeCorrection(only, "친구")?.expressions).toEqual([]);
  });
});

describe("표현 주제", () => {
  it("모르는 값과 빠진 값은 etc, 대소문자는 무시한다", () => {
    expect(["Emotion", "work_study", "sports", undefined, 1].map(toCategory)).toEqual([
      "emotion",
      "work_study",
      "etc",
      "etc",
      "etc",
    ]);
  });

  it("주제가 없는 이전 저장 표현은 etc로 읽는다", () => {
    const old = { id: "1", date: "2026-12-07", expression: "a", meaning: "뜻", example: "A." };
    expect(parseSaved(JSON.stringify([old]))[0].category).toBe("etc");
  });
});

describe("표현 노트", () => {
  const item = (date: string, expression: string, meaning = "뜻", category = "daily" as const) => ({
    id: `${date}:${expression}`,
    date,
    expression,
    meaning,
    category,
    example: `${expression} on ${date}`,
  });
  const saved = [
    item("2026-11-30", "Stay home", "옛 뜻"),
    item("2026-12-02", "doze off", "졸다"),
    item("2026-12-05", "stay home", "집에 있다"),
    item("2026-11-10", "all day", "하루 종일"),
  ];
  const cards = mergeSaved(saved);

  it("같은 표현은 합치고 최근 뜻과 예문 순서를 쓴다", () => {
    expect(cards.map((card) => card.key)).toEqual(["stay home", "doze off", "all day"]);
    expect(cards[0]).toMatchObject({ meaning: "집에 있다", date: "2026-12-05" });
    expect(cards[0].examples.map((example) => example.date)).toEqual(["2026-12-05", "2026-11-30"]);
  });

  it("합친 카드는 가장 최근 달에 넣는다", () => {
    expect(cardsInMonth(cards, "2026-12").map((c) => c.key)).toEqual(["stay home", "doze off"]);
    expect(cardsInMonth(cards, "2026-11").map((c) => c.key)).toEqual(["all day"]);
    expect(cardsInMonth(cards, "2026-10")).toEqual([]);
  });

  it("표현과 뜻을 검색하고 주제와 함께 거른다", () => {
    expect(filterCards(cards, "  STAY ", null).map((c) => c.key)).toEqual(["stay home"]);
    expect(filterCards(cards, "졸", null).map((c) => c.key)).toEqual(["doze off"]);
    expect(filterCards(cards, "", "food")).toEqual([]);
    expect(filterCards(cards, "all", "daily")).toHaveLength(1);
  });

  it("카드를 지우면 합친 항목이 모두 지워진다", () => {
    expect(removeCard(saved, "stay home").map((i) => i.expression)).toEqual(["doze off", "all day"]);
  });

  it("되돌리면 원래 순서로 살아나고, 두 번 넣지 않는다", () => {
    const removed = cardItems(saved, "stay home");
    const restored = restoreItems(removeCard(saved, "stay home"), removed);
    expect(restored).toEqual(saved);
    expect(restoreItems(restored, removed)).toEqual(saved);
  });
});

describe("글자 수 구간", () => {
  it.each([
    [1, "1_20"],
    [20, "1_20"],
    [21, "21_50"],
    [50, "21_50"],
    [51, "51_100"],
    [100, "51_100"],
    [101, "101_plus"],
    [200, "101_plus"],
  ])("%i자 → %s", (length, bucket) => {
    expect(charCountBucket(length)).toBe(bucket);
  });
});
