import { CLIENT_TIMEOUT_MS } from "./constants";
import type { Correction } from "./types";

export type FailureReason = "rate_limited" | "invalid_input" | "failed";

export type CorrectionResult =
  | { ok: true; correction: Correction }
  | { ok: false; reason: FailureReason };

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
    if (response.status === 429) return { ok: false, reason: "rate_limited" };
    if (response.status === 400) return { ok: false, reason: "invalid_input" };
    if (!response.ok) return { ok: false, reason: "failed" };
    return { ok: true, correction: (await response.json()) as Correction };
  } catch {
    return { ok: false, reason: "failed" }; // 시간 초과, 네트워크 오류
  }
}
