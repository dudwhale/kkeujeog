import type { Mood } from "@/lib/mood";

const EYES = (
  <>
    <circle cx="8.5" cy="10" r="1.2" className="mood-ink" />
    <circle cx="15.5" cy="10" r="1.2" className="mood-ink" />
  </>
);

/** 표정만으로도 구별되게 그린다. */
const FACES: Record<Mood, React.ReactNode> = {
  5: (
    <>
      <path d="M6.5 10.5q2-2.6 4 0M13.5 10.5q2-2.6 4 0" className="mood-line" />
      <path d="M7 13.5h10q-.8 5-5 5t-5-5z" className="mood-ink" />
    </>
  ),
  4: (
    <>
      {EYES}
      <path d="M7.5 14.5q4.5 4 9 0" className="mood-line" />
    </>
  ),
  3: (
    <>
      {EYES}
      <path d="M8 15.5h8" className="mood-line" />
    </>
  ),
  2: (
    <>
      {EYES}
      <path d="M8 16.8q4-3 8 0" className="mood-line" />
    </>
  ),
  1: (
    <>
      <path d="M6.5 8.5l4 2M17.5 8.5l-4 2" className="mood-line" />
      <circle cx="8.8" cy="11.8" r="1.1" className="mood-ink" />
      <circle cx="15.2" cy="11.8" r="1.1" className="mood-ink" />
      <path d="M7.5 18.5q.5-4 4.5-4t4.5 4z" className="mood-ink" />
    </>
  ),
};

/** 장식용. 이름은 옆의 글자나 상위 요소의 aria-label이 전달한다. */
export function MoodIcon({ mood, className }: { mood: Mood; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden focusable="false" className={className}>
      <circle cx="12" cy="12" r="11.5" className={`mood-${mood}`} />
      {FACES[mood]}
    </svg>
  );
}
