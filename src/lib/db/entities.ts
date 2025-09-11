import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { NotFoundError, ValidationError } from "./errors";
import {
  PageParams, TPageParams,
  Entity, EntityInsert, EntityUpdate, TEntity,
} from "./types";
import { toRange } from "./util";

type Ctx = { userId: string };

export const ListEntitiesParams = PageParams.extend({
  worldId: z.string().uuid(),
  type: z.string().optional(),
  templateId: z.string().uuid().optional(),
  folderId: z.string().uuid().optional(),
  q: z.string().trim().optional(), // search on FTS title+summary
  includeDeleted: z.boolean().optional(),
  sort: z.enum(["updated_at", "created_at", "title"]).default("updated_at"),
});
export type TListEntitiesParams = z.infer<typeof ListEntitiesParams>;

export async function listEntities(ctx: Ctx, params: TListEntitiesParams) {
  const supabase = await createClient();
  const p = ListEntitiesParams.parse(params);
  const [from, to] = toRange(p as TPageParams);

  let q = supabase.from("entities").select("*", { count: "exact" }).eq("world_id", p.worldId);

  if (p.type) q = q.eq("entity_type", p.type);
  if (p.templateId) q = q.eq("template_id", p.templateId);
  if (p.folderId) q = q.eq("folder_id", p.folderId);
  if (!p.includeDeleted) q = q.eq("is_deleted", false);

  if (p.q && p.q.length > 1) {
    // FTS search via search_vector index
    q = q.textSearch("search_vector", p.q, { type: "websearch" });
  }

  const { data, error, count } = await q.order(p.sort, { ascending: false }).range(from, to);
  if (error) throw error;

  const items = z.array(Entity).parse(data);
  return { items, total: count ?? items.length, page: p.page, pageSize: p.pageSize };
}

export async function getEntity(ctx: Ctx, id: string): Promise<TEntity> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("entities").select("*").eq("id", id).limit(1).maybeSingle();
  if (error) throw error;
  if (!data) throw new NotFoundError("Entity not found");
  return Entity.parse(data);
}

export async function createEntity(ctx: Ctx, input: unknown): Promise<TEntity> {
  const supabase = await createClient();
  const body = EntityInsert.parse(input);

  // RLS: created_by must equal auth.uid(); enforce here as well for clarity
  if (body.created_by !== ctx.userId) throw new ValidationError("created_by must be current user");

  const { data, error } = await supabase.from("entities").insert(body).select("*").single();
  if (error) throw new ValidationError(error.message);
  return Entity.parse(data);
}

export async function updateEntity(ctx: Ctx, input: unknown): Promise<TEntity> {
  const supabase = await createClient();
  const body = EntityUpdate.parse(input);

  const { data, error } = await supabase
    .from("entities")
    .update({ ...body, id: undefined })
    .eq("id", body.id)
    .select("*")
    .single();

  if (error) throw error;
  return Entity.parse(data);
}

export async function softDeleteEntity(ctx: Ctx, id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("entities")
    .update({ is_deleted: true, deleted_at: new Date().toISOString() })
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;
  return Entity.parse(data);
}

export async function restoreEntity(ctx: Ctx, id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("entities")
    .update({ is_deleted: false, deleted_at: null })
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;
  return Entity.parse(data);
}