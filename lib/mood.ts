export type Mood = 1 | 2 | 3 | 4 | 5;

/** 화면에 놓는 순서(5 → 1) */
export const MOODS: { value: Mood; label: string }[] = [
  { value: 5, label: "최고예요" },
  { value: 4, label: "좋아요" },
  { value: 3, label: "그저 그래요" },
  { value: 2, label: "별로예요" },
  { value: 1, label: "최악이에요" },
];

export function isMood(value: unknown): value is Mood {
  return MOODS.some((mood) => mood.value === value);
}

export function moodLabel(value: Mood): string {
  return MOODS.find((mood) => mood.value === value)!.label;
}
