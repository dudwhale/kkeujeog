"use client";

import { useEffect, useSyncExternalStore } from "react";
import { toDateKey } from "./date";
import {
  DIARIES_KEY,
  LEGACY_DIARY_KEY,
  migrateLegacyDiary,
  parseDiaries,
  readRaw,
  subscribeStorage,
} from "./storage";
import type { DiaryStore } from "./types";

function subscribeClock(listener: () => void): () => void {
  const timer = window.setInterval(listener, 60_000);
  document.addEventListener("visibilitychange", listener);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", listener);
  };
}

/** 기기의 오늘 날짜. 서버 렌더링 중에는 null. */
export function useToday(): string | null {
  return useSyncExternalStore(
    subscribeClock,
    () => toDateKey(new Date()),
    () => null,
  );
}

/** localStorage 값. 아직 읽기 전이면 undefined, 값이 없으면 null. */
export function useStoredValue(key: string): string | null | undefined {
  return useSyncExternalStore(
    subscribeStorage,
    () => readRaw(key),
    () => undefined,
  );
}

/** 날짜별 일기. 아직 읽기 전이면 undefined. */
export function useDiaries(): DiaryStore | undefined {
  const raw = useStoredValue(DIARIES_KEY);
  const legacy = useStoredValue(LEGACY_DIARY_KEY);
  useEffect(() => migrateLegacyDiary(), []);
  if (raw === undefined || legacy === undefined) return undefined;
  // 옮기기 전에도 이전 일기가 보이도록 함께 읽는다.
  return parseDiaries(raw, legacy);
}
