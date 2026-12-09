import Link from "next/link";
import { track } from "@/lib/track";

const HERO = {
  not_written: { title: ["한국어로 한 줄만 써도", "오늘의 영어 일기가 돼요"], button: "오늘의 일기 쓰기" },
  written: { title: ["오늘도 한 줄 끄적였어요!", "내일 또 만나요."], button: "오늘 일기 보기" },
};

/** 홈 첫머리. 안내 문장 2줄과 버튼만 둔다. */
export function TodayCard({ written }: { written: boolean }) {
  const state = written ? "written" : "not_written";
  const { title, button } = HERO[state];

  return (
    <section className="flex flex-col gap-5">
      <h2 className="headline">
        <span className="block">{title[0]}</span>
        <span className="block">{title[1]}</span>
      </h2>
      <Link
        href="/write"
        className="btn-primary-inline"
        onClick={() => track("write_cta_clicked", { source: "home_card", state })}
      >
        {button}
      </Link>
    </section>
  );
}
