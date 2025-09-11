"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { EntityCreateForm, type EntityCreateValues } from "./EntityCreateForm";
import type { TWorld, TEntity } from "@/lib/db/types";

async function fetchWorlds() {
  const res = await fetch("/api/worlds?page=1&pageSize=100");
  if (!res.ok) throw new Error("failed worlds");
  return (await res.json()) as { items: TWorld[] };
}

async function fetchEntities(params: { worldId: string; q?: string; type?: string; page?: number; pageSize?: number; includeDeleted?: boolean; }) {
  const qs = new URLSearchParams(Object.entries(params).filter(([_, v]) => v != null) as [string, string][]);
  const res = await fetch(`/api/entities?${qs.toString()}`);
  if (!res.ok) throw new Error("failed entities");
  return (await res.json()) as { items: TEntity[]; total: number; page: number; pageSize: number };
}

export function EntityList({
  createEntity,
  deleteEntity,
  restoreEntity,
}: {
  createEntity: (values: EntityCreateValues) => Promise<TEntity>;
  deleteEntity: (id: string) => Promise<void>;
  restoreEntity: (id: string) => Promise<void>;
}) {
  const qc = useQueryClient();
  const worlds = useQuery({ queryKey: ["worlds"], queryFn: fetchWorlds });
  const [worldId, setWorldId] = useState<string | undefined>(undefined);
  const [q, setQ] = useState("");
  const [type, setType] = useState<string | undefined>(undefined);
  const [includeDeleted, setIncludeDeleted] = useState(false);

  const entities = useQuery({
    queryKey: ["entities", worldId, q, type, includeDeleted],
    queryFn: () => fetchEntities({ 
      worldId: worldId!, 
      ...(q && { q }), 
      ...(type && { type }),
      includeDeleted 
    }),
    enabled: !!worldId,
  });

  const createMut = useMutation({
    mutationFn: createEntity,
    onSettled: () => qc.invalidateQueries({ queryKey: ["entities"] }),
  });
  const deleteMut = useMutation({
    mutationFn: deleteEntity,
    onSettled: () => qc.invalidateQueries({ queryKey: ["entities"] }),
  });
  const restoreMut = useMutation({
    mutationFn: restoreEntity,
    onSettled: () => qc.invalidateQueries({ queryKey: ["entities"] }),
  });

  if (worlds.isLoading) return <div role="status" aria-busy="true">Loading…</div>;
  if (worlds.error) return <div role="alert" className="text-red-600">Failed to load worlds</div>;

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="grid gap-3 sm:grid-cols-4">
        <select
          className="rounded border px-3 py-2"
          value={worldId ?? ""}
          onChange={(e) => setWorldId(e.target.value || undefined)}
        >
          <option value="">Select world…</option>
          {worlds.data?.items.map((w) => (
            <option key={w.id} value={w.id}>{w.title}</option>
          ))}
        </select>

        <select className="rounded border px-3 py-2" value={type ?? ""} onChange={(e) => setType(e.target.value || undefined)}>
          <option value="">All types</option>
          <option value="character">Character</option>
          <option value="location">Location</option>
          <option value="object">Object</option>
          <option value="concept">Concept</option>
        </select>

        <input
          className="rounded border px-3 py-2"
          placeholder="Search title or summary…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />

        <label className="inline-flex items-center gap-2">
          <input 
            type="checkbox" 
            checked={includeDeleted}
            onChange={(e) => setIncludeDeleted(e.target.checked)}
          />
          <span className="text-sm">Include deleted</span>
        </label>
      </div>

      {/* Create */}
      {worldId && (
        <div className="rounded border p-4">
          <h2 className="font-semibold mb-2">Create entity</h2>
          <EntityCreateForm
            defaultWorldId={worldId}
            onSubmit={async (v) => {
              await createMut.mutateAsync(v);
            }}
          />
        </div>
      )}

      {/* List */}
      {entities.isLoading && <div role="status" aria-busy="true">Loading entities…</div>}
      {entities.error && <div role="alert" className="text-red-600">Failed to load entities</div>}
      {entities.data && (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {entities.data.items.map((e) => (
            <li key={e.id} className="rounded border p-3 space-y-1">
              <a href={`/entities/${e.id}`} className="font-medium hover:underline">{e.title}</a>
              <div className="text-xs text-neutral-500">
                {e.entity_type} {e.deleted_at && "(deleted)"}
              </div>
              {e.summary && <p className="text-sm line-clamp-2 text-neutral-600">{e.summary}</p>}
              <div className="flex gap-2 pt-1">
                {!e.deleted_at ? (
                  <button 
                    className="rounded border px-2 py-1 text-xs text-red-600" 
                    onClick={() => deleteMut.mutate(e.id)}
                    disabled={deleteMut.isPending}
                  >
                    Delete
                  </button>
                ) : (
                  <button 
                    className="rounded border px-2 py-1 text-xs" 
                    onClick={() => restoreMut.mutate(e.id)}
                    disabled={restoreMut.isPending}
                  >
                    Restore
                  </button>
                )}
              </div>
            </li>
          ))}
          {entities.data.items.length === 0 && (
            <li className="col-span-full text-center text-neutral-500 py-8">
              No entities found. {worldId ? "Try creating one!" : "Select a world to get started."}
            </li>
          )}
        </ul>
      )}
    </div>
  );
}