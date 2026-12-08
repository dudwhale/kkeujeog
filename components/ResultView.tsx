import { addDays, formatKoreanDate } from "@/lib/date";
import type { DiaryEntry } from "@/lib/types";
import { ExpressionPicker } from "./ExpressionPicker";
import { HighlightedText } from "./HighlightedText";
import { TomorrowCard } from "./TomorrowCard";

export function ResultView({ entry }: { entry: DiaryEntry }) {
  return (
    <>
      <h1 className="text-xl font-bold">{formatKoreanDate(entry.date)}의 일기</h1>

      <div className="flex flex-col gap-3">
        <section className="card">
          <h2 className="label">내가 쓴 문장</h2>
          <p>{entry.original}</p>
        </section>
        <section className="card border-text">
          <h2 className="label">고친 문장</h2>
          <p className="text-lg leading-relaxed" lang="en">
            <HighlightedText text={entry.corrected} highlights={entry.highlights} />
          </p>
        </section>
      </div>

      <section>
        <h2 className="label">고친 이유</h2>
        <ul className="flex list-disc flex-col gap-1 pl-5">
          {entry.reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      </section>

      <ExpressionPicker key={entry.date} entry={entry} />

      <TomorrowCard date={addDays(entry.date, 1)} />
    </>
  );
}
