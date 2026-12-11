import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/** `{ ... }` 안의 `--이름: 값;` 선언을 순서대로 뽑는다. */
function declarations(css: string): [string, string][] {
  const body = css.slice(css.indexOf("{") + 1, css.lastIndexOf("}"));
  return [...body.matchAll(/^\s*(--[\w*-]+):\s*(.+?);\s*(?:\/\*.*\*\/)?\s*$/gm)].map((m) => [m[1], m[2]]);
}

describe("DESIGN.md 토큰", () => {
  it("globals.css의 토큰 블록이 theme.css(DESIGN.md 내보내기)와 같다", () => {
    const theme = declarations(readFileSync("theme.css", "utf8"));
    const globals = readFileSync("app/globals.css", "utf8");
    const start = globals.indexOf("@theme static {");
    const block = globals.slice(start, globals.indexOf("\n}\n", start) + 2);
    const mine = declarations(block).filter(([name]) => name !== "--color-*");

    expect(theme.length).toBeGreaterThan(50);
    expect(mine).toEqual(theme);
  });

  it("shadcn 변수는 DESIGN.md 토큰을 가리키고 색 값을 직접 적지 않는다", () => {
    const globals = readFileSync("app/globals.css", "utf8");
    const root = globals.slice(globals.indexOf("/* 3) shadcn 변수"), globals.indexOf("@layer base"));
    for (const name of [
      "background", "foreground", "card", "card-foreground", "popover", "popover-foreground",
      "primary", "primary-foreground", "secondary", "secondary-foreground", "muted",
      "muted-foreground", "accent", "accent-foreground", "destructive", "border", "input", "ring",
    ]) {
      expect(root, `--${name}`).toMatch(new RegExp(`--${name}: var\\(--color-[\\w-]+\\);`));
    }
  });
});
