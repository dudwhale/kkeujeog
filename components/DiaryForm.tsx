"use client";

import { useEffect, useRef, useState } from "react";
import { requestCorrection, type ErrorType } from "@/lib/api-client";
import { MAX_INPUT_LENGTH } from "@/lib/constants";
import { toDateKey } from "@/lib/date";
import { clearDraft, readDraft, writeDraft } from "@/lib/draft";
import { charCountBucket, isSubmittable, toSingleLine } from "@/lib/input";
import { detectInputLang, firstLetterLang } from "@/lib/input-lang";
import { setNavLocked, setTabbarHidden } from "@/lib/nav-lock";
import { getDailyQuestions } from "@/lib/questions";
import { track } from "@/lib/track";
import type { DiaryEntry } from "@/lib/types";
import { LoadingView } from "./LoadingView";
import { MoodPicker } from "./MoodPicker";
import { QuestionCards } from "./QuestionCards";

const RETRY_MESSAGE = "첨삭하지 못했어요. 쓴 문장은 그대로 있으니 다시 시도해 주세요.";

// 다시 시도해도 소용없는 실패. 안내만 보이고 제출 버튼은 숨긴다.
const NO_RETRY: ErrorType[] = ["rate_limited", "global_limit", "billing"];

const FAILURE_MESSAGES: Record<ErrorType, string> = {
  global_limit:
    "오늘 준비한 첨삭이 모두 소진됐어요. 쓴 문장은 그대로 남아 있으니 내일(한국 시간 자정 이후) 다시 와주세요.",
  rate_limited:
    "이 네트워크에서 오늘 쓸 수 있는 첨삭을 모두 썼어요. 같은 와이파이를 함께 쓰는 사람이 많으면 이럴 수 있어요. 내일 다시 와주세요.",
  billing: "지금은 첨삭이 잠시 멈췄어요. 쓴 문장은 그대로 남아 있으니 나중에 다시 와주세요.",
  overloaded: "지금 첨삭 요청이 몰려 있어요. 잠시 뒤 다시 시도해 주세요.",
  invalid_input: "1자에서 200자 사이로 적어 주세요. 문제가 계속되면 새로고침해 주세요.",
  timeout: RETRY_MESSAGE,
  network: RETRY_MESSAGE,
  server: RETRY_MESSAGE,
};

// input_started는 페이지 로드당 1회이며, time_to_submit의 시작점이다.
let inputStartedAt: number | null = null;

function noteInput(value: string) {
  if (inputStartedAt !== null) return;
  const lang = firstLetterLang(value);
  if (!lang) return;
  inputStartedAt = Date.now();
  track("input_started", { input_lang: lang });
}

function secondsSinceInputStart(): number | undefined {
  return inputStartedAt === null ? undefined : Math.round((Date.now() - inputStartedAt) / 1000);
}

type Props = {
  today: string;
  /** latencyMs: 첨삭을 요청하고 결과를 받기까지 걸린 시간(밀리초). 저장하지 않는다. */
  onComplete: (entry: DiaryEntry, latencyMs: number) => void;
};

export function DiaryForm({ today, onComplete }: Props) {
  // 이 컴포넌트는 브라우저에서만 그려지므로 처음부터 저장 값을 읽는다.
  const [draft] = useState(readDraft);
  const [text, setText] = useState(draft.text);
  const [selectedId, setSelectedId] = useState<number | null>(draft.selectedId);
  const [mood, setMood] = useState(draft.mood);
  const [loading, setLoading] = useState(false);
  const [failure, setFailure] = useState<{ type: ErrorType; date: string } | null>(null);
  const submitting = useRef(false);
  const composing = useRef(false);
  const mounted = useRef(true);

  const questions = getDailyQuestions(today);
  const question = questions.find((item) => item.id === selectedId);
  // 날짜가 바뀌면 하루 제한 안내는 사라진다.
  const isLimit = failure !== null && NO_RETRY.includes(failure.type);
  const errorType = failure && (!isLimit || failure.date === today) ? failure.type : null;
  const limited = errorType !== null && NO_RETRY.includes(errorType);
  // 질문과 기분은 꼭 골라야 한다.
  const submittable = question !== undefined && mood !== null && isSubmittable(text);

  useEffect(() => writeDraft({ text, selectedId, mood }), [text, selectedId, mood]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (!loading) return;
    setNavLocked(true);
    setTabbarHidden(true);
    return () => {
      setNavLocked(false);
      setTabbarHidden(false);
    };
  }, [loading]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (submitting.current || !question || mood === null || !isSubmittable(text)) return;
    submitting.current = true;
    setLoading(true);
    setFailure(null);

    const original = text.trim();
    track("entry_submitted", {
      input_lang: detectInputLang(original) ?? undefined,
      char_count: original.length,
      char_count_bucket: charCountBucket(original.length),
      mood,
      time_to_submit: secondsSinceInputStart(),
    });
    const requestedAt = Date.now();
    const result = await requestCorrection(question.en, original);
    const latencyMs = Date.now() - requestedAt;
    // 로딩 중에 화면을 벗어났으면 결과를 버린다. 쓰던 값은 남는다.
    if (!mounted.current) return;
    submitting.current = false;
    setLoading(false);

    if (!result.ok) {
      setFailure({ type: result.errorType, date: today });
      track("correction_failed", { error_type: result.errorType, latency_ms: latencyMs });
      return;
    }
    clearDraft();
    onComplete(
      {
        ...result.correction,
        date: toDateKey(new Date()),
        questionId: question.id,
        question: question.en,
        questionKo: question.ko,
        original,
        mood, // 기분은 기기에만 저장하고 AI에 보내지 않는다.
        writtenAt: new Date().toISOString(), // 평가 이벤트의 minutes_since_written에 쓴다.
      },
      latencyMs,
    );
  }

  if (loading && question) {
    return <LoadingView question={question.en} questionKo={question.ko} original={text.trim()} />;
  }

  return (
    <>
      <h2 className="headline">
        영어로 안 써도 괜찮아요.
        <br />
        한국어로 써도 영어 일기가 돼요.
      </h2>

      <MoodPicker value={mood} onChange={setMood} />

      <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <div>
            <h2 className="section-title">오늘의 질문들</h2>
            <p className="mt-1 text-sm text-fg-muted">하나만 골라서 답변해 주세요.</p>
          </div>
          <QuestionCards questions={questions} selectedId={selectedId} onSelect={setSelectedId} />
        </div>

        <div>
          <label htmlFor="diary-text" className="form-label">
            일기 작성
          </label>
          <textarea
            id="diary-text"
            className="field"
            rows={5}
            value={text}
            maxLength={MAX_INPUT_LENGTH}
            placeholder="예: 오늘 면접 준비하느라 피곤했어 / I was tired today"
            enterKeyHint="done"
            onChange={(event) => {
              const next = toSingleLine(event.target.value);
              noteInput(next);
              // 한글 조합 중에 자르면 글자가 깨진다.
              setText(composing.current ? next : next.slice(0, MAX_INPUT_LENGTH));
            }}
            onCompositionStart={() => {
              composing.current = true;
            }}
            onCompositionEnd={(event) => {
              composing.current = false;
              setText(toSingleLine(event.currentTarget.value).slice(0, MAX_INPUT_LENGTH));
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.preventDefault();
            }}
          />
          <p className="mt-1 text-right text-xs text-fg-muted tabular-nums">
            {text.length}/{MAX_INPUT_LENGTH}자
          </p>
        </div>

        {errorType && (
          <p role="alert" className="card text-sm font-semibold">
            {FAILURE_MESSAGES[errorType]}
          </p>
        )}

        {isSubmittable(text) && (!question || mood === null) && (
          <p className="hint text-center">
            {!question && mood === null
              ? "질문과 기분을 하나씩 고르면 첨삭받을 수 있어요."
              : !question
                ? "질문을 하나 고르면 첨삭받을 수 있어요."
                : "오늘의 기분을 고르면 첨삭받을 수 있어요."}
          </p>
        )}

        {!limited && (
          <button type="submit" className="btn-primary" disabled={!submittable}>
            {errorType && errorType !== "invalid_input" ? "다시 시도" : "일기 작성 완료"}
          </button>
        )}

        <p className="-mt-2 text-center text-sm text-placeholder">
          작성한 문장은 첨삭을 위해 AI 서비스(Anthropic)로 전송돼요.
        </p>
      </form>
    </>
  );
}
