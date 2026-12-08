"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { formatMonth, monthCells, shiftMonth } from "@/lib/calendar";
import { dayNumber, formatKoreanDate } from "@/lib/date";
import { useDiaries, useToday } from "@/lib/hooks";
import { moodLabel } from "@/lib/mood";
import { track } from "@/lib/track";
import { AppHeader } from "./AppHeader";
import { EntryDetail } from "./EntryDetail";
import { MoodIcon } from "./MoodIcon";
import { TodayCard } from "./TodayCard";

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

  if (today === null || diaries === undefined) {
    return (
      <div className="page page-wide">
        <AppHeader />
      </div>
    );
  }

  const month = shiftMonth(today.slice(0, 7), offset);
  const cells = monthCells(month);
  const hasEntry = cells.some((date) => date !== null && diaries[date]);
  const entry = selected ? diaries[selected] : undefined;

  function move(delta: number) {
    setOffset((current) => Math.min(0, current + delta));
    setSelected(null);
  }

  function open(date: string) {
    if (date === selected || today === null) return;
    setSelected(date);
    track("entry_detail_viewed", { days_ago: dayNumber(today) - dayNumber(date) });
  }

  return (
    <div className="page page-wide">
      <AppHeader />
      <TodayCard today={today} written={diaries[today] !== undefined} />

      <header>
        <h1 className="text-xl font-bold">캘린더</h1>
        <p className="hint">이 기기에만 저장돼요</p>
      </header>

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

          <div className="grid grid-cols-7 text-center">
            {WEEKDAYS.map((day) => (
              <span key={day} className="hint">
                {day}
              </span>
            ))}
            {cells.map((date, index) => {
              if (date === null) return <span key={`blank-${index}`} />;
              const day = Number(date.slice(8));
              const todayClass = date === today ? " day-today" : "";
              const written = diaries[date];
              if (!written) {
                return (
                  <span key={date} className="day">
                    <span className={`day-number${todayClass}`}>{day}</span>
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
                  <span className={`day-number${todayClass}`}>{day}</span>
                  {written.mood ? (
                    <MoodIcon mood={written.mood} className="size-5" />
                  ) : (
                    <span className="day-dot" aria-hidden />
                  )}
                </button>
              );
            })}
          </div>

          {!hasEntry && <p className="card-muted text-sm">이 달에는 아직 일기가 없어요.</p>}
        </section>

        {entry ? (
          <EntryDetail entry={entry} />
        ) : (
          <p className="card-muted hidden text-sm lg:block">날짜를 누르면 그날의 일기가 보여요</p>
        )}
      </div>
    </div>
  );
}
