import { CLIENT_TIMEOUT_MS } from "./constants";
import type { Correction } from "./types";

/**
 * rate_limited는 IP당 하루 제한, global_limit은 서비스 전체 하루 제한이다.
 * billing은 AI 서비스의 지출 한도·결제 문제, overloaded는 AI 서비스의 과부하·분당 제한이다.
 */
export type ErrorType =
  | "timeout"
  | "network"
  | "server"
  | "rate_limited"
  | "global_limit"
  | "billing"
  | "overloaded"
  | "invalid_input";

export type CorrectionResult =
  | { ok: true; correction: Correction }
  | { ok: false; errorType: ErrorType };

async function errorCode(response: Response): Promise<unknown> {
  const body: unknown = await response.json().catch(() => null);
  return typeof body === "object" && body !== null ? (body as { error?: unknown }).error : null;
}

/**
 * 429는 응답의 error 값으로 IP당 제한과 서비스 전체 제한을 가른다. 읽지 못하면 IP당 제한으로 본다.
 * 503은 error 값이 billing·overloaded일 때만 구분하고, 그 밖의 503(호출 제한 저장소 장애 등)은 server다.
 */
async function failureType(response: Response): Promise<ErrorType> {
  if (response.status === 429) {
    return (await errorCode(response)) === "global_limit" ? "global_limit" : "rate_limited";
  }
  if (response.status === 503) {
    const code = await errorCode(response);
    return code === "billing" || code === "overloaded" ? code : "server";
  }
  if (response.status === 400) return "invalid_input";
  return response.status === 504 ? "timeout" : "server";
}

export async function requestCorrection(
  question: string,
  text: string,
): Promise<CorrectionResult> {
  try {
    const response = await fetch("/api/correct", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, text }),
      signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
    });
    if (!response.ok) return { ok: false, errorType: await failureType(response) };
    return { ok: true, correction: (await response.json()) as Correction };
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    if (name === "TimeoutError") return { ok: false, errorType: "timeout" };
    return { ok: false, errorType: name === "SyntaxError" ? "server" : "network" };
  }
}
