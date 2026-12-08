"use client";

import { useSyncExternalStore } from "react";
import { toDateKey } from "./date";
import { readRaw, subscribeStorage } from "./storage";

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
