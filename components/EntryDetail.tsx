import type { DiaryEntry } from "@/lib/types";
import { CorrectionSummary } from "./CorrectionSummary";
import { DiaryTitle } from "./DiaryTitle";
import { ExpressionPicker } from "./ExpressionPicker";

/** 지난 일기. 일기는 읽기 전용이고, 핵심 표현은 북마크로 저장하거나 해제할 수 있다. */
export function EntryDetail({ entry }: { entry: DiaryEntry }) {
  return (
    <section className="flex flex-col gap-6" aria-label="선택한 날의 일기">
      <DiaryTitle date={entry.date} mood={entry.mood} />
      <CorrectionSummary entry={entry} />
      {entry.expressions.length > 0 && <ExpressionPicker key={entry.date} entry={entry} />}
    </section>
  );
}
