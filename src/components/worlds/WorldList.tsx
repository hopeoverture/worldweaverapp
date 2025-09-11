"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { WorldForm, type WorldFormValues } from "./WorldForm";

async function fetchWorlds() {
  const res = await fetch("/api/worlds");
  if (!res.ok) throw new Error("Failed to load worlds");
  return (await res.json()) as { items: unknown[]; total: number };
}

export function WorldList({
  createWorld,
  updateWorld,
  deleteWorld,
}: {
  createWorld: (values: WorldFormValues) => Promise<unknown>;
  updateWorld: (id: string, values: Partial<WorldFormValues>) => Promise<unknown>;
  deleteWorld: (id: string) => Promise<void>;
}) {
  const qc = useQueryClient();
  const { data, error, isLoading } = useQuery({ queryKey: ["worlds"], queryFn: fetchWorlds });

  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const createMut = useMutation({
    mutationFn: createWorld,
    onMutate: async (vars) => {
      await qc.cancelQueries({ queryKey: ["worlds"] });
      const prev = qc.getQueryData<unknown>(["worlds"]);
      qc.setQueryData(["worlds"], (old: Record<string, unknown>) => ({
        ...old, items: [{ id: "temp", ...vars }, ...((old?.items as Array<unknown>) ?? [])]
      }));
      return { prev };
    },
    onError: (_err, _vars, ctx) => ctx?.prev && qc.setQueryData(["worlds"], ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ["worlds"] }),
  });

  const updateMut = useMutation({
    mutationFn: async ({ id, values }: { id: string; values: Partial<WorldFormValues> }) =>
      updateWorld(id, values),
    onMutate: async ({ id, values }) => {
      await qc.cancelQueries({ queryKey: ["worlds"] });
      const prev = qc.getQueryData<unknown>(["worlds"]);
      qc.setQueryData(["worlds"], (old: Record<string, unknown>) => ({
        ...old,
        items: ((old?.items as Array<Record<string, unknown>>) ?? []).map((w) => (w.id === id ? { ...w, ...values } : w)),
      }));
      return { prev };
    },
    onError: (_err, _vars, ctx) => ctx?.prev && qc.setQueryData(["worlds"], ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ["worlds"] }),
  });

  const deleteMut = useMutation({
    mutationFn: deleteWorld,
    onMutate: async (id: string) => {
      await qc.cancelQueries({ queryKey: ["worlds"] });
      const prev = qc.getQueryData<unknown>(["worlds"]);
      qc.setQueryData(["worlds"], (old: Record<string, unknown>) => ({
        ...old, items: ((old?.items as Array<Record<string, unknown>>) ?? []).filter((w) => w.id !== id)
      }));
      return { prev };
    },
    onError: (_err, _vars, ctx) => ctx?.prev && qc.setQueryData(["worlds"], ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ["worlds"] }),
  });

  if (isLoading) return <div role="status" aria-busy="true">Loading worlds…</div>;
  if (error) return <div role="alert" className="text-red-600">Failed to load worlds</div>;

  return (
    <div className="space-y-6">
      <div>
        <button
          onClick={() => setCreating(true)}
          className="rounded bg-black px-4 py-2 text-white"
        >
          New World
        </button>
      </div>

      {creating && (
        <div className="rounded border p-4">
          <h2 className="font-semibold mb-2">Create world</h2>
          <WorldForm
            submitLabel="Create"
            onSubmit={async (values) => {
              await createMut.mutateAsync(values);
              setCreating(false);
            }}
          />
          <button
            onClick={() => setCreating(false)}
            className="mt-2 text-sm text-neutral-500 underline"
          >
            Cancel
          </button>
        </div>
      )}

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data?.items?.map((w) => (
          <li key={w.id} className="space-y-2">
            <a href={`/worlds/${w.id}`} className="block rounded border hover:shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {w.image_url ? <img src={w.image_url} alt="" className="h-32 w-full object-cover rounded-t" /> : null}
              <div className="p-3 space-y-1">
                <div className="font-medium">{w.title}</div>
                {w.summary ? <p className="text-sm text-neutral-600 line-clamp-2">{w.summary}</p> : null}
              </div>
            </a>
            <div className="flex gap-2">
              <button
                className="rounded border px-3 py-1 text-sm"
                onClick={() => setEditingId(w.id)}
              >
                Edit
              </button>
              <button
                className="rounded border px-3 py-1 text-sm text-red-600"
                onClick={() => deleteMut.mutate(w.id)}
              >
                Delete
              </button>
            </div>

            {editingId === w.id && (
              <div className="rounded border p-4">
                <h3 className="font-semibold mb-2">Edit world</h3>
                <WorldForm
                  defaultValues={{
                    title: w.title,
                    summary: w.summary ?? undefined,
                    image_url: w.image_url ?? undefined,
                    is_public: w.is_public,
                  }}
                  submitLabel="Update"
                  onSubmit={async (values) => {
                    await updateMut.mutateAsync({ id: w.id, values });
                    setEditingId(null);
                  }}
                />
                <button
                  onClick={() => setEditingId(null)}
                  className="mt-2 text-sm text-neutral-500 underline"
                >
                  Cancel
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}