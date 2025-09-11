"use client";

import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useUrlState } from "@/lib/url-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { 
  Save, 
  Share, 
  Star, 
  Trash, 
  Edit,
  ChevronDown,
  BookOpen
} from "lucide-react";

interface SavedView {
  id: string;
  name: string;
  filters: Record<string, unknown>;
  is_default: boolean;
  is_shared: boolean;
  share_token?: string;
  world_id: string;
}

async function fetchViews(worldId?: string) {
  const qs = new URLSearchParams();
  if (worldId) qs.set("worldId", worldId);
  const res = await fetch(`/api/saved-views?${qs.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch views");
  return (await res.json()) as { items: SavedView[] };
}

async function createView(body: unknown) {
  const res = await fetch("/api/saved-views", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("Failed to create view");
  return (await res.json()).item;
}

async function updateView(body: unknown) {
  const res = await fetch("/api/saved-views", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("Failed to update view");
  return (await res.json()).item;
}

async function deleteView(id: string) {
  const res = await fetch(`/api/saved-views?id=${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete view");
  return true;
}

export function SavedViewsControls() {
  const { sp, setMany } = useUrlState();
  const worldId = sp.get("worldId") ?? undefined;
  const [newViewName, setNewViewName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  
  const qc = useQueryClient();
  
  const views = useQuery({
    queryKey: ["saved-views", worldId],
    queryFn: () => fetchViews(worldId),
    enabled: true,
  });

  const createMut = useMutation({
    mutationFn: createView,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["saved-views", worldId] });
      setNewViewName("");
      setIsCreating(false);
    },
  });

  const updateMut = useMutation({
    mutationFn: updateView,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["saved-views", worldId] });
    },
  });

  const deleteMut = useMutation({
    mutationFn: deleteView,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["saved-views", worldId] });
    },
  });

  const currentFilters = useMemo(() => {
    const allowed = ["q", "type", "templateId", "folderId", "includeDeleted", "sort", "page", "pageSize"];
    const obj: Record<string, string> = {};
    allowed.forEach(k => {
      const v = sp.get(k);
      if (v) obj[k] = v;
    });
    return obj;
  }, [sp]);

  const loadView = (view: SavedView) => {
    const filters = view.filters as Record<string, string>;
    const next: Record<string, string | null> = {};
    
    // Apply saved filters
    Object.entries(filters).forEach(([k, v]) => {
      next[k] = v;
    });
    
    // Ensure worldId is set if saved with the view
    if (view.world_id) {
      next.worldId = view.world_id;
    }
    
    setMany(next);
  };

  const handleCreateView = () => {
    if (!newViewName.trim() || !worldId) return;
    
    createMut.mutate({
      name: newViewName.trim(),
      world_id: worldId,
      filters: currentFilters,
      is_default: false,
      is_shared: false,
    });
  };

  const handleSetDefault = (view: SavedView) => {
    updateMut.mutate({
      id: view.id,
      is_default: true,
    });
  };

  const handleToggleShare = (view: SavedView) => {
    updateMut.mutate({
      id: view.id,
      is_shared: !view.is_shared,
    });
  };

  const handleUpdateFilters = (view: SavedView) => {
    updateMut.mutate({
      id: view.id,
      filters: currentFilters,
    });
  };

  const copyShareLink = (view: SavedView) => {
    if (view.share_token) {
      const url = `${window.location.origin}/entities/shared/${view.share_token}`;
      navigator.clipboard.writeText(url);
      // You could show a toast notification here
    }
  };

  const savedViews = views.data?.items ?? [];

  return (
    <div className="flex items-center gap-3">
      {/* Load saved view dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="gap-2">
            <BookOpen className="h-4 w-4" />
            Saved Views
            <ChevronDown className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-64">
          {savedViews.length === 0 ? (
            <div className="px-2 py-1 text-sm text-muted-foreground">
              No saved views yet
            </div>
          ) : (
            savedViews.map((view) => (
              <DropdownMenuItem
                key={view.id}
                onClick={() => loadView(view)}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  {view.is_default && <Star className="h-3 w-3 text-yellow-500" />}
                  <span className="truncate">{view.name}</span>
                </div>
                <div className="flex items-center gap-1">
                  {view.is_shared && (
                    <Badge variant="secondary" className="text-xs">
                      Shared
                    </Badge>
                  )}
                </div>
              </DropdownMenuItem>
            ))
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Create new view */}
      {isCreating ? (
        <div className="flex items-center gap-2">
          <Input
            placeholder="View name..."
            value={newViewName}
            onChange={(e) => setNewViewName(e.target.value)}
            className="w-32"
            onKeyDown={(e) => {
              if (e.key === "Enter") handleCreateView();
              if (e.key === "Escape") setIsCreating(false);
            }}
            autoFocus
          />
          <Button
            size="sm"
            onClick={handleCreateView}
            disabled={!newViewName.trim() || !worldId || createMut.isPending}
          >
            Save
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsCreating(false)}
          >
            Cancel
          </Button>
        </div>
      ) : (
        <Button
          variant="outline"
          onClick={() => setIsCreating(true)}
          disabled={!worldId}
          className="gap-2"
        >
          <Save className="h-4 w-4" />
          Save View
        </Button>
      )}

      {/* Manage views dropdown */}
      {savedViews.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <Edit className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56">
            {savedViews.map((view) => (
              <div key={view.id}>
                <div className="px-2 py-1 text-sm font-medium truncate">
                  {view.name}
                </div>
                <DropdownMenuItem
                  onClick={() => handleUpdateFilters(view)}
                  className="text-xs"
                >
                  <Edit className="h-3 w-3 mr-2" />
                  Update with current filters
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleSetDefault(view)}
                  className="text-xs"
                >
                  <Star className="h-3 w-3 mr-2" />
                  {view.is_default ? "Unset default" : "Set as default"}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleToggleShare(view)}
                  className="text-xs"
                >
                  <Share className="h-3 w-3 mr-2" />
                  {view.is_shared ? "Make private" : "Share view"}
                </DropdownMenuItem>
                {view.is_shared && view.share_token && (
                  <DropdownMenuItem
                    onClick={() => copyShareLink(view)}
                    className="text-xs"
                  >
                    <Share className="h-3 w-3 mr-2" />
                    Copy share link
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  onClick={() => deleteMut.mutate(view.id)}
                  className="text-xs text-destructive"
                >
                  <Trash className="h-3 w-3 mr-2" />
                  Delete view
                </DropdownMenuItem>
                {savedViews.indexOf(view) < savedViews.length - 1 && (
                  <DropdownMenuSeparator />
                )}
              </div>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}