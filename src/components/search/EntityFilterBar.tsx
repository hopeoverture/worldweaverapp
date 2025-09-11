"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useUrlState } from "@/lib/url-state";

async function fetchWorlds() {
  const res = await fetch("/api/worlds?page=1&pageSize=200");
  if (!res.ok) throw new Error("Failed to fetch worlds");
  return (await res.json()) as { items: { id: string; title: string }[] };
}

async function fetchTemplates(worldId: string) {
  const res = await fetch(`/api/templates?worldId=${worldId}`);
  if (!res.ok) throw new Error("Failed to fetch templates");
  return (await res.json()) as { items: { id: string; name: string }[] };
}

async function fetchFolders(worldId: string) {
  const res = await fetch(`/api/folders?worldId=${worldId}`);
  if (!res.ok) throw new Error("Failed to fetch folders");
  return (await res.json()) as { items: { id: string; name: string }[] };
}

export function EntityFilterBar() {
  const { sp, setMany } = useUrlState();
  const [q, setQ] = useState(sp.get("q") ?? "");
  
  const worldId = sp.get("worldId") ?? "";
  const type = sp.get("type") ?? "";
  const templateId = sp.get("templateId") ?? "";
  const folderId = sp.get("folderId") ?? "";
  const sort = sp.get("sort") ?? "updated_at";
  const includeDeleted = sp.get("includeDeleted") === "true";

  const worlds = useQuery({ 
    queryKey: ["worlds"], 
    queryFn: fetchWorlds 
  });
  
  const templates = useQuery({
    queryKey: ["templates", worldId],
    queryFn: () => fetchTemplates(worldId),
    enabled: !!worldId,
  });

  const folders = useQuery({
    queryKey: ["folders", worldId],
    queryFn: () => fetchFolders(worldId),
    enabled: !!worldId,
  });

  // Debounce search query (300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setMany({ q: q || null, page: "1" });
    }, 300);
    return () => clearTimeout(timer);
  }, [q, setMany]);

  // Clear dependent filters when world changes
  function onWorldChange(newWorldId: string) {
    setMany({ 
      worldId: newWorldId || null, 
      templateId: null, 
      folderId: null, 
      page: "1" 
    });
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-6">
        <input
          className="md:col-span-2 rounded border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          placeholder="Search title or summary…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        
        <select 
          className="rounded border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          value={worldId} 
          onChange={(e) => onWorldChange(e.target.value)}
        >
          <option value="">Select world…</option>
          {(worlds.data?.items ?? []).map(w => (
            <option key={w.id} value={w.id}>{w.title}</option>
          ))}
        </select>
        
        <select 
          className="rounded border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          value={type} 
          onChange={(e) => setMany({ type: e.target.value || null, page: "1" })}
        >
          <option value="">All types</option>
          <option value="character">Character</option>
          <option value="location">Location</option>
          <option value="object">Object</option>
          <option value="concept">Concept</option>
        </select>
        
        <select 
          className="rounded border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          value={templateId} 
          onChange={(e) => setMany({ templateId: e.target.value || null, page: "1" })} 
          disabled={!worldId}
        >
          <option value="">Any template</option>
          {(templates.data?.items ?? []).map(t => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
        
        <select 
          className="rounded border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          value={folderId} 
          onChange={(e) => setMany({ folderId: e.target.value || null, page: "1" })} 
          disabled={!worldId}
        >
          <option value="">Any folder</option>
          {(folders.data?.items ?? []).map(f => (
            <option key={f.id} value={f.id}>{f.name}</option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-4">
        <select 
          className="rounded border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          value={sort} 
          onChange={(e) => setMany({ sort: e.target.value, page: "1" })}
        >
          <option value="updated_at">Sort by Updated</option>
          <option value="created_at">Sort by Created</option>
          <option value="title">Sort by Title</option>
        </select>
        
        <label className="inline-flex items-center gap-2 text-sm">
          <input 
            type="checkbox" 
            checked={includeDeleted} 
            onChange={(e) => setMany({ includeDeleted: e.target.checked ? "true" : null, page: "1" })}
            className="rounded border-input"
          />
          Include deleted
        </label>
      </div>
    </div>
  );
}