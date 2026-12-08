import { toCategory } from "./category";
import { MAX_EXPRESSIONS, MAX_REASONS } from "./constants";
import { expressionHighlights, findInText } from "./highlight";
import type { Correction, Expression } from "./types";

export const NOTHING_TO_FIX = "고칠 곳이 없어요";

const MAX_CORRECTED_LENGTH = 1000;

function oneLine(value: unknown): string {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
}

function toList(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

const LONE_CONJUNCTIONS = new Set(
  "and or but so because if when while as since though although unless until yet nor".split(" "),
);

/** 문장 부호로 끝나는 문장형이나 접속어 하나뿐인 표현은 표현 노트에 담지 않는다. */
export function isUsefulExpression(expression: string): boolean {
  return !/[.?!]$/.test(expression) && !LONE_CONJUNCTIONS.has(expression.toLowerCase());
}

/**
 * 모델 응답을 화면 규칙에 맞게 다듬는다. 쓸 수 없는 응답이면 null.
 * 구조화 출력은 개수와 길이 제한을 보장하지 않으므로 여기서 검사한다.
 */
export function normalizeCorrection(raw: unknown, original: string): Correction | null {
  if (typeof raw !== "object" || raw === null) return null;
  const data = raw as Record<string, unknown>;

  const corrected = oneLine(data.corrected);
  if (!corrected || corrected.length > MAX_CORRECTED_LENGTH) return null;

  const expressions: Expression[] = [];
  for (const item of toList(data.expressions)) {
    const record = (item ?? {}) as Record<string, unknown>;
    const expression = oneLine(record.expression);
    const meaning = oneLine(record.meaning);
    if (!expression || !meaning || !isUsefulExpression(expression)) continue;
    if (expressions.some((saved) => saved.expression === expression)) continue;
    expressions.push({
      expression,
      meaning,
      category: toCategory(record.category),
      match: findInText(corrected, oneLine(record.match)), // 문장에 없으면 버린다.
    });
    if (expressions.length === MAX_EXPRESSIONS) break;
  }

  // 강조는 모델이 아니라 남은 표현의 위치로 정한다.
  const highlights = expressionHighlights(corrected, expressions);

  if (corrected === oneLine(original)) {
    return { corrected, highlights, reasons: [NOTHING_TO_FIX], expressions };
  }

  const reasons = toList(data.reasons).map(oneLine).filter(Boolean).slice(0, MAX_REASONS);
  if (reasons.length === 0) return null;

  return { corrected, highlights, reasons, expressions };
}
