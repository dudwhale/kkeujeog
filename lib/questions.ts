import questions from "@/data/questions.json";
import { dayNumber } from "./date";
import type { Question } from "./types";

/** 날짜마다 하나씩 차례로 고르고, 목록이 끝나면 처음부터 반복한다. */
export function getQuestion(dateKey: string): Question {
  return questions[dayNumber(dateKey) % questions.length];
}

export function isKnownQuestion(text: string): boolean {
  return questions.some((question) => question.en === text);
}
