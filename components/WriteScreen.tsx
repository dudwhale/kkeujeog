"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useDiaries, useToday } from "@/lib/hooks";
import { saveDiary, saveRating } from "@/lib/storage";
import { track } from "@/lib/track";
import type { DiaryEntry, Rating } from "@/lib/types";
import { AppHeader } from "./AppHeader";
import { DiaryForm } from "./DiaryForm";
import { ExpressionPicker } from "./ExpressionPicker";
import { AlreadyWritten, DoneStep, ResultStep } from "./WriteSteps";

const STEPS = ["result", "expressions", "done"] as const;
type Step = (typeof STEPS)[number];

/** 방금 제출한 일기의 단계 흐름. 화면을 벗어나면 사라진다. */
type Flow = {
  entry: DiaryEntry;
  entered: boolean; // 단계가 주소에 한 번이라도 반영됐는지
  latencyMs: number; // 첨삭 응답 시간. correction_viewed에만 쓰고 저장하지 않는다.
};

/** 방문 기록에 쌓아 뒤로 가기로 이전 단계에 돌아가게 한다. */
function showStep(step: Step, method: "pushState" | "replaceState" = "pushState") {
  window.history[method](null, "", `/write?step=${step}`);
  window.scrollTo(0, 0);
}

export function WriteScreen() {
  const today = useToday();
  const diaries = useDiaries();
  const param = useSearchParams().get("step");
  const urlStep = STEPS.find((item) => item === param) ?? null;
  const [flow, setFlow] = useState<Flow | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const viewed = useRef(new Set<string>());

  if (flow && !flow.entered && urlStep) setFlow({ ...flow, entered: true });
  // 주소는 한 박자 늦게 바뀌므로 처음에는 결과로 본다.
  // 그 뒤에 단계 없는 주소가 되면(쓰기 탭 다시 누르기) 흐름을 벗어난 것이다.
  const step: Step | null = flow ? (urlStep ?? (flow.entered ? null : "result")) : null;

  // 새로고침하면 흐름이 사라지므로 단계 주소를 지운다.
  useEffect(() => {
    if (!flow && param !== null) window.history.replaceState(null, "", "/write");
  }, [flow, param]);

  // 첨삭 1건당 한 번씩만 센다.
  useEffect(() => {
    if (!flow || (step !== "result" && step !== "expressions")) return;
    const key = `${step}:${flow.entry.date}`;
    if (viewed.current.has(key)) return;
    viewed.current.add(key);
    if (step === "result") {
      track("correction_viewed", {
        highlight_count: flow.entry.highlights.length,
        latency_ms: flow.latencyMs,
      });
    } else {
      track("expressions_viewed");
    }
  }, [flow, step]);

  // 날짜와 저장 값을 읽기 전에는 화면을 정하지 않는다.
  if (today === null || diaries === undefined) {
    return (
      <div className="page">
        <AppHeader title="오늘 일기" info />
      </div>
    );
  }

  function handleComplete(next: DiaryEntry, latencyMs: number) {
    setFlow({ entry: next, entered: false, latencyMs });
    // 1단계에서 뒤로 가면 작성 화면이 아니라 쓰기 전 화면으로 간다.
    showStep("result", "replaceState");
    setSaveFailed(!saveDiary(next));
  }

  function handleRate(date: string, rating: Rating | undefined) {
    setFlow((current) => current && { ...current, entry: { ...current.entry, rating } });
    setSaveFailed(!saveRating(date, rating));
  }

  function renderBody(today: string, todayEntry: DiaryEntry | undefined) {
    if (flow && step === "result") {
      return (
        <ResultStep
          entry={flow.entry}
          onRate={(rating) => handleRate(flow.entry.date, rating)}
          // 걸러 낸 뒤 남은 표현이 없으면 2단계를 건너뛴다.
          onNext={() => showStep(flow.entry.expressions.length > 0 ? "expressions" : "done")}
        />
      );
    }
    if (flow && step === "expressions") {
      return <ExpressionPicker entry={flow.entry} onDone={() => showStep("done")} />;
    }
    if (flow && step === "done") return <DoneStep date={flow.entry.date} />;
    if (todayEntry) return <AlreadyWritten entry={todayEntry} />;
    return <DiaryForm today={today} onComplete={handleComplete} />;
  }

  // 저장에 실패해도 방금 쓴 날은 작성한 것으로 본다.
  const todayEntry = diaries[today] ?? (flow?.entry.date === today ? flow.entry : undefined);

  return (
    <div className={step === "done" ? "page min-h-dvh" : "page"}>
      <AppHeader title="오늘 일기" info />
      {saveFailed && (
        <p role="alert" className="card text-sm font-semibold">
          이 기기에 저장하지 못했어요. 새로고침하면 사라질 수 있으니 브라우저의 저장 공간
          설정을 확인해 주세요.
        </p>
      )}
      {renderBody(today, todayEntry)}
    </div>
  );
}
