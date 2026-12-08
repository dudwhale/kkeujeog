function toParts(month: string): [number, number] {
  const [year, value] = month.split("-").map(Number);
  return [year, value];
}

/** month는 YYYY-MM */
export function shiftMonth(month: string, delta: number): string {
  const [year, value] = toParts(month);
  return new Date(Date.UTC(year, value - 1 + delta, 1)).toISOString().slice(0, 7);
}

/** 일요일부터 시작하는 달력 칸. 1일 앞의 빈 칸은 null */
export function monthCells(month: string): (string | null)[] {
  const [year, value] = toParts(month);
  const leading = new Date(Date.UTC(year, value - 1, 1)).getUTCDay();
  const length = new Date(Date.UTC(year, value, 0)).getUTCDate();
  return [
    ...Array<null>(leading).fill(null),
    ...Array.from({ length }, (_, index) => `${month}-${String(index + 1).padStart(2, "0")}`),
  ];
}

export function formatMonth(month: string): string {
  const [year, value] = toParts(month);
  return `${year}년 ${value}월`;
}

/** 달력 아래 요약. 이번 달이 아니면 보고 있는 달을 말한다. */
export function monthSummary(month: string, currentMonth: string, days: number): string {
  const when = month === currentMonth ? "이번 달" : `${Number(month.slice(5))}월에`;
  return `${when} ${days}일 끄적였어요`;
}
