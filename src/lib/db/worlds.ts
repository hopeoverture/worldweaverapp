import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { NotFoundError, ValidationError } from "./errors";
import { PageParams, TPageParams, TWorld, World, WorldInsert, WorldUpdate } from "./types";
import { toRange } from "./util";

type Ctx = { userId: string };

export const ListWorldsParams = PageParams.extend({
  q: z.string().trim().optional(),       // fuzzy title search
  onlyMine: z.boolean().optional(),       // owner_id = userId
  includeArchived: z.boolean().optional()
});
export type TListWorldsParams = z.infer<typeof ListWorldsParams>;

export async function listWorlds(ctx: Ctx, params: TListWorldsParams) {
  const supabase = await createClient();
  const validated = ListWorldsParams.parse(params);
  const [from, to] = toRange(validated as TPageParams);

  let q = supabase.from("worlds").select("*", { count: "exact" });

  // RLS handles visibility: members or is_public
  if (validated.onlyMine) q = q.eq("owner_id", ctx.userId);
  if (validated.q && validated.q.length > 1) q = q.ilike("title", `%${validated.q}%`);

  const { data, error, count } = await q.order("updated_at", { ascending: false }).range(from, to);
  if (error) throw error;

  const worlds = z.array(World).parse(data);
  return { items: worlds, total: count ?? worlds.length, page: validated.page, pageSize: validated.pageSize };
}

export async function getWorldById(ctx: Ctx, worldId: string): Promise<TWorld> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("worlds").select("*").eq("id", worldId).limit(1).maybeSingle();
  if (error) throw error;
  if (!data) throw new NotFoundError("World not found");
  return World.parse(data);
}

export async function createWorld(ctx: Ctx, input: unknown): Promise<TWorld> {
  const supabase = await createClient();
  const body = WorldInsert.parse(input);

  // Insert requires owner_id = auth.uid() (RLS)
  const { data, error } = await supabase
    .from("worlds")
    .insert({ ...body, owner_id: ctx.userId })
    .select("*")
    .single();

  if (error) throw new ValidationError(error.message);
  return World.parse(data);
}

export async function updateWorld(ctx: Ctx, input: unknown): Promise<TWorld> {
  const supabase = await createClient();
  const body = WorldUpdate.parse(input);

  const { data, error } = await supabase
    .from("worlds")
    .update({ ...body, id: undefined }) // don't update PK
    .eq("id", body.id)
    .select("*")
    .single();

  if (error) throw error;
  return World.parse(data);
}

export async function deleteWorld(ctx: Ctx, worldId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("worlds").delete().eq("id", worldId);
  if (error) throw error;
  return { ok: true as const };
}