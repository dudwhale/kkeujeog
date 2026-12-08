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
