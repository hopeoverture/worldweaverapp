import Link from "next/link";
import { ReactNode } from "react";

export function Topbar({ right }: { right?: ReactNode }) {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 h-14 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60 dark:bg-neutral-950/80">
      <div className="mx-auto flex h-full max-w-screen-2xl items-center justify-between px-4">
        <Link href="/dashboard" className="font-semibold">WorldWeaver</Link>
        <div className="flex items-center gap-2">
          {right}
        </div>
      </div>
    </header>
  );
}