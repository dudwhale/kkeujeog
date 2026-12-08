import { MAX_INPUT_LENGTH } from "./constants";

/** 쓰던 문장과 고른 질문. 다른 탭에 다녀와도 남고, 브라우저 탭을 닫으면 지워진다. */
export const DRAFT_KEY = "kkeujeok:draft";

export type Draft = { text: string; selectedId: number | null };

export function readDraft(): Draft {
  try {
    const data = JSON.parse(window.sessionStorage.getItem(DRAFT_KEY) ?? "null") as Partial<Draft> | null;
    return {
      text: typeof data?.text === "string" ? data.text.slice(0, MAX_INPUT_LENGTH) : "",
      selectedId: typeof data?.selectedId === "number" ? data.selectedId : null,
    };
  } catch {
    return { text: "", selectedId: null };
  }
}

/** 둘 다 비어 있으면 지운다. 저장소를 쓸 수 없으면 아무것도 하지 않는다. */
export function writeDraft({ text, selectedId }: Draft): void {
  try {
    if (!text && selectedId === null) window.sessionStorage.removeItem(DRAFT_KEY);
    else window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ text, selectedId }));
  } catch {
    // 유지하지 못해도 입력은 계속할 수 있다.
  }
}

export function clearDraft(): void {
  writeDraft({ text: "", selectedId: null });
}
