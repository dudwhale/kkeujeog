import { createHmac } from "node:crypto";
import { Redis } from "@upstash/redis";
import { DAILY_LIMIT, DEFAULT_DAILY_GLOBAL_LIMIT } from "@/lib/constants";
import { toKstDateKey } from "@/lib/date";

const TTL_SECONDS = 86_400;
const STORE_TIMEOUT_MS = 1_000;

// 로컬 개발용. 서버를 재시작하면 초기화된다.
const memory = new Map<string, number>();

type Store = { url: string; token: string } | null;

function readStore(): Store {
  // 빈 값("UPSTASH_REDIS_REST_URL=")은 없는 것으로 보고 KV_* 변수를 찾는다.
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return url && token ? { url, token } : null;
}

/** 서비스 전체 하루 상한. 값이 없거나 양의 정수가 아니면 기본값(300)이다. */
export function globalDailyLimit(raw = process.env.DAILY_GLOBAL_LIMIT): number {
  const value = raw?.trim();
  if (!value || !/^\d+$/.test(value)) return DEFAULT_DAILY_GLOBAL_LIMIT;
  const limit = Number(value);
  return Number.isSafeInteger(limit) && limit > 0 ? limit : DEFAULT_DAILY_GLOBAL_LIMIT;
}

async function increment(key: string, store: Store): Promise<number> {
  if (store) {
    const redis = new Redis({
      url: store.url,
      token: store.token,
      retry: false,
      signal: () => AbortSignal.timeout(STORE_TIMEOUT_MS),
    });
    const [count] = await redis
      .pipeline()
      .incr(key)
      .expire(key, TTL_SECONDS)
      .exec<[number, number]>();
    return count;
  }

  // 로컬 개발(NODE_ENV=development)에서만 저장소 없이 메모리로 센다.
  // 그 밖의 모든 환경은 저장소 없이 호출을 허용하지 않는다(fail-closed).
  if (process.env.NODE_ENV !== "development") {
    throw new Error("Rate limit store is not configured");
  }

  const count = (memory.get(key) ?? 0) + 1;
  memory.set(key, count);
  return count;
}

export type QuotaResult = "allowed" | "ip_limit" | "global_limit";

/**
 * 호출 1회를 세고 결과를 돌려준다. 어느 제한에 걸렸는지 구분한다.
 * IP당 제한을 먼저 검사하고, 통과한 요청만 서비스 전체 횟수에 센다.
 * 차단된 IP의 반복 요청이 전체 상한을 소진하지 않게 하기 위해서다.
 * 저장소에 닿지 못하면 던진다. 호출한 쪽은 AI를 부르지 않아야 한다.
 */
export async function consumeQuota(ip: string, now = new Date()): Promise<QuotaResult> {
  const store = readStore();
  const day = toKstDateKey(now);

  // IP는 해시해서 저장한다.
  const hashed = createHmac("sha256", store?.token ?? "kkeujeokk").update(ip).digest("hex");
  const perIp = await increment(`kkeujeokk:rate:${day}:${hashed}`, store);
  if (perIp > DAILY_LIMIT) return "ip_limit";

  const total = await increment(`kkeujeokk:rate:${day}:global`, store);
  const limit = globalDailyLimit();
  // 그날 처음 막힐 때 한 번만 남긴다. 한도 숫자는 비밀이 아니다.
  if (total === limit + 1) console.warn(`Global daily limit reached: ${limit} (${day})`);
  return total <= limit ? "allowed" : "global_limit";
}

/** 호출 1회를 세고, 허용되면 true. */
export async function consumeDailyQuota(ip: string, now = new Date()): Promise<boolean> {
  return (await consumeQuota(ip, now)) === "allowed";
}

/** Vercel이 설정하는 헤더에서 접속 IP를 읽는다. */
export function clientIp(headers: Headers): string {
  return (
    headers.get("x-real-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}
