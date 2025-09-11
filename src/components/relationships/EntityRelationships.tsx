"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { RelationshipCreateForm } from "./RelationshipCreateForm";
import { TRelationship } from "@/lib/db/types";

interface RelationshipWithTitle extends TRelationship {
  to_title?: string;
  from_title?: string;
}

async function fetchEntityRels(entityId: string) {
  const res = await fetch(`/api/relationships?entityId=${entityId}`);
  if (!res.ok) throw new Error("failed relationships");
  return (await res.json()) as {
    outgoing: RelationshipWithTitle[];
    incoming: RelationshipWithTitle[];
  };
}

export function EntityRelationships({
  entityId,
  worldId,
  onCreate,
  onDelete,
}: {
  entityId: string;
  worldId: string;
  onCreate: (input: { to_entity_id: string; kind: string; note?: string }) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: ["entity_rels", entityId],
    queryFn: () => fetchEntityRels(entityId),
  });

  const createMut = useMutation({
    mutationFn: onCreate,
    onSettled: () => qc.invalidateQueries({ queryKey: ["entity_rels", entityId] }),
  });
  const deleteMut = useMutation({
    mutationFn: onDelete,
    onSettled: () => qc.invalidateQueries({ queryKey: ["entity_rels", entityId] }),
  });

  if (isLoading) return <div role="status" aria-busy="true">Loading relationships…</div>;
  if (error) return <div role="alert" className="text-red-600">Failed to load relationships</div>;

  return (
    <div className="space-y-6">
      <RelationshipCreateForm
        worldId={worldId}
        fromEntityId={entityId}
        onCreate={async (input) => {
          await createMut.mutateAsync(input);
        }}
      />

      <div className="grid gap-6 md:grid-cols-2">
        <section className="space-y-2">
          <h3 className="font-semibold">Outgoing</h3>
          <ul className="space-y-2">
            {(data?.outgoing ?? []).map((r) => (
              <li key={r.id} className="rounded border p-2 flex items-center justify-between">
                <div className="space-y-0.5">
                  <div><span className="font-medium">{r.kind}</span> → <a className="underline" href={`/(app)/entities/${r.to_entity_id}`}>{r.to_title ?? r.to_entity_id}</a></div>
                  {r.note ? <div className="text-xs text-neutral-600">{r.note}</div> : null}
                </div>
                <button className="rounded border px-2 py-1 text-red-600" onClick={() => deleteMut.mutate(r.id)}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
          {(data?.outgoing?.length ?? 0) === 0 && (
            <p className="text-neutral-500 text-sm">No outgoing relationships</p>
          )}
        </section>

        <section className="space-y-2">
          <h3 className="font-semibold">Incoming</h3>
          <ul className="space-y-2">
            {(data?.incoming ?? []).map((r) => (
              <li key={r.id} className="rounded border p-2 flex items-center justify-between">
                <div className="space-y-0.5">
                  <div><a className="underline" href={`/(app)/entities/${r.from_entity_id}`}>{r.from_title ?? r.from_entity_id}</a> → <span className="font-medium">{r.kind}</span></div>
                  {r.note ? <div className="text-xs text-neutral-600">{r.note}</div> : null}
                </div>
                <button className="rounded border px-2 py-1 text-red-600" onClick={() => deleteMut.mutate(r.id)}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
          {(data?.incoming?.length ?? 0) === 0 && (
            <p className="text-neutral-500 text-sm">No incoming relationships</p>
          )}
        </section>
      </div>
    </div>
  );
}