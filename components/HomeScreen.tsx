"use client";

import { useState } from "react";
import { useStoredValue, useToday } from "@/lib/hooks";
import { DIARY_KEY, parseDiary, writeJson } from "@/lib/storage";
import type { DiaryEntry } from "@/lib/types";
import { AppHeader } from "./AppHeader";
import { DiaryForm } from "./DiaryForm";
import { ResultView } from "./ResultView";

export function HomeScreen() {
  const today = useToday();
  const stored = useStoredValue(DIARY_KEY);
  // localStorage에 쓰지 못해도 방금 받은 결과는 보여준다.
  const [latest, setLatest] = useState<DiaryEntry | null>(null);

  // 날짜와 저장 값을 읽기 전에는 화면을 정하지 않는다.
  if (today === null || stored === undefined) return <AppHeader />;

  const entry = [latest, parseDiary(stored)].find((item) => item?.date === today);

  function handleComplete(next: DiaryEntry) {
    setLatest(next);
    writeJson(DIARY_KEY, next);
    window.scrollTo(0, 0);
  }

  return (
    <>
      <AppHeader />
      {entry ? (
        <ResultView entry={entry} />
      ) : (
        <DiaryForm today={today} onComplete={handleComplete} />
      )}
    </>
  );
}
