import Link from "next/link";

export function AppHeader() {
  return (
    <header className="flex items-center justify-between">
      <span className="text-lg font-bold">끄적</span>
      <Link href="/saved" className="link">
        저장한 표현
      </Link>
    </header>
  );
}
