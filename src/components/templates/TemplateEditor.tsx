"use client";

import { useState } from "react";
import type { Field } from "@/lib/templates/schema";

const EMPTY_FIELD: Field = {
  id: "",
  label: "",
  type: "shortText",
  required: false,
};

export function TemplateEditor({
  template,
  onSave,
  onDelete,
}: {
  template: { id: string; name: string; schema: Field[] };
  onSave: (patch: { name?: string; schema?: Field[] }) => Promise<void>;
  onDelete: () => Promise<void>;
}) {
  const [name, setName] = useState(template.name);
  const [fields, setFields] = useState<Field[]>(template.schema ?? []);
  const [draft, setDraft] = useState<Field>(EMPTY_FIELD);

  function addField() {
    if (!draft.id || !draft.label) return;
    setFields((f) => [...f, draft]);
    setDraft(EMPTY_FIELD);
  }
  function removeField(i: number) {
    setFields((f) => f.filter((_, idx) => idx !== i));
  }
  function move(i: number, dir: -1 | 1) {
    setFields((arr) => {
      const j = i + dir;
      if (j < 0 || j >= arr.length) return arr;
      const copy = arr.slice();
      [copy[i], copy[j]] = [copy[j]!, copy[i]!];
      return copy;
    });
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium">Template name</label>
          <input className="mt-1 w-full rounded border px-3 py-2" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
      </div>

      <div className="rounded border">
        <div className="p-3 border-b font-medium">Fields</div>
        <ul className="divide-y">
          {fields.map((f, i) => (
            <li key={i} className="p-3 flex items-start gap-3">
              <div className="flex-1">
                <div className="font-medium">{f.label} <span className="text-xs text-neutral-500">({f.id})</span></div>
                <div className="text-xs text-neutral-500">{f.type}{f.required ? " • required" : ""}{f.options?.length ? ` • options: ${f.options.join(", ")}` : ""}{f.entityType ? ` • ref: ${f.entityType}` : ""}</div>
              </div>
              <div className="flex items-center gap-2">
                <button className="rounded border px-2 py-1" onClick={() => move(i, -1)} aria-label="Move up">↑</button>
                <button className="rounded border px-2 py-1" onClick={() => move(i, +1)} aria-label="Move down">↓</button>
                <button className="rounded border px-2 py-1 text-red-600" onClick={() => removeField(i)}>Remove</button>
              </div>
            </li>
          ))}
        </ul>

        {/* Add field */}
        <div className="p-3 space-y-3 bg-neutral-50/50">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium">Field ID</label>
              <input className="mt-1 w-full rounded border px-3 py-2" value={draft.id} onChange={(e) => setDraft({ ...draft, id: e.target.value })} placeholder="unique_key" />
            </div>
            <div>
              <label className="block text-sm font-medium">Label</label>
              <input className="mt-1 w-full rounded border px-3 py-2" value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} placeholder="Display label" />
            </div>
            <div>
              <label className="block text-sm font-medium">Type</label>
              <select className="mt-1 w-full rounded border px-3 py-2" value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value as Field['type'] })}>
                <option>shortText</option>
                <option>longText</option>
                <option>number</option>
                <option>date</option>
                <option>singleSelect</option>
                <option>multiSelect</option>
                <option>reference</option>
                <option>image</option>
              </select>
            </div>
          </div>

          {/* type-specific */}
          {draft.type === "singleSelect" || draft.type === "multiSelect" ? (
            <div>
              <label className="block text-sm font-medium">Options (comma-separated)</label>
              <input className="mt-1 w-full rounded border px-3 py-2"
                     onChange={(e) => setDraft({ ...draft, options: e.target.value.split(",").map(s => s.trim()).filter(Boolean) })} />
            </div>
          ) : null}

          {draft.type === "reference" ? (
            <div>
              <label className="block text-sm font-medium">Reference entity type</label>
              <input className="mt-1 w-full rounded border px-3 py-2"
                     placeholder="character | location | object | concept"
                     onChange={(e) => setDraft({ ...draft, entityType: e.target.value })} />
            </div>
          ) : null}

          <label className="inline-flex items-center gap-2">
            <input type="checkbox" checked={!!draft.required} onChange={(e) => setDraft({ ...draft, required: e.target.checked })} />
            <span>Required</span>
          </label>

          <div>
            <button className="rounded bg-black px-4 py-2 text-white" onClick={addField}>Add field</button>
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          className="rounded bg-black px-4 py-2 text-white"
          onClick={() => onSave({ name, schema: fields })}
        >
          Save template
        </button>
        <button className="rounded border px-4 py-2 text-red-600" onClick={() => onDelete()}>
          Delete template
        </button>
      </div>
    </div>
  );
}