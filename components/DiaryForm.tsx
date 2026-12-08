"use client";

import { useRef, useState } from "react";
import { requestCorrection, type FailureReason } from "@/lib/api-client";
import { MAX_INPUT_LENGTH } from "@/lib/constants";
import { formatKoreanDate, toDateKey } from "@/lib/date";
import { isSubmittable, toSingleLine } from "@/lib/input";
import { getQuestion } from "@/lib/questions";
import type { DiaryEntry } from "@/lib/types";
import { LoadingView } from "./LoadingView";

const FAILURE_MESSAGES: Record<FailureReason, string> = {
  rate_limited: "오늘은 여기까지 쓸 수 있어요",
  invalid_input: "1자에서 200자 사이로 적어 주세요. 문제가 계속되면 새로고침해 주세요.",
  failed: "첨삭하지 못했어요. 쓴 문장은 그대로 있으니 다시 시도해 주세요.",
};

type Props = {
  today: string;
  onComplete: (entry: DiaryEntry) => void;
};

export function DiaryForm({ today, onComplete }: Props) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [failure, setFailure] = useState<{ reason: FailureReason; date: string } | null>(null);
  const submitting = useRef(false);
  const composing = useRef(false);

  const question = getQuestion(today);
  // 날짜가 바뀌면 하루 제한 안내는 사라진다.
  const reason =
    failure && (failure.reason !== "rate_limited" || failure.date === today)
      ? failure.reason
      : null;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (submitting.current || !isSubmittable(text)) return;
    submitting.current = true;
    setLoading(true);
    setFailure(null);

    const original = text.trim();
    const result = await requestCorrection(question.en, original);
    submitting.current = false;
    setLoading(false);

    if (!result.ok) {
      setFailure({ reason: result.reason, date: today });
      return;
    }
    onComplete({
      ...result.correction,
      date: toDateKey(new Date()),
      question: question.en,
      original,
    });
  }

  if (loading) return <LoadingView original={text.trim()} />;

  return (
    <>
      <h1 className="text-2xl leading-snug font-bold">
        영어로 생각 안 해도 돼요.
        <br />
        한국어로 써도 영어 일기가 됩니다
      </h1>

      <section className="card-muted">
        <p className="label">{formatKoreanDate(today)}의 질문</p>
        <p className="text-lg font-semibold" lang="en">
          {question.en}
        </p>
        <p className="hint">{question.ko}</p>
      </section>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div>
          <textarea
            className="field"
            rows={4}
            value={text}
            maxLength={MAX_INPUT_LENGTH}
            aria-label="오늘의 질문에 대한 답"
            placeholder="예: 오늘 면접 준비하느라 피곤했어 / I was tired today"
            enterKeyHint="done"
            onChange={(event) => {
              const next = toSingleLine(event.target.value);
              // 한글 조합 중에 자르면 글자가 깨진다.
              setText(composing.current ? next : next.slice(0, MAX_INPUT_LENGTH));
            }}
            onCompositionStart={() => {
              composing.current = true;
            }}
            onCompositionEnd={(event) => {
              composing.current = false;
              setText(toSingleLine(event.currentTarget.value).slice(0, MAX_INPUT_LENGTH));
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.preventDefault();
            }}
          />
          <p className="hint text-right tabular-nums">
            {text.length}/{MAX_INPUT_LENGTH}
          </p>
        </div>

        {reason && (
          <p role="alert" className="card text-sm font-semibold">
            {FAILURE_MESSAGES[reason]}
          </p>
        )}

        {reason !== "rate_limited" && (
          <button type="submit" className="btn-primary" disabled={!isSubmittable(text)}>
            {reason === "failed" ? "다시 시도" : "첨삭받기"}
          </button>
        )}

        <p className="hint text-center">
          쓴 문장은 첨삭을 위해 AI 서비스(Anthropic)로 전송돼요.
        </p>
      </form>
    </>
  );
}
