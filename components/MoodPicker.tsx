import { MOODS, type Mood } from "@/lib/mood";
import { track } from "@/lib/track";
import { MoodIcon } from "./MoodIcon";

type Props = {
  value: Mood | null;
  onChange: (mood: Mood | null) => void;
};

export function MoodPicker({ value, onChange }: Props) {
  return (
    <fieldset>
      <legend className="label">오늘 기분은 어때요? (선택)</legend>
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
                // 다시 누르면 해제한다. 해제는 기록하지 않는다.
                onChange(selected ? null : mood.value);
                if (!selected) track("mood_selected", { mood: mood.value });
              }}
            >
              <MoodIcon mood={mood.value} className="size-9" />
              <span>{mood.label}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
