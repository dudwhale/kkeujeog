import { Suspense } from "react";
import { CalendarScreen } from "@/components/CalendarScreen";

export default function HomePage() {
  // 주소의 날짜 값을 읽으므로 Suspense가 필요하다.
  return (
    <Suspense fallback={<div className="page page-wide" />}>
      <CalendarScreen />
    </Suspense>
  );
}
