import type { ComponentType, SVGProps } from "react";
import { BookmarkFilledIcon, BookmarkIcon, HomeIcon, PersonIcon, WriteIcon } from "./icons";

export type TabId = "home" | "write" | "saved";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

type NavItem = {
  label: string;
  icon: IconComponent;
  /** 현재 탭일 때 바꿔 그릴 아이콘 */
  activeIcon?: IconComponent;
} & ({ tab: TabId; href: string } | { tab: "mypage"; href: null });

/** 하단 탭 바와 사이드바가 함께 쓴다. 아이콘을 바꿀 때는 이 파일과 icons.tsx만 고친다. href가 null인 탭은 아직 열리지 않은 탭이다. */
export const NAV_ITEMS: NavItem[] = [
  { tab: "home", label: "홈", href: "/", icon: HomeIcon },
  { tab: "write", label: "오늘 일기", href: "/write", icon: WriteIcon },
  { tab: "saved", label: "표현노트", href: "/saved", icon: BookmarkIcon, activeIcon: BookmarkFilledIcon },
  { tab: "mypage", label: "마이페이지", href: null, icon: PersonIcon },
];
