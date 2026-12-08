export type InputLang = "ko" | "en" | "mixed";

const KOREAN = /[ᄀ-ᇿㄱ-ㆎ가-힣]/;
const ENGLISH = /[A-Za-z]/;

/** 한글도 영문자도 없으면 null */
export function detectInputLang(text: string): InputLang | null {
  const korean = KOREAN.test(text);
  const english = ENGLISH.test(text);
  if (korean && english) return "mixed";
  if (korean) return "ko";
  return english ? "en" : null;
}

/** 처음 나오는 한글이나 영문자의 언어 */
export function firstLetterLang(text: string): "ko" | "en" | null {
  for (const char of text) {
    if (KOREAN.test(char)) return "ko";
    if (ENGLISH.test(char)) return "en";
  }
  return null;
}
