"use client";

import { CalendarCheck, Languages, NotebookPen, type LucideIcon } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";

type Item = { icon: LucideIcon; title: string; lines: [string, string] };

/** 오늘 일기 화면의 안내. 문구는 실제 동작과 같아야 한다. (시안: design/write-info.png) */
const ITEMS: Item[] = [
  {
    icon: NotebookPen,
    title: "오늘의 질문에 답변해요",
    lines: ["질문 3개 중 마음에 드는 하나를 골라 답해보세요.", "예시 답변 보기를 누르면 어떻게 쓰면 되는지 볼 수 있어요."],
  },
  {
    icon: Languages,
    title: "한국어로 써도 돼요",
    lines: ["한국어나 영어, 섞어서 작성해도 괜찮아요.", "최대 200자의 일기를 영어 문장으로 고쳐드려요."],
  },
  {
    icon: CalendarCheck,
    title: "하루에 한 번만 작성해요",
    lines: ["일기는 하루에 하나만 쓸 수 있고,", "이미 작성을 마친 일기는 고칠 수 없어요."],
  },
];

export function InfoSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="max-h-[85dvh] gap-0 rounded-t-sheet border-t-0 p-4 pt-2 pb-[max(2rem,calc(1rem+env(safe-area-inset-bottom)))] shadow-none data-[side=bottom]:border-t-0"
      >
        <div aria-hidden className="mx-auto h-1 w-8 shrink-0 rounded-full bg-fg" />
        <SheetTitle className="mt-5 text-center text-lg leading-[1.4] font-semibold">오늘 일기 안내</SheetTitle>
        <SheetDescription className="sr-only">일기를 쓰는 방법과 저장·전송 안내예요.</SheetDescription>
        <ul className="mt-7 flex min-h-0 flex-col gap-[22px] overflow-y-auto">
          {ITEMS.map(({ icon: Icon, title, lines }) => (
            <li key={title} className="flex items-center gap-4">
              <span className="flex size-[52px] shrink-0 items-center justify-center rounded-full bg-primary-subtle text-text-body">
                <Icon aria-hidden className="size-6" />
              </span>
              <div>
                <h3 className="text-sm leading-5 font-semibold text-text-body">{title}</h3>
                <p className="mt-1.5 text-[13px] leading-[18px] text-fg-muted">
                  {lines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-6 shrink-0 rounded-card bg-surface px-4 py-3 text-center text-xs leading-[18px] text-placeholder">
          <span className="block">일기는 이 기기에만 저장되며,</span>
          <span className="block">작성한 문장은 첨삭을 위해 AI 서비스(Anthropic)로 전송돼요.</span>
        </p>
        <button type="button" className="btn-primary mt-9 shrink-0" onClick={() => onOpenChange(false)}>
          확인
        </button>
      </SheetContent>
    </Sheet>
  );
}
