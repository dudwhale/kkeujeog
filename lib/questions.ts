import data from "@/data/questions.json";
import { addDays, dayNumber } from "./date";
import type { Question, QuestionType } from "./types";

export const BASE_DATE = "2026-12-07";

const questions = data as Question[];

/** 화면에 보여주는 순서 */
const TYPES: QuestionType[] = ["fact", "feeling", "pick"];

function questionOfType(type: QuestionType, dateKey: string): Question {
  const list = questions.filter((question) => question.type === type);
  const days = dayNumber(dateKey) - dayNumber(BASE_DATE);
  // 기기 날짜가 기준일보다 이전이어도 목록 안에서 고른다.
  return list[((days % list.length) + list.length) % list.length];
}

/** 날짜마다 유형별로 하나씩, fact → feeling → pick 순서 */
export function getDailyQuestions(dateKey: string): Question[] {
  return TYPES.map((type) => questionOfType(type, dateKey));
}

/** 내일의 fact 질문 */
export function getTomorrowQuestion(today: string): Question {
  return questionOfType("fact", addDays(today, 1));
}

export function findQuestion(text: string): Question | undefined {
  return questions.find((question) => question.en === text);
}

export function isKnownQuestion(text: string): boolean {
  return findQuestion(text) !== undefined;
}
