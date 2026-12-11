"use client";

import { Star } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "cn";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useToday } from "@/lib/hooks";
import {
  CSAT_OPTIONS,
  EMPTY_DRAFT,
  MEANING_MATCH_OPTIONS,
  PAIN_POINT_OPTIONS,
  REVIEW_DELAY_MS,
  REVIEW_TOAST_MS,
  REVIEW_TOAST_TEXT,
  SELF_EFFICACY_OPTIONS,
  afterDismissed,
  afterShown,
  answeredCount,
  canPromptReview,
  minutesSinceWritten,
  setCsat,
  showsPainPoints,
  toReview,
  togglePainPoint,
  type ReviewDraft,
  type ReviewTrigger,
} from "@/lib/review";
import { readReviewPrompt, saveReview, writeReviewPrompt } from "@/lib/storage";
import { track } from "@/lib/track";
import type { DiaryEntry } from "@/lib/types";

type Option<T> = { value: T; label: string };

/** 라디오 그룹의 화살표 키 이동. 옮긴 칸을 고르고 포커스도 옮긴다. */
function useRadioKeys<T>(
  options: Option<T>[],
  value: T | null,
  onChange: (value: T) => void,
) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(event: KeyboardEvent, index: number) {
    const step =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? -1
          : 0;
    if (step === 0) return;
    event.preventDefault();
    const next = (index + step + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  }

  /** 고른 칸, 없으면 첫 칸만 탭 키로 닿는다. */
  const tabIndex = (index: number) =>
    (value === null ? index === 0 : options[index].value === value) ? 0 : -1;

  return { refs, onKeyDown, tabIndex };
}

type GroupProps<T> = {
  labelledBy: string;
  options: Option<T>[];
  value: T | null;
  onChange: (value: T) => void;
};

/** Q1. 별 5개. 고른 별과 그 앞의 별을 채운다. */
function StarRating<T extends number>({ labelledBy, options, value, onChange }: GroupProps<T>) {
  const { refs, onKeyDown, tabIndex } = useRadioKeys(options, value, onChange);
  const label = options.find((option) => option.value === value)?.label;

  return (
    <div>
      <div role="radiogroup" aria-labelledby={labelledBy} className="flex justify-center">
        {options.map((option, index) => {
          const filled = value !== null && option.value <= value;
          return (
            <button
              key={option.value}
              ref={(node) => {
                refs.current[index] = node;
              }}
              type="button"
              role="radio"
              aria-checked={option.value === value}
              aria-label={`${option.value}점, ${option.label}`}
              tabIndex={tabIndex(index)}
              className="flex size-11 items-center justify-center rounded-box"
              onClick={() => onChange(option.value)}
              onKeyDown={(event) => onKeyDown(event, index)}
            >
              <Star
                aria-hidden
                className={cn("size-8", filled ? "fill-primary text-fg" : "fill-none text-fg-muted")}
              />
            </button>
          );
        })}
      </div>
      {/* 라벨 자리는 미리 잡아 둬서 별을 고를 때 화면이 움직이지 않는다. */}
      <p aria-live="polite" className="mt-1 h-[18px] text-center text-[13px] leading-[18px] text-fg-muted">
        {label}
      </p>
    </div>
  );
}

/** Q2, Q3. 점 3개를 선으로 잇고 고른 점만 노랑으로 칠한다. */
function StepDots<T extends number>({ labelledBy, options, value, onChange }: GroupProps<T>) {
  const { refs, onKeyDown, tabIndex } = useRadioKeys(options, value, onChange);
  const label = options.find((option) => option.value === value)?.label;

  return (
    <div>
      <div role="radiogroup" aria-labelledby={labelledBy} className="relative grid grid-cols-3">
        {/* 첫 점과 마지막 점의 한가운데를 잇는다. */}
        <span aria-hidden className="absolute inset-x-[16.667%] top-1/2 h-0.5 -translate-y-1/2 bg-line" />
        {options.map((option, index) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              ref={(node) => {
                refs.current[index] = node;
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={option.label}
              tabIndex={tabIndex(index)}
              className="relative flex h-11 items-center justify-center rounded-box"
              onClick={() => onChange(option.value)}
              onKeyDown={(event) => onKeyDown(event, index)}
            >
              <span
                aria-hidden
                className={cn(
                  "size-4 rounded-full border-2",
                  selected ? "border-fg bg-primary" : "border-fg-muted bg-bg",
                )}
              />
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="mt-1 h-[18px] text-center text-[13px] leading-[18px] text-fg-muted">
        {label}
      </p>
    </div>
  );
}

function Question({
  id,
  title,
  optional,
  children,
}: {
  id: string;
  title: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h3 id={id} className="text-sm leading-5 font-semibold text-text-body">
        {title}
        {optional && <span className="font-normal text-fg-muted"> (선택)</span>}
      </h3>
      {children}
    </section>
  );
}

type Props = {
  /** 오늘 작성한 일기. 다른 날의 일기이거나 이미 평가했다면 모달은 뜨지 않는다. */
  entry: DiaryEntry;
  trigger: ReviewTrigger;
};

/**
 * 다시 볼 때 만족도 평가(PRD F5). 상세가 보이고 0.8초 뒤에 모달을 띄운다.
 * 작성 흐름(로딩·1·2단계·완료)과 "홈으로"에서는 이 컴포넌트를 쓰지 않는다.
 * 모달이 닫힌 뒤에도 토스트를 보이려고 화면에 남겨 둔다.
 */
export function ReviewPrompt({ entry, trigger }: Props) {
  const today = useToday();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<ReviewDraft>(EMPTY_DRAFT);
  const [saveFailed, setSaveFailed] = useState(false);
  const [toast, setToast] = useState(false);
  const shown = useRef(false);
  const popup = useRef<HTMLDivElement>(null);
  const ids = { csat: useId(), meaning: useId(), efficacy: useId(), pain: useId() };

  // 일기 객체는 렌더링마다 새로 만들어지므로, 타이머는 아래 값이 바뀔 때만 다시 건다.
  const { date, writtenAt } = entry;
  const reviewed = entry.review !== undefined;

  useEffect(() => {
    if (today === null || shown.current) return;
    if (!canPromptReview({ entryDate: date, reviewed, today, state: readReviewPrompt() })) return;

    const timer = window.setTimeout(() => {
      // 기다리는 사이에 다른 탭에서 띄웠을 수 있으므로 저장된 기록을 다시 확인한다.
      const state = readReviewPrompt();
      if (shown.current || !canPromptReview({ entryDate: date, reviewed, today, state })) return;
      shown.current = true;
      writeReviewPrompt(afterShown(state, today));
      const minutes = minutesSinceWritten(writtenAt, new Date());
      track("review_prompt_shown", {
        trigger,
        ...(minutes !== undefined && { minutes_since_written: minutes }),
      });
      setOpen(true);
    }, REVIEW_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [today, date, writtenAt, reviewed, trigger]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(false), REVIEW_TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [toast]);

  /** "다음에 할게요", 딤드 누르기, Esc는 모두 같다. */
  function dismiss() {
    if (!open) return;
    track("review_dismissed", { answered_count: answeredCount(draft) });
    writeReviewPrompt(afterDismissed(readReviewPrompt()));
    setOpen(false);
  }

  function submit() {
    const now = new Date();
    const review = toReview(draft, now);
    if (!review) return;
    if (!saveReview(date, review)) {
      setSaveFailed(true);
      return;
    }
    const minutes = minutesSinceWritten(writtenAt, now);
    track("review_submitted", {
      csat: review.csat,
      ...(review.meaningMatch !== undefined && { meaning_match: review.meaningMatch }),
      ...(review.selfEfficacy !== undefined && { self_efficacy: review.selfEfficacy }),
      pain_points: review.painPoints ?? [],
      ...(minutes !== undefined && { minutes_since_written: minutes }),
    });
    setOpen(false);
    setToast(true);
  }

  return (
    <>
      <Dialog open={open} onOpenChange={(next) => !next && dismiss()}>
        <DialogContent
          ref={popup}
          initialFocus={popup}
          tabIndex={-1}
          showCloseButton={false}
          className="max-h-[85dvh] w-[calc(100%-2.5rem)] max-w-[calc(var(--layout-app-max)-2.5rem)] gap-0 overflow-y-auto rounded-[16px] p-5 ring-0"
        >
          <DialogTitle className="text-center text-lg leading-[1.4] font-semibold">
            만족도 평가 및 리뷰
          </DialogTitle>
          <DialogDescription className="sr-only">
            오늘의 첨삭에 대한 평가예요. 첫 번째 질문만 꼭 답하면 보낼 수 있어요.
          </DialogDescription>

          <div className="mt-6 flex flex-col gap-6">
            <Question id={ids.csat} title="오늘의 끄적, 만족스러웠나요?">
              <StarRating
                labelledBy={ids.csat}
                options={CSAT_OPTIONS}
                value={draft.csat}
                onChange={(value) => setDraft((current) => setCsat(current, value))}
              />
            </Question>

            {showsPainPoints(draft.csat) && (
              <Question id={ids.pain} title="어떤 점이 아쉬웠나요?" optional>
                <div role="group" aria-labelledby={ids.pain} className="flex flex-wrap gap-x-2 gap-y-3">
                  {PAIN_POINT_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className="chip"
                      aria-pressed={draft.painPoints.includes(option.value)}
                      onClick={() => setDraft((current) => togglePainPoint(current, option.value))}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </Question>
            )}

            <Question id={ids.meaning} title="고친 문장이 내가 하려던 말과 같나요?" optional>
              <StepDots
                labelledBy={ids.meaning}
                options={MEANING_MATCH_OPTIONS}
                value={draft.meaningMatch}
                onChange={(meaningMatch) => setDraft((current) => ({ ...current, meaningMatch }))}
              />
            </Question>

            <Question id={ids.efficacy} title="이 표현, 다음엔 혼자 쓸 수 있을 것 같나요?" optional>
              <StepDots
                labelledBy={ids.efficacy}
                options={SELF_EFFICACY_OPTIONS}
                value={draft.selfEfficacy}
                onChange={(selfEfficacy) => setDraft((current) => ({ ...current, selfEfficacy }))}
              />
            </Question>
          </div>

          {saveFailed && (
            <p role="alert" className="mt-4 text-center text-[13px] font-semibold text-text-body">
              저장하지 못했어요. 다시 시도해 주세요.
            </p>
          )}
          <button type="button" className="btn-primary mt-6" disabled={draft.csat === null} onClick={submit}>
            보내기
          </button>
          <button
            type="button"
            className="mt-1 inline-flex min-h-11 w-full items-center justify-center text-sm text-fg-muted"
            onClick={dismiss}
          >
            다음에 할게요
          </button>
        </DialogContent>
      </Dialog>

      <div role="status">
        {toast && (
          <div className="toast">
            <p className="min-w-0 truncate">{REVIEW_TOAST_TEXT}</p>
          </div>
        )}
      </div>
    </>
  );
}
