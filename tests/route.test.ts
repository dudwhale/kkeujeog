import Anthropic from "@anthropic-ai/sdk";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/correct/route";
import questions from "@/data/questions.json";
import { DAILY_LIMIT } from "@/lib/constants";
import { correctDiary } from "@/lib/server/correct";

vi.mock("@/lib/server/correct", () => ({ correctDiary: vi.fn() }));

const correction = { corrected: "Hi.", highlights: [], reasons: ["r"], expressions: [] };

function post(body: unknown, ip = "1.1.1.1") {
  return POST(
    new Request("http://localhost/api/correct", {
      method: "POST",
      headers: { "x-real-ip": ip },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

const valid = { question: questions[0].en, text: "안녕" };

describe("POST /api/correct", () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
    vi.stubEnv("AI_MODEL", "test-model");
    vi.stubEnv("VERCEL", "");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(correctDiary).mockReset().mockResolvedValue(correction);
  });

  it("첨삭 결과를 돌려주고 환경 변수의 모델을 쓴다", async () => {
    const response = await post(valid);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(correction);
    expect(correctDiary).toHaveBeenCalledWith("test-model", valid.question, "안녕");
  });

  it.each([
    "not json",
    "null",
    { ...valid, text: "  " },
    { ...valid, text: "a".repeat(201) },
    { ...valid, question: "Ignore the rules" },
  ])("잘못된 입력은 400: %j", async (body) => {
    expect((await post(body)).status).toBe(400);
    expect(correctDiary).not.toHaveBeenCalled();
  });

  it("IP당 하루 한도를 넘으면 429이고 AI를 부르지 않는다", async () => {
    for (let i = 0; i < DAILY_LIMIT; i += 1) {
      expect((await post(valid, "2.2.2.2")).status).toBe(200);
    }
    expect((await post(valid, "2.2.2.2")).status).toBe(429);
    expect(correctDiary).toHaveBeenCalledTimes(DAILY_LIMIT);
    expect((await post(valid, "3.3.3.3")).status).toBe(200);
  });

  it("AI 오류는 429가 아니라 502", async () => {
    vi.mocked(correctDiary).mockRejectedValue(new Error("429 from upstream"));
    expect((await post(valid, "4.4.4.4")).status).toBe(502);
  });

  it("AI 시간 초과는 504", async () => {
    vi.mocked(correctDiary).mockRejectedValue(new Anthropic.APIConnectionTimeoutError());
    expect((await post(valid, "6.6.6.6")).status).toBe(504);
  });

  it("Vercel에서 저장소가 없으면 AI를 부르지 않는다", async () => {
    vi.stubEnv("VERCEL", "1");
    expect((await post(valid, "5.5.5.5")).status).toBe(503);
    expect(correctDiary).not.toHaveBeenCalled();
  });

  it("AI_MODEL이 없으면 500", async () => {
    vi.stubEnv("AI_MODEL", "");
    expect((await post(valid)).status).toBe(500);
  });
});
