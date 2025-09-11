"use client";

import { useUrlState } from "@/lib/url-state";

interface FacetData {
  type: { value: string; count: number }[];
  template: { value: string | null; count: number }[];
}

interface EntityFacetsProps {
  facets?: FacetData | undefined;
}

export function EntityFacets({ facets }: EntityFacetsProps) {
  const { sp, setMany } = useUrlState();
  const activeType = sp.get("type") ?? "";
  const activeTemplate = sp.get("templateId") ?? "";

  if (!facets) {
    return (
      <aside className="space-y-6">
        <div className="text-sm text-muted-foreground">Loading facets...</div>
      </aside>
    );
  }

  return (
    <aside className="space-y-6">
      {/* Type Facets */}
      <div>
        <h3 className="text-sm font-semibold mb-3 text-foreground">Entity Type</h3>
        {facets.type.length === 0 ? (
          <div className="text-xs text-muted-foreground">No types found</div>
        ) : (
          <ul className="space-y-1">
            {facets.type.map(f => (
              <li key={f.value}>
                <button
                  className={`w-full text-left rounded px-2 py-1.5 text-sm transition-colors ${
                    activeType === f.value 
                      ? "bg-primary text-primary-foreground" 
                      : "hover:bg-muted text-foreground"
                  }`}
                  onClick={() => setMany({ 
                    type: activeType === f.value ? null : f.value, 
                    page: "1" 
                  })}
                >
                  <span className="capitalize">{f.value}</span>{" "}
                  <span className={`text-xs ${
                    activeType === f.value ? "text-primary-foreground/70" : "text-muted-foreground"
                  }`}>
                    ({f.count})
                  </span>
                </button>
              </li>
            ))}
            {activeType && (
              <li>
                <button
                  className="w-full text-left rounded px-2 py-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
                  onClick={() => setMany({ type: null, page: "1" })}
                >
                  Clear filter
                </button>
              </li>
            )}
          </ul>
        )}
      </div>

      {/* Template Facets */}
      <div>
        <h3 className="text-sm font-semibold mb-3 text-foreground">Template</h3>
        {facets.template.length === 0 ? (
          <div className="text-xs text-muted-foreground">No templates found</div>
        ) : (
          <ul className="space-y-1">
            {facets.template.map(f => {
              const displayValue = f.value || "(no template)";
              const isActive = activeTemplate === (f.value || "");
              
              return (
                <li key={String(f.value)}>
                  <button
                    className={`w-full text-left rounded px-2 py-1.5 text-sm transition-colors ${
                      isActive 
                        ? "bg-primary text-primary-foreground" 
                        : "hover:bg-muted text-foreground"
                    }`}
                    onClick={() => setMany({ 
                      templateId: isActive ? null : (f.value || ""), 
                      page: "1" 
                    })}
                  >
                    <span className="truncate block">{displayValue}</span>{" "}
                    <span className={`text-xs ${
                      isActive ? "text-primary-foreground/70" : "text-muted-foreground"
                    }`}>
                      ({f.count})
                    </span>
                  </button>
                </li>
              );
            })}
            {activeTemplate && (
              <li>
                <button
                  className="w-full text-left rounded px-2 py-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
                  onClick={() => setMany({ templateId: null, page: "1" })}
                >
                  Clear filter
                </button>
              </li>
            )}
          </ul>
        )}
      </div>
    </aside>
  );
}