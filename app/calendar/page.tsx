import type { Metadata } from "next";
import { CalendarScreen } from "@/components/CalendarScreen";

export const metadata: Metadata = { title: "캘린더 · 끄적" };

export default function CalendarPage() {
  return <CalendarScreen />;
}
