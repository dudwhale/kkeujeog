import { toCategory } from "./category";
import { isMood } from "./mood";
import { findQuestion } from "./questions";
import {
  parseReview,
  parseReviewPromptState,
  type Review,
  type ReviewPromptState,
} from "./review";
import type { DiaryEntry, DiaryStore, Expression, Rating, SavedExpression } from "./types";

export const DIARIES_KEY = "kkeujeokk:diaries";
/** 일기를 1건만 저장하던 이전 키 */
export const LEGACY_DIARY_KEY = "kkeujeokk:diary";
export const SAVED_KEY = "kkeujeokk:saved";
export const REVIEW_PROMPT_KEY = "kkeujeokk:reviewPrompt";

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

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
  notify();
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

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** 이전 데이터에는 category와 match가 없다. */
function withDefaults<T extends Expression>(item: T): T {
  return {
    ...item,
    category: toCategory(item.category),
    match: isString(item.match) ? item.match : undefined,
  };
}

/** 쓸 수 없는 값이면 null. 이전 구조의 일기에는 질문 번호와 뜻을 채운다. */
function toDiaryEntry(value: unknown): DiaryEntry | null {
  if (!isRecord(value)) return null;
  const { date, question, original, corrected, highlights, reasons, expressions } = value;
  if (
    !isString(date) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !isString(original) ||
    !isString(corrected) ||
    !Array.isArray(highlights) ||
    !Array.isArray(reasons) ||
    !Array.isArray(expressions)
  ) {
    return null;
  }

  const text = isString(question) ? question : "";
  const known = findQuestion(text);
  const entry: DiaryEntry = {
    date,
    questionId: typeof value.questionId === "number" ? value.questionId : (known?.id ?? 0),
    question: text,
    questionKo: isString(value.questionKo) ? value.questionKo : (known?.ko ?? ""),
    original,
    corrected,
    highlights: highlights.filter(isString),
    reasons: reasons.filter(isString),
    expressions: expressions
      .filter(
        (item): item is DiaryEntry["expressions"][number] =>
          isRecord(item) && isString(item.expression) && isString(item.meaning),
      )
      .map(withDefaults),
    mood: isMood(value.mood) ? value.mood : null, // 이전 일기에는 없다.
  };
  if (value.rating === "up" || value.rating === "down") entry.rating = value.rating;
  if (isString(value.writtenAt) && !Number.isNaN(Date.parse(value.writtenAt))) {
    entry.writtenAt = value.writtenAt;
  }
  const review = parseReview(value.review); // 읽을 수 없는 평가는 없는 것으로 본다.
  if (review) entry.review = review;
  return entry;
}

export function parseDiary(raw: string | null): DiaryEntry | null {
  return toDiaryEntry(parseJson(raw));
}

/** 손상된 항목은 건너뛰고 나머지를 읽는다. */
export function parseDiaries(raw: string | null, legacyRaw: string | null = null): DiaryStore {
  const data = parseJson(raw);
  const store: DiaryStore = {};
  if (isRecord(data)) {
    for (const [key, value] of Object.entries(data)) {
      const entry = toDiaryEntry(value);
      if (entry?.date === key) store[key] = entry;
    }
  }
  const legacy = parseDiary(legacyRaw);
  if (legacy && !store[legacy.date]) store[legacy.date] = legacy;
  return store;
}

/**
 * 쓰기 전용. 읽지 못하는 항목도 그대로 두고 덮어쓰지 않는다.
 * 전체가 깨졌으면 원본을 백업한 뒤 새로 시작한다.
 */
function readStoreForWrite(): Record<string, unknown> {
  const raw = readRaw(DIARIES_KEY);
  if (raw === null) return {};
  const data = parseJson(raw);
  if (isRecord(data)) return data;
  try {
    window.localStorage.setItem(`${DIARIES_KEY}:backup`, raw);
  } catch {
    // 백업할 공간이 없으면 이어지는 저장도 실패한다.
  }
  return {};
}

export function saveDiary(entry: DiaryEntry): boolean {
  return writeJson(DIARIES_KEY, { ...readStoreForWrite(), [entry.date]: entry });
}

/** rating이 없으면 저장한 평가를 지운다. */
export function saveRating(date: string, rating: Rating | undefined): boolean {
  const store = readStoreForWrite();
  const current = store[date];
  if (!isRecord(current)) return false;
  const next = { ...current };
  if (rating) next.rating = rating;
  else delete next.rating;
  return writeJson(DIARIES_KEY, { ...store, [date]: next });
}

/** 만족도 평가를 일기에 저장한다. 일기의 다른 값은 건드리지 않는다. 일기가 없으면 false */
export function saveReview(date: string, review: Review): boolean {
  const store = readStoreForWrite();
  const current = store[date];
  if (!isRecord(current)) return false;
  return writeJson(DIARIES_KEY, { ...store, [date]: { ...current, review } });
}

/** 평가 모달을 띄운 기록. 읽을 수 없으면 한 번도 띄우지 않은 것으로 본다. */
export function readReviewPrompt(): ReviewPromptState {
  return parseReviewPromptState(readRaw(REVIEW_PROMPT_KEY));
}

export function writeReviewPrompt(state: ReviewPromptState): boolean {
  return writeJson(REVIEW_PROMPT_KEY, state);
}

/** 이전 키의 일기를 날짜별 구조로 옮긴다. 저장에 성공한 뒤에만 이전 키를 지운다. */
export function migrateLegacyDiary(): void {
  const legacy = parseDiary(readRaw(LEGACY_DIARY_KEY));
  if (!legacy) return;
  const store = readStoreForWrite();
  if (!toDiaryEntry(store[legacy.date]) && !saveDiary(legacy)) return;
  try {
    window.localStorage.removeItem(LEGACY_DIARY_KEY);
  } catch {
    return;
  }
  notify();
}

export function parseSaved(raw: string | null): SavedExpression[] {
  const data = parseJson(raw);
  if (!Array.isArray(data)) return [];
  return data
    .filter(
      (item): item is SavedExpression =>
        !!item &&
        [item.id, item.date, item.expression, item.meaning, item.example].every(isString),
    )
    .map(withDefaults);
}
