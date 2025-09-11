"use client";

import Link from "next/link";

export function Breadcrumbs({
  worldId,
  path, // [{ id, name }]
}: {
  worldId: string;
  path: { id: string; name: string }[];
}) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm">
      <ol className="flex flex-wrap gap-1 text-neutral-600">
        <li><Link href={`/(app)/worlds/${worldId}/browse`} className="underline">Root</Link></li>
        {path.map((f) => (
          <li key={f.id} className="flex items-center gap-1">
            <span>/</span>
            <Link href={`/(app)/worlds/${worldId}/browse/${f.id}`} className="underline">
              {f.name}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}