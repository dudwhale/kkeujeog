"use client";

import { track } from "@/lib/track";
import type { Rating } from "@/lib/types";

const OPTIONS: { value: Rating; emoji: string; label: string }[] = [
  { value: "up", emoji: "👍", label: "첨삭이 좋았어요" },
  { value: "down", emoji: "👎", label: "첨삭이 아쉬웠어요" },
];

type Props = {
  value: Rating | undefined;
  onChange: (rating: Rating | undefined) => void;
};

export function RatingButtons({ value, onChange }: Props) {
  return (
    <section className="flex items-center justify-between gap-3">
      <h2 className="label mb-0">첨삭이 어땠나요?</h2>
      <div className="flex gap-2">
        {OPTIONS.map((option) => {
          const selected = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              className="btn-rating"
              aria-label={option.label}
              aria-pressed={selected}
              onClick={() => {
                // 선택한 버튼을 다시 누르면 해제한다.
                const next = selected ? undefined : option.value;
                onChange(next);
                track("correction_rated", { rating: next ?? "none" });
              }}
            >
              {option.emoji}
            </button>
          );
        })}
      </div>
    </section>
  );
}
