import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const init = vi.fn();
const sdkTrack = vi.fn();
vi.mock("@amplitude/analytics-browser", () => ({ init, track: sdkTrack }));

let data: Map<string, string>;
let search: string;

beforeEach(() => {
  vi.resetModules();
  init.mockClear();
  sdkTrack.mockClear();
  data = new Map();
  search = "";
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => void data.set(key, value),
      removeItem: (key: string) => void data.delete(key),
    },
    location: {
      get search() {
        return search;
      },
    },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const load = () => import("@/lib/track");
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("속성 걸러내기", () => {
  it("숫자, 참/거짓, 짧은 이름표만 통과하고 자유 문장과 값 없는 속성은 뺀다", async () => {
    const { sanitizeProperties } = await load();
    expect(
      sanitizeProperties({
        count: 3,
        flag: true,
        label: "home_card",
        list: ["awkward_english"],
        diary: "I had kimchi stew today.", // 영문 문장
        korean: "오늘 김치찌개를 먹었다", // 한글
        search: "kimchi",
        long: "a".repeat(33),
        upper: "Kimchi",
        nan: Number.NaN,
        missing: undefined,
        nested: { a: 1 },
        mixedList: ["ok", "Not OK"],
      }),
    ).toEqual({ count: 3, flag: true, label: "home_card", list: ["awkward_english"], search: "kimchi" });
  });

  it("앱이 실제로 보내는 값은 모두 통과한다", async () => {
    const { sanitizeProperties } = await load();
    const sample = {
      source: "home_card",
      state: "not_written",
      question_type: "feeling",
      input_lang: "mixed",
      error_type: "rate_limited",
      location: "today_view",
      category: "place_weather",
      tab: "saved",
      trigger: "calendar",
      pain_points: ["too_hard"],
      rating: "none",
    };
    expect(sanitizeProperties(sample)).toEqual(sample);
  });
});

describe("Amplitude 설정", () => {
  it("자동 수집을 모두 끄고 원격 설정과 진단도 끈다", async () => {
    const { amplitudeOptions } = await load();
    const options = amplitudeOptions();
    expect(Object.values(options.autocapture).every((value) => value === false)).toBe(true);
    expect(Object.keys(options.autocapture)).toEqual(
      expect.arrayContaining(["pageViews", "sessions", "elementInteractions", "formInteractions", "fileDownloads", "networkTracking", "webVitals", "attribution"]),
    );
    expect(options.fetchRemoteConfig).toBe(false);
    expect(options.remoteConfig.fetchRemoteConfig).toBe(false);
    expect(options.enableDiagnostics).toBe(false);
  });
});

describe("전송 대상", () => {
  it("키가 없으면 콘솔에만 기록한다", async () => {
    vi.stubEnv("NEXT_PUBLIC_AMPLITUDE_API_KEY", "");
    vi.stubEnv("NODE_ENV", "production");
    const log = vi.spyOn(console, "info").mockImplementation(() => {});
    const { track } = await load();
    track("mood_selected", { mood: 4 });
    await flush();
    expect(log).toHaveBeenCalledTimes(1);
    expect(init).not.toHaveBeenCalled();
    expect(sdkTrack).not.toHaveBeenCalled();
  });

  it("로컬 개발에서는 키가 있어도 콘솔에만 기록한다", async () => {
    vi.stubEnv("NEXT_PUBLIC_AMPLITUDE_API_KEY", "test-key");
    vi.stubEnv("NODE_ENV", "development");
    const log = vi.spyOn(console, "info").mockImplementation(() => {});
    const { track } = await load();
    track("mood_selected", { mood: 4 });
    await flush();
    expect(log).toHaveBeenCalledTimes(1);
    expect(init).not.toHaveBeenCalled();
    expect(sdkTrack).not.toHaveBeenCalled();
  });

  it("키가 있고 개발 환경이 아니면 Amplitude로 보내고 콘솔에는 기록하지 않는다", async () => {
    vi.stubEnv("NEXT_PUBLIC_AMPLITUDE_API_KEY", "test-key");
    vi.stubEnv("NODE_ENV", "production");
    const log = vi.spyOn(console, "info").mockImplementation(() => {});
    const { track, amplitudeOptions } = await load();
    track("mood_selected", { mood: 4 });
    track("entry_submitted", { input_lang: undefined, char_count: 12, time_to_submit: undefined });
    await flush();

    expect(log).not.toHaveBeenCalled();
    expect(init).toHaveBeenCalledTimes(1); // 처음 한 번만 초기화
    expect(init).toHaveBeenCalledWith("test-key", undefined, amplitudeOptions()); // 사용자 ID 없이 기기 ID만
    expect(sdkTrack.mock.calls).toEqual([
      ["mood_selected", { mood: 4, days_since_first_visit: 0, is_internal: false }],
      ["entry_submitted", { char_count: 12, days_since_first_visit: 0, is_internal: false }],
    ]);
  });

  it("자유 문장이 속성으로 들어와도 보내지 않는다", async () => {
    vi.stubEnv("NEXT_PUBLIC_AMPLITUDE_API_KEY", "test-key");
    vi.stubEnv("NODE_ENV", "production");
    const { track } = await load();
    track("saved_filter_used", { category: "오늘 김치찌개를 먹었다" as never });
    await flush();
    expect(sdkTrack).toHaveBeenCalledWith("saved_filter_used", { days_since_first_visit: 0, is_internal: false });
  });
});

describe("내부 트래픽 표시", () => {
  const sent = async () => {
    vi.stubEnv("NEXT_PUBLIC_AMPLITUDE_API_KEY", "test-key");
    vi.stubEnv("NODE_ENV", "production");
    const { track, INTERNAL_KEY } = await load();
    return { track, INTERNAL_KEY };
  };

  it("기본은 false다", async () => {
    const { track } = await sent();
    track("calendar_viewed");
    await flush();
    expect(sdkTrack.mock.calls[0][1].is_internal).toBe(false);
  });

  it("?internal=1로 들어오면 저장하고, 이후 주소에 없어도 모든 이벤트가 true다", async () => {
    const { track, INTERNAL_KEY } = await sent();
    search = "?internal=1";
    track("calendar_viewed");
    search = "";
    track("saved_list_viewed");
    await flush();
    expect(data.get(INTERNAL_KEY)).toBe("true");
    expect(sdkTrack.mock.calls.map((call) => call[1].is_internal)).toEqual([true, true]);
  });

  it("?internal=0이면 해제한다", async () => {
    const { track, INTERNAL_KEY } = await sent();
    data.set(INTERNAL_KEY, "true");
    track("calendar_viewed");
    search = "?internal=0";
    track("saved_list_viewed");
    search = "";
    track("saved_search_used");
    await flush();
    expect(data.has(INTERNAL_KEY)).toBe(false);
    expect(sdkTrack.mock.calls.map((call) => call[1].is_internal)).toEqual([true, false, false]);
  });

  it("다른 값은 바꾸지 않는다", async () => {
    const { track, INTERNAL_KEY } = await sent();
    data.set(INTERNAL_KEY, "true");
    search = "?internal=yes&x=1";
    track("calendar_viewed");
    await flush();
    expect(data.get(INTERNAL_KEY)).toBe("true");
  });
});
