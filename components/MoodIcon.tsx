import { Angry, Frown, Laugh, Meh, Smile, type LucideIcon } from "lucide-react";
import type { Mood } from "@/lib/mood";

/** 5 최고예요 → 1 최악이에요. 표정으로도 구별된다. 색은 .mood-N 클래스(DESIGN.md의 mood-* 토큰)가 준다. */
const ICONS: Record<Mood, LucideIcon> = {
  5: Laugh,
  4: Smile,
  3: Meh,
  2: Frown,
  1: Angry,
};

/** 장식용. 이름은 옆의 글자나 상위 요소의 aria-label이 전달한다. */
export function MoodIcon({ mood, className }: { mood: Mood; className?: string }) {
  const Icon = ICONS[mood];
  return <Icon aria-hidden className={`mood-${mood}${className ? ` ${className}` : ""}`} />;
}
