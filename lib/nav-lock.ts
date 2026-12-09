"use client";

import { useSyncExternalStore } from "react";

// 첨삭 로딩 중에는 탭 이동을 막는다.
let locked = false;
const listeners = new Set<() => void>();

export function setNavLocked(value: boolean): void {
  locked = value;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useNavLocked(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => locked,
    () => false,
  );
}

/** 하단 탭 바를 숨긴다(첨삭 로딩, 작성 완료 화면). 화면을 벗어나면 되돌려야 한다. */
export function setTabbarHidden(hidden: boolean): void {
  if (hidden) document.documentElement.dataset.tabbar = "hidden";
  else delete document.documentElement.dataset.tabbar;
}
