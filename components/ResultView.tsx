"use client";

import { useEffect, useRef } from "react";
import { formatKoreanDate } from "@/lib/date";
import { track } from "@/lib/track";
import type { DiaryEntry, Rating } from "@/lib/types";
import { CorrectionSummary } from "./CorrectionSummary";
import { ExpressionPicker } from "./ExpressionPicker";
import { RatingButtons } from "./RatingButtons";
import { TomorrowCard } from "./TomorrowCard";

type Props = {
  entry: DiaryEntry;
  justSubmitted: boolean;
  onRate: (rating: Rating | undefined) => void;
};

export function ResultView({ entry, justSubmitted, onRate }: Props) {
  const viewed = useRef(false);

  // 방금 제출한 결과만 센다. 다시 접속해 보는 경우는 제외한다.
  useEffect(() => {
    if (!justSubmitted || viewed.current) return;
    viewed.current = true;
    track("correction_viewed", { highlight_count: entry.highlights.length });
  }, [justSubmitted, entry.highlights.length]);

  return (
    <>
      <h1 className="text-xl font-bold">{formatKoreanDate(entry.date)}의 일기</h1>
      <CorrectionSummary entry={entry} />
      <RatingButtons value={entry.rating} onChange={onRate} />
      <ExpressionPicker key={entry.date} entry={entry} />
      <TomorrowCard today={entry.date} />
    </>
  );
}
