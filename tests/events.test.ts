import { readFileSync, readdirSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it } from "vitest";

/** PRD 6.7 표에서 이벤트 이름과 속성 이름을 읽는다. 속성은 `이름`: 설명 꼴로 적는다. */
function prdEvents(): Record<string, string[]> {
  const prd = readFileSync("PRD.md", "utf8");
  const section = prd.slice(prd.indexOf("### 6.7 이벤트"), prd.indexOf("공통 속성"));
  const events: Record<string, string[]> = {};
  for (const [, name, , props] of section.matchAll(/^\| `(\w+)` \| (.*?) \| (.*) \|$/gm)) {
    events[name] = [...props.matchAll(/`(\w+)`:/g)].map((match) => match[1]);
  }
  return events;
}

/** lib/track.ts의 Events 타입에서 이벤트 이름과 속성 이름을 읽는다. */
function codeEvents(): Record<string, string[]> {
  const source = ts.createSourceFile("track.ts", readFileSync("lib/track.ts", "utf8"), ts.ScriptTarget.Latest, true);
  const events: Record<string, string[]> = {};
  source.forEachChild((node) => {
    if (!ts.isTypeAliasDeclaration(node) || node.name.text !== "Events" || !ts.isTypeLiteralNode(node.type)) return;
    for (const member of node.type.members) {
      if (!ts.isPropertySignature(member) || !member.type) continue;
      const props = ts.isTypeLiteralNode(member.type)
        ? member.type.members.map((prop) => (prop.name as ts.Identifier).text)
        : [];
      events[(member.name as ts.Identifier).text] = props;
    }
  });
  return events;
}

const componentSources = () =>
  readdirSync("components")
    .filter((file) => file.endsWith(".tsx"))
    .map((file) => ({ file, text: readFileSync(`components/${file}`, "utf8") }));

describe("이벤트 감사 (PRD 6.7 ↔ 코드)", () => {
  const prd = prdEvents();
  const code = codeEvents();

  it("PRD에 이벤트가 25개 적혀 있다", () => {
    expect(Object.keys(prd)).toHaveLength(25);
  });

  it("이벤트 이름이 PRD와 코드의 Events 타입에서 같다", () => {
    expect(Object.keys(code).sort()).toEqual(Object.keys(prd).sort());
  });

  it("이벤트마다 속성 이름이 PRD와 같다", () => {
    for (const [name, props] of Object.entries(prd)) {
      expect([name, [...(code[name] ?? [])].sort()]).toEqual([name, [...props].sort()]);
    }
  });

  it("모든 이벤트가 화면 코드에서 실제로 발생한다", () => {
    const sources = componentSources();
    for (const name of Object.keys(prd)) {
      const users = sources.filter(({ text }) => text.includes(`"${name}"`));
      expect(users.length, `${name} 발생 위치`).toBeGreaterThan(0);
    }
  });

  it("수집 도구는 lib/track.ts에서만 부른다", () => {
    const direct = [...componentSources(), ...readdirSync("app", { recursive: true, encoding: "utf8" })
      .filter((file) => /\.(ts|tsx)$/.test(file))
      .map((file) => ({ file: `app/${file}`, text: readFileSync(`app/${file}`, "utf8") }))]
      .filter(({ text }) => text.includes("@amplitude"));
    expect(direct).toEqual([]);
    expect(readFileSync("lib/track.ts", "utf8")).toContain("@amplitude/analytics-browser");
  });

  it("TRACKING.md에 모든 이벤트가 적혀 있다", () => {
    const doc = readFileSync("TRACKING.md", "utf8");
    for (const name of Object.keys(prd)) expect(doc, name).toContain(`\`${name}\``);
  });

  it("이벤트 속성에 글 내용이 들어갈 이름이 없다", () => {
    const risky = /^(text|original|corrected|diary|sentence|expression|query|keyword|search|meaning|example|content|body)$/;
    for (const [name, props] of Object.entries(code)) {
      for (const prop of props) expect(prop, `${name}.${prop}`).not.toMatch(risky);
    }
  });
});
