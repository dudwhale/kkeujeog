import type { Category } from "./category";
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
    .map(({ expression, meaning, category, match }) => ({
      id: savedId(entry.date, expression),
      date: entry.date,
      expression,
      meaning,
      category,
      match,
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

/** 같은 표현을 하나로 합친 카드. 뜻과 주제는 가장 최근 것을 쓴다. */
export type SavedCard = {
  key: string;
  expression: string;
  meaning: string;
  category: Category;
  date: string; // 가장 최근 예문의 날짜
  examples: Pick<SavedExpression, "id" | "date" | "example" | "match">[];
};

const cardKey = (expression: string) => expression.trim().toLowerCase();

/** 최신 카드가 위로 온다. 저장 구조는 그대로 두고 화면에서만 합친다. */
export function mergeSaved(saved: SavedExpression[]): SavedCard[] {
  const cards = new Map<string, SavedCard>();
  for (const { id, date, example, match, expression, meaning, category } of sortByNewest(saved)) {
    const key = cardKey(expression);
    const item = { id, date, example, match };
    const card = cards.get(key);
    if (card) card.examples.push(item);
    else cards.set(key, { key, expression, meaning, category, date, examples: [item] });
  }
  return [...cards.values()];
}

/** category가 null이면 전체. 검색어는 표현과 뜻에서 찾는다. */
export function filterCards(
  cards: SavedCard[],
  query: string,
  category: Category | null,
): SavedCard[] {
  const needle = query.trim().toLowerCase();
  return cards.filter(
    (card) =>
      (category === null || card.category === category) &&
      (card.key.includes(needle) || card.meaning.toLowerCase().includes(needle)),
  );
}

/** 최신순 카드를 월(YYYY-MM)별로 묶는다. */
export function groupByMonth(cards: SavedCard[]): { month: string; cards: SavedCard[] }[] {
  const groups = new Map<string, SavedCard[]>();
  for (const card of cards) {
    const month = card.date.slice(0, 7);
    groups.set(month, [...(groups.get(month) ?? []), card]);
  }
  return [...groups].map(([month, items]) => ({ month, cards: items }));
}

export function removeCard(saved: SavedExpression[], key: string): SavedExpression[] {
  return saved.filter((item) => cardKey(item.expression) !== key);
}

/** 되돌리기에 쓰도록, 지울 항목을 원래 위치와 함께 모은다. */
export type RemovedItem = { item: SavedExpression; index: number };

export function cardItems(saved: SavedExpression[], key: string): RemovedItem[] {
  return saved
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => cardKey(item.expression) === key);
}

/** 지운 항목을 원래 자리에 넣는다. 그 사이 다시 저장한 항목은 건너뛴다. */
export function restoreItems(saved: SavedExpression[], removed: RemovedItem[]): SavedExpression[] {
  const next = [...saved];
  for (const { item, index } of removed) {
    if (!next.some((other) => other.id === item.id)) next.splice(index, 0, item);
  }
  return next;
}
