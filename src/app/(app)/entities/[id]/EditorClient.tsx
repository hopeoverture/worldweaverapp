"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import TextareaAutosize from "react-textarea-autosize";
import DOMPurify from "isomorphic-dompurify";

export function EntityEditorClient({
  entity,
  onSave,
}: {
  entity: { id: string; title: string; entity_type: string; summary?: string | null; content?: string | null; };
  onSave: (patch: Partial<typeof entity>) => Promise<void>;
}) {
  const [title, setTitle] = useState(entity.title);
  const [summary, setSummary] = useState(entity.summary ?? "");
  const [content, setContent] = useState(entity.content ?? "");
  const [saving, setSaving] = useState<"idle" | "saving" | "saved">("idle");
  const timer = useRef<NodeJS.Timeout | null>(null);

  // Debounced autosave (800ms after last keystroke)
  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    setSaving("saving");
    timer.current = setTimeout(async () => {
      try {
        await onSave({ id: entity.id, title, summary, content });
        setSaving("saved");
        setTimeout(() => setSaving("idle"), 1200);
      } catch (error) {
        console.error("Save failed:", error);
        setSaving("idle");
      }
    }, 800);
    return () => clearTimeout(timer.current);
  }, [title, summary, content, entity.id, onSave]);

  const htmlPreview = useMemo(() => {
    // Basic conversion: treat content as HTML/markdown-ish text; sanitize
    const escaped = content
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replace(/\n/g, "<br />");
    return DOMPurify.sanitize(escaped);
  }, [content]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium">Title</label>
          <input
            className="mt-1 w-full rounded border px-3 py-2"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Summary</label>
          <TextareaAutosize
            minRows={2}
            className="mt-1 w-full rounded border px-3 py-2"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Content</label>
          <TextareaAutosize
            minRows={8}
            className="mt-1 w-full rounded border px-3 py-2 font-mono text-sm"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write notes… (markdown or plain text is fine)"
          />
          <div className="text-xs text-neutral-500 pt-1">
            {saving === "saving" ? "Saving…" : saving === "saved" ? "Saved" : " "}
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-2">Preview (sanitized)</h3>
        <div
          className="prose prose-sm max-w-none dark:prose-invert border rounded p-3 min-h-[200px]"
          dangerouslySetInnerHTML={{ __html: htmlPreview || "<em>No content yet...</em>" }}
        />
      </div>
    </div>
  );
}