import type { Metadata } from "next";
import { WriteScreen } from "@/components/WriteScreen";

export const metadata: Metadata = { title: "쓰기 · 끄적" };

export default function WritePage() {
  return <WriteScreen />;
}
