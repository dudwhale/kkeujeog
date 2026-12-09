"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { shouldEnterViaHome, SESSION_KEY } from "@/lib/entry";
import { useDiaries, useToday } from "@/lib/hooks";

/**
 * 탭 세션의 첫 화면이 쓰기 화면이고 오늘 일기가 없으면 홈으로 먼저 보낸다. 화면에는 아무것도 그리지 않는다.
 */
export function SessionEntry() {
  const router = useRouter();
  const pathname = usePathname();
  const today = useToday();
  const diaries = useDiaries();
  const ready = today !== null && diaries !== undefined;
  const writtenToday = ready && diaries[today] !== undefined;

  useEffect(() => {
    if (!ready) return;
    let firstInSession = true;
    try {
      firstInSession = window.sessionStorage.getItem(SESSION_KEY) === null;
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // 저장 공간을 쓸 수 없으면 판단하지 않고 그대로 둔다.
      firstInSession = false;
    }
    if (shouldEnterViaHome({ pathname, firstInSession, writtenToday })) router.replace("/");
    // 세션의 첫 화면만 본다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  return null;
}
