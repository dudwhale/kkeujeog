import { MOODS, type Mood } from "@/lib/mood";
import { track } from "@/lib/track";
import { MoodIcon } from "./MoodIcon";

type Props = {
  value: Mood | null;
  onChange: (mood: Mood) => void;
};

export function MoodPicker({ value, onChange }: Props) {
  return (
    <fieldset className="mt-1">
      <legend className="form-label">오늘 기분은 어때요?</legend>
      <div className="flex gap-1">
        {MOODS.map((mood) => {
          const selected = value === mood.value;
          return (
            <button
              key={mood.value}
              type="button"
              className="btn-mood"
              aria-pressed={selected}
              onClick={() => {
                // 기분은 꼭 골라야 하므로 고른 것을 다시 눌러도 해제하지 않는다.
                if (selected) return;
                onChange(mood.value);
                track("mood_selected", { mood: mood.value });
              }}
            >
              <MoodIcon mood={mood.value} className="size-[30px]" />
              <span>{mood.label}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
