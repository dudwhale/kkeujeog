"use client";

import { useEffect, useRef } from "react";
import { addDays } from "@/lib/date";
import { getDailyQuestions, getTomorrowQuestion } from "@/lib/questions";
import { trackOncePer, type PreviewLocation } from "@/lib/track";

type Props = { today: string; location: PreviewLocation };

export function TomorrowCard({ today, location }: Props) {
  const question = getTomorrowQuestion(today);
  const count = getDailyQuestions(addDays(today, 1)).length;
  const ref = useRef<HTMLElement>(null);

  // 카드가 실제로 화면에 보일 때 기록한다.
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((item) => item.isIntersecting)) return;
        trackOncePer(location, "tomorrow_preview_viewed", { location });
        observer.disconnect();
      },
      { threshold: 0.5 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [location]);

  return (
    <section ref={ref} className="flex flex-col gap-3">
      <div className="card-muted">
        <h2 className="label">내일의 질문 미리보기</h2>
        <p className="font-semibold text-text-body" lang="en">
          {question.en}
        </p>
        <p className="hint">{question.ko}</p>
      </div>
      <p className="text-center text-sm text-placeholder">내일은 {count}개 중에 골라 쓸 수 있어요</p>
    </section>
  );
}
