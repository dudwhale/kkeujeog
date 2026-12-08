import { CLIENT_TIMEOUT_MS } from "./constants";
import type { Correction } from "./types";

export type ErrorType = "timeout" | "network" | "server" | "rate_limited" | "invalid_input";

export type CorrectionResult =
  | { ok: true; correction: Correction }
  | { ok: false; errorType: ErrorType };

function statusToErrorType(status: number): ErrorType {
  if (status === 429) return "rate_limited";
  if (status === 400) return "invalid_input";
  return status === 504 ? "timeout" : "server";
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
    if (!response.ok) return { ok: false, errorType: statusToErrorType(response.status) };
    return { ok: true, correction: (await response.json()) as Correction };
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    if (name === "TimeoutError") return { ok: false, errorType: "timeout" };
    return { ok: false, errorType: name === "SyntaxError" ? "server" : "network" };
  }
}
