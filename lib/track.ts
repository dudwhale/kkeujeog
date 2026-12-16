import type { TabId } from "@/components/navigation";
import type { ErrorType } from "./api-client";
import type { Category } from "./category";
import { APP_VERSION } from "./constants";
import { dayNumber, toKstDateKey } from "./date";
import type { CharBucket } from "./input";
import type { InputLang } from "./input-lang";
import type { Mood } from "./mood";
import type { Csat, Level, PainPoint, ReviewTrigger } from "./review";
import type { QuestionType, Rating } from "./types";

export const FIRST_VISIT_KEY = "kkeujeokk:firstVisit";
/** 이 기기의 이벤트를 내부 트래픽(is_internal)으로 표시한다. ?internal=1로 켜고 ?internal=0으로 끈다. */
export const INTERNAL_KEY = "kkeujeokk:internal";
/** 첫 방문 때의 유입 경로(referrer, utm_source). 한 번 저장하면 덮어쓰지 않는다. */
export const SOURCE_KEY = "kkeujeokk:source";
/** 첫 방문 때의 앱 버전(first_version). 한 번 저장하면 덮어쓰지 않는다. */
export const FIRST_VERSION_KEY = "kkeujeokk:firstVersion";
/** 버전을 저장하기 전에 이미 방문한 사용자의 first_version. APP_VERSION이 올라가도 바꾸지 않는다. */
const PRE_VERSIONING = "v1";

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
  entry_submitted: {
    input_lang?: InputLang;
    char_count: number;
    char_count_bucket: CharBucket;
    mood: Mood;
    time_to_submit?: number;
  };
  correction_viewed: { highlight_count: number; latency_ms: number };
  correction_failed: { error_type: ErrorType; latency_ms: number };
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

/**
 * 첫 방문 후 일수. 날짜는 **한국 시간(KST)** 기준이다. 기기 시간대와 상관없다.
 * Amplitude 프로젝트 시간대(Asia/Seoul)와 같은 날짜로 세므로 리텐션 차트의 N일차와 맞는다.
 * 첫 방문일은 값이 없을 때만 쓴다. 저장소를 쓸 수 없으면 0
 */
function daysSinceFirstVisit(): number {
  try {
    const today = toKstDateKey(new Date());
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
 * 첫 방문 때의 버전. 저장한 값이 없는데 첫 방문일 기록이 있으면 기존 사용자라 v1이다.
 * 첫 방문일을 쓰는 `daysSinceFirstVisit()`보다 **먼저** 불러야 새 사용자와 구분된다. 저장소를 쓸 수 없으면 지금 버전
 */
function firstVersion(): string {
  try {
    const stored = window.localStorage.getItem(FIRST_VERSION_KEY);
    if (stored && LABEL.test(stored)) return stored;
    const version = window.localStorage.getItem(FIRST_VISIT_KEY) ? PRE_VERSIONING : APP_VERSION;
    window.localStorage.setItem(FIRST_VERSION_KEY, version);
    return version;
  } catch {
    return APP_VERSION;
  }
}

/**
 * 주소의 ?internal=1이면 이 기기를 내부 트래픽으로 저장하고, ?internal=0이면 해제한다.
 * 이벤트를 보낼 때마다 확인하므로 앱 안에서 주소가 바뀌어도 적용된다.
 */
function applyInternalParam(): void {
  try {
    const value = new URLSearchParams(window.location?.search ?? "").get("internal");
    if (value === "1") window.localStorage.setItem(INTERNAL_KEY, "true");
    else if (value === "0") window.localStorage.removeItem(INTERNAL_KEY);
  } catch {
    // 저장소를 쓸 수 없으면 내부 표시를 바꾸지 못한다.
  }
}

function isInternal(): boolean {
  try {
    return window.localStorage.getItem(INTERNAL_KEY) === "true";
  } catch {
    return false;
  }
}

/** 검색 크롤러, 링크 미리보기(메신저·SNS), 헤드리스 브라우저의 사용자 에이전트. 실제 사용자의 앱 안 브라우저(예: KAKAOTALK)는 해당하지 않는다. */
const BOT_AGENT =
  /bot\b|crawl|spider|slurp|scraper|headless|lighthouse|preview|facebookexternalhit|facebot|embedly|whatsapp\/|kakaotalk-scrap|vkshare|pinterest|python-requests|curl\/|wget\/|node-fetch|axios\//i;

/** 사용자 에이전트가 봇(크롤러, 링크 미리보기)으로 보이면 true. 값이 없으면 사람으로 본다. */
export function isBot(userAgent: string | undefined | null): boolean {
  return !!userAgent && BOT_AGENT.test(userAgent);
}

type Source = { referrer?: string; utm_source?: string };

/** 유입 도메인. 주소 전체는 담지 않고 호스트만 남긴다. 직접 접속이거나 우리 사이트 안에서 온 것이면 없다. */
function referrerDomain(): string | undefined {
  try {
    const referrer = globalThis.document?.referrer;
    if (!referrer) return undefined;
    const host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, "");
    const own = (window.location?.hostname ?? "").toLowerCase().replace(/^www\./, "");
    if (!host || host === own || host.length > 100) return undefined;
    return host;
  } catch {
    return undefined;
  }
}

/** utm_source 값. 소문자 영문·숫자·`_`·`.`·`-` 64자 이내만 받고 그 밖은 버린다. */
function utmSource(): string | undefined {
  try {
    const value = new URLSearchParams(window.location?.search ?? "").get("utm_source")?.trim().toLowerCase();
    return value && /^[a-z0-9_.-]{1,64}$/.test(value) ? value : undefined;
  } catch {
    return undefined;
  }
}

function readSource(raw: string | null): Source | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const { referrer, utm_source } = parsed as Source;
    return {
      ...(typeof referrer === "string" && referrer ? { referrer } : {}),
      ...(typeof utm_source === "string" && utm_source ? { utm_source } : {}),
    };
  } catch {
    return null;
  }
}

/**
 * 첫 방문 때의 유입 경로를 저장해 두고 모든 이벤트에 같은 값을 붙인다. 값이 없어도 "없음"으로 저장해 이후 방문의 출처로 덮어쓰지 않는다.
 * 저장소를 쓸 수 없으면 이번 방문의 값만 쓴다.
 */
function firstSource(): Source {
  try {
    const stored = readSource(window.localStorage.getItem(SOURCE_KEY));
    if (stored) return stored;
    const source: Source = { referrer: referrerDomain(), utm_source: utmSource() };
    const clean = readSource(JSON.stringify(source)) ?? {};
    window.localStorage.setItem(SOURCE_KEY, JSON.stringify(clean));
    return clean;
  } catch {
    return { referrer: referrerDomain(), utm_source: utmSource() };
  }
}

type PropertyValue = number | boolean | string | string[];

/** 값이 이만큼 짧은 영문 소문자·숫자·밑줄이면 이름표(enum)로 본다. */
const LABEL = /^[a-z0-9_]{1,32}$/;

/**
 * 이벤트 속성의 마지막 방어선. 숫자, 참/거짓, 짧은 이름표(`home_card`, `rate_limited` 같은 값)만 통과한다.
 * 일기 원문, 고친 문장, 표현, 검색어 같은 자유 문장은 길이나 글자 때문에 걸러진다. 값이 없는(undefined) 속성도 뺀다.
 */
export function sanitizeProperties(properties: object | undefined): Record<string, PropertyValue> {
  const safe: Record<string, PropertyValue> = {};
  for (const [key, value] of Object.entries(properties ?? {})) {
    if (typeof value === "number" && Number.isFinite(value)) safe[key] = value;
    else if (typeof value === "boolean") safe[key] = value;
    else if (typeof value === "string" && LABEL.test(value)) safe[key] = value;
    else if (Array.isArray(value) && value.every((item) => typeof item === "string" && LABEL.test(item))) {
      safe[key] = value as string[];
    }
  }
  return safe;
}

/**
 * Amplitude 설정. 자동 수집은 전부 끈다(페이지뷰, 세션, 클릭, 폼, 파일 다운로드, 네트워크, 웹 바이탈, 마케팅 출처).
 * 세션 리플레이는 플러그인을 설치하지 않으므로 쓰지 않는다.
 * 원격 설정도 꺼서 Amplitude 화면에서 자동 수집을 켜도 이 앱에는 적용되지 않게 한다.
 */
export function amplitudeOptions() {
  return {
    autocapture: {
      attribution: false,
      fileDownloads: false,
      formInteractions: false,
      pageViews: false,
      sessions: false,
      elementInteractions: false,
      frustrationInteractions: false,
      networkTracking: false,
      webVitals: false,
      performanceTracking: false,
      pageUrlEnrichment: false,
      engagedTimeTracking: false,
    },
    fetchRemoteConfig: false,
    remoteConfig: { fetchRemoteConfig: false },
    enableDiagnostics: false,
  };
}

type AmplitudeSdk = typeof import("@amplitude/analytics-browser");
let sdk: Promise<AmplitudeSdk | null> | null = null;

/** 처음 보낼 때 한 번만 불러와 초기화한다. 로그인이 없으므로 사용자 ID는 두지 않고 기기 ID(device ID)를 그대로 쓴다. */
function loadAmplitude(apiKey: string): Promise<AmplitudeSdk | null> {
  sdk ??= import("@amplitude/analytics-browser")
    .then((amplitude) => {
      amplitude.init(apiKey, undefined, amplitudeOptions());
      return amplitude;
    })
    .catch(() => null); // 불러오지 못해도 화면 동작에는 영향이 없다.
  return sdk;
}

/**
 * 이벤트 전송 지점. 수집 도구를 바꿀 때는 이 함수만 바꾼다.
 * 일기 원문, 고친 문장, 표현 내용, 검색어는 담지 않는다.
 *
 * - `NEXT_PUBLIC_AMPLITUDE_API_KEY`가 있고 개발 환경(`NODE_ENV=development`)이 아니면 Amplitude로 보낸다.
 * - 그 밖에는(키가 없거나 로컬 개발) 콘솔에만 기록한다.
 * - 사용자 에이전트가 봇이면 아무것도 하지 않는다.
 */
export function track<Name extends keyof Events>(name: Name, ...[properties]: Args<Name>): void {
  if (isBot(globalThis.navigator?.userAgent)) return; // 봇은 이벤트도, 첫 방문 기록도 남기지 않는다.
  applyInternalParam();
  const { referrer, utm_source } = firstSource();
  const payload = {
    ...sanitizeProperties(properties),
    ...(referrer ? { referrer } : {}),
    ...(utm_source ? { utm_source } : {}),
    app_version: APP_VERSION,
    first_version: firstVersion(), // 첫 방문일을 쓰기 전에 읽는다.
    days_since_first_visit: daysSinceFirstVisit(),
    is_internal: isInternal(),
  };

  const apiKey = process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY;
  if (!apiKey || process.env.NODE_ENV === "development") {
    console.info("[event]", name, payload);
    return;
  }
  void loadAmplitude(apiKey).then((amplitude) => amplitude?.track(name, payload));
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
