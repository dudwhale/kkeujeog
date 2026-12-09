"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useNavLocked } from "@/lib/nav-lock";
import { track, trackOnce } from "@/lib/track";
import { NAV_ITEMS } from "./navigation";

type Layout = "bottom" | "sidebar";

function NavList({ layout }: { layout: Layout }) {
  const pathname = usePathname();
  const locked = useNavLocked();

  return (
    <ul className="nav-list">
      {NAV_ITEMS.map((item) => {
        const { tab, label } = item;
        const active = item.href !== null && pathname === item.href;
        const Icon = active && item.activeIcon ? item.activeIcon : item.icon;
        const content = (
          <span className="nav-capsule">
            <span className="nav-iconbox">
              <Icon className="nav-icon" />
            </span>
            <span>{label}</span>
          </span>
        );

        // 아직 열리지 않은 탭: 눌러도 아무 일도 일어나지 않는다.
        if (item.href === null) {
          return (
            <li key={tab} className="nav-cell">
              <span role="link" aria-disabled="true" data-unavailable className="nav-item">
                {content}
              </span>
            </li>
          );
        }

        const { href } = item;
        return (
          <li key={tab} className="nav-cell">
            <Link
              href={href}
              className="nav-item"
              aria-current={active ? "page" : undefined}
              aria-disabled={locked || undefined}
              onClick={(event) => {
                if (locked) event.preventDefault();
                else if (!active) track("tab_clicked", { tab: item.tab, layout });
              }}
            >
              {content}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function AppNav() {
  useEffect(() => trackOnce("landing_viewed"), []);

  return (
    <>
      <nav aria-label="주 메뉴" className="sidebar">
        <p className="px-4 text-lg font-bold">끄적</p>
        <NavList layout="sidebar" />
      </nav>
      <nav aria-label="주 메뉴" className="tabbar">
        <NavList layout="bottom" />
      </nav>
    </>
  );
}
