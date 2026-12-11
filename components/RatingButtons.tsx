"use client";

import { ThumbsDown, ThumbsUp, type LucideIcon } from "lucide-react";
import { track } from "@/lib/track";
import type { Rating } from "@/lib/types";

const OPTIONS: { value: Rating; icon: LucideIcon; label: string }[] = [
  { value: "up", icon: ThumbsUp, label: "첨삭이 좋았어요" },
  { value: "down", icon: ThumbsDown, label: "첨삭이 아쉬웠어요" },
];

type Props = {
  value: Rating | undefined;
  onChange: (rating: Rating | undefined) => void;
};

export function RatingButtons({ value, onChange }: Props) {
  return (
    <section className="flex items-center justify-between gap-3">
      <h2 className="section-label mb-0">첨삭이 어땠나요?</h2>
      <div className="flex gap-2">
        {OPTIONS.map(({ value: option, icon: Icon, label }) => {
          const selected = value === option;
          return (
            <button
              key={option}
              type="button"
              className="btn-rating"
              aria-label={label}
              aria-pressed={selected}
              onClick={() => {
                // 선택한 버튼을 다시 누르면 해제한다.
                const next = selected ? undefined : option;
                onChange(next);
                track("correction_rated", { rating: next ?? "none" });
              }}
            >
              <Icon aria-hidden className="size-6" fill={selected ? "currentColor" : "none"} />
            </button>
          );
        })}
      </div>
    </section>
  );
}
