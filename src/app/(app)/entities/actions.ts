"use server";

import { revalidatePath } from "next/cache";
import { withAuth } from "@/lib/with-auth";
import {
  createEntity, updateEntity, softDeleteEntity, restoreEntity,
} from "@/lib/db/entities";

export const createEntityAction = withAuth(async (ctx, data: {
  world_id: string; entity_type: string; title: string;
  summary?: string; content?: string; folder_id?: string;
}) => {
  const e = await createEntity(ctx, { ...data, created_by: ctx.userId });
  revalidatePath("/(app)/entities");
  revalidatePath(`/(app)/entities/${e.id}`);
  return e;
});

export const updateEntityAction = withAuth(async (ctx, data: {
  id: string; title?: string; entity_type?: string; summary?: string;
  content?: string; folder_id?: string;
}) => {
  const e = await updateEntity(ctx, data);
  revalidatePath("/(app)/entities");
  revalidatePath(`/(app)/entities/${e.id}`);
  return e;
});

export const softDeleteEntityAction = withAuth(async (ctx, id: string) => {
  const e = await softDeleteEntity(ctx, id);
  revalidatePath("/(app)/entities");
  return e;
});

export const restoreEntityAction = withAuth(async (ctx, id: string) => {
  const e = await restoreEntity(ctx, id);
  revalidatePath("/(app)/entities");
  return e;
});

export const assignTemplateAction = withAuth(async (ctx, args: { id: string; template_id: string | null }) => {
  const e = await updateEntity(ctx, { id: args.id, template_id: args.template_id ?? undefined });
  revalidatePath(`/(app)/entities/${e.id}`);
  return e;
});

export const saveEntityDataAction = withAuth(async (ctx, args: { id: string; data: Record<string, unknown> }) => {
  const e = await updateEntity(ctx, { id: args.id, data: args.data });
  revalidatePath(`/(app)/entities/${e.id}`);
  return e;
});