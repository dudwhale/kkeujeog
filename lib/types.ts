export type Question = { id: number; en: string; ko: string };

export type Expression = { expression: string; meaning: string };

export type Correction = {
  corrected: string;
  highlights: string[];
  reasons: string[];
  expressions: Expression[];
};

export type DiaryEntry = Correction & {
  date: string; // YYYY-MM-DD, 기기 현지 날짜
  question: string;
  original: string;
};

export type SavedExpression = Expression & {
  id: string;
  date: string;
  example: string; // 내가 쓴 문장 (고친 버전)
};
