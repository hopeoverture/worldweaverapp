"use server";

import { revalidatePath } from "next/cache";
import { withAuth } from "@/lib/with-auth";
import { createWorld, updateWorld, deleteWorld } from "@/lib/db/worlds";

export const createWorldAction = withAuth(async (ctx, data: { title: string; summary?: string | undefined; image_url?: string | undefined; is_public?: boolean | undefined; }) => {
  const cleanData = {
    title: data.title,
    summary: data.summary || undefined,
    image_url: data.image_url || undefined,
    is_public: data.is_public ?? false,
    owner_id: ctx.userId
  };
  const w = await createWorld(ctx, cleanData);
  revalidatePath("/(app)/worlds");
  return w;
});

export const updateWorldAction = withAuth(async (ctx, data: { id: string; title?: string | undefined; summary?: string | undefined; image_url?: string | undefined; is_public?: boolean | undefined; }) => {
  const cleanData = {
    id: data.id,
    title: data.title,
    summary: data.summary || undefined,
    image_url: data.image_url || undefined,
    is_public: data.is_public
  };
  const w = await updateWorld(ctx, cleanData);
  revalidatePath(`/(app)/worlds`);
  revalidatePath(`/(app)/worlds/${data.id}`);
  return w;
});

export const deleteWorldAction = withAuth(async (ctx, worldId: string) => {
  await deleteWorld(ctx, worldId);
  revalidatePath("/(app)/worlds");
  return { ok: true as const };
});