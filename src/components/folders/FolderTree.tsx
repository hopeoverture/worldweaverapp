"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { TFolder } from "@/lib/db/types";

async function fetchFolders(worldId: string) {
  const res = await fetch(`/api/folders?worldId=${worldId}`);
  if (!res.ok) throw new Error("failed folders");
  return (await res.json()) as { items: TFolder[] };
}

type Actions = {
  createFolder: (p: { world_id: string; parent_id?: string | null; name: string }) => Promise<TFolder>;
  renameFolder: (p: { id: string; name: string; world_id: string }) => Promise<TFolder>;
  moveFolder: (p: { id: string; parent_id: string | null; world_id: string }) => Promise<TFolder>;
  deleteFolder: (p: { id: string; world_id: string }) => Promise<{ ok: true }>;
};

export function FolderTree({
  worldId,
  currentFolderId,
  actions,
}: {
  worldId: string;
  currentFolderId?: string | null;
  actions: Actions;
}) {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ["folders", worldId], queryFn: () => fetchFolders(worldId) });

  const createMut = useMutation({ mutationFn: actions.createFolder, onSettled: () => qc.invalidateQueries({ queryKey: ["folders", worldId] }) });
  const renameMut = useMutation({ mutationFn: actions.renameFolder, onSettled: () => qc.invalidateQueries({ queryKey: ["folders", worldId] }) });
  const deleteMut = useMutation({ mutationFn: actions.deleteFolder, onSettled: () => qc.invalidateQueries({ queryKey: ["folders", worldId] }) });

  const tree = useMemo(() => {
    const items = data?.items ?? [];
    const byParent = new Map<string | null, TFolder[]>();
    for (const f of items) {
      const k = f.parent_id ?? null;
      (byParent.get(k) ?? byParent.set(k, []).get(k))!.push(f);
    }
    for (const arr of byParent.values()) arr.sort((a, b) => a.name.localeCompare(b.name));
    return byParent;
  }, [data]);

  const [newRootName, setNewRootName] = useState("");

  if (isLoading) return <div role="status" aria-busy="true">Loading folders…</div>;
  if (error) return <div role="alert" className="text-red-600">Failed to load folders</div>;

  function Node({ node }: { node: TFolder }) {
    const [editing, setEditing] = useState(false);
    const [name, setName] = useState(node.name);
    const children = tree.get(node.id) ?? [];

    return (
      <li className="space-y-1">
        <div className={`flex items-center justify-between rounded px-2 py-1 ${currentFolderId === node.id ? "bg-neutral-100" : ""}`}>
          <Link href={`/(app)/worlds/${worldId}/browse/${node.id}`} className="truncate">{node.name}</Link>
          <div className="flex items-center gap-1">
            {editing ? (
              <>
                <input className="rounded border px-2 py-1 text-sm" value={name} onChange={(e) => setName(e.target.value)} />
                <button className="rounded border px-2 py-1 text-sm" onClick={() => { renameMut.mutate({ id: node.id, name, world_id: worldId }); setEditing(false); }}>Save</button>
                <button className="rounded border px-2 py-1 text-sm" onClick={() => setEditing(false)}>Cancel</button>
              </>
            ) : (
              <>
                <button className="rounded border px-2 py-1 text-sm" onClick={() => setEditing(true)}>Rename</button>
                <button className="rounded border px-2 py-1 text-sm text-red-600" onClick={() => deleteMut.mutate({ id: node.id, world_id: worldId })}>Delete</button>
              </>
            )}
          </div>
        </div>
        {children.length ? (
          <ul className="ml-4 border-l pl-2 space-y-1">
            {children.map((c) => <Node key={c.id} node={c} />)}
          </ul>
        ) : null}
      </li>
    );
  }

  const roots = tree.get(null) ?? [];

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input className="rounded border px-2 py-1 text-sm" placeholder="New folder…" value={newRootName} onChange={(e) => setNewRootName(e.target.value)} />
        <button className="rounded border px-2 py-1 text-sm" onClick={() => { if (!newRootName) return; createMut.mutate({ world_id: worldId, name: newRootName }); setNewRootName(""); }}>Add</button>
      </div>
      <ul className="space-y-1">
        {roots.map((r) => <Node key={r.id} node={r} />)}
      </ul>
    </div>
  );
}