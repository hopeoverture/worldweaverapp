"use client";

import { useState } from "react";
import { EntityFilterBar } from "@/components/search/EntityFilterBar";
import { EntityResults } from "@/components/search/EntityResults";
import { EntityFacets } from "@/components/search/EntityFacets";
import { SavedViewsControls } from "@/components/search/SavedViewsControls";

interface FacetData {
  type: { value: string; count: number }[];
  template: { value: string | null; count: number }[];
}

export default function EntitiesIndexPage() {
  const [facets, setFacets] = useState<FacetData | undefined>();

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Entities</h1>
          <p className="text-muted-foreground">
            Search and explore entities across your worlds.
          </p>
        </div>
        <SavedViewsControls />
      </div>

      <EntityFilterBar />

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <EntityFacets facets={facets} />
        <EntityResults onFacets={setFacets} />
      </div>
    </section>
  );
}