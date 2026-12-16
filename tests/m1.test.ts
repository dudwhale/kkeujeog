import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import questions from "@/data/questions.json";
import { requestCorrection } from "@/lib/api-client";
import { shouldEnterViaHome } from "@/lib/entry";
import { monthCells, shiftMonth, splitMonth, toMonth, yearRange } from "@/lib/calendar";
import { detectInputLang, firstLetterLang } from "@/lib/input-lang";
import {
  DIARIES_KEY,
  LEGACY_DIARY_KEY,
  migrateLegacyDiary,
  parseDiaries,
  saveDiary,
  saveRating,
} from "@/lib/storage";
import type { DiaryEntry } from "@/lib/types";

const entry: DiaryEntry = {
  date: "2026-12-08",
  questionId: questions[0].id,
  question: questions[0].en,
  questionKo: questions[0].ko,
  original: "원문",
  corrected: "Corrected.",
  highlights: [],
  reasons: ["이유"],
  expressions: [{ expression: "a", meaning: "뜻", category: "etc" }],
  mood: null,
};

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

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const stored = () => parseDiaries(data.get(DIARIES_KEY) ?? null);

describe("날짜별 일기 저장", () => {
  it("지난 일기를 덮어쓰지 않고, 손상된 항목도 지우지 않는다", () => {
    data.set(DIARIES_KEY, JSON.stringify({ "2026-12-01": { broken: true } }));
    saveDiary({ ...entry, date: "2026-12-07" });
    saveDiary(entry);
    expect(Object.keys(stored())).toEqual(["2026-12-07", "2026-12-08"]);
    expect(JSON.parse(data.get(DIARIES_KEY)!)["2026-12-01"]).toEqual({ broken: true });
  });

  it("전체가 깨졌으면 원본을 백업한다", () => {
    data.set(DIARIES_KEY, "{oops");
    saveDiary(entry);
    expect(data.get(`${DIARIES_KEY}:backup`)).toBe("{oops");
    expect(stored()[entry.date]).toEqual(entry);
  });

  it("평가를 저장하고 해제한다", () => {
    saveDiary(entry);
    expect(saveRating(entry.date, "up")).toBe(true);
    expect(stored()[entry.date].rating).toBe("up");
    saveRating(entry.date, undefined);
    expect(stored()[entry.date]).not.toHaveProperty("rating");
    expect(saveRating("2026-01-01", "up")).toBe(false);
  });

  it("기분을 저장하고, 없거나 잘못된 값은 null로 읽는다", () => {
    saveDiary({ ...entry, mood: 4 });
    expect(stored()[entry.date].mood).toBe(4);
    for (const mood of [undefined, 0, 6, "5"]) {
      data.set(DIARIES_KEY, JSON.stringify({ [entry.date]: { ...entry, mood } }));
      expect(stored()[entry.date].mood).toBeNull();
    }
  });

  it("이전 키의 일기를 옮기고 질문 번호와 뜻을 채운다", () => {
    const { date, question, original, corrected, highlights, reasons, expressions } = entry;
    const old = { date, question, original, corrected, highlights, reasons, expressions };
    data.set(LEGACY_DIARY_KEY, JSON.stringify(old));
    expect(parseDiaries(null, data.get(LEGACY_DIARY_KEY)!)[date]).toEqual(entry);
    migrateLegacyDiary();
    expect(stored()[date]).toEqual(entry);
    expect(data.has(LEGACY_DIARY_KEY)).toBe(false);
  });

  it("저장에 실패하면 이전 키를 남긴다", () => {
    data.set(LEGACY_DIARY_KEY, JSON.stringify(entry));
    window.localStorage.setItem = () => {
      throw new Error("quota");
    };
    migrateLegacyDiary();
    expect(data.has(LEGACY_DIARY_KEY)).toBe(true);
  });
});

describe("이벤트", () => {
  it("모든 이벤트에 앱 버전, 첫 방문 후 일수, 내부 트래픽 여부를 담고, 첫 방문일은 덮어쓰지 않는다", async () => {
    vi.resetModules();
    const { track, trackOnce, FIRST_VISIT_KEY } = await import("@/lib/track");
    const log = vi.spyOn(console, "info").mockImplementation(() => {});
    vi.useFakeTimers();

    // 기기 시간대와 상관없이 한국 시간 기준이다.
    vi.setSystemTime(new Date("2026-12-08T23:00:00+09:00"));
    trackOnce("landing_viewed");
    trackOnce("landing_viewed");
    vi.setSystemTime(new Date("2026-12-11T01:00:00+09:00"));
    track("correction_rated", { rating: "none" });

    const { APP_VERSION } = await import("@/lib/constants");
    const versions = { app_version: APP_VERSION, first_version: APP_VERSION };
    expect(data.get(FIRST_VISIT_KEY)).toBe("2026-12-08");
    expect(log.mock.calls).toEqual([
      ["[event]", "landing_viewed", { ...versions, days_since_first_visit: 0, is_internal: false }],
      ["[event]", "correction_rated", { rating: "none", ...versions, days_since_first_visit: 3, is_internal: false }],
    ]);
    log.mockRestore();
  });
});

describe("첫 방문 후 일수는 한국 시간 기준", () => {
  it("한국 날짜가 바뀌는 자정(UTC 15:00)에 하루가 올라간다", async () => {
    vi.resetModules();
    const { track } = await import("@/lib/track");
    const log = vi.spyOn(console, "info").mockImplementation(() => {});
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-08T14:59:00Z")); // KST 12-08 23:59
    track("calendar_viewed");
    vi.setSystemTime(new Date("2026-12-08T15:00:00Z")); // KST 12-09 00:00
    track("calendar_viewed");
    vi.setSystemTime(new Date("2026-12-11T14:59:00Z")); // KST 12-11 23:59
    track("calendar_viewed");
    vi.setSystemTime(new Date("2026-12-11T15:00:00Z")); // KST 12-12 00:00
    track("calendar_viewed");
    expect(log.mock.calls.map((call) => call[2].days_since_first_visit)).toEqual([0, 1, 3, 4]);
    expect(data.get("kkeujeokk:firstVisit")).toBe("2026-12-08");
    log.mockRestore();
  });
});

describe("첨삭 요청 실패 구분", () => {
  it.each([
    [429, "rate_limited"],
    [400, "invalid_input"],
    [504, "timeout"],
    [502, "server"],
    [503, "server"],
  ])("%i → %s", async (status, errorType) => {
    vi.stubGlobal("fetch", async () => new Response("{}", { status }));
    expect(await requestCorrection("q", "t")).toEqual({ ok: false, errorType });
  });

  it("503은 응답의 error 값으로 지출 한도·과부하를 구분하고, 그 밖의 503은 server다", async () => {
    const reply = (body: string) => async () => new Response(body, { status: 503 });
    vi.stubGlobal("fetch", reply('{"error":"billing"}'));
    expect(await requestCorrection("q", "t")).toEqual({ ok: false, errorType: "billing" });
    vi.stubGlobal("fetch", reply('{"error":"overloaded"}'));
    expect(await requestCorrection("q", "t")).toEqual({ ok: false, errorType: "overloaded" });
    vi.stubGlobal("fetch", reply('{"error":"server_error"}'));
    expect(await requestCorrection("q", "t")).toEqual({ ok: false, errorType: "server" });
    vi.stubGlobal("fetch", reply("not json"));
    expect(await requestCorrection("q", "t")).toEqual({ ok: false, errorType: "server" });
  });

  it("429는 응답의 error 값으로 서비스 전체 제한을 구분한다", async () => {
    const reply = (body: string) => async () => new Response(body, { status: 429 });
    vi.stubGlobal("fetch", reply('{"error":"global_limit"}'));
    expect(await requestCorrection("q", "t")).toEqual({ ok: false, errorType: "global_limit" });
    vi.stubGlobal("fetch", reply('{"error":"rate_limited"}'));
    expect(await requestCorrection("q", "t")).toEqual({ ok: false, errorType: "rate_limited" });
    vi.stubGlobal("fetch", reply("not json"));
    expect(await requestCorrection("q", "t")).toEqual({ ok: false, errorType: "rate_limited" });
  });

  it("시간 초과와 네트워크 오류", async () => {
    vi.stubGlobal("fetch", async () => {
      throw new DOMException("timeout", "TimeoutError");
    });
    expect(await requestCorrection("q", "t")).toEqual({ ok: false, errorType: "timeout" });
    vi.stubGlobal("fetch", async () => {
      throw new TypeError("failed to fetch");
    });
    expect(await requestCorrection("q", "t")).toEqual({ ok: false, errorType: "network" });
  });
});

describe("입력 언어와 달력", () => {
  it("입력 언어를 구분한다", () => {
    expect(detectInputLang("오늘 피곤했어")).toBe("ko");
    expect(detectInputLang("I was tired")).toBe("en");
    expect(detectInputLang("오늘 so tired")).toBe("mixed");
    expect(detectInputLang("123 !")).toBeNull();
    expect(firstLetterLang("1. ㅇ")).toBe("ko");
    expect(firstLetterLang("  hi 안녕")).toBe("en");
  });

  it("달의 칸 수와 월 이동", () => {
    const cells = monthCells("2026-12"); // 12월 1일은 화요일
    expect(cells.slice(0, 3)).toEqual([null, null, "2026-12-01"]);
    expect(cells.at(-1)).toBe("2026-12-31");
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
    expect(monthCells("2028-02").filter(Boolean)).toHaveLength(29);
  });

  it("연월 선택 시트용 도우미", () => {
    expect(toMonth(2026, 3)).toBe("2026-03");
    expect(splitMonth("2026-12")).toEqual({ year: 2026, month: 12 });
    // 올해 기준 10년 전까지, 오래된 해가 앞에 온다.
    const years = yearRange(2026);
    expect(years).toHaveLength(11);
    expect(years[0]).toBe(2016);
    expect(years.at(-1)).toBe(2026);
    expect(yearRange(2027)[0]).toBe(2017);
    // 연월은 문자열 비교로 순서를 가를 수 있다(이번 달 이후 선택 막기에 쓴다).
    expect(toMonth(2027, 1) > "2026-12").toBe(true);
    expect(toMonth(2026, 11) > "2026-12").toBe(false);
  });
});

describe("쓰던 입력 유지", () => {
  it("저장하고 되읽으며, 성공 후에는 지운다", async () => {
    const { clearDraft, DRAFT_KEY, readDraft, writeDraft } = await import("@/lib/draft");
    const session = new Map<string, string>();
    vi.stubGlobal("window", {
      sessionStorage: {
        getItem: (key: string) => session.get(key) ?? null,
        setItem: (key: string, value: string) => void session.set(key, value),
        removeItem: (key: string) => void session.delete(key),
      },
    });

    writeDraft({ text: "쓰던 문장", selectedId: 3, mood: 2 });
    expect(readDraft()).toEqual({ text: "쓰던 문장", selectedId: 3, mood: 2 });
    writeDraft({ text: "", selectedId: null, mood: 5 }); // 기분만 골라도 남는다.
    expect(readDraft().mood).toBe(5);
    clearDraft();
    expect(session.has(DRAFT_KEY)).toBe(false);
    session.set(DRAFT_KEY, "{oops");
    expect(readDraft()).toEqual({ text: "", selectedId: null, mood: null });
  });
});

describe("세션 첫 화면이 쓰기 화면일 때 홈으로 먼저", () => {
  it("오늘 일기가 없으면 홈으로 보낸다", () => {
    expect(shouldEnterViaHome({ pathname: "/write", firstInSession: true, writtenToday: false })).toBe(true);
  });

  it("오늘 일기를 썼거나, 세션 첫 화면이 아니거나, 다른 경로면 보내지 않는다", () => {
    expect(shouldEnterViaHome({ pathname: "/write", firstInSession: true, writtenToday: true })).toBe(false);
    expect(shouldEnterViaHome({ pathname: "/write", firstInSession: false, writtenToday: false })).toBe(false);
    expect(shouldEnterViaHome({ pathname: "/saved", firstInSession: true, writtenToday: false })).toBe(false);
    expect(shouldEnterViaHome({ pathname: "/", firstInSession: true, writtenToday: false })).toBe(false);
  });
});
