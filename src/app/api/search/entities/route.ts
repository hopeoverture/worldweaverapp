import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { listEntities } from "@/lib/db/entities";
import { createClient } from "@/lib/supabase/server";

function num(q: URLSearchParams, key: string, def: number) {
  const v = q.get(key);
  return v ? Math.max(1, Number(v)) : def;
}

export async function GET(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  
  const url = new URL(req.url);
  const q = url.searchParams;

  const worldId = q.get("worldId") ?? undefined;
  if (!worldId) return NextResponse.json({ error: "worldId required" }, { status: 400 });

  const res = await listEntities(
    { userId: user.id },
    {
      worldId,
      q: q.get("q") ?? undefined,
      type: q.get("type") ?? undefined,
      templateId: q.get("templateId") ?? undefined,
      folderId: q.get("folderId") ?? undefined,
      includeDeleted: q.get("includeDeleted") === "true",
      sort: (q.get("sort") as "updated_at" | "created_at" | "title") || "updated_at",
      page: num(q, "page", 1),
      pageSize: num(q, "pageSize", 20),
    }
  );

  // Generate facets (type & template counts)
  const supabase = await createClient();
  
  // Build base query for facets with same filters as main query
  const buildFacetQuery = () => {
    let facetQ = supabase.from("entities").select("*").eq("world_id", worldId);
    
    // Apply same filters except for the facet we're counting
    if (q.get("q")) {
      facetQ = facetQ.textSearch("search_vector", q.get("q")!, { type: "websearch" });
    }
    if (q.get("folderId")) {
      facetQ = facetQ.eq("folder_id", q.get("folderId"));
    }
    if (q.get("includeDeleted") !== "true") {
      facetQ = facetQ.eq("is_deleted", false);
    }
    
    return facetQ;
  };

  try {
    // Get type facets (exclude current type filter)
    let typeQuery = buildFacetQuery();
    if (q.get("templateId")) typeQuery = typeQuery.eq("template_id", q.get("templateId"));
    
    // Get template facets (exclude current template filter)  
    let templateQuery = buildFacetQuery();
    if (q.get("type")) templateQuery = templateQuery.eq("entity_type", q.get("type"));

    const [typesResult, templatesResult] = await Promise.all([
      typeQuery.select("entity_type"),
      templateQuery.select("template_id"),
    ]);

    // Count occurrences manually since PostgREST group() might not be available
    const typeCounts = new Map<string, number>();
    const templateCounts = new Map<string | null, number>();

    if (typesResult.data) {
      typesResult.data.forEach(item => {
        const type = item.entity_type || "unknown";
        typeCounts.set(type, (typeCounts.get(type) || 0) + 1);
      });
    }

    if (templatesResult.data) {
      templatesResult.data.forEach(item => {
        const templateId = item.template_id;
        templateCounts.set(templateId, (templateCounts.get(templateId) || 0) + 1);
      });
    }

    const typeFacets = Array.from(typeCounts.entries()).map(([value, count]) => ({ value, count }));
    const templateFacets = Array.from(templateCounts.entries()).map(([value, count]) => ({ value, count }));

    return NextResponse.json({ 
      ...res, 
      facets: { 
        type: typeFacets, 
        template: templateFacets 
      } 
    });
  } catch (error) {
    console.error("Facet generation error:", error);
    // Return results without facets if facet generation fails
    return NextResponse.json({ ...res, facets: { type: [], template: [] } });
  }
}