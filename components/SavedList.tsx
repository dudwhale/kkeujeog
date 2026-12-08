"use client";

import { useEffect, useRef } from "react";
import { useStoredValue } from "@/lib/hooks";
import { formatKoreanDate } from "@/lib/date";
import { removeExpression, sortByNewest } from "@/lib/saved";
import { parseSaved, readRaw, SAVED_KEY, writeJson } from "@/lib/storage";
import { track } from "@/lib/track";

export function SavedList() {
  const stored = useStoredValue(SAVED_KEY);
  const items = sortByNewest(parseSaved(stored ?? null));
  const viewed = useRef(false);

  useEffect(() => {
    if (viewed.current) return;
    viewed.current = true;
    track("saved_list_viewed");
  }, []);

  function remove(id: string) {
    writeJson(SAVED_KEY, removeExpression(parseSaved(readRaw(SAVED_KEY)), id));
  }

  return (
    <div className="page">
      <header>
        <h1 className="text-xl font-bold">표현 노트</h1>
        <p className="hint">이 기기에만 저장돼요</p>
      </header>

      {stored !== undefined && items.length === 0 && (
        <p className="card-muted text-sm">
          아직 저장한 표현이 없어요. 오늘 한 줄부터 끄적여 보세요.
        </p>
      )}

      <ul className="flex flex-col gap-3">
        {items.map((item) => (
          <li key={item.id} className="card">
            <p className="hint">{formatKoreanDate(item.date)}</p>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold" lang="en">
                  {item.expression}
                </p>
                <p className="hint">{item.meaning}</p>
              </div>
              <button
                type="button"
                className="link shrink-0"
                aria-label={`${item.expression} 삭제`}
                onClick={() => remove(item.id)}
              >
                삭제
              </button>
            </div>
            <p className="mt-3 border-t border-line pt-3 text-sm" lang="en">
              {item.example}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
