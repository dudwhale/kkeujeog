"use client";

import {
  CircleCheck,
  CircleHelp,
  Equal,
  EqualApproximately,
  EqualNot,
  Mountain,
  Star,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "cn";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useToday } from "@/lib/hooks";
import {
  CSAT_OPTIONS,
  EMPTY_DRAFT,
  MEANING_MATCH_OPTIONS,
  type Level,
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
  choosePainPoint,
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

/** 시안(write-feedback)의 모양: 별은 테두리 없이 색만 채우고, 고르지 않은 별은 옅은 회색이다. */
function StarRating<T extends number>({ labelledBy, options, value, onChange }: GroupProps<T>) {
  const { refs, onKeyDown, tabIndex } = useRadioKeys(options, value, onChange);
  const label = options.find((option) => option.value === value)?.label;

  return (
    <div>
      <div role="radiogroup" aria-label={labelledBy} className="flex justify-center">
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
                className={cn(
                  "size-10",
                  filled ? "fill-primary text-primary" : "fill-secondary text-secondary",
                )}
              />
            </button>
          );
        })}
      </div>
      {/* 시안에는 별 아래 글자가 없다. 고른 점수는 스크린리더에게만 읽어 준다. */}
      <p aria-live="polite" className="sr-only">
        {label}
      </p>
    </div>
  );
}

type ChoiceOption<T> = Option<T> & { icon: LucideIcon };

/** Q2, Q3. 아이콘 원 3개와 라벨을 보여 주고 하나를 고른다. 고른 원만 노랑이다. */
function IconChoice<T extends number>({
  labelledBy,
  options,
  value,
  onChange,
}: {
  labelledBy: string;
  options: ChoiceOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
}) {
  const { refs, onKeyDown, tabIndex } = useRadioKeys(options, value, onChange);

  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="mt-3.5 grid grid-cols-3 px-2.5">
      {options.map(({ icon: Icon, ...option }, index) => {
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
            tabIndex={tabIndex(index)}
            className="flex min-h-11 flex-col items-center rounded-box"
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            <span
              aria-hidden
              className={cn(
                "flex size-10 items-center justify-center rounded-full",
                selected ? "bg-primary text-text-body" : "bg-secondary text-fg-muted",
              )}
            >
              <Icon className="size-6" />
            </span>
            <span className="mt-1.5 text-[13px] leading-[18px] text-fg-muted">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

const MEANING_CHOICES: ChoiceOption<Level>[] = [
  { ...MEANING_MATCH_OPTIONS[0], icon: EqualNot },
  { ...MEANING_MATCH_OPTIONS[1], icon: EqualApproximately },
  { ...MEANING_MATCH_OPTIONS[2], icon: Equal },
];

const EFFICACY_CHOICES: ChoiceOption<Level>[] = [
  { ...SELF_EFFICACY_OPTIONS[0], icon: Mountain },
  { ...SELF_EFFICACY_OPTIONS[1], icon: CircleHelp },
  { ...SELF_EFFICACY_OPTIONS[2], icon: CircleCheck },
];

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
  const ids = { meaning: useId(), efficacy: useId(), pain: useId() };
  const pain = showsPainPoints(draft.csat);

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
        {/* 시안: write-feedback, write-feedback-bad */}
        <DialogContent
          ref={popup}
          initialFocus={popup}
          tabIndex={-1}
          showCloseButton={false}
          className="max-h-[85dvh] w-[calc(100%-4rem)] max-w-[calc(var(--spacing-app-max)-4rem)] gap-0 overflow-y-auto rounded-[16px] p-4 pt-[23px] ring-0"
        >
          <DialogTitle className="text-center text-lg leading-[1.4] font-semibold">
            만족도 평가 및 리뷰
          </DialogTitle>
          <DialogDescription className="sr-only">
            오늘의 첨삭에 대한 평가예요. 별점만 꼭 고르면 보낼 수 있어요.
          </DialogDescription>

          <div className="mt-[26px]">
            <StarRating
              labelledBy="만족도 별점"
              options={CSAT_OPTIONS}
              value={draft.csat}
              onChange={(value) => setDraft((current) => setCsat(current, value))}
            />
          </div>

          {pain && (
            <section className="mt-[18px] rounded-card bg-surface px-4 pt-[18px] pb-4">
              <h3 id={ids.pain} className="text-center text-sm leading-5 text-fg-muted">
                어떤 점이 아쉬웠나요?
              </h3>
              <div
                role="group"
                aria-labelledby={ids.pain}
                className="mt-3.5 flex flex-wrap justify-center gap-1.5"
              >
                {PAIN_POINT_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className="chip h-7 rounded-[6px] bg-bg px-3 text-xs after:-inset-y-2 aria-pressed:bg-fg"
                    aria-pressed={draft.painPoint === option.value}
                    onClick={() => setDraft((current) => choosePainPoint(current, option.value))}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </section>
          )}

          <section className={pain ? "mt-[22px]" : "mt-10"}>
            <h3 id={ids.meaning} className="text-center text-sm leading-5 text-text-body">
              고친 문장이 내가 하려던 말과 같았나요?
            </h3>
            <IconChoice
              labelledBy={ids.meaning}
              options={MEANING_CHOICES}
              value={draft.meaningMatch}
              onChange={(meaningMatch) => setDraft((current) => ({ ...current, meaningMatch }))}
            />
          </section>

          <section className="mt-[42px]">
            <h3 id={ids.efficacy} className="text-center text-sm leading-5 text-text-body">
              다음엔 이 표현들을 쓸 수 있을 것 같나요?
            </h3>
            <IconChoice
              labelledBy={ids.efficacy}
              options={EFFICACY_CHOICES}
              value={draft.selfEfficacy}
              onChange={(selfEfficacy) => setDraft((current) => ({ ...current, selfEfficacy }))}
            />
          </section>

          {saveFailed && (
            <p role="alert" className="mt-4 text-center text-[13px] font-semibold text-text-body">
              저장하지 못했어요. 다시 시도해 주세요.
            </p>
          )}
          <button
            type="button"
            className="btn-primary mt-8 min-h-10!"
            disabled={draft.csat === null}
            onClick={submit}
          >
            보내기
          </button>
          <button
            type="button"
            className="inline-flex min-h-11 w-full items-center justify-center text-sm text-fg-muted"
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
