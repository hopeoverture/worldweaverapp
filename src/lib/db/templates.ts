import { createClient } from "@/lib/supabase/server";
import { NotFoundError, ValidationError } from "./errors";
import {
  Template, TemplateInsert, TemplateUpdate, TTemplate,
} from "./types";

type Ctx = { userId: string };

export async function listTemplates(ctx: Ctx, worldId: string): Promise<TTemplate[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("templates").select("*").eq("world_id", worldId);
  if (error) throw error;
  return Template.array().parse(data);
}

export async function getTemplate(ctx: Ctx, id: string): Promise<TTemplate> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("templates").select("*").eq("id", id).limit(1).maybeSingle();
  if (error) throw error;
  if (!data) throw new NotFoundError("Template not found");
  return Template.parse(data);
}

export async function createTemplate(ctx: Ctx, input: unknown): Promise<TTemplate> {
  const supabase = await createClient();
  const body = TemplateInsert.parse(input);

  // RLS: created_by must equal auth.uid(); enforce here as well for clarity
  if (body.created_by !== ctx.userId) throw new ValidationError("created_by must be current user");

  const { data, error } = await supabase.from("templates").insert(body).select("*").single();
  if (error) throw new ValidationError(error.message);
  return Template.parse(data);
}

export async function updateTemplate(ctx: Ctx, input: unknown): Promise<TTemplate> {
  const supabase = await createClient();
  const body = TemplateUpdate.parse(input);

  const { data, error } = await supabase
    .from("templates")
    .update({ ...body, id: undefined })
    .eq("id", body.id)
    .select("*")
    .single();

  if (error) throw error;
  return Template.parse(data);
}

export async function deleteTemplate(ctx: Ctx, id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("templates").delete().eq("id", id);
  if (error) throw error;
  return { ok: true as const };
}