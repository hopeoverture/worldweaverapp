"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useUrlState } from "@/lib/url-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";

interface SearchParams {
  worldId: string;
  q?: string;
  type?: string;
  templateId?: string;
  folderId?: string;
  includeDeleted?: string;
  sort?: string;
  page?: string;
  pageSize?: string;
}

interface Entity {
  id: string;
  title: string;
  summary?: string;
  entity_type?: string;
  template_id?: string;
  folder_id?: string;
  deleted_at?: string;
  created_at: string;
  updated_at: string;
}

interface SearchResult {
  items: Entity[];
  total: number;
  page: number;
  pageSize: number;
  facets?: {
    type: { value: string; count: number }[];
    template: { value: string | null; count: number }[];
  };
}

function paramsFromUrl(sp: URLSearchParams): SearchParams {
  const keys = ["worldId", "q", "type", "templateId", "folderId", "includeDeleted", "sort", "page", "pageSize"];
  const obj: SearchParams = {} as SearchParams;
  
  keys.forEach(k => {
    const v = sp.get(k);
    if (v) obj[k as keyof SearchParams] = v;
  });
  
  // Set defaults
  if (!obj.pageSize) obj.pageSize = "20";
  if (!obj.page) obj.page = "1";
  
  return obj;
}

async function fetchSearch(params: SearchParams): Promise<SearchResult> {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) qs.set(key, value);
  });
  const res = await fetch(`/api/search/entities?${qs.toString()}`);
  if (!res.ok) throw new Error("Search failed");
  return res.json();
}

interface EntityResultsProps {
  onFacets: (facets?: SearchResult["facets"]) => void;
}

export function EntityResults({ onFacets }: EntityResultsProps) {
  const { sp, setMany } = useUrlState();
  const params = paramsFromUrl(sp);

  const query = useQuery({
    queryKey: ["search_entities", params],
    queryFn: () => fetchSearch(params),
    enabled: !!params.worldId,
  });

  // Pass facets to parent when data changes
  useEffect(() => {
    if (query.data?.facets) {
      onFacets(query.data.facets);
    }
  }, [query.data?.facets, onFacets]);

  if (!params.worldId) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="text-lg font-medium text-muted-foreground mb-2">
          Select a world to begin searching
        </div>
        <div className="text-sm text-muted-foreground">
          Choose a world from the filter bar above to explore entities.
        </div>
      </div>
    );
  }

  if (query.isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div role="status" aria-busy="true" className="text-muted-foreground">
          Searching entities...
        </div>
      </div>
    );
  }

  if (query.error) {
    return (
      <div role="alert" className="flex flex-col items-center justify-center py-12 text-center">
        <div className="text-lg font-medium text-destructive mb-2">
          Search failed
        </div>
        <div className="text-sm text-muted-foreground mb-4">
          There was an error searching for entities. Please try again.
        </div>
        <Button 
          variant="outline" 
          onClick={() => query.refetch()}
        >
          Retry
        </Button>
      </div>
    );
  }

  const { items, total, page, pageSize } = query.data!;
  const pages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-6">
      {/* Results count */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          {total} {total === 1 ? "result" : "results"}
          {total > 0 && (
            <span className="ml-2">
              • Page {page} of {pages}
            </span>
          )}
        </div>
        
        {/* Page size selector */}
        <select 
          className="rounded border border-input bg-background px-2 py-1 text-xs"
          value={pageSize}
          onChange={(e) => setMany({ pageSize: e.target.value, page: "1" })}
        >
          <option value="10">10 per page</option>
          <option value="20">20 per page</option>
          <option value="50">50 per page</option>
          <option value="100">100 per page</option>
        </select>
      </div>

      {/* Results grid */}
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="text-lg font-medium text-muted-foreground mb-2">
            No entities found
          </div>
          <div className="text-sm text-muted-foreground">
            Try adjusting your search terms or filters.
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((entity) => (
            <Card key={entity.id} className="group hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <Link
                      href={`/entities/${entity.id}`}
                      className="font-medium text-foreground hover:text-primary transition-colors group-hover:underline line-clamp-2"
                    >
                      {entity.title}
                    </Link>
                    {entity.deleted_at && (
                      <span className="text-xs text-destructive bg-destructive/10 px-1.5 py-0.5 rounded">
                        Deleted
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    {entity.entity_type && (
                      <span className="capitalize">{entity.entity_type}</span>
                    )}
                    {entity.template_id && (
                      <>
                        {entity.entity_type && <span>•</span>}
                        <span>Templated</span>
                      </>
                    )}
                    {entity.folder_id && (
                      <>
                        {(entity.entity_type || entity.template_id) && <span>•</span>}
                        <span>In folder</span>
                      </>
                    )}
                  </div>
                  
                  {entity.summary && (
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {entity.summary}
                    </p>
                  )}
                  
                  <div className="text-xs text-muted-foreground">
                    Updated {new Date(entity.updated_at).toLocaleDateString()}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t">
          <div className="text-sm text-muted-foreground">
            Showing {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, total)} of {total}
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setMany({ page: String(page - 1) })}
            >
              Previous
            </Button>
            
            <div className="flex items-center gap-1">
              {/* Show page numbers around current page */}
              {Array.from({ length: Math.min(5, pages) }, (_, i) => {
                let pageNum;
                if (pages <= 5) {
                  pageNum = i + 1;
                } else if (page <= 3) {
                  pageNum = i + 1;
                } else if (page >= pages - 2) {
                  pageNum = pages - 4 + i;
                } else {
                  pageNum = page - 2 + i;
                }
                
                return (
                  <Button
                    key={pageNum}
                    variant={page === pageNum ? "default" : "outline"}
                    size="sm"
                    className="w-8 h-8 p-0"
                    onClick={() => setMany({ page: String(pageNum) })}
                  >
                    {pageNum}
                  </Button>
                );
              })}
            </div>
            
            <Button
              variant="outline"
              size="sm"
              disabled={page >= pages}
              onClick={() => setMany({ page: String(page + 1) })}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}