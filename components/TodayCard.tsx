import Link from "next/link";
import { getDailyQuestions } from "@/lib/questions";
import { track } from "@/lib/track";

/** 홈 상단: 오늘 쓰기 전에는 쓰기 카드, 쓴 뒤에는 완료 카드 */
export function TodayCard({ today, written }: { today: string; written: boolean }) {
  if (written) {
    return (
      <section className="card-muted">
        <p className="font-semibold">오늘 끄적 완료 ✓</p>
      </section>
    );
  }

  const question = getDailyQuestions(today)[0];
  return (
    <section className="card flex flex-col gap-3 border-fg">
      <h2 className="text-lg font-bold">한국어로 써도 영어 일기가 돼요</h2>
      <div>
        <p className="font-semibold" lang="en">
          {question.en}
        </p>
        <p className="hint">{question.ko}</p>
      </div>
      <Link
        href="/write"
        className="btn-primary"
        onClick={() => track("write_cta_clicked", { source: "home_card" })}
      >
        쓰러 가기
      </Link>
    </section>
  );
}
