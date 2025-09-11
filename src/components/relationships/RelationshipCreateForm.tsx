"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { TEntity } from "@/lib/db/types";

const KINDS = [
  "ally_of","enemy_of","located_in","part_of","contains","owns","owned_by","parent_of","child_of",
];

async function fetchCandidates(params: { worldId: string; q?: string; type?: string }) {
  const searchParams = new URLSearchParams();
  searchParams.set("worldId", params.worldId);
  searchParams.set("page", "1");
  searchParams.set("pageSize", "50");
  if (params.q) searchParams.set("q", params.q);
  if (params.type) searchParams.set("type", params.type);
  
  const res = await fetch(`/api/entities?${searchParams.toString()}`);
  if (!res.ok) throw new Error("failed entities");
  return (await res.json()) as { items: TEntity[] };
}

export function RelationshipCreateForm({
  worldId,
  fromEntityId,
  onCreate,
}: {
  worldId: string;
  fromEntityId: string;
  onCreate: (input: { to_entity_id: string; kind: string; note?: string }) => Promise<void>;
}) {
  const [q, setQ] = useState("");
  const [type, setType] = useState<string | undefined>();
  const [to, setTo] = useState<string>("");
  const [kind, setKind] = useState<string>("ally_of");
  const [note, setNote] = useState<string>("");

  const { data } = useQuery({
    queryKey: ["relationship_candidates", worldId, q, type],
    queryFn: () => fetchCandidates({ 
      worldId, 
      ...(q && { q }), 
      ...(type && { type }) 
    }),
  });

  const items = useMemo(
    () => (data?.items ?? []).filter((e) => e.id !== fromEntityId),
    [data?.items, fromEntityId]
  );

  return (
    <form
      className="space-y-3 rounded border p-3"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!to) return;
        await onCreate({ 
          to_entity_id: to, 
          kind, 
          ...(note && { note }) 
        });
        setTo(""); setNote("");
      }}
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="block text-sm font-medium">Kind</label>
          <input
            list="rel-kinds"
            className="mt-1 w-full rounded border px-3 py-2"
            value={kind}
            onChange={(e) => setKind(e.target.value)}
          />
          <datalist id="rel-kinds">
            {KINDS.map(k => <option key={k} value={k} />)}
          </datalist>
        </div>
        <div>
          <label className="block text-sm font-medium">Filter by type</label>
          <select className="mt-1 w-full rounded border px-3 py-2" value={type ?? ""} onChange={(e) => setType(e.target.value || undefined)}>
            <option value="">All</option>
            <option value="character">Character</option>
            <option value="location">Location</option>
            <option value="object">Object</option>
            <option value="concept">Concept</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium">Search</label>
          <input className="mt-1 w-full rounded border px-3 py-2" value={q} onChange={(e) => setQ(e.target.value)} placeholder="title or summary…" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium">Target entity</label>
        <select className="mt-1 w-full rounded border px-3 py-2" value={to} onChange={(e) => setTo(e.target.value)}>
          <option value="">Select…</option>
          {items.map((e) => (
            <option key={e.id} value={e.id}>{e.title} ({e.entity_type})</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium">Note (optional)</label>
        <input className="mt-1 w-full rounded border px-3 py-2" value={note} onChange={(e) => setNote(e.target.value)} />
      </div>

      <div>
        <button className="rounded bg-black px-4 py-2 text-white" type="submit">Add relationship</button>
      </div>
    </form>
  );
}