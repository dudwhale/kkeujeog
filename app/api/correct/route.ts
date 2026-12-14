import { isSubmittable, toSingleLine } from "@/lib/input";
import { isKnownQuestion } from "@/lib/questions";
import { classifyAiError, correctDiary } from "@/lib/server/correct";
import { clientIp, consumeQuota, type QuotaResult } from "@/lib/server/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 20;

type ErrorCode =
  | "invalid_input"
  | "rate_limited"
  | "global_limit"
  | "server_error"
  | "ai_failed"
  | "ai_timeout"
  | "billing"
  | "overloaded";

function fail(status: number, error: ErrorCode) {
  return Response.json({ error }, { status });
}

async function readInput(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const { question, text } = (body ?? {}) as Record<string, unknown>;
  if (typeof question !== "string" || typeof text !== "string") return null;

  const line = toSingleLine(text).trim();
  // 질문은 목록에 있는 것만 받아, 임의의 내용이 모델에 전달되지 않게 한다.
  if (!isSubmittable(line) || !isKnownQuestion(question)) return null;
  return { question, text: line };
}

export async function POST(request: Request) {
  const input = await readInput(request);
  if (!input) return fail(400, "invalid_input");

  const model = process.env.AI_MODEL;
  if (!model) {
    console.error("AI_MODEL is not set");
    return fail(500, "server_error");
  }

  let quota: QuotaResult;
  try {
    quota = await consumeQuota(clientIp(request.headers));
  } catch (error) {
    console.error("Rate limit check failed:", error);
    return fail(503, "server_error");
  }
  if (quota === "ip_limit") return fail(429, "rate_limited");
  if (quota === "global_limit") return fail(429, "global_limit");

  try {
    return Response.json(await correctDiary(model, input.question, input.text));
  } catch (error) {
    // 일기 내용은 로그에 남기지 않는다. Claude API의 429도 여기서 사용자의 하루 제한이 아니라 5xx가 된다.
    // JSON 파싱 오류 메시지에는 응답 일부가 담기므로 이름만 기록한다.
    const detail =
      error instanceof SyntaxError ? error.name : error instanceof Error ? error.message : "unknown";
    const failure = classifyAiError(error);
    console.error(`Correction failed (${failure}):`, detail);
    // 원인별로 구분해 화면과 분석(correction_failed.error_type)에 쓴다.
    if (failure === "timeout") return fail(504, "ai_timeout");
    if (failure === "billing") return fail(503, "billing");
    if (failure === "overloaded") return fail(503, "overloaded");
    return fail(502, "ai_failed");
  }
}
