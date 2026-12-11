"use client";

import { PencilLine } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { setTabbarHidden } from "@/lib/nav-lock";
import { moodLabel } from "@/lib/mood";
import type { DiaryEntry, Rating } from "@/lib/types";
import { CorrectionSummary } from "./CorrectionSummary";
import { DiaryTitle } from "./DiaryTitle";
import { ExpressionPicker } from "./ExpressionPicker";
import { MoodIcon } from "./MoodIcon";
import { ReviewPrompt } from "./ReviewPrompt";
import { RatingButtons } from "./RatingButtons";
import { TomorrowCard } from "./TomorrowCard";

type ResultProps = {
  entry: DiaryEntry;
  onRate: (rating: Rating | undefined) => void;
  onNext: () => void;
};

/** 1단계: 고친 문장, 이유, 평가 */
export function ResultStep({ entry, onRate, onNext }: ResultProps) {
  return (
    <>
      <DiaryTitle date={entry.date} mood={entry.mood} />
      <CorrectionSummary entry={entry} />
      <div className="band" />
      <RatingButtons value={entry.rating} onChange={onRate} />
      <button type="button" className="btn-primary" onClick={onNext}>
        다음
      </button>
    </>
  );
}

/** 3단계: 작성 완료. 탭 바 자리에 "홈으로" 버튼을 둔다. */
export function DoneStep({ date }: { date: string }) {
  useEffect(() => {
    setTabbarHidden(true);
    return () => setTabbarHidden(false);
  }, []);

  return (
    <div className="flex flex-1 flex-col gap-6">
      <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
        <div className="flex size-32 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <PencilLine aria-hidden className="size-16" />
        </div>
        <h2 className="mt-4 text-2xl font-semibold text-text-body">오늘 일기 작성 완료!</h2>
        <p className="text-sm text-fg-muted">일기는 이 기기에만 저장돼요</p>
      </div>
      <TomorrowCard today={date} location="done" />
      <Link href="/" className="btn-primary mt-6">
        홈으로
      </Link>
    </div>
  );
}

/** 오늘 이미 쓴 뒤의 쓰기 화면: 오늘 일기와 표현 저장 */
export function AlreadyWritten({ entry }: { entry: DiaryEntry }) {
  return (
    <>
      <h2 className="headline">
        <span className="block">오늘은 이미</span>
        <span className="block">한 줄 일기를 끄적였어요</span>
      </h2>
      {entry.mood && (
        <p className="flex items-center gap-2 text-base text-text-body">
          <MoodIcon mood={entry.mood} className="size-[30px] shrink-0" />
          {moodLabel(entry.mood)}
        </p>
      )}
      <CorrectionSummary entry={entry} />
      {entry.expressions.length > 0 && <ExpressionPicker key={entry.date} entry={entry} />}
      <div className="band" />
      <TomorrowCard today={entry.date} location="today_view" />
      <ReviewPrompt entry={entry} trigger="today_view" />
    </>
  );
}
