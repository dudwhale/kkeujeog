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

/** 연과 월(1~12)을 YYYY-MM으로 만든다. */
export function toMonth(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

/** YYYY-MM을 연과 월로 나눈다. */
export function splitMonth(month: string): { year: number; month: number } {
  const [year, value] = toParts(month);
  return { year, month: value };
}

/** 연월 선택 시트에서 거슬러 갈 수 있는 연수. 올해 기준이라 해가 바뀌면 함께 움직인다. */
export const YEARS_BACK = 10;

/** 연월 선택 시트의 연도 목록. 올해부터 YEARS_BACK년 전까지, 오래된 해가 앞에 온다. */
export function yearRange(currentYear: number): number[] {
  return Array.from({ length: YEARS_BACK + 1 }, (_, index) => currentYear - YEARS_BACK + index);
}
