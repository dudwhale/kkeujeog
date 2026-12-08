import type { DiaryEntry, SavedExpression } from "./types";

export const DIARY_KEY = "kkeujeok:diary";
export const SAVED_KEY = "kkeujeok:saved";

const listeners = new Set<() => void>();

export function subscribeStorage(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener); // 다른 탭에서 바뀐 경우
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** 저장 공간이 없거나 차단된 경우 false */
export function writeJson(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return false;
  }
  listeners.forEach((listener) => listener());
  return true;
}

function parseJson(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

const isString = (value: unknown): value is string => typeof value === "string";

export function parseDiary(raw: string | null): DiaryEntry | null {
  const data = parseJson(raw) as Partial<DiaryEntry> | null;
  if (
    !data ||
    !isString(data.date) ||
    !isString(data.original) ||
    !isString(data.corrected) ||
    !Array.isArray(data.highlights) ||
    !Array.isArray(data.reasons) ||
    !Array.isArray(data.expressions)
  ) {
    return null;
  }
  return data as DiaryEntry;
}

export function parseSaved(raw: string | null): SavedExpression[] {
  const data = parseJson(raw);
  if (!Array.isArray(data)) return [];
  return data.filter(
    (item): item is SavedExpression =>
      !!item &&
      [item.id, item.date, item.expression, item.meaning, item.example].every(isString),
  );
}
