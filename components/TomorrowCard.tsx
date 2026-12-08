"use client";

import { useEffect, useRef } from "react";
import { addDays, formatKoreanDate } from "@/lib/date";
import { getTomorrowQuestion } from "@/lib/questions";
import { trackOnce } from "@/lib/track";

export function TomorrowCard({ today, compact }: { today: string; compact?: boolean }) {
  const question = getTomorrowQuestion(today);
  const ref = useRef<HTMLElement>(null);

  // 카드가 실제로 화면에 보일 때 기록한다.
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((item) => item.isIntersecting)) return;
        trackOnce("tomorrow_preview_viewed");
        observer.disconnect();
      },
      { threshold: 0.5 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className={compact ? "card-muted text-sm" : "card-muted"}>
      <h2 className="label">내일의 질문 · {formatKoreanDate(addDays(today, 1))}</h2>
      <p className="font-semibold" lang="en">
        {question.en}
      </p>
      <p className="hint">{question.ko}</p>
    </section>
  );
}
