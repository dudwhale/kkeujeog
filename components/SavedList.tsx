"use client";

import { ChevronDown, ChevronUp, RotateCcw, Search, Trash2 } from "lucide-react";
import { CaretIcon, ClearIcon } from "./icons";
import { useEffect, useRef, useState } from "react";
import { formatMonth, yearRange } from "@/lib/calendar";
import { CATEGORIES, categoryLabel, type Category } from "@/lib/category";
import { formatKoreanDate } from "@/lib/date";
import { expressionHighlights } from "@/lib/highlight";
import { useStoredValue, useToday } from "@/lib/hooks";
import {
  cardItems,
  cardsInMonth,
  filterCards,
  mergeSaved,
  removeCard,
  restoreItems,
  type RemovedItem,
  type SavedCard,
} from "@/lib/saved";
import { parseSaved, readRaw, SAVED_KEY, writeJson } from "@/lib/storage";
import { track } from "@/lib/track";
import { AppHeader } from "./AppHeader";
import { HighlightedText } from "./HighlightedText";
import { MonthPickerSheet } from "./MonthPickerSheet";

const CHIPS: { value: Category | null; label: string }[] = [
  { value: null, label: "전체" },
  ...CATEGORIES,
];

const UNDO_MS = 5000;
const REVEAL = 47; // 밀었을 때 드러나는 삭제 칸의 너비(px)
const DRAG_START = 6; // 이만큼 움직여야 밀기로 본다(px)

type Deleted = { items: RemovedItem[] };

/** 왼쪽으로 밀면 삭제 칸이 나온다. 키보드로 삭제 칸에 닿으면 저절로 열린다. */
function SwipeRow({
  label,
  onDelete,
  children,
}: {
  label: string;
  onDelete: () => void;
  children: React.ReactNode;
}) {
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const start = useRef<{ x: number; base: number } | null>(null);
  const moved = useRef(false);

  function finish() {
    if (!start.current) return;
    start.current = null;
    setDragging(false);
    if (moved.current) setOffset((current) => (current < -REVEAL / 2 ? -REVEAL : 0));
  }

  return (
    <div className="relative">
      <button
        type="button"
        // 삭제 칸은 왼쪽이 직각이고 오른쪽 모서리만 둥글다. 열린 카드의 오른쪽도 직각이 된다.
        className="absolute inset-y-0 right-0 flex items-center justify-center rounded-r-card bg-destructive text-bg"
        style={{ width: REVEAL }}
        aria-label={label}
        onFocus={() => setOffset(-REVEAL)}
        onBlur={() => setOffset(0)}
        onClick={onDelete}
      >
        <Trash2 aria-hidden className="size-5" />
      </button>
      <div
        // 카드의 왼쪽은 그대로 두고 오른쪽 끝만 줄여 삭제 칸을 드러낸다.
        className={`relative touch-pan-y bg-bg [&>.card]:transition-[border-radius] ${offset !== 0 ? "[&>.card]:rounded-r-none" : ""} ${dragging ? "" : "transition-[width] duration-200"}`}
        style={{ width: `calc(100% + ${offset}px)` }}
        onPointerDown={(event) => {
          if (event.pointerType === "mouse" && event.button !== 0) return;
          start.current = { x: event.clientX, base: offset };
          moved.current = false;
        }}
        onPointerMove={(event) => {
          if (!start.current) return;
          const dx = event.clientX - start.current.x;
          if (!moved.current && Math.abs(dx) < DRAG_START) return;
          if (!moved.current) {
            moved.current = true;
            setDragging(true);
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          setOffset(Math.max(-REVEAL, Math.min(0, start.current.base + dx)));
        }}
        onPointerUp={finish}
        onPointerCancel={finish}
        // 밀고 난 뒤의 클릭은 펼침으로 받지 않고, 열린 칸은 눌러서 닫는다.
        onClickCapture={(event) => {
          if (moved.current) {
            moved.current = false;
            event.stopPropagation();
            event.preventDefault();
          } else if (offset !== 0) {
            setOffset(0);
            event.stopPropagation();
            event.preventDefault();
          }
        }}
      >
        {children}
      </div>
    </div>
  );
}

function Card({
  card,
  open,
  onToggle,
  onDelete,
}: {
  card: SavedCard;
  open: boolean;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const Chevron = open ? ChevronUp : ChevronDown;
  return (
    <li>
      <SwipeRow label={`${card.expression} 삭제`} onDelete={onDelete}>
        <div className="card py-3">
          <button
            type="button"
            className="flex w-full items-start gap-3 text-left"
            aria-expanded={open}
            onClick={onToggle}
          >
            <span className="tag">{categoryLabel(card.category)}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-text-body" lang="en">
                {card.expression}
              </span>
              <span className="block text-xs text-fg-muted">{card.meaning}</span>
            </span>
            <Chevron aria-hidden className="mt-1 size-6 shrink-0 text-text-body" strokeWidth={1.5} />
          </button>
          {open && (
            <ul className="mt-3 flex flex-col gap-3">
              {card.examples.map((item) => (
                <li key={item.id}>
                  <p
                    className="rounded-box bg-surface p-3 text-[13px] leading-[1.7] text-text-body"
                    lang="en"
                  >
                    <HighlightedText
                      text={item.example}
                      highlights={expressionHighlights(item.example, [
                        { expression: card.expression, match: item.match },
                      ])}
                    />
                  </p>
                  <p className="mt-2 text-right text-xs text-fg-muted">{formatKoreanDate(item.date)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </SwipeRow>
    </li>
  );
}

export function SavedList() {
  const stored = useStoredValue(SAVED_KEY);
  const today = useToday();
  const cards = mergeSaved(parseSaved(stored ?? null));
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | null>(null);
  const [monthOverride, setMonthOverride] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [openKeys, setOpenKeys] = useState<ReadonlySet<string>>(new Set());
  const viewed = useRef(false);
  const searched = useRef(false);
  const [deleted, setDeleted] = useState<Deleted | null>(null);

  const searching = query.trim() !== "";
  const currentMonth = today?.slice(0, 7) ?? null;
  // 고르지 않았으면 가장 최근에 저장한 달을 보여 준다.
  const month = monthOverride ?? cards[0]?.date.slice(0, 7) ?? currentMonth;
  const filtered = filterCards(cards, query, category);
  // 검색은 모든 달에서 찾고, 그렇지 않으면 고른 달의 표현만 보여 준다.
  const visible = searching || !month ? filtered : cardsInMonth(filtered, month);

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
    setDeleted({ items });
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

  function toggle(key: string) {
    const next = new Set(openKeys);
    if (!next.delete(key)) next.add(key);
    setOpenKeys(next);
  }

  return (
    <div className="page">
      <AppHeader title="표현 노트" info="saved" />

      <div className="flex flex-col gap-4">
        <div className="relative">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-4 size-6 -translate-y-1/2"
            strokeWidth={1.5}
          />
          <input
            type="search"
            className="field h-[52px] py-0 pr-12 pl-12 [&::-webkit-search-cancel-button]:hidden"
            value={query}
            aria-label="표현이나 뜻 검색"
            placeholder="표현이나 뜻 검색"
            enterKeyHint="search"
            onChange={(event) => search(event.target.value)}
          />
          {query && (
            <button
              type="button"
              className="btn-icon absolute top-1/2 right-1 -translate-y-1/2"
              aria-label="검색어 지우기"
              onClick={() => search("")}
            >
              <ClearIcon className="size-6 text-fg-muted" />
            </button>
          )}
        </div>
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

      {cards.length > 0 && !searching && month && (
        <div className="-mb-4 flex items-center justify-between">
          <button
            type="button"
            className="inline-flex min-h-11 items-center gap-1.5 text-base font-semibold text-text-body"
            aria-haspopup="dialog"
            aria-label={`${formatMonth(month)}, 연도와 월 고르기`}
            onClick={() => setPickerOpen(true)}
          >
            {formatMonth(month)}
            <CaretIcon className="size-5" />
          </button>
          <span className="text-xs text-fg-muted">{visible.length}개</span>
        </div>
      )}

      {stored !== undefined && cards.length === 0 && (
        <p className="card-muted text-center text-sm text-fg-muted">
          아직 저장한 표현이 없어요.
          <br />
          오늘 한 줄부터 끄적여 보세요!
        </p>
      )}

      {cards.length > 0 && visible.length === 0 && (
        <p className="card-muted text-center text-sm text-fg-muted" role="status">
          {searching ? (
            <>
              찾는 표현이 없어요.
              <br />
              일기를 작성하고 다양한 표현을 저장해 보세요!
            </>
          ) : (
            "이 달에는 저장한 표현이 없어요."
          )}
        </p>
      )}

      {visible.length > 0 && (
        <ul className="flex flex-col gap-2.5">
          {visible.map((card) => (
            <Card
              key={card.key}
              card={card}
              open={openKeys.has(card.key)}
              onToggle={() => toggle(card.key)}
              onDelete={() => remove(card)}
            />
          ))}
        </ul>
      )}

      <div role="status">
        {deleted && (
          <div className="toast">
            <p className="min-w-0 truncate">표현이 삭제되었어요!</p>
            <button
              type="button"
              className="link shrink-0 gap-1.5 text-sm font-semibold"
              onClick={undo}
            >
              <RotateCcw aria-hidden className="size-4" />
              되돌리기
            </button>
          </div>
        )}
      </div>

      {month && currentMonth && (
        <MonthPickerSheet
          open={pickerOpen}
          onOpenChange={setPickerOpen}
          value={month}
          max={currentMonth}
          years={yearRange(Number(currentMonth.slice(0, 4)))}
          onConfirm={setMonthOverride}
        />
      )}
    </div>
  );
}
