"use server";

import { revalidatePath } from "next/cache";
import { withAuth } from "@/lib/with-auth";
import {
  listWorldMembers,
  updateWorldMember,
  removeWorldMember,
  transferWorldOwnership,
  createWorldInvitation,
  listWorldInvitations,
  cancelWorldInvitation,
  resendWorldInvitation,
  requireRole
} from "@/lib/db/members";
import { TUserRole } from "@/lib/db/types";

// ========================================
// MEMBER MANAGEMENT ACTIONS
// ========================================

export const listWorldMembersAction = withAuth(async (ctx, worldId: string) => {
  await requireRole(ctx, worldId, ["owner", "editor", "viewer"]);
  return await listWorldMembers(ctx, worldId);
});

export const updateMemberRoleAction = withAuth(async (ctx, data: { memberId: string; worldId: string; role: TUserRole }) => {
  await requireRole(ctx, data.worldId, ["owner"]);
  
  const result = await updateWorldMember(ctx, {
    id: data.memberId,
    role: data.role
  });
  
  revalidatePath(`/(app)/worlds/${data.worldId}/settings`);
  return result;
});

export const removeMemberAction = withAuth(async (ctx, data: { worldId: string; userId: string }) => {
  await requireRole(ctx, data.worldId, ["owner"]);
  
  const result = await removeWorldMember(ctx, data.worldId, data.userId);
  
  revalidatePath(`/(app)/worlds/${data.worldId}/settings`);
  return result;
});

export const transferOwnershipAction = withAuth(async (ctx, data: { worldId: string; newOwnerId: string }) => {
  await requireRole(ctx, data.worldId, ["owner"]);
  
  const result = await transferWorldOwnership(ctx, data.worldId, data.newOwnerId);
  
  revalidatePath(`/(app)/worlds/${data.worldId}/settings`);
  revalidatePath(`/(app)/worlds/${data.worldId}`);
  return result;
});

// ========================================
// INVITATION MANAGEMENT ACTIONS
// ========================================

export const listWorldInvitationsAction = withAuth(async (ctx, worldId: string) => {
  await requireRole(ctx, worldId, ["owner", "editor"]);
  return await listWorldInvitations(ctx, worldId);
});

export const createInvitationAction = withAuth(async (ctx, data: { worldId: string; email: string; role: TUserRole }) => {
  await requireRole(ctx, data.worldId, ["owner", "editor"]);
  
  const invitation = await createWorldInvitation(ctx, {
    world_id: data.worldId,
    email: data.email.toLowerCase().trim(),
    role: data.role,
    invited_by: ctx.userId
  });
  
  revalidatePath(`/(app)/worlds/${data.worldId}/settings`);
  return invitation;
});

export const cancelInvitationAction = withAuth(async (ctx, data: { invitationId: string; worldId: string }) => {
  await requireRole(ctx, data.worldId, ["owner", "editor"]);
  
  const result = await cancelWorldInvitation(ctx, data.invitationId);
  
  revalidatePath(`/(app)/worlds/${data.worldId}/settings`);
  return result;
});

export const resendInvitationAction = withAuth(async (ctx, data: { invitationId: string; worldId: string }) => {
  await requireRole(ctx, data.worldId, ["owner", "editor"]);
  
  const result = await resendWorldInvitation(ctx, data.invitationId);
  
  revalidatePath(`/(app)/worlds/${data.worldId}/settings`);
  return result;
});

// ========================================
// PUBLIC VISIBILITY ACTIONS
// ========================================

export const toggleWorldPublicAction = withAuth(async (ctx, data: { worldId: string; isPublic: boolean }) => {
  await requireRole(ctx, data.worldId, ["owner"]);
  
  // Import updateWorld from worlds module
  const { updateWorld } = await import("@/lib/db/worlds");
  
  const result = await updateWorld(ctx, {
    id: data.worldId,
    is_public: data.isPublic
  });
  
  revalidatePath(`/(app)/worlds/${data.worldId}/settings`);
  revalidatePath(`/(app)/worlds/${data.worldId}`);
  return result;
});