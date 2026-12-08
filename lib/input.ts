import { MAX_INPUT_LENGTH } from "./constants";

/** 한 줄 입력이므로 줄바꿈은 공백으로 바꾼다. */
export function toSingleLine(value: string): string {
  return value.replace(/[\r\n\u2028\u2029]+/g, " ");
}

export function isSubmittable(value: string): boolean {
  return value.trim().length > 0 && value.length <= MAX_INPUT_LENGTH;
}
