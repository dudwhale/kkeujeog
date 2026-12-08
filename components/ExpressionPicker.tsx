"use client";

import { useState } from "react";
import { useStoredValue } from "@/lib/hooks";
import { addExpressions, savedId } from "@/lib/saved";
import { parseSaved, readRaw, SAVED_KEY, writeJson } from "@/lib/storage";
import { track } from "@/lib/track";
import type { DiaryEntry } from "@/lib/types";

export function ExpressionPicker({ entry }: { entry: DiaryEntry }) {
  const saved = parseSaved(useStoredValue(SAVED_KEY) ?? null);
  const savedIds = new Set(saved.map((item) => item.id));
  // 기본값은 전체 선택이므로, 해제한 것만 기억한다.
  const [deselected, setDeselected] = useState<ReadonlySet<string>>(new Set());
  const [saveFailed, setSaveFailed] = useState(false);

  const isStored = (expression: string) => savedIds.has(savedId(entry.date, expression));
  const alreadySaved = entry.expressions.some(({ expression }) => isStored(expression));
  const selected = new Set(
    entry.expressions
      .map(({ expression }) => expression)
      .filter((expression) => !deselected.has(expression)),
  );

  function toggle(expression: string) {
    const next = new Set(deselected);
    if (!next.delete(expression)) next.add(expression);
    setDeselected(next);
  }

  function save() {
    const current = parseSaved(readRaw(SAVED_KEY));
    const next = addExpressions(current, entry, selected);
    if (next.length === current.length) return;

    const ok = writeJson(SAVED_KEY, next);
    setSaveFailed(!ok);
    if (!ok) return;
    track("expression_saved", {
      saved_count: next.length - current.length,
      deselected_count: entry.expressions.length - selected.size,
    });
  }

  return (
    <section className="flex flex-col gap-3">
      <h2 className="label mb-0">핵심 표현</h2>
      <ul className="flex flex-col gap-2">
        {entry.expressions.map(({ expression, meaning }) => (
          <li key={expression}>
            <label className="card flex min-h-12 items-start gap-3">
              <input
                type="checkbox"
                className="mt-1 size-5 shrink-0"
                checked={alreadySaved ? isStored(expression) : selected.has(expression)}
                disabled={alreadySaved}
                onChange={() => toggle(expression)}
              />
              <span>
                <span className="block font-semibold" lang="en">
                  {expression}
                </span>
                <span className="hint block">{meaning}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>

      {saveFailed && (
        <p role="alert" className="text-sm font-semibold">
          저장하지 못했어요. 브라우저의 저장 공간 설정을 확인해 주세요.
        </p>
      )}

      <button
        type="button"
        className="btn-primary"
        disabled={alreadySaved || selected.size === 0}
        onClick={save}
      >
        {alreadySaved ? "저장됨" : "저장"}
      </button>
    </section>
  );
}
