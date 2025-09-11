"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createComment, updateComment, deleteComment } from "@/lib/db/comments";

export async function createCommentAction(input: {
  entityId: string;
  content: string;
  parentId?: string;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error("Authentication required");
  }

  const result = await createComment(
    { userId: user.id },
    {
      entity_id: input.entityId,
      content: input.content,
      author_id: user.id,
      parent_id: input.parentId,
    }
  );

  revalidatePath(`/entities/${input.entityId}`);
  return result;
}

export async function updateCommentAction(input: {
  id: string;
  content: string;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error("Authentication required");
  }

  const result = await updateComment(
    { userId: user.id },
    {
      id: input.id,
      content: input.content,
    }
  );

  revalidatePath(`/entities`);
  return result;
}

export async function deleteCommentAction(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error("Authentication required");
  }

  const result = await deleteComment({ userId: user.id }, id);

  revalidatePath(`/entities`);
  return result;
}