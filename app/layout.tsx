import type { Metadata, Viewport } from "next";
import { AppNav } from "@/components/AppNav";
import { SessionEntry } from "@/components/SessionEntry";
import "./globals.css";

export const metadata: Metadata = {
  title: "끄적 · 오늘 한 줄 영어 일기",
  description: "부담없이 끄적끄적. 한국어로 써도 영어 일기가 됩니다.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // safe-area-inset 값이 적용되게 한다.
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>
        <div className="app-shell">
          <SessionEntry />
          <AppNav />
          <main className="app-main">{children}</main>
        </div>
      </body>
    </html>
  );
}
