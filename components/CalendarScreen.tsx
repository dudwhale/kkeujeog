"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CaretIcon } from "./icons";
import { formatMonth, monthCells, shiftMonth, yearRange } from "@/lib/calendar";
import { dayNumber, formatKoreanDate } from "@/lib/date";
import { useDiaries, useToday } from "@/lib/hooks";
import { moodLabel } from "@/lib/mood";
import { track } from "@/lib/track";
import { AppHeader } from "./AppHeader";
import { EntryDetail } from "./EntryDetail";
import { MonthPickerSheet } from "./MonthPickerSheet";
import { MoodIcon } from "./MoodIcon";
import { TodayCard } from "./TodayCard";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export function CalendarScreen() {
  const today = useToday();
  const diaries = useDiaries();
  const [monthOverride, setMonthOverride] = useState<string | null>(null); // null이면 이번 달. 이번 달 이후로는 못 간다.
  const [pickerOpen, setPickerOpen] = useState(false);
  // "캘린더에서 보기"로 들어오면 그 날짜를 연 채로 시작한다.
  const requested = useSearchParams().get("date");
  const [selected, setSelected] = useState(requested);
  const viewed = useRef(false);
  const requestedViewed = useRef(false);
  const detail = useRef<HTMLDivElement>(null);
  const [scrollRequest, setScrollRequest] = useState(0); // 날짜를 누를 때마다 늘어난다.

  useEffect(() => {
    if (viewed.current) return;
    viewed.current = true;
    track("calendar_viewed");
  }, []);

  useEffect(() => {
    if (requestedViewed.current || !requested || !today || !diaries?.[requested]) return;
    requestedViewed.current = true;
    track("entry_detail_viewed", { days_ago: dayNumber(today) - dayNumber(requested) });
  }, [requested, today, diaries]);

  // 1023px 이하에서는 상세가 달력 아래에 있으므로 그 위치로 옮긴다.
  useEffect(() => {
    if (scrollRequest === 0 || window.matchMedia("(min-width: 1024px)").matches) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    detail.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }, [scrollRequest]);

  if (today === null || diaries === undefined) {
    return (
      <div className="page page-wide">
        <AppHeader />
      </div>
    );
  }

  const currentMonth = today.slice(0, 7);
  const month = monthOverride ?? currentMonth;
  const cells = monthCells(month);
  const writtenDays = cells.filter((date) => date !== null && diaries[date]).length;
  const entry = selected ? diaries[selected] : undefined;

  function show(next: string) {
    if (next > currentMonth) return;
    setMonthOverride(next === currentMonth ? null : next);
    setSelected(null);
  }

  function open(date: string) {
    if (today === null) return;
    setScrollRequest((count) => count + 1);
    if (date === selected) return;
    setSelected(date);
    track("entry_detail_viewed", { days_ago: dayNumber(today) - dayNumber(date) });
  }

  return (
    <div className="page page-wide">
      <AppHeader />
      <TodayCard written={diaries[today] !== undefined} />
      <div className="band -mb-4" />

      <h1 className="sr-only">홈</h1>

      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-8">
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <button
              type="button"
              className="btn-icon"
              aria-label="이전 달"
              onClick={() => show(shiftMonth(month, -1))}
            >
              <ChevronLeft aria-hidden />
            </button>
            <button
              type="button"
              className="inline-flex min-h-11 items-center gap-1.5 text-lg font-semibold"
              aria-haspopup="dialog"
              aria-label={`${formatMonth(month)}, 연도와 월 고르기`}
              onClick={() => setPickerOpen(true)}
            >
              <span aria-live="polite">{formatMonth(month)}</span>
              <CaretIcon className="size-5" />
            </button>
            <button
              type="button"
              className="btn-icon"
              aria-label="다음 달"
              disabled={month >= currentMonth}
              onClick={() => show(shiftMonth(month, 1))}
            >
              <ChevronRight aria-hidden />
            </button>
          </div>

          <div className="mt-2 mb-1 grid grid-cols-7 text-center">
            {WEEKDAYS.map((day) => (
              <span key={day} className="text-xs text-fg-muted">
                {day}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-0.5 text-center">
            {cells.map((date, index) => {
              if (date === null) return <span key={`blank-${index}`} />;
              const day = Number(date.slice(8));
              const todayClass = date === today ? "day-today" : undefined;
              const written = diaries[date];
              if (!written) {
                return (
                  <span key={date} className="day">
                    <span className="day-number">
                      <span className={todayClass}>{day}</span>
                    </span>
                  </span>
                );
              }
              return (
                <button
                  key={date}
                  type="button"
                  className="day cursor-pointer"
                  aria-label={`${formatKoreanDate(date)}, 일기 있음${
                    written.mood ? `, 기분 ${moodLabel(written.mood)}` : ""
                  }`}
                  aria-pressed={date === selected}
                  onClick={() => open(date)}
                >
                  <span className="day-number">
                    <span className={todayClass}>{day}</span>
                  </span>
                  <span className="day-mark">
                    {written.mood ? (
                      <MoodIcon mood={written.mood} className="size-[18px]" />
                    ) : (
                      <span className="day-dot" aria-hidden />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="band" />

        {entry ? (
          <div ref={detail} className="scroll-mt-4">
            <EntryDetail entry={entry} />
          </div>
        ) : (
          <p className="card-muted text-center text-sm text-fg-muted">
            {writtenDays > 0 ? "날짜를 누르면 그 날의 일기가 보여요" : "이 달에는 아직 일기가 없어요."}
          </p>
        )}
      </div>

      <MonthPickerSheet
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        value={month}
        max={currentMonth}
        years={yearRange(Number(currentMonth.slice(0, 4)))}
        onConfirm={show}
      />
    </div>
  );
}
