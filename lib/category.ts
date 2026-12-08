/** 표현의 주제. 순서는 표현 노트의 칩 순서다. */
export const CATEGORIES = [
  { value: "emotion", label: "감정" },
  { value: "daily", label: "일상" },
  { value: "food", label: "음식" },
  { value: "people", label: "사람" },
  { value: "work_study", label: "일·공부" },
  { value: "place_weather", label: "장소·날씨" },
  { value: "etc", label: "기타" },
] as const;

export type Category = (typeof CATEGORIES)[number]["value"];

/** 없거나 모르는 값은 etc. 구조화 출력은 대소문자까지는 보장하지 않는다. */
export function toCategory(value: unknown): Category {
  const key = typeof value === "string" ? value.toLowerCase() : "";
  return CATEGORIES.find((item) => item.value === key)?.value ?? "etc";
}

export function categoryLabel(value: Category): string {
  return CATEGORIES.find((item) => item.value === value)!.label;
}
