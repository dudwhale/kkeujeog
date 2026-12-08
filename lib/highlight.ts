import { MAX_EXPRESSIONS } from "./constants";
import type { Expression } from "./types";

export type Segment = { text: string; marked: boolean };

const WORD_CHAR = /[A-Za-z0-9]/;

/** 단어 중간("I"가 "It"의 일부인 경우 등)을 피해 첫 위치를 찾는다. */
function findWhole(text: string, target: string): number {
  let from = 0;
  while (from <= text.length - target.length) {
    const start = text.indexOf(target, from);
    if (start === -1) return -1;
    const end = start + target.length;
    const cutsStart = WORD_CHAR.test(target[0]) && WORD_CHAR.test(text[start - 1] ?? "");
    const cutsEnd = WORD_CHAR.test(target[target.length - 1]) && WORD_CHAR.test(text[end] ?? "");
    if (!cutsStart && !cutsEnd) return start;
    from = start + 1;
  }
  return -1;
}

/** 문장에서 대소문자를 무시하고 찾아, 문장에 적힌 그대로 돌려준다. */
export function findInText(text: string, target: string): string | undefined {
  if (!target) return undefined;
  const start = findWhole(text.toLowerCase(), target.toLowerCase());
  return start === -1 ? undefined : text.slice(start, start + target.length);
}

/**
 * 형광펜을 칠할 구간: 핵심 표현이 쓰인 곳만, 최대 3개.
 * match가 없는 이전 데이터는 표현이 글자 그대로 있을 때만 찾는다.
 */
export function expressionHighlights(
  text: string,
  expressions: Pick<Expression, "expression" | "match">[],
): string[] {
  const found = expressions
    .map(({ expression, match }) => findInText(text, match ?? expression))
    .filter((part) => part !== undefined);
  return [...new Set(found)].slice(0, MAX_EXPRESSIONS);
}

export function splitByHighlights(text: string, highlights: string[]): Segment[] {
  const ranges = highlights
    .filter(Boolean)
    .map((highlight) => {
      const start = findWhole(text, highlight);
      return start === -1 ? null : { start, end: start + highlight.length };
    })
    .filter((range) => range !== null)
    .sort((a, b) => a.start - b.start);

  const segments: Segment[] = [];
  let cursor = 0;
  for (const { start, end } of ranges) {
    if (end <= cursor) continue;
    const from = Math.max(start, cursor);
    if (from > cursor) segments.push({ text: text.slice(cursor, from), marked: false });
    segments.push({ text: text.slice(from, end), marked: true });
    cursor = end;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor), marked: false });
  return segments;
}
