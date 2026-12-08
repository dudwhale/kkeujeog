import Link from "next/link";
import { formatKoreanDate } from "@/lib/date";
import { moodLabel } from "@/lib/mood";
import type { DiaryEntry, Rating } from "@/lib/types";
import { CorrectionSummary } from "./CorrectionSummary";
import { ExpressionPicker } from "./ExpressionPicker";
import { MoodIcon } from "./MoodIcon";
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
      <h1 className="text-xl font-bold">{formatKoreanDate(entry.date)}의 일기</h1>
      <CorrectionSummary entry={entry} />
      <RatingButtons value={entry.rating} onChange={onRate} />
      <button type="button" className="btn-primary" onClick={onNext}>
        다음
      </button>
    </>
  );
}

export function DoneStep({ date }: { date: string }) {
  return (
    <>
      <h1 className="text-xl font-bold">오늘 끄적 완료</h1>
      <TomorrowCard today={date} location="done" />
      <Link href={`/?date=${date}`} className="btn-primary">
        캘린더에서 보기
      </Link>
    </>
  );
}

/** 오늘 이미 쓴 뒤의 쓰기 화면: 오늘 일기와 남은 표현 저장 */
export function AlreadyWritten({ entry }: { entry: DiaryEntry }) {
  return (
    <>
      <h1 className="text-xl font-bold">오늘은 이미 끄적였어요</h1>
      {entry.mood && (
        <p className="flex items-center gap-2">
          <MoodIcon mood={entry.mood} className="size-8" />
          <span className="font-semibold">{moodLabel(entry.mood)}</span>
        </p>
      )}
      <CorrectionSummary entry={entry} />
      {entry.expressions.length > 0 && <ExpressionPicker key={entry.date} entry={entry} />}
      <TomorrowCard today={entry.date} location="today_view" compact />
    </>
  );
}
