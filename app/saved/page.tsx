import type { Metadata } from "next";
import { SavedList } from "@/components/SavedList";

export const metadata: Metadata = { title: "저장한 표현 · 끄적" };

export default function SavedPage() {
  return <SavedList />;
}
