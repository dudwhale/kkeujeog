"use client";

import { useEffect, useRef, useState } from "react";
import { formatMonth } from "@/lib/calendar";
import { CATEGORIES, categoryLabel, type Category } from "@/lib/category";
import { formatKoreanDate } from "@/lib/date";
import { useStoredValue } from "@/lib/hooks";
import { filterCards, groupByMonth, mergeSaved, removeCard, type SavedCard } from "@/lib/saved";
import { parseSaved, readRaw, SAVED_KEY, writeJson } from "@/lib/storage";
import { track } from "@/lib/track";

const CHIPS: { value: Category | null; label: string }[] = [
  { value: null, label: "전체" },
  ...CATEGORIES,
];

function remove(card: SavedCard) {
  const count = card.examples.length;
  const question = `"${card.expression}" 카드를 지우면 예문 ${count}개가 모두 지워져요. 지울까요?`;
  if (count > 1 && !window.confirm(question)) return;
  writeJson(SAVED_KEY, removeCard(parseSaved(readRaw(SAVED_KEY)), card.key));
}

function Card({ card }: { card: SavedCard }) {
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
          className="link shrink-0"
          aria-label={`${card.expression} 삭제`}
          onClick={() => remove(card)}
        >
          삭제
        </button>
      </div>
      <ul className="mt-3 flex flex-col gap-2 border-t border-line pt-3">
        {card.examples.map((item) => (
          <li key={item.id}>
            <p className="text-sm" lang="en">
              {item.example}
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
          <div className="flex flex-wrap gap-2" role="group" aria-label="주제">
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
              <Card key={card.key} card={card} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
