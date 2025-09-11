"use server";

import { revalidatePath } from "next/cache";
import { withAuth } from "@/lib/with-auth";
import { createFolder, updateFolder, deleteFolder } from "@/lib/db/folders";
import { updateEntity } from "@/lib/db/entities";

export const createFolderAction = withAuth(async (_ctx, input: { world_id: string; parent_id?: string | null; name: string }) => {
  const f = await createFolder(_ctx, input);
  revalidatePath(`/(app)/worlds/${input.world_id}/browse`);
  return f;
});

export const renameFolderAction = withAuth(async (_ctx, input: { id: string; name: string; world_id: string }) => {
  const f = await updateFolder(_ctx, { id: input.id, name: input.name });
  revalidatePath(`/(app)/worlds/${input.world_id}/browse`);
  return f;
});

export const moveFolderAction = withAuth(async (_ctx, input: { id: string; parent_id: string | null; world_id: string }) => {
  const f = await updateFolder(_ctx, { id: input.id, parent_id: input.parent_id });
  revalidatePath(`/(app)/worlds/${input.world_id}/browse`);
  return f;
});

export const deleteFolderAction = withAuth(async (_ctx, input: { id: string; world_id: string }) => {
  await deleteFolder(_ctx, input.id);
  revalidatePath(`/(app)/worlds/${input.world_id}/browse`);
  return { ok: true as const };
});

/** Move an entity to a folder */
export const moveEntityToFolderAction = withAuth(async (_ctx, input: { entity_id: string; folder_id: string | null }) => {
  const e = await updateEntity(_ctx, { id: input.entity_id, folder_id: input.folder_id ?? undefined });
  // We don't know world id here; callers can revalidate page if needed
  return e;
});