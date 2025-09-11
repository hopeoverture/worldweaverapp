import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { Folder, FolderInsert, FolderUpdate, TFolder } from "./types";
import { NotFoundError, ValidationError } from "./errors";

type Ctx = { userId: string };

export async function listFoldersByWorld(_ctx: Ctx, worldId: string): Promise<TFolder[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("folders")
    .select("*")
    .eq("world_id", worldId)
    .order("name", { ascending: true });
  if (error) throw error;
  return z.array(Folder).parse(data);
}

export async function createFolder(_ctx: Ctx, input: unknown): Promise<TFolder> {
  const supabase = await createClient();
  const body = FolderInsert.parse(input);
  const { data, error } = await supabase.from("folders").insert(body).select("*").single();
  if (error) throw new ValidationError(error.message);
  return Folder.parse(data);
}

export async function updateFolder(_ctx: Ctx, input: unknown): Promise<TFolder> {
  const supabase = await createClient();
  const body = FolderUpdate.parse(input);
  if (body.parent_id && body.parent_id === body.id) throw new ValidationError("Folder cannot be its own parent");

  const { data, error } = await supabase
    .from("folders")
    .update({ name: body.name, parent_id: body.parent_id })
    .eq("id", body.id)
    .select("*")
    .single();
  if (error) throw error;
  return Folder.parse(data);
}

export async function deleteFolder(_ctx: Ctx, id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("folders").delete().eq("id", id);
  if (error) throw error;
  return { ok: true as const };
}

/** Build a breadcrumb path by following parent chain (client calls this via route handler) */
export async function getFolderPath(_ctx: Ctx, id: string): Promise<TFolder[]> {
  const supabase = await createClient();
  // Fetch the whole world's folders, then walk parents (simpler than a SQL recursive CTE here)
  const { data, error } = await supabase.from("folders").select("*");
  if (error) throw error;

  const map = new Map<string, TFolder>(data.map((f) => [f.id, Folder.parse(f)]));
  const path: TFolder[] = [];
  let cur: TFolder | undefined = map.get(id);
  while (cur) {
    path.unshift(cur);
    cur = cur.parent_id ? map.get(cur.parent_id) : undefined;
  }
  if (!path.length) throw new NotFoundError("Folder not found");
  return path;
}