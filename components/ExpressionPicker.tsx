"use client";

import { BookmarkFilledIcon, BookmarkIcon } from "./icons";
import { useState } from "react";
import { useStoredValue } from "@/lib/hooks";
import { addExpressions, removeExpression, savedId } from "@/lib/saved";
import { parseSaved, readRaw, SAVED_KEY, writeJson } from "@/lib/storage";
import { track } from "@/lib/track";
import type { DiaryEntry } from "@/lib/types";

type Props = {
  entry: DiaryEntry;
  /** 있으면 2단계 화면이고, "다음"이나 "건너뛰기"를 누르면 부른다. 없으면 오늘 일기 보기 */
  onDone?: () => void;
};

/** 핵심 표현. 북마크를 누르면 바로 저장하거나 해제한다. */
export function ExpressionPicker({ entry, onDone }: Props) {
  const saved = parseSaved(useStoredValue(SAVED_KEY) ?? null);
  const savedIds = new Set(saved.map((item) => item.id));
  const [saveFailed, setSaveFailed] = useState(false);

  const isStored = (expression: string) => savedIds.has(savedId(entry.date, expression));
  const anySaved = entry.expressions.some(({ expression }) => isStored(expression));
  const inStep = onDone !== undefined;

  function toggle(expression: string, index: number) {
    const current = parseSaved(readRaw(SAVED_KEY));
    const id = savedId(entry.date, expression);
    const stored = current.some((item) => item.id === id);
    const next = stored
      ? removeExpression(current, id)
      : addExpressions(current, entry, new Set([expression]));

    const ok = writeJson(SAVED_KEY, next);
    setSaveFailed(!ok);
    if (!ok) return;
    track(stored ? "expression_unsaved" : "expression_saved", { expression_index: index + 1 });
  }

  function leave() {
    if (!anySaved) track("expressions_skipped");
    onDone?.();
  }

  return (
    <section className="flex flex-col gap-3">
      {inStep ? (
        <>
          <h2 className="headline">핵심 표현 챙기기</h2>
          <p className="text-sm text-fg-muted">북마크 버튼을 누르면 표현 노트에 담겨요</p>
        </>
      ) : (
        <h2 className="section-label mb-0">핵심 표현</h2>
      )}
      <ul className={inStep ? "mt-5 flex flex-col gap-2" : "flex flex-col gap-2"}>
        {entry.expressions.map(({ expression, meaning }, index) => (
          <li key={expression} className="card flex items-center gap-3 py-2.5">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-text-body" lang="en">
                {expression}
              </p>
              <p className="text-[13px] text-fg-muted">{meaning}</p>
            </div>
            <button
              type="button"
              className="btn-icon shrink-0 text-fg-muted"
              aria-label={`${expression} 저장`}
              aria-pressed={isStored(expression)}
              onClick={() => toggle(expression, index)}
            >
              {isStored(expression) ? (
                <BookmarkFilledIcon className="size-6" />
              ) : (
                <BookmarkIcon className="size-6" />
              )}
            </button>
          </li>
        ))}
      </ul>

      {saveFailed && (
        <p role="alert" className="text-sm font-semibold">
          저장하지 못했어요. 브라우저의 저장 공간 설정을 확인해 주세요.
        </p>
      )}

      {inStep && (
        <button
          type="button"
          className={anySaved ? "btn-primary mt-5" : "btn-secondary mt-5"}
          onClick={leave}
        >
          {anySaved ? "다음" : "건너뛰기"}
        </button>
      )}
    </section>
  );
}
