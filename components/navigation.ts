import { Bookmark, House, PencilLine, User, type LucideIcon } from "lucide-react";

export type TabId = "home" | "write" | "saved";

type NavItem = {
  label: string;
  /** 현재 탭이어도 모양은 같다. 노랑 캡슐이 현재 탭을 보여 준다. */
  icon: LucideIcon;
} & ({ tab: TabId; href: string } | { tab: "mypage"; href: null });

/** 하단 탭 바가 쓴다. 아이콘을 바꿀 때는 이 파일만 고친다. href가 null인 탭은 아직 열리지 않은 탭이다. */
export const NAV_ITEMS: NavItem[] = [
  { tab: "home", label: "홈", href: "/", icon: House },
  { tab: "write", label: "오늘 일기", href: "/write", icon: PencilLine },
  { tab: "saved", label: "표현노트", href: "/saved", icon: Bookmark },
  { tab: "mypage", label: "마이페이지", href: null, icon: User },
];
