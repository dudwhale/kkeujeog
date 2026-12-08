import Link from "next/link";
import { formatKoreanDate } from "@/lib/date";
import type { DiaryEntry, Rating } from "@/lib/types";
import { CorrectionSummary } from "./CorrectionSummary";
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

function CalendarLink({ date }: { date: string }) {
  return (
    <Link href={`/?date=${date}`} className="btn-primary">
      캘린더에서 보기
    </Link>
  );
}

export function DoneStep({ date }: { date: string }) {
  return (
    <>
      <h1 className="text-xl font-bold">오늘 끄적 완료</h1>
      <TomorrowCard today={date} />
      <CalendarLink date={date} />
    </>
  );
}

export function AlreadyWritten({ date }: { date: string }) {
  return (
    <>
      <h1 className="text-xl font-bold">오늘은 이미 끄적였어요</h1>
      <CalendarLink date={date} />
      <TomorrowCard today={date} />
    </>
  );
}
