import Anthropic from "@anthropic-ai/sdk";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { classifyAiError, correctDiary } from "@/lib/server/correct";

// SDK가 실제로 오류 응답을 어떻게 해석하는지까지 보려고 fetch만 바꾼다.
const success = {
  id: "msg_1",
  type: "message",
  role: "assistant",
  model: "test-model",
  stop_reason: "end_turn",
  stop_sequence: null,
  usage: { input_tokens: 1, output_tokens: 1 },
  content: [
    {
      type: "text",
      text: JSON.stringify({
        corrected: "I was tired today.",
        reasons: ["자연스러운 표현이에요."],
        expressions: [],
      }),
    },
  ],
};

function errorBody(type: string, details?: { error_code: string }) {
  return JSON.stringify({ type: "error", error: { type, message: "x", ...(details ? { details } : {}) } });
}

function reply(status: number, body: string) {
  return new Response(body, { status, headers: { "content-type": "application/json" } });
}

const fetchMock = vi.fn<(...args: unknown[]) => Promise<Response>>();

beforeEach(() => {
  vi.stubEnv("ANTHROPIC_API_KEY", "test-key");
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

async function failure(status: number, body: string) {
  fetchMock.mockResolvedValue(reply(status, body));
  return correctDiary("test-model", "q", "I was tired today").catch((error: unknown) => error);
}

describe("classifyAiError", () => {
  it.each([
    [402, errorBody("billing_error"), "billing"],
    [429, errorBody("rate_limit_error", { error_code: "enforced_spend_limit_reached" }), "billing"],
    [429, errorBody("rate_limit_error"), "overloaded"],
    [529, errorBody("overloaded_error"), "overloaded"],
    [500, errorBody("api_error"), "failed"],
    [400, errorBody("invalid_request_error"), "failed"],
  ])("%i %s → %s", async (status, body, expected) => {
    expect(classifyAiError(await failure(status, body))).toBe(expected);
  });

  it("시간 초과와 일반 오류", () => {
    expect(classifyAiError(new Anthropic.APIConnectionTimeoutError())).toBe("timeout");
    expect(classifyAiError(new Error("x"))).toBe("failed");
  });
});

describe("correctDiary 재시도", () => {
  it("과부하(529)는 1회 다시 불러 성공하면 결과를 돌려준다", async () => {
    fetchMock
      .mockResolvedValueOnce(reply(529, errorBody("overloaded_error")))
      .mockResolvedValueOnce(reply(200, JSON.stringify(success)));
    const result = await correctDiary("test-model", "q", "I was tired today");
    expect(result.corrected).toBe("I was tired today.");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("두 번 다 실패하면 더 부르지 않고 던진다", async () => {
    fetchMock.mockResolvedValue(reply(429, errorBody("rate_limit_error")));
    await expect(correctDiary("test-model", "q", "I was tired today")).rejects.toBeInstanceOf(
      Anthropic.RateLimitError,
    );
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it.each([
    [402, errorBody("billing_error")],
    [429, errorBody("rate_limit_error", { error_code: "enforced_spend_limit_reached" })],
    [400, errorBody("invalid_request_error")],
  ])("다시 해도 풀리지 않는 오류(%i)는 재시도하지 않는다", async (status, body) => {
    await failure(status, body);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("응답을 받은 뒤의 해석 실패는 재시도하지 않는다", async () => {
    fetchMock.mockResolvedValue(reply(200, JSON.stringify({ ...success, stop_reason: "max_tokens" })));
    await expect(correctDiary("test-model", "q", "I was tired today")).rejects.toThrow("stop_reason");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("첫 시도가 오래 걸린 뒤의 실패는 재시도하지 않는다", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      fetchMock.mockImplementation(async () => {
        vi.setSystemTime(Date.now() + 7_000);
        return reply(529, errorBody("overloaded_error"));
      });
      await expect(correctDiary("test-model", "q", "I was tired today")).rejects.toBeInstanceOf(Error);
      expect(fetchMock).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });
});
