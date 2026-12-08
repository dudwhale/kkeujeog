import { splitByHighlights } from "@/lib/highlight";

export function HighlightedText({ text, highlights }: { text: string; highlights: string[] }) {
  return (
    <>
      {splitByHighlights(text, highlights).map((segment, index) =>
        segment.marked ? (
          <mark key={index} className="mark">
            {segment.text}
          </mark>
        ) : (
          <span key={index}>{segment.text}</span>
        ),
      )}
    </>
  );
}
