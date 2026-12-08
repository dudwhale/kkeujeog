import type { Metadata } from "next";
import { Suspense } from "react";
import { WriteScreen } from "@/components/WriteScreen";

export const metadata: Metadata = { title: "일기 쓰기 · 끄적" };

export default function WritePage() {
  // 주소의 단계 값을 읽으므로 Suspense가 필요하다.
  return (
    <Suspense fallback={<div className="page" />}>
      <WriteScreen />
    </Suspense>
  );
}
