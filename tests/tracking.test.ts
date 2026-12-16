import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { APP_VERSION } from "@/lib/constants";

const init = vi.fn();
const sdkTrack = vi.fn();
vi.mock("@amplitude/analytics-browser", () => ({ init, track: sdkTrack }));

let data: Map<string, string>;
let search: string;
let referrer: string;
let userAgent: string;

beforeEach(() => {
  vi.resetModules();
  init.mockClear();
  sdkTrack.mockClear();
  data = new Map();
  search = "";
  referrer = "";
  userAgent = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
  vi.stubGlobal("navigator", {
    get userAgent() {
      return userAgent;
    },
  });
  vi.stubGlobal("document", {
    get referrer() {
      return referrer;
    },
  });
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => void data.set(key, value),
      removeItem: (key: string) => void data.delete(key),
    },
    location: {
      hostname: "kkeujeokk.vercel.app",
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

const versions = { app_version: APP_VERSION, first_version: APP_VERSION };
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
      error_type: "global_limit",
      char_count_bucket: "101_plus",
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
    track("entry_submitted", {
      input_lang: undefined,
      char_count: 12,
      char_count_bucket: "1_20",
      mood: 4,
      time_to_submit: undefined,
    });
    await flush();

    expect(log).not.toHaveBeenCalled();
    expect(init).toHaveBeenCalledTimes(1); // 처음 한 번만 초기화
    expect(init).toHaveBeenCalledWith("test-key", undefined, amplitudeOptions()); // 사용자 ID 없이 기기 ID만
    expect(sdkTrack.mock.calls).toEqual([
      ["mood_selected", { mood: 4, ...versions, days_since_first_visit: 0, is_internal: false }],
      [
        "entry_submitted",
        { char_count: 12, char_count_bucket: "1_20", mood: 4, ...versions, days_since_first_visit: 0, is_internal: false },
      ],
    ]);
  });

  it("자유 문장이 속성으로 들어와도 보내지 않는다", async () => {
    vi.stubEnv("NEXT_PUBLIC_AMPLITUDE_API_KEY", "test-key");
    vi.stubEnv("NODE_ENV", "production");
    const { track } = await load();
    track("saved_filter_used", { category: "오늘 김치찌개를 먹었다" as never });
    await flush();
    expect(sdkTrack).toHaveBeenCalledWith("saved_filter_used", { ...versions, days_since_first_visit: 0, is_internal: false });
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

describe("유입 경로(referrer, utm_source)", () => {
  const sent = async () => {
    vi.stubEnv("NEXT_PUBLIC_AMPLITUDE_API_KEY", "test-key");
    vi.stubEnv("NODE_ENV", "production");
    return load();
  };

  it("유입 경로가 없으면 속성을 붙이지 않는다", async () => {
    const { track, SOURCE_KEY } = await sent();
    track("calendar_viewed");
    await flush();
    expect(sdkTrack.mock.calls[0][1]).toEqual({ ...versions, days_since_first_visit: 0, is_internal: false });
    expect(data.get(SOURCE_KEY)).toBe("{}");
  });

  it("referrer는 주소 전체가 아니라 도메인만 붙이고 www.는 뗀다", async () => {
    const { track } = await sent();
    referrer = "https://www.Google.com/search?q=%EC%9D%BC%EA%B8%B0&x=1";
    track("calendar_viewed");
    await flush();
    expect(sdkTrack.mock.calls[0][1].referrer).toBe("google.com");
  });

  it("utm_source는 소문자로 바꿔 붙이고, 이상한 값은 버린다", async () => {
    const { track } = await sent();
    search = "?utm_source=Instagram&utm_medium=bio";
    track("calendar_viewed");
    await flush();
    expect(sdkTrack.mock.calls[0][1].utm_source).toBe("instagram");
  });

  it("utm_source에 문장이나 긴 값이 오면 붙이지 않는다", async () => {
    const { track } = await sent();
    search = `?utm_source=${encodeURIComponent("오늘 김치찌개를 먹었다")}`;
    track("calendar_viewed");
    search = `?utm_source=${"a".repeat(65)}`;
    track("saved_list_viewed");
    await flush();
    expect(sdkTrack.mock.calls.map((call) => "utm_source" in call[1])).toEqual([false, false]);
  });

  it("첫 방문 값을 저장해 이후 이벤트와 이후 방문에도 같은 값을 붙인다", async () => {
    const { track, SOURCE_KEY } = await sent();
    referrer = "https://l.instagram.com/";
    search = "?utm_source=insta";
    track("landing_viewed");
    // 다른 주소·다른 유입으로 다시 와도 첫 값 그대로
    referrer = "https://news.naver.com/";
    search = "?utm_source=blog";
    track("calendar_viewed");
    await flush();
    expect(data.get(SOURCE_KEY)).toBe('{"referrer":"l.instagram.com","utm_source":"insta"}');
    for (const call of sdkTrack.mock.calls) {
      expect(call[1]).toMatchObject({ referrer: "l.instagram.com", utm_source: "insta" });
    }
  });

  it("직접 접속한 첫 방문은 이후에 다른 곳에서 와도 출처 없음으로 둔다", async () => {
    const { track } = await sent();
    track("landing_viewed");
    referrer = "https://news.naver.com/";
    track("calendar_viewed");
    await flush();
    expect(sdkTrack.mock.calls.every((call) => !("referrer" in call[1]))).toBe(true);
  });

  it("우리 사이트 안에서 온 referrer는 쓰지 않는다", async () => {
    const { track } = await sent();
    referrer = "https://kkeujeokk.vercel.app/write";
    track("calendar_viewed");
    await flush();
    expect("referrer" in sdkTrack.mock.calls[0][1]).toBe(false);
  });

  it("저장된 값이 깨져 있으면 이번 방문 값으로 다시 저장한다", async () => {
    const { track, SOURCE_KEY } = await sent();
    data.set(SOURCE_KEY, "not json");
    referrer = "https://t.co/abc";
    track("calendar_viewed");
    await flush();
    expect(sdkTrack.mock.calls[0][1].referrer).toBe("t.co");
    expect(data.get(SOURCE_KEY)).toBe('{"referrer":"t.co"}');
  });
});

describe("앱 버전(app_version, first_version)", () => {
  /** version을 배포한 상태로 불러온다. */
  const deploy = async (version: string) => {
    vi.stubEnv("NEXT_PUBLIC_AMPLITUDE_API_KEY", "test-key");
    vi.stubEnv("NODE_ENV", "production");
    vi.resetModules();
    vi.doMock("@/lib/constants", () => ({ APP_VERSION: version }));
    return load();
  };
  const sentVersions = () =>
    sdkTrack.mock.calls.map((call) => [call[1].app_version, call[1].first_version]);

  afterEach(() => void vi.doUnmock("@/lib/constants"));

  it("APP_VERSION은 v1, v2 꼴이다(속성 필터를 통과하는 이름표)", () => {
    expect(APP_VERSION).toMatch(/^v[0-9]+$/);
  });

  it("처음 온 사용자는 그때의 버전을 first_version으로 저장하고, 다음 배포에서도 유지한다", async () => {
    const first = await deploy("v2");
    first.track("landing_viewed");
    await flush();
    expect(data.get(first.FIRST_VERSION_KEY)).toBe("v2");

    const next = await deploy("v3");
    next.track("calendar_viewed");
    await flush();
    expect(sentVersions()).toEqual([["v2", "v2"], ["v3", "v2"]]);
  });

  it("버전을 저장하기 전에 방문한 기존 사용자는 first_version이 v1이다", async () => {
    const { track, FIRST_VISIT_KEY, FIRST_VERSION_KEY } = await deploy("v2");
    data.set(FIRST_VISIT_KEY, "2026-12-12");
    track("calendar_viewed");
    track("saved_list_viewed");
    await flush();
    expect(sentVersions()).toEqual([["v2", "v1"], ["v2", "v1"]]);
    expect(data.get(FIRST_VERSION_KEY)).toBe("v1");
  });

  it("저장소를 쓸 수 없으면 지금 버전을 붙인다", async () => {
    const { track } = await deploy("v2");
    vi.stubGlobal("window", {
      localStorage: {
        getItem: () => {
          throw new Error("blocked");
        },
      },
    });
    track("calendar_viewed");
    await flush();
    expect(sentVersions()).toEqual([["v2", "v2"]]);
  });
});

describe("봇 걸러내기", () => {
  const bots = [
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Bytespider; spider-feedback@bytedance.com)",
    "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
    "Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)",
    "Twitterbot/1.0",
    "WhatsApp/2.23.20.0 A",
    "TelegramBot (like TwitterBot)",
    "Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)",
    "LinkedInBot/1.0 (compatible; Mozilla/5.0; Apache-HttpClient +http://www.linkedin.com)",
    "kakaotalk-scrap/1.0 (+https://devtalk.kakao.com/)",
    "Mozilla/5.0 (Windows NT 6.1) AppleWebKit/534+ (KHTML, like Gecko) BingPreview/1.0b",
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/120.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Linux; Android 11) Chrome/119.0 Mobile Safari/537.36 Chrome-Lighthouse",
    "python-requests/2.31.0",
    "curl/8.4.0",
  ];
  const people = [
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36 KAKAOTALK 2510230",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 350.0.0",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:132.0) Gecko/20100101 Firefox/132.0",
  ];

  it("크롤러, 링크 미리보기, 헤드리스, 스크립트 에이전트는 봇으로 본다", async () => {
    const { isBot } = await load();
    for (const agent of bots) expect(isBot(agent), agent).toBe(true);
  });

  it("실제 브라우저와 앱 안 브라우저는 봇으로 보지 않는다", async () => {
    const { isBot } = await load();
    for (const agent of people) expect(isBot(agent), agent).toBe(false);
    expect(isBot("")).toBe(false);
    expect(isBot(undefined)).toBe(false);
  });

  it("봇이면 Amplitude로도 콘솔로도 보내지 않고 저장소도 건드리지 않는다", async () => {
    vi.stubEnv("NEXT_PUBLIC_AMPLITUDE_API_KEY", "test-key");
    vi.stubEnv("NODE_ENV", "production");
    const log = vi.spyOn(console, "info").mockImplementation(() => {});
    userAgent = bots[0];
    search = "?internal=1&utm_source=x";
    const { track } = await load();
    track("landing_viewed");
    await flush();
    expect(init).not.toHaveBeenCalled();
    expect(sdkTrack).not.toHaveBeenCalled();
    expect(log).not.toHaveBeenCalled();
    expect(data.size).toBe(0);
  });
});
