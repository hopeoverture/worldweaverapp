import { createClient } from "@/lib/supabase/server";
import { z } from "zod";
import { SavedView, SavedViewInsert, SavedViewUpdate, TSavedView } from "./types";

type Ctx = { userId: string };

export async function listSavedViews(ctx: Ctx, worldId?: string | null): Promise<TSavedView[]> {
  const supabase = await createClient();
  let q = supabase.from("saved_views").select("*").eq("created_by", ctx.userId).order("created_at", { ascending: false });
  if (worldId) q = q.eq("world_id", worldId);
  const { data, error } = await q;
  if (error) throw error;
  return z.array(SavedView).parse(data);
}

export async function getSavedViewByShareToken(_ctx: Ctx, token: string): Promise<TSavedView | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("saved_views")
    .select("*")
    .eq("share_token", token)
    .eq("is_shared", true)
    .maybeSingle();
  if (error) throw error;
  return data ? SavedView.parse(data) : null;
}

export async function createSavedView(ctx: Ctx, input: unknown): Promise<TSavedView> {
  const supabase = await createClient();
  const body = SavedViewInsert.parse(input);
  const { data, error } = await supabase.from("saved_views").insert({
    ...body,
    created_by: ctx.userId,
    share_token: body.is_shared ? crypto.randomUUID() : null,
  }).select("*").single();
  if (error) throw error;
  return SavedView.parse(data);
}

export async function updateSavedView(ctx: Ctx, input: unknown): Promise<TSavedView> {
  const supabase = await createClient();
  const body = SavedViewUpdate.parse(input);
  const patch: Record<string, unknown> = { ...body };
  delete patch.id;
  
  if (patch.is_shared === true) {
    patch.share_token = crypto.randomUUID();
  }
  if (patch.is_shared === false) {
    patch.share_token = null;
  }

  const { data, error } = await supabase
    .from("saved_views")
    .update(patch)
    .eq("id", body.id)
    .eq("created_by", ctx.userId)
    .select("*")
    .single();
  if (error) throw error;
  return SavedView.parse(data);
}

export async function deleteSavedView(ctx: Ctx, id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("saved_views")
    .delete()
    .eq("id", id)
    .eq("created_by", ctx.userId);
  if (error) throw error;
  return { ok: true as const };
}