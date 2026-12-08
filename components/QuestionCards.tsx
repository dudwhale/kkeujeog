"use client";

import { useEffect, useState } from "react";
import { track, trackOnce } from "@/lib/track";
import type { Question } from "@/lib/types";

type Props = {
  questions: Question[];
  selectedId: number | null;
  onSelect: (id: number) => void;
};

export function QuestionCards({ questions, selectedId, onSelect }: Props) {
  const [expanded, setExpanded] = useState<ReadonlySet<number>>(new Set());

  useEffect(() => trackOnce("question_viewed"), []);

  function toggleExample(id: number) {
    const next = new Set(expanded);
    if (!next.delete(id)) {
      next.add(id);
      track("example_toggled", { question_id: id });
    }
    setExpanded(next);
  }

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="sr-only">오늘의 질문 중 하나를 고르세요</legend>
      {questions.map((question, index) => {
        const selected = question.id === selectedId;
        const open = expanded.has(question.id);
        return (
          <div key={question.id} className={selected ? "card card-selected pb-1" : "card pb-1"}>
            <label className="flex min-h-11 cursor-pointer items-start gap-3">
              <input
                type="radio"
                name="question"
                className="mt-1 size-5 shrink-0"
                checked={selected}
                onChange={() => {
                  onSelect(question.id);
                  track("question_selected", {
                    question_id: question.id,
                    question_type: question.type,
                    position: index + 1,
                  });
                }}
              />
              <span>
                <span className="block font-semibold" lang="en">
                  {question.en}
                </span>
                <span className="hint block">{question.ko}</span>
              </span>
            </label>
            <button
              type="button"
              className="link ml-8"
              aria-expanded={open}
              onClick={() => toggleExample(question.id)}
            >
              {open ? "예시 답변 접기" : "예시 답변 보기"}
            </button>
            {open && <p className="card-muted mb-3 ml-8 text-sm">{question.example}</p>}
          </div>
        );
      })}
    </fieldset>
  );
}
