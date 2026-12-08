"use client";

import { Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { formatMonth } from "@/lib/calendar";
import { CATEGORIES, categoryLabel, type Category } from "@/lib/category";
import { formatKoreanDate } from "@/lib/date";
import { expressionHighlights } from "@/lib/highlight";
import { useStoredValue } from "@/lib/hooks";
import {
  cardItems,
  filterCards,
  groupByMonth,
  mergeSaved,
  removeCard,
  restoreItems,
  type RemovedItem,
  type SavedCard,
} from "@/lib/saved";
import { parseSaved, readRaw, SAVED_KEY, writeJson } from "@/lib/storage";
import { track } from "@/lib/track";
import { HighlightedText } from "./HighlightedText";

const CHIPS: { value: Category | null; label: string }[] = [
  { value: null, label: "전체" },
  ...CATEGORIES,
];

const UNDO_MS = 5000;

type Deleted = { expression: string; items: RemovedItem[] };

function Card({ card, onDelete }: { card: SavedCard; onDelete: () => void }) {
  return (
    <li className="card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold" lang="en">
            {card.expression}
          </p>
          <p className="hint">{card.meaning}</p>
          <p className="mt-1 text-xs text-fg-muted">{categoryLabel(card.category)}</p>
        </div>
        <button
          type="button"
          className="btn-icon -mt-2 -mr-2 shrink-0 text-fg-muted"
          aria-label={`${card.expression} 삭제`}
          onClick={onDelete}
        >
          <Trash2 aria-hidden className="size-4" />
        </button>
      </div>
      <ul className="mt-3 flex flex-col gap-2 border-t border-line pt-3">
        {card.examples.map((item) => (
          <li key={item.id}>
            <p className="text-sm" lang="en">
              <HighlightedText
                text={item.example}
                highlights={expressionHighlights(item.example, [
                  { expression: card.expression, match: item.match },
                ])}
              />
            </p>
            <p className="text-xs text-fg-muted">{formatKoreanDate(item.date)}</p>
          </li>
        ))}
      </ul>
    </li>
  );
}

export function SavedList() {
  const stored = useStoredValue(SAVED_KEY);
  const cards = mergeSaved(parseSaved(stored ?? null));
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | null>(null);
  const groups = groupByMonth(filterCards(cards, query, category));
  const viewed = useRef(false);
  const searched = useRef(false);
  const [deleted, setDeleted] = useState<Deleted | null>(null);

  // 되돌리기는 5초 동안만 보인다. 다시 지우면 시간을 새로 잰다.
  useEffect(() => {
    if (!deleted) return;
    const timer = window.setTimeout(() => setDeleted(null), UNDO_MS);
    return () => window.clearTimeout(timer);
  }, [deleted]);

  function remove(card: SavedCard) {
    const current = parseSaved(readRaw(SAVED_KEY));
    const items = cardItems(current, card.key);
    if (!writeJson(SAVED_KEY, removeCard(current, card.key))) return;
    setDeleted({ expression: card.expression, items });
  }

  function undo() {
    if (!deleted) return;
    const current = parseSaved(readRaw(SAVED_KEY));
    if (writeJson(SAVED_KEY, restoreItems(current, deleted.items))) setDeleted(null);
  }

  useEffect(() => {
    if (viewed.current) return;
    viewed.current = true;
    track("saved_list_viewed");
  }, []);

  function search(value: string) {
    setQuery(value);
    // 검색어는 기록하지 않고, 화면에 들어올 때마다 한 번만 센다.
    if (searched.current || !value.trim()) return;
    searched.current = true;
    track("saved_search_used");
  }

  function choose(value: Category | null) {
    if (value === category) return;
    setCategory(value);
    if (value) track("saved_filter_used", { category: value });
  }

  return (
    <div className="page">
      <header>
        <h1 className="text-xl font-bold">표현 노트</h1>
        <p className="hint">이 기기에만 저장돼요</p>
      </header>

      {stored !== undefined && cards.length === 0 && (
        <p className="card-muted text-sm">
          아직 저장한 표현이 없어요. 오늘 한 줄부터 끄적여 보세요.
        </p>
      )}

      {cards.length > 0 && (
        <div className="flex flex-col gap-3">
          <input
            type="search"
            className="field py-3"
            value={query}
            aria-label="표현이나 뜻 검색"
            placeholder="표현이나 뜻 검색"
            onChange={(event) => search(event.target.value)}
          />
          <div className="chip-row" role="group" aria-label="주제">
            {CHIPS.map((chip) => (
              <button
                key={chip.label}
                type="button"
                className="chip"
                aria-pressed={category === chip.value}
                onClick={() => choose(chip.value)}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {cards.length > 0 && groups.length === 0 && (
        <p className="card-muted text-sm" role="status">
          찾는 표현이 없어요.
        </p>
      )}

      {groups.map((group) => (
        <section key={group.month} className="flex flex-col gap-3">
          <h2 className="label mb-0">{formatMonth(group.month)}</h2>
          <ul className="flex flex-col gap-3">
            {group.cards.map((card) => (
              <Card key={card.key} card={card} onDelete={() => remove(card)} />
            ))}
          </ul>
        </section>
      ))}

      <div role="status">
        {deleted && (
          <div className="toast">
            <p className="min-w-0 truncate">“{deleted.expression}” 표현을 지웠어요</p>
            <button type="button" className="link shrink-0 font-bold" onClick={undo}>
              되돌리기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
