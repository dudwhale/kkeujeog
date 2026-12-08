import { formatKoreanDate } from "@/lib/date";
import type { DiaryEntry } from "@/lib/types";
import { CorrectionSummary } from "./CorrectionSummary";

/** 지난 일기는 읽기 전용이다. */
export function EntryDetail({ entry }: { entry: DiaryEntry }) {
  return (
    <section className="flex flex-col gap-4" aria-label="선택한 날의 일기">
      <h2 className="text-lg font-bold">{formatKoreanDate(entry.date)}의 일기</h2>
      <CorrectionSummary entry={entry} />
      {entry.expressions.length > 0 && (
        <div>
          <h2 className="label">핵심 표현</h2>
          <ul className="flex flex-col gap-2">
            {entry.expressions.map(({ expression, meaning }) => (
              <li key={expression} className="card">
                <p className="font-semibold" lang="en">
                  {expression}
                </p>
                <p className="hint">{meaning}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
