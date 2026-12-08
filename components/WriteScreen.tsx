"use client";

import { useState } from "react";
import { useDiaries, useToday } from "@/lib/hooks";
import { saveDiary, saveRating } from "@/lib/storage";
import type { DiaryEntry, Rating } from "@/lib/types";
import { AppHeader } from "./AppHeader";
import { DiaryForm } from "./DiaryForm";
import { ResultView } from "./ResultView";

export function WriteScreen() {
  const today = useToday();
  const diaries = useDiaries();
  // 이번에 제출해 받은 결과. localStorage에 쓰지 못해도 보여준다.
  const [latest, setLatest] = useState<DiaryEntry | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);

  // 날짜와 저장 값을 읽기 전에는 화면을 정하지 않는다.
  if (today === null || diaries === undefined) {
    return (
      <div className="page">
        <AppHeader />
      </div>
    );
  }

  const justSubmitted = latest?.date === today;
  const entry = diaries[today] ?? (justSubmitted ? latest : undefined);

  function handleComplete(next: DiaryEntry) {
    setLatest(next);
    setSaveFailed(!saveDiary(next));
    window.scrollTo(0, 0);
  }

  function handleRate(date: string, rating: Rating | undefined) {
    setLatest((current) => (current?.date === date ? { ...current, rating } : current));
    setSaveFailed(!saveRating(date, rating));
  }

  return (
    <div className="page">
      <AppHeader />
      {saveFailed && (
        <p role="alert" className="card text-sm font-semibold">
          이 기기에 저장하지 못했어요. 새로고침하면 사라질 수 있으니 브라우저의 저장 공간
          설정을 확인해 주세요.
        </p>
      )}
      {entry ? (
        <ResultView
          entry={entry}
          justSubmitted={justSubmitted}
          onRate={(rating) => handleRate(entry.date, rating)}
        />
      ) : (
        <DiaryForm today={today} onComplete={handleComplete} />
      )}
    </div>
  );
}
