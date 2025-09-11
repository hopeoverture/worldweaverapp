"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { TemplateEditor } from "./TemplateEditor";

async function fetchWorlds() {
  const res = await fetch("/api/worlds?page=1&pageSize=100");
  if (!res.ok) throw new Error("failed worlds");
  return (await res.json()) as { items: unknown[] };
}
async function fetchTemplates(worldId: string) {
  const res = await fetch(`/api/templates?worldId=${worldId}`);
  if (!res.ok) throw new Error("failed templates");
  return (await res.json()) as { items: unknown[] };
}

export function TemplateList({
  createTemplate,
  updateTemplate,
  deleteTemplate,
}: {
  createTemplate: (input: { world_id: string; name: string; schema: unknown[] }) => Promise<unknown>;
  updateTemplate: (input: { id: string; name?: string; schema?: unknown[] }) => Promise<unknown>;
  deleteTemplate: (id: string) => Promise<unknown>;
}) {
  const qc = useQueryClient();
  const worlds = useQuery({ queryKey: ["worlds"], queryFn: fetchWorlds });
  const [worldId, setWorldId] = useState<string | undefined>(undefined);
  const templates = useQuery({
    queryKey: ["templates", worldId],
    queryFn: () => fetchTemplates(worldId!),
    enabled: !!worldId,
  });

  const createMut = useMutation({
    mutationFn: createTemplate,
    onSettled: () => qc.invalidateQueries({ queryKey: ["templates"] }),
  });
  const updateMut = useMutation({
    mutationFn: updateTemplate,
    onSettled: () => qc.invalidateQueries({ queryKey: ["templates"] }),
  });
  const deleteMut = useMutation({
    mutationFn: deleteTemplate,
    onSettled: () => qc.invalidateQueries({ queryKey: ["templates"] }),
  });

  if (worlds.isLoading) return <div role="status" aria-busy="true">Loading…</div>;
  if (worlds.error) return <div role="alert" className="text-red-600">Failed to load worlds</div>;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <select
          className="rounded border px-3 py-2"
          value={worldId ?? ""}
          onChange={(e) => setWorldId(e.target.value || undefined)}
        >
          <option value="">Select world…</option>
          {worlds.data?.items.map((w) => <option key={w.id} value={w.id}>{w.title}</option>)}
        </select>
        {worldId && (
          <button
            className="rounded bg-black px-4 py-2 text-white justify-self-start"
            onClick={async () => {
              await createMut.mutateAsync({ world_id: worldId, name: "New Template", schema: [] });
            }}
          >
            New Template
          </button>
        )}
      </div>

      {templates.data && (
        <ul className="space-y-3">
          {templates.data.items.map((t) => (
            <li key={t.id} className="rounded border p-3">
              <details>
                <summary className="cursor-pointer">
                  <span className="font-medium">{t.name}</span> <span className="text-xs text-neutral-500">({t.schema?.length ?? 0} fields)</span>
                </summary>
                <div className="pt-3">
                  <TemplateEditor
                    template={t}
                    onSave={async (patch) => updateMut.mutate({ id: t.id, ...patch })}
                    onDelete={async () => deleteMut.mutate(t.id)}
                  />
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}