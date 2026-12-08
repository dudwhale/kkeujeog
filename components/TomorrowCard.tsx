import { formatKoreanDate } from "@/lib/date";
import { getQuestion } from "@/lib/questions";

export function TomorrowCard({ date }: { date: string }) {
  const question = getQuestion(date);
  return (
    <section className="card-muted">
      <h2 className="label">내일의 질문 · {formatKoreanDate(date)}</h2>
      <p className="font-semibold" lang="en">
        {question.en}
      </p>
      <p className="hint">{question.ko}</p>
    </section>
  );
}
