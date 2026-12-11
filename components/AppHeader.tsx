"use client";

import { Bell, Info } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { InfoSheet } from "./InfoSheet";

/**
 * 화면 맨 위 머리글.
 * title이 없으면 홈 머리글(로고와 알림), 있으면 가운데 제목과 안내 아이콘이다.
 * info가 true이면 오른쪽에 안내 아이콘이 있고, 누르면 안내를 바텀시트로 연다. (오늘 일기 화면만 쓴다)
 * 알림은 아직 열리지 않아 눌러도 아무 일도 일어나지 않는다.
 */
export function AppHeader({ title, info }: { title?: string; info?: boolean }) {
  const [infoOpen, setInfoOpen] = useState(false);

  if (title) {
    return (
      <header className="-mb-2 grid min-h-11 grid-cols-[2.75rem_1fr_2.75rem] items-center">
        <h1 className="col-start-2 text-center text-lg font-semibold">{title}</h1>
        {info && (
          <>
            <button
              type="button"
              aria-label="안내"
              aria-haspopup="dialog"
              className="btn-icon col-start-3"
              onClick={() => setInfoOpen(true)}
            >
              <Info aria-hidden className="size-6" />
            </button>
            <InfoSheet open={infoOpen} onOpenChange={setInfoOpen} />
          </>
        )}
      </header>
    );
  }

  return (
    <header className="-mb-2 flex min-h-11 items-center justify-between">
      {/* 이미지 안쪽 여백만큼 왼쪽으로 당겨 가장자리를 맞춘다. */}
      <div className="-ml-[3px]">
        <Image src="/logo.png" alt="끄적" width={272} height={96} priority className="h-6 w-auto" />
      </div>
      <button
        type="button"
        aria-disabled="true"
        aria-label="알림"
        className="btn-icon -mr-2 cursor-default"
      >
        <Bell aria-hidden className="size-6" />
      </button>
    </header>
  );
}
