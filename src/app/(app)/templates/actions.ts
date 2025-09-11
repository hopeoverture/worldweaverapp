"use server";

import { revalidatePath } from "next/cache";
import { withAuth } from "@/lib/with-auth";
import { createTemplate, updateTemplate, deleteTemplate } from "@/lib/db/templates";

export const createTemplateAction = withAuth(async (_ctx, input: { world_id: string; name: string; schema: unknown[] }) => {
  const t = await createTemplate(_ctx, input);
  revalidatePath("/(app)/templates");
  return t;
});

export const updateTemplateAction = withAuth(async (_ctx, input: { id: string; world_id?: string; name?: string; schema?: unknown[] }) => {
  const t = await updateTemplate(_ctx, input);
  revalidatePath("/(app)/templates");
  return t;
});

export const deleteTemplateAction = withAuth(async (_ctx, id: string) => {
  await deleteTemplate(_ctx, id);
  revalidatePath("/(app)/templates");
  return { ok: true as const };
});