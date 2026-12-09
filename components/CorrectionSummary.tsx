import { expressionHighlights } from "@/lib/highlight";
import type { DiaryEntry } from "@/lib/types";
import { HighlightedText } from "./HighlightedText";

/** 질문, 원문, 고친 문장, 고친 이유. 결과 화면과 캘린더에서 함께 쓴다. */
export function CorrectionSummary({ entry }: { entry: DiaryEntry }) {
  return (
    <>
      <div className="flex flex-col gap-3">
        {entry.question && (
          <section className="card-muted">
            <h2 className="label">질문</h2>
            <p className="font-semibold tracking-[-0.01em] text-text-body" lang="en">
              {entry.question}
            </p>
            <p className="hint">{entry.questionKo}</p>
          </section>
        )}
        <section className="card">
          <h2 className="label">내가 쓴 문장</h2>
          <p className="text-text-body">{entry.original}</p>
        </section>
        <section className="card border-fg">
          <h2 className="label">고친 문장</h2>
          <p className="text-base leading-6 text-text-body" lang="en">
            <HighlightedText
              text={entry.corrected}
              highlights={expressionHighlights(entry.corrected, entry.expressions)}
            />
          </p>
        </section>
      </div>

      <section>
        <h2 className="section-label">고친 이유</h2>
        <ul className="flex list-disc flex-col gap-2 pl-5 text-sm text-text-body">
          {entry.reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      </section>
    </>
  );
}
