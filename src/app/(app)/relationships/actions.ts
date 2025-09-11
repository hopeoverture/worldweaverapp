"use server";

import { revalidatePath } from "next/cache";
import { withAuth } from "@/lib/with-auth";
import { createRelationship, deleteRelationship } from "@/lib/db/relationships";

export const createRelationshipAction = withAuth(async (_ctx, input: {
  world_id: string;
  from_entity_id: string;
  to_entity_id: string;
  kind: string;
  note?: string;
}) => {
  const rel = await createRelationship(_ctx, {
    ...input,
    created_by: _ctx.userId,
  });
  revalidatePath(`/(app)/entities/${input.from_entity_id}`);
  revalidatePath(`/(app)/entities/${input.to_entity_id}`);
  return rel;
});

export const deleteRelationshipAction = withAuth(async (_ctx, input: {
  id: string; entity_id: string;
}) => {
  await deleteRelationship(_ctx, input.id);
  revalidatePath(`/(app)/entities/${input.entity_id}`);
  return { ok: true as const };
});