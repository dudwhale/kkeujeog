import type { Category } from "./category";
import type { Mood } from "./mood";
import type { Review } from "./review";

export type QuestionType = "fact" | "feeling" | "pick";

export type Question = {
  id: number;
  type: QuestionType;
  en: string;
  ko: string;
  example: string;
};

export type Expression = {
  expression: string;
  meaning: string;
  category: Category;
  match?: string; // 고친 문장에서 표현이 쓰인 구간. 이전 데이터에는 없다.
};

export type Correction = {
  corrected: string;
  highlights: string[];
  reasons: string[];
  expressions: Expression[];
};

export type Rating = "up" | "down";

export type DiaryEntry = Correction & {
  date: string; // YYYY-MM-DD, 기기 현지 날짜
  questionId: number;
  question: string; // 작성 당시 영어 질문
  questionKo: string; // 작성 당시 한국어 뜻
  original: string;
  rating?: Rating;
  mood: Mood | null; // 고르지 않으면 null
  writtenAt?: string; // 일기를 저장한 시각(ISO 8601). 이전 일기에는 없다.
  review?: Review; // 다시 볼 때 만족도 평가(F5). 보내기 전에는 없다.
};

/** 날짜를 키로 모든 일기를 보관한다. 하루에 1개 */
export type DiaryStore = Record<string, DiaryEntry>;

export type SavedExpression = Expression & {
  id: string;
  date: string;
  example: string; // 내가 쓴 문장 (고친 버전)
};
