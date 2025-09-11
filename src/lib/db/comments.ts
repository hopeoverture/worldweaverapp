import { createClient } from "@/lib/supabase/server";
import { z } from "zod";
import { Comment, CommentInsert, CommentUpdate, TComment } from "./types";
import { ValidationError } from "./errors";

type Ctx = { userId: string };

export async function listCommentsByEntity(_ctx: Ctx, entityId: string): Promise<TComment[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("comments")
    .select("*")
    .eq("entity_id", entityId)
    .eq("is_deleted", false)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return z.array(Comment).parse(data);
}

export async function createComment(_ctx: Ctx, input: unknown): Promise<TComment> {
  const supabase = await createClient();
  const body = CommentInsert.parse(input);
  if (body.author_id !== _ctx.userId) throw new ValidationError("author_id must equal current user");
  const { data, error } = await supabase.from("comments").insert(body).select("*").single();
  if (error) throw error;
  return Comment.parse(data);
}

export async function updateComment(_ctx: Ctx, input: unknown): Promise<TComment> {
  const supabase = await createClient();
  const body = CommentUpdate.parse(input);
  const { data, error } = await supabase
    .from("comments")
    .update({ content: body.content, updated_at: new Date().toISOString() })
    .eq("id", body.id)
    .select("*").single();
  if (error) throw error;
  return Comment.parse(data);
}

export async function deleteComment(_ctx: Ctx, id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("comments")
    .update({ is_deleted: true, deleted_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
  return { ok: true as const };
}