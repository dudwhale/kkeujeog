import { createHmac } from "node:crypto";
import { Redis } from "@upstash/redis";
import { DAILY_LIMIT } from "@/lib/constants";
import { toKstDateKey } from "@/lib/date";

const TTL_SECONDS = 86_400;
const STORE_TIMEOUT_MS = 1_000;

// 로컬 개발용. 서버를 재시작하면 초기화된다.
const memory = new Map<string, number>();

async function increment(key: string, url?: string, token?: string): Promise<number> {
  if (url && token) {
    const redis = new Redis({
      url,
      token,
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

  // Vercel에서는 메모리가 유지되지 않으므로 저장소 없이 호출을 허용하지 않는다.
  if (process.env.VERCEL) throw new Error("Rate limit store is not configured");

  const count = (memory.get(key) ?? 0) + 1;
  memory.set(key, count);
  return count;
}

/** 호출 1회를 세고, 오늘 한도 안이면 true */
export async function consumeDailyQuota(ip: string, now = new Date()): Promise<boolean> {
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;

  // IP는 해시해서 저장한다.
  const hashed = createHmac("sha256", token ?? "kkeujeok").update(ip).digest("hex");
  const count = await increment(`kkeujeok:rate:${toKstDateKey(now)}:${hashed}`, url, token);
  return count <= DAILY_LIMIT;
}

/** Vercel이 설정하는 헤더에서 접속 IP를 읽는다. */
export function clientIp(headers: Headers): string {
  return (
    headers.get("x-real-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}
