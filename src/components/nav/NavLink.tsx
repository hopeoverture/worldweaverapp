"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(href + "/");
  return (
    <Link
      href={href}
      className={clsx(
        "block rounded px-3 py-2 text-sm",
        active ? "bg-black text-white" : "hover:bg-neutral-100 dark:hover:bg-neutral-800"
      )}
      aria-current={active ? "page" : undefined}
    >
      {children}
    </Link>
  );
}