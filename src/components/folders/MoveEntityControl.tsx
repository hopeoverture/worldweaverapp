"use client";

import { useQuery } from "@tanstack/react-query";
import { TFolder } from "@/lib/db/types";

async function fetchFolders(worldId: string) {
  const res = await fetch(`/api/folders?worldId=${worldId}`);
  if (!res.ok) throw new Error("failed folders");
  return (await res.json()) as { items: TFolder[] };
}

export function MoveEntityControl({
  worldId,
  currentFolderId,
  onMove,
}: {
  worldId: string;
  currentFolderId?: string | null;
  onMove: (folderId: string | null) => Promise<void>;
}) {
  const { data } = useQuery({ queryKey: ["folders", worldId], queryFn: () => fetchFolders(worldId) });
  const folders = (data?.items ?? []).sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="flex items-center gap-2">
      <label className="text-sm text-neutral-600">Folder:</label>
      <select
        className="rounded border px-2 py-1 text-sm"
        value={currentFolderId ?? ""}
        onChange={async (e) => onMove(e.target.value || null)}
      >
        <option value="">(Root)</option>
        {folders.map((f) => (
          <option key={f.id} value={f.id}>{f.name}</option>
        ))}
      </select>
    </div>
  );
}