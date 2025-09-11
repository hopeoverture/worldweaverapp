import { createClient } from "@/lib/supabase/server";
import { z } from "zod";
import { Activity, TActivity } from "./types";

type Ctx = { userId: string };

export async function listActivityByEntity(_ctx: Ctx, entityId: string): Promise<TActivity[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("activity")
    .select("*")
    .eq("entity_id", entityId)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw error;
  return z.array(Activity).parse(data);
}

export async function listActivityByWorld(_ctx: Ctx, worldId: string): Promise<TActivity[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("activity")
    .select("*")
    .eq("world_id", worldId)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;
  return z.array(Activity).parse(data);
}