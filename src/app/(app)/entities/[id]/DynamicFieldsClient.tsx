"use client";

import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { templateToZod, type Field } from "@/lib/templates/schema";

async function fetchTemplates(worldId: string) {
  const res = await fetch(`/api/templates?worldId=${worldId}`);
  if (!res.ok) throw new Error("failed templates");
  return (await res.json()) as { items: { id: string; name: string; schema: Field[] }[] };
}

export function DynamicFieldsClient({
  worldId,
  templateId,
  data,
  onAssignTemplate,
  onSaveData,
}: {
  worldId: string;
  templateId?: string | null;
  data: Record<string, unknown> | null | undefined;
  onAssignTemplate: (templateId: string | null) => Promise<void>;
  onSaveData: (patch: Record<string, unknown>) => Promise<void>;
}) {
  const { data: tplRes } = useQuery({ queryKey: ["templates", worldId], queryFn: () => fetchTemplates(worldId) });
  const templates = tplRes?.items ?? [];
  const currentTpl = templates.find((t) => t.id === templateId);
  const schema = useMemo(() => templateToZod(currentTpl?.schema ?? []), [currentTpl?.schema]);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: useMemo(() => (data ?? {}), [data]),
  });

  useEffect(() => { reset(data ?? {}); }, [data, reset, templateId]);

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium">Template</label>
          <select
            className="mt-1 w-full rounded border px-3 py-2"
            value={templateId ?? ""}
            onChange={async (e) => {
              const val = e.target.value || null;
              await onAssignTemplate(val);
            }}
          >
            <option value="">(None)</option>
            {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
      </div>

      {currentTpl ? (
        <form
          className="space-y-3 rounded border p-4"
          onSubmit={handleSubmit(async (values) => {
            await onSaveData(values as Record<string, unknown>);
          })}
        >
          <h3 className="font-semibold">Custom Fields</h3>
          <div className="grid gap-3">
            {currentTpl.schema.map((f) => (
              <div key={f.id}>
                <label className="block text-sm font-medium">{f.label}</label>

                {f.type === "shortText" && (
                  <input className="mt-1 w-full rounded border px-3 py-2" {...register(f.id)} />
                )}
                {f.type === "longText" && (
                  <textarea className="mt-1 w-full rounded border px-3 py-2" rows={4} {...register(f.id)} />
                )}
                {f.type === "number" && (
                  <input type="number" className="mt-1 w-full rounded border px-3 py-2" {...register(f.id)} />
                )}
                {f.type === "date" && (
                  <input type="date" className="mt-1 w-full rounded border px-3 py-2" {...register(f.id)} />
                )}
                {f.type === "image" && (
                  <input type="url" placeholder="https://…" className="mt-1 w-full rounded border px-3 py-2" {...register(f.id)} />
                )}

                {f.type === "singleSelect" && (
                  <select className="mt-1 w-full rounded border px-3 py-2" {...register(f.id)}>
                    <option value="">—</option>
                    {(f.options ?? []).map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                )}

                {f.type === "multiSelect" && (
                  <div className="mt-1 flex flex-wrap gap-2">
                    {(f.options ?? []).map((opt) => (
                      <label key={opt} className="inline-flex items-center gap-2 text-sm">
                        <input type="checkbox" value={opt} {...register(f.id)} />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                )}

                {f.type === "reference" && (
                  <input className="mt-1 w-full rounded border px-3 py-2" placeholder="Referenced entity UUID" {...register(f.id)} />
                  // For a richer UX, fetch entities of f.entityType in this world and offer a dropdown.
                )}

                {errors[f.id]?.message ? (
                  <p className="text-sm text-red-600">{String(errors[f.id]?.message)}</p>
                ) : null}
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button type="submit" disabled={isSubmitting} className="rounded bg-black px-4 py-2 text-white">
              Save fields
            </button>
          </div>
        </form>
      ) : (
        <p className="text-sm text-neutral-500">Select a template to add custom fields.</p>
      )}
    </div>
  );
}