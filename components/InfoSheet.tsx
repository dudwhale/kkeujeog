"use client";

import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";

export type InfoTopic = "write" | "saved";

type Section = { heading: string; body: string };

/** 화면별 안내. 문구는 실제 동작과 같아야 한다. */
const INFO: Record<InfoTopic, { title: string; summary: string; sections: Section[] }> = {
  write: {
    title: "일기 쓰기 안내",
    summary: "하루 한 줄, 영어 일기를 쓰는 방법이에요.",
    sections: [
      {
        heading: "오늘의 질문",
        body: "질문 3개 중 마음에 드는 하나를 골라 답해 보세요. 예시 답변 보기를 누르면 어떻게 쓰면 되는지 볼 수 있어요.",
      },
      {
        heading: "한국어로 써도 돼요",
        body: "한국어, 영어, 섞어 써도 괜찮아요. 최대 200자까지 쓸 수 있고, 영어 문장으로 고쳐 드려요.",
      },
      {
        heading: "오늘의 기분",
        body: "일기를 쓰려면 기분을 꼭 골라야 해요. 고른 기분은 홈 달력과 일기에 함께 남아요.",
      },
      {
        heading: "하루에 한 번",
        body: "일기는 하루에 하나만 쓸 수 있고, 작성을 마친 일기는 고칠 수 없어요.",
      },
      {
        heading: "저장과 전송",
        body: "일기는 이 기기에만 저장돼요. 첨삭을 위해 작성한 문장은 AI 서비스(Anthropic)로 전송돼요.",
      },
    ],
  },
  saved: {
    title: "표현 노트 안내",
    summary: "일기에서 모은 표현을 다시 보는 곳이에요.",
    sections: [
      {
        heading: "표현이 모이는 방법",
        body: "일기 작성 후 핵심 표현 단계에서 북마크를 누르면 바로 저장돼요. 다시 누르면 저장이 해제돼요.",
      },
      {
        heading: "카드 보기",
        body: "카드를 누르면 내가 쓴 문장이 예문으로 펼쳐져요. 같은 표현은 카드 하나로 합쳐서 예문을 모두 보여 드려요.",
      },
      {
        heading: "찾아보기",
        body: "검색창에서 표현이나 한국어 뜻을 찾고, 주제 칩으로 골라 볼 수 있어요. 달 이름을 누르면 다른 달로 이동해요.",
      },
      {
        heading: "삭제와 되돌리기",
        body: "카드를 왼쪽으로 밀면 삭제 버튼이 나와요. 삭제한 뒤 5초 안에는 되돌리기를 누를 수 있어요.",
      },
      {
        heading: "저장 위치",
        body: "표현은 이 기기에만 저장돼요. 브라우저 데이터를 지우면 함께 사라져요.",
      },
    ],
  },
};

export function InfoSheet({
  topic,
  open,
  onOpenChange,
}: {
  topic: InfoTopic;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { title, summary, sections } = INFO[topic];
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="max-h-[85dvh] gap-0 rounded-t-3xl border-t-0 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-none sm:mx-auto sm:max-w-md"
      >
        <div aria-hidden className="mx-auto h-1 w-10 shrink-0 rounded-full bg-fg" />
        <SheetTitle className="mt-6 text-center text-lg font-semibold">{title}</SheetTitle>
        <SheetDescription className="sr-only">{summary}</SheetDescription>
        <div className="mt-4 flex min-h-0 flex-col gap-5 overflow-y-auto">
          <p className="text-base text-fg-muted">{summary}</p>
          {sections.map((section) => (
            <section key={section.heading}>
              <h3 className="mb-1 text-base font-semibold text-text-body">{section.heading}</h3>
              <p className="text-base leading-relaxed text-text-body">{section.body}</p>
            </section>
          ))}
        </div>
        <button type="button" className="btn-primary mt-6 shrink-0" onClick={() => onOpenChange(false)}>
          확인
        </button>
      </SheetContent>
    </Sheet>
  );
}
