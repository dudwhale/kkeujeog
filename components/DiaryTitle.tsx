import { formatKoreanDate } from "@/lib/date";
import { moodLabel, type Mood } from "@/lib/mood";
import { MoodIcon } from "./MoodIcon";

/** "12월 9일 수요일의 일기"와 그날의 기분 아이콘 */
export function DiaryTitle({ date, mood }: { date: string; mood: Mood | null }) {
  return (
    <h2 className="flex items-center gap-2 text-[22px] leading-[1.4] font-semibold">
      {formatKoreanDate(date)}의 일기
      {mood && (
        <>
          <MoodIcon mood={mood} className="size-[20px] shrink-0" />
          <span className="sr-only">기분 {moodLabel(mood)}</span>
        </>
      )}
    </h2>
  );
}
