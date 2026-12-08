import { Bookmark, CalendarDays, PenLine, type LucideIcon } from "lucide-react";

export type TabId = "home" | "write" | "saved";

type NavItem = {
  tab: TabId;
  label: string;
  href: string;
  icon: LucideIcon;
  fillWhenActive?: boolean;
};

/** 하단 탭 바와 사이드바가 함께 쓴다. 아이콘을 바꿀 때는 이 파일만 고친다. */
export const NAV_ITEMS: NavItem[] = [
  { tab: "home", label: "홈", href: "/", icon: CalendarDays },
  { tab: "write", label: "일기 쓰기", href: "/write", icon: PenLine },
  { tab: "saved", label: "표현 노트", href: "/saved", icon: Bookmark, fillWhenActive: true },
];
