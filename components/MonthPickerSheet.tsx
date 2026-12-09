"use client";

import { useEffect, useRef, useState } from "react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { splitMonth, toMonth } from "@/lib/calendar";

const ROW = 56; // 한 줄의 높이(px). 세 줄이 보인다.

type Option = { value: number; label: string; disabled: boolean };

type WheelProps = {
  label: string;
  options: Option[];
  value: number;
  onChange: (value: number) => void;
};

/** 위아래로 밀어 고르는 한 열. 가운데 줄이 선택값이다. */
function Wheel({ label, options, value, onChange }: WheelProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const first = useRef(true);
  const index = options.findIndex((option) => option.value === value);
  const lastEnabled = options.reduce((last, option, i) => (option.disabled ? last : i), 0);

  // 값이 바뀌면(연도에 맞춰 월이 바뀌는 경우 포함) 그 줄이 가운데 오게 한다.
  useEffect(() => {
    const element = scroller.current;
    if (!element) return;
    if (first.current) {
      first.current = false;
      element.scrollTop = index * ROW;
    } else if (Math.abs(element.scrollTop - index * ROW) > 1) {
      element.scrollTo({ top: index * ROW, behavior: "smooth" });
    }
  }, [index]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // 밀기가 멈추면 가장 가까운 줄을 고른다. 고를 수 없는 줄(이번 달 이후)이면 마지막으로 고를 수 있는 줄로 되돌린다.
  function settle() {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const element = scroller.current;
      if (!element) return;
      const next = Math.max(0, Math.min(lastEnabled, Math.round(element.scrollTop / ROW)));
      if (options[next].value !== value) onChange(options[next].value);
      else if (Math.abs(element.scrollTop - next * ROW) > 1) {
        element.scrollTo({ top: next * ROW, behavior: "smooth" });
      }
    }, 120);
  }

  function move(step: number) {
    const next = Math.max(0, Math.min(lastEnabled, index + step));
    onChange(options[next].value);
  }

  return (
    <div className="relative" style={{ height: ROW * 3 }}>
      {/* 선택한 줄의 바탕 */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 rounded-card bg-primary-subtle"
        style={{ top: ROW, height: ROW }}
      />
      <div
        ref={scroller}
        role="listbox"
        aria-label={label}
        tabIndex={0}
        className="relative h-full snap-y snap-mandatory overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ paddingBlock: ROW }}
        onScroll={settle}
        onKeyDown={(event) => {
          if (event.key === "ArrowUp") move(-1);
          else if (event.key === "ArrowDown") move(1);
          else return;
          event.preventDefault();
        }}
      >
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <div
              key={option.value}
              role="option"
              aria-selected={selected}
              aria-disabled={option.disabled || undefined}
              className={`flex snap-center items-center justify-center tabular-nums ${
                selected
                  ? "text-2xl font-medium text-fg"
                  : option.disabled
                    ? "text-lg text-placeholder"
                    : "cursor-pointer text-lg text-fg-muted"
              }`}
              style={{ height: ROW }}
              onClick={() => {
                if (!option.disabled) onChange(option.value);
              }}
            >
              {option.label}
            </div>
          );
        })}
      </div>
    </div>
  );
}

type BodyProps = {
  value: string;
  max: string;
  years: number[];
  onCancel: () => void;
  onConfirm: (month: string) => void;
};

function PickerBody({ value, max, years, onCancel, onConfirm }: BodyProps) {
  const limit = splitMonth(max);
  const initial = splitMonth(value);
  const [year, setYear] = useState(initial.year);
  const [month, setMonth] = useState(initial.month);

  // 다음 해는 보이지만 고를 수 없다.
  const yearOptions: Option[] = [...years, limit.year + 1].map((item) => ({
    value: item,
    label: `${item}년`,
    disabled: item > limit.year,
  }));
  const monthOptions: Option[] = Array.from({ length: 12 }, (_, i) => ({
    value: i + 1,
    label: `${i + 1}월`,
    disabled: year === limit.year && i + 1 > limit.month,
  }));

  function changeYear(next: number) {
    setYear(next);
    if (toMonth(next, month) > max) setMonth(limit.month);
  }

  return (
    <>
      <div className="mt-6 grid grid-cols-2 gap-4">
        <Wheel label="연도" options={yearOptions} value={year} onChange={changeYear} />
        <Wheel label="월" options={monthOptions} value={month} onChange={setMonth} />
      </div>
      <div className="mt-8 grid grid-cols-2 gap-4">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          취소
        </button>
        <button type="button" className="btn-primary" onClick={() => onConfirm(toMonth(year, month))}>
          확인
        </button>
      </div>
    </>
  );
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 지금 보고 있는 달(YYYY-MM) */
  value: string;
  /** 고를 수 있는 마지막 달(YYYY-MM). 보통 이번 달 */
  max: string;
  /** 목록에 보여 줄 연도. 마지막은 max의 연도여야 한다. */
  years: number[];
  onConfirm: (month: string) => void;
};

/** 연도와 월을 고르는 바텀시트. 홈 캘린더와 표현 노트가 함께 쓴다. */
export function MonthPickerSheet({ open, onOpenChange, value, max, years, onConfirm }: Props) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="gap-0 rounded-t-3xl border-t-0 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-none sm:mx-auto sm:max-w-md"
      >
        <div aria-hidden className="mx-auto h-1 w-10 rounded-full bg-fg" />
        <SheetTitle className="mt-6 text-center text-lg font-semibold">연도 및 월 선택</SheetTitle>
        <SheetDescription className="sr-only">
          연도와 월을 위아래로 밀어 고른 뒤 확인을 누르세요. 이번 달 이후는 고를 수 없어요.
        </SheetDescription>
        <PickerBody
          value={value}
          max={max}
          years={years}
          onCancel={() => onOpenChange(false)}
          onConfirm={(month) => {
            onConfirm(month);
            onOpenChange(false);
          }}
        />
      </SheetContent>
    </Sheet>
  );
}
