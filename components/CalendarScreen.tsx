"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { formatMonth, monthCells, monthSummary, shiftMonth } from "@/lib/calendar";
import { dayNumber, formatKoreanDate } from "@/lib/date";
import { useDiaries, useToday } from "@/lib/hooks";
import { moodLabel } from "@/lib/mood";
import { track } from "@/lib/track";
import { AppHeader } from "./AppHeader";
import { EntryDetail } from "./EntryDetail";
import { MoodIcon } from "./MoodIcon";
import { TodayCard } from "./TodayCard";
import { TomorrowCard } from "./TomorrowCard";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export function CalendarScreen() {
  const today = useToday();
  const diaries = useDiaries();
  const [offset, setOffset] = useState(0); // 이번 달 기준. 0보다 커지지 않는다.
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

  const month = shiftMonth(today.slice(0, 7), offset);
  const cells = monthCells(month);
  const writtenDays = cells.filter((date) => date !== null && diaries[date]).length;
  const entry = selected ? diaries[selected] : undefined;

  function move(delta: number) {
    setOffset((current) => Math.min(0, current + delta));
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
      {diaries[today] && <TomorrowCard today={today} location="home" />}

      <h1 className="sr-only">홈</h1>

      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-8">
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <button type="button" className="btn-icon" aria-label="이전 달" onClick={() => move(-1)}>
              <ChevronLeft aria-hidden />
            </button>
            <h2 className="font-semibold" aria-live="polite">
              {formatMonth(month)}
            </h2>
            <button
              type="button"
              className="btn-icon"
              aria-label="다음 달"
              disabled={offset === 0}
              onClick={() => move(1)}
            >
              <ChevronRight aria-hidden />
            </button>
          </div>

          <div className="mb-1 grid grid-cols-7 text-center">
            {WEEKDAYS.map((day) => (
              <span key={day} className="hint">
                {day}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-1 text-center">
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
                      <MoodIcon mood={written.mood} className="size-5" />
                    ) : (
                      <span className="day-dot" aria-hidden />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {writtenDays > 0 ? (
            <p className="text-center text-sm font-semibold">
              {monthSummary(month, today.slice(0, 7), writtenDays)}
            </p>
          ) : (
            <p className="card-muted text-sm">이 달에는 아직 일기가 없어요.</p>
          )}
          <p className="text-center text-xs text-fg-muted">이 기기에만 저장돼요</p>
        </section>

        {entry ? (
          <div ref={detail} className="scroll-mt-4">
            <EntryDetail entry={entry} />
          </div>
        ) : (
          writtenDays > 0 && (
            <p className="card-muted text-sm">날짜를 누르면 그날의 일기가 보여요</p>
          )
        )}
      </div>
    </div>
  );
}
