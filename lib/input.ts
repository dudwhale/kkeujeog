import { MAX_INPUT_LENGTH } from "./constants";

/** 한 줄 입력이므로 줄바꿈은 공백으로 바꾼다. */
export function toSingleLine(value: string): string {
  return value.replace(/[\r\n\u2028\u2029]+/g, " ");
}

export type CharBucket = "1_20" | "21_50" | "51_100" | "101_plus";

/** 글자 수 구간. 값은 `track()` 필터를 통과하는 이름표다(`-` 대신 `_`). */
export function charCountBucket(length: number): CharBucket {
  if (length <= 20) return "1_20";
  if (length <= 50) return "21_50";
  if (length <= 100) return "51_100";
  return "101_plus";
}

export function isSubmittable(value: string): boolean {
  return value.trim().length > 0 && value.length <= MAX_INPUT_LENGTH;
}
