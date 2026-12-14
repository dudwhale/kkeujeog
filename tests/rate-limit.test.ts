import { beforeEach, describe, expect, it, vi } from "vitest";
import { DAILY_LIMIT, DEFAULT_DAILY_GLOBAL_LIMIT } from "@/lib/constants";
import { consumeDailyQuota, consumeQuota, globalDailyLimit } from "@/lib/server/rate-limit";

const exec = vi.fn();
vi.mock("@upstash/redis", () => ({
  Redis: vi.fn(function () {
    const pipeline = { incr: () => pipeline, expire: () => pipeline, exec };
    return { pipeline: () => pipeline };
  }),
}));

// 메모리 카운터는 테스트끼리 공유되므로 테스트마다 다른 날짜를 쓴다.
let dayOffset = 0;
function nextDay() {
  dayOffset += 1;
  return new Date(Date.UTC(2032, 0, dayOffset, 3));
}

beforeEach(() => {
  vi.unstubAllEnvs();
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
  vi.stubEnv("KV_REST_API_URL", "");
  vi.stubEnv("KV_REST_API_TOKEN", "");
  exec.mockReset();
});

describe("globalDailyLimit", () => {
  it.each([
    [undefined, DEFAULT_DAILY_GLOBAL_LIMIT],
    ["", DEFAULT_DAILY_GLOBAL_LIMIT],
    ["abc", DEFAULT_DAILY_GLOBAL_LIMIT],
    ["-5", DEFAULT_DAILY_GLOBAL_LIMIT],
    ["0", DEFAULT_DAILY_GLOBAL_LIMIT],
    ["1.5", DEFAULT_DAILY_GLOBAL_LIMIT],
    ["10abc", DEFAULT_DAILY_GLOBAL_LIMIT],
    ["99999999999999999999", DEFAULT_DAILY_GLOBAL_LIMIT],
    ["50", 50],
    [" 120 ", 120],
  ])("%j → %j", (raw, expected) => {
    expect(globalDailyLimit(raw)).toBe(expected);
  });

  it("기본값은 300이다", () => {
    expect(DEFAULT_DAILY_GLOBAL_LIMIT).toBe(300);
  });

  it("환경 변수를 읽는다", () => {
    vi.stubEnv("DAILY_GLOBAL_LIMIT", "42");
    expect(globalDailyLimit()).toBe(42);
  });
});

describe("consumeQuota (어느 제한에 걸렸는지)", () => {
  it("IP당 제한과 서비스 전체 제한을 구분한다", async () => {
    vi.stubEnv("DAILY_GLOBAL_LIMIT", String(DAILY_LIMIT + 1));
    const day = nextDay();
    for (let i = 0; i < DAILY_LIMIT; i += 1) expect(await consumeQuota("16.0.0.1", day)).toBe("allowed");
    expect(await consumeQuota("16.0.0.1", day)).toBe("ip_limit");
    // 서비스 전체는 IP 제한을 통과한 요청만 센다. 마지막 1회가 남아 있다.
    expect(await consumeQuota("16.0.0.2", day)).toBe("allowed");
    expect(await consumeQuota("16.0.0.3", day)).toBe("global_limit");
  });
});

describe("전체 상한 도달 로그", () => {
  it("그날 처음 막힐 때 한 번만 한도 숫자를 남긴다", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubEnv("DAILY_GLOBAL_LIMIT", "2");
    const day = nextDay();
    for (const ip of ["17.0.0.1", "17.0.0.2", "17.0.0.3", "17.0.0.4", "17.0.0.5"]) {
      await consumeQuota(ip, day);
    }
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toContain("2");
    warn.mockRestore();
  });
});

describe("consumeDailyQuota (메모리 카운터)", () => {
  it("서비스 전체 상한까지 허용하고 그다음부터 막는다", async () => {
    vi.stubEnv("DAILY_GLOBAL_LIMIT", "3");
    const day = nextDay();
    expect(await consumeDailyQuota("10.0.0.1", day)).toBe(true);
    expect(await consumeDailyQuota("10.0.0.2", day)).toBe(true);
    expect(await consumeDailyQuota("10.0.0.3", day)).toBe(true);
    expect(await consumeDailyQuota("10.0.0.4", day)).toBe(false);
    expect(await consumeDailyQuota("10.0.0.1", day)).toBe(false);
  });

  it("IP 제한에 막힌 요청은 전체 횟수에 세지 않는다", async () => {
    vi.stubEnv("DAILY_GLOBAL_LIMIT", String(DAILY_LIMIT + 5));
    const day = nextDay();
    for (let i = 0; i < DAILY_LIMIT; i += 1) {
      expect(await consumeDailyQuota("11.0.0.1", day)).toBe(true);
    }
    // 이 IP는 이제 막힌다. 아무리 반복해도 전체 상한을 쓰지 않는다.
    for (let i = 0; i < 50; i += 1) {
      expect(await consumeDailyQuota("11.0.0.1", day)).toBe(false);
    }
    for (let i = 0; i < 5; i += 1) {
      expect(await consumeDailyQuota("11.0.0.2", day)).toBe(true);
    }
    expect(await consumeDailyQuota("11.0.0.2", day)).toBe(false);
  });

  it("값이 올바르지 않으면 기본 상한(300)을 쓴다", async () => {
    vi.stubEnv("DAILY_GLOBAL_LIMIT", "abc");
    const day = nextDay();
    // IP당 한도가 있으므로 IP를 바꿔 가며 300회를 채운다.
    for (let i = 0; i < DEFAULT_DAILY_GLOBAL_LIMIT; i += 1) {
      expect(await consumeDailyQuota(`12.0.${Math.floor(i / 10)}.${i % 10}`, day)).toBe(true);
    }
    expect(await consumeDailyQuota("12.9.9.9", day)).toBe(false);
  });

  it("하루(KST 자정)가 지나면 전체 횟수가 새로 시작한다", async () => {
    vi.stubEnv("DAILY_GLOBAL_LIMIT", "1");
    // 2032-03-01 23:59 KST와 00:00 KST
    const before = new Date("2032-03-01T23:59:00+09:00");
    const after = new Date("2032-03-02T00:00:00+09:00");
    expect(await consumeDailyQuota("13.0.0.1", before)).toBe(true);
    expect(await consumeDailyQuota("13.0.0.2", before)).toBe(false);
    expect(await consumeDailyQuota("13.0.0.2", after)).toBe(true);
  });
});

describe("consumeDailyQuota (저장소)", () => {
  it.each(["production", "test"])("개발이 아닌 환경(%s)에서 저장소가 없으면 던진다", async (env) => {
    vi.stubEnv("NODE_ENV", env);
    await expect(consumeDailyQuota("14.0.0.1", nextDay())).rejects.toThrow();
  });

  it("Vercel Upstash 연동의 KV_REST_API_* 변수도 인정한다", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("KV_REST_API_URL", "https://example.upstash.io");
    vi.stubEnv("KV_REST_API_TOKEN", "token");
    exec.mockResolvedValueOnce([1, 1]).mockResolvedValueOnce([1, 1]);
    expect(await consumeDailyQuota("14.0.0.2", nextDay())).toBe(true);
    expect(exec).toHaveBeenCalledTimes(2);
  });

  describe("저장소가 있을 때", () => {
    beforeEach(() => {
      vi.stubEnv("NODE_ENV", "production");
      vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.upstash.io");
      vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "token");
    });

    it("IP 횟수가 한도를 넘으면 전체 횟수는 세지 않는다", async () => {
      exec.mockResolvedValueOnce([DAILY_LIMIT + 1, 1]);
      expect(await consumeDailyQuota("15.0.0.1", nextDay())).toBe(false);
      expect(exec).toHaveBeenCalledTimes(1);
    });

    it("전체 횟수가 상한을 넘으면 막는다", async () => {
      exec.mockResolvedValueOnce([1, 1]).mockResolvedValueOnce([DEFAULT_DAILY_GLOBAL_LIMIT + 1, 1]);
      expect(await consumeDailyQuota("15.0.0.2", nextDay())).toBe(false);
    });

    it("상한 이하이면 허용한다", async () => {
      exec.mockResolvedValueOnce([1, 1]).mockResolvedValueOnce([DEFAULT_DAILY_GLOBAL_LIMIT, 1]);
      expect(await consumeDailyQuota("15.0.0.3", nextDay())).toBe(true);
    });

    it("저장소에 연결하지 못하면 던진다", async () => {
      exec.mockRejectedValue(new Error("connect timeout"));
      await expect(consumeDailyQuota("15.0.0.4", nextDay())).rejects.toThrow("connect timeout");
    });

    it("전체 횟수를 세다 연결이 끊겨도 던진다", async () => {
      exec.mockResolvedValueOnce([1, 1]).mockRejectedValueOnce(new Error("down"));
      await expect(consumeDailyQuota("15.0.0.5", nextDay())).rejects.toThrow("down");
    });
  });
});
