import type { DiaryEntry, SavedExpression } from "./types";

export function savedId(date: string, expression: string): string {
  return `${date}:${expression}`;
}

/** 선택한 표현을 맨 앞에 추가한다. 같은 날의 같은 표현은 다시 넣지 않는다. */
export function addExpressions(
  saved: SavedExpression[],
  entry: DiaryEntry,
  selected: ReadonlySet<string>,
): SavedExpression[] {
  const existing = new Set(saved.map((item) => item.id));
  const added = entry.expressions
    .filter(({ expression }) => selected.has(expression))
    .map(({ expression, meaning, category }) => ({
      id: savedId(entry.date, expression),
      date: entry.date,
      expression,
      meaning,
      category,
      example: entry.corrected,
    }))
    .filter((item) => !existing.has(item.id));
  return [...added, ...saved];
}

export function removeExpression(saved: SavedExpression[], id: string): SavedExpression[] {
  return saved.filter((item) => item.id !== id);
}

/** 최신 날짜가 위로 온다. */
export function sortByNewest(saved: SavedExpression[]): SavedExpression[] {
  return [...saved].sort((a, b) => b.date.localeCompare(a.date));
}
