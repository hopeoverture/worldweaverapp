import { createClient } from "@/lib/supabase/server";
import { NotFoundError, ForbiddenError, ValidationError } from "./errors";
import { 
  WorldMember, 
  WorldInvitation,
  WorldMemberInsert,
  WorldMemberUpdate,
  WorldInvitationInsert,
  TWorldMember,
  TWorldInvitation,
  TWorldMemberInsert,
  TWorldMemberUpdate,
  TWorldInvitationInsert,
  TUserRole
} from "./types";

type Ctx = { userId: string };

// ========================================
// WORLD MEMBERS
// ========================================

export async function listWorldMembers(ctx: Ctx, worldId: string): Promise<(TWorldMember & { user: { email: string, display_name: string | null } })[]> {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from("world_members")
    .select(`
      *,
      user:profiles!inner(email, display_name)
    `)
    .eq("world_id", worldId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  
  return data.map(member => ({
    ...WorldMember.parse(member),
    user: {
      email: member.user.email,
      display_name: member.user.display_name
    }
  }));
}

export async function getWorldMember(ctx: Ctx, worldId: string, userId: string): Promise<TWorldMember> {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from("world_members")
    .select("*")
    .eq("world_id", worldId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new NotFoundError("Member not found");
  
  return WorldMember.parse(data);
}

export async function addWorldMember(ctx: Ctx, input: TWorldMemberInsert): Promise<TWorldMember> {
  const supabase = await createClient();
  const body = WorldMemberInsert.parse(input);

  const { data, error } = await supabase
    .from("world_members")
    .insert(body)
    .select("*")
    .single();

  if (error) throw new ValidationError(error.message);
  return WorldMember.parse(data);
}

export async function updateWorldMember(ctx: Ctx, input: TWorldMemberUpdate): Promise<TWorldMember> {
  const supabase = await createClient();
  const body = WorldMemberUpdate.parse(input);

  const { data, error } = await supabase
    .from("world_members")
    .update({ role: body.role })
    .eq("id", body.id)
    .select("*")
    .single();

  if (error) throw new ValidationError(error.message);
  return WorldMember.parse(data);
}

export async function removeWorldMember(ctx: Ctx, worldId: string, userId: string): Promise<{ ok: true }> {
  const supabase = await createClient();
  
  const { error } = await supabase
    .from("world_members")
    .delete()
    .eq("world_id", worldId)
    .eq("user_id", userId);

  if (error) throw error;
  return { ok: true };
}

export async function transferWorldOwnership(ctx: Ctx, worldId: string, newOwnerId: string): Promise<{ ok: true }> {
  const supabase = await createClient();

  // Start a transaction to update both worlds and world_members
  const { error: updateWorldError } = await supabase
    .from("worlds")
    .update({ owner_id: newOwnerId })
    .eq("id", worldId);

  if (updateWorldError) throw updateWorldError;

  // Update the new owner's role to owner
  const { error: updateMemberError } = await supabase
    .from("world_members")
    .update({ role: "owner" })
    .eq("world_id", worldId)
    .eq("user_id", newOwnerId);

  if (updateMemberError) throw updateMemberError;

  // Update the old owner's role to editor
  const { error: updateOldOwnerError } = await supabase
    .from("world_members")
    .update({ role: "editor" })
    .eq("world_id", worldId)
    .eq("user_id", ctx.userId);

  if (updateOldOwnerError) throw updateOldOwnerError;

  return { ok: true };
}

// ========================================
// WORLD INVITATIONS
// ========================================

export async function listWorldInvitations(ctx: Ctx, worldId: string): Promise<TWorldInvitation[]> {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from("world_invitations")
    .select("*")
    .eq("world_id", worldId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  
  return data.map(invitation => WorldInvitation.parse(invitation));
}

export async function createWorldInvitation(ctx: Ctx, input: TWorldInvitationInsert): Promise<TWorldInvitation> {
  const supabase = await createClient();
  const body = WorldInvitationInsert.parse(input);

  // Generate a secure token
  const token = crypto.randomUUID();
  
  // Set expiration to 7 days from now if not provided
  const expiresAt = body.expires_at || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const { data, error } = await supabase
    .from("world_invitations")
    .insert({
      ...body,
      token,
      expires_at: expiresAt,
      status: "pending"
    })
    .select("*")
    .single();

  if (error) throw new ValidationError(error.message);
  return WorldInvitation.parse(data);
}

export async function cancelWorldInvitation(ctx: Ctx, invitationId: string): Promise<TWorldInvitation> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("world_invitations")
    .update({ status: "canceled" })
    .eq("id", invitationId)
    .select("*")
    .single();

  if (error) throw new ValidationError(error.message);
  return WorldInvitation.parse(data);
}

export async function resendWorldInvitation(ctx: Ctx, invitationId: string): Promise<TWorldInvitation> {
  const supabase = await createClient();

  // Generate a new token and extend expiration
  const token = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const { data, error } = await supabase
    .from("world_invitations")
    .update({ 
      token,
      expires_at: expiresAt,
      status: "pending"
    })
    .eq("id", invitationId)
    .select("*")
    .single();

  if (error) throw new ValidationError(error.message);
  return WorldInvitation.parse(data);
}

export async function getWorldInvitationByToken(token: string): Promise<TWorldInvitation | null> {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from("world_invitations")
    .select("*")
    .eq("token", token)
    .eq("status", "pending")
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  
  return WorldInvitation.parse(data);
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

export async function getUserRole(ctx: Ctx, worldId: string): Promise<TUserRole | null> {
  const supabase = await createClient();
  
  // First check if user is the owner
  const { data: world, error: worldError } = await supabase
    .from("worlds")
    .select("owner_id")
    .eq("id", worldId)
    .maybeSingle();

  if (worldError) throw worldError;
  if (!world) return null;
  
  if (world.owner_id === ctx.userId) {
    return "owner";
  }

  // Check world_members table
  const { data: member, error: memberError } = await supabase
    .from("world_members")
    .select("role")
    .eq("world_id", worldId)
    .eq("user_id", ctx.userId)
    .maybeSingle();

  if (memberError) throw memberError;
  
  return member?.role || null;
}

export async function hasRole(ctx: Ctx, worldId: string, roles: TUserRole[]): Promise<boolean> {
  const userRole = await getUserRole(ctx, worldId);
  return userRole ? roles.includes(userRole) : false;
}

export async function requireRole(ctx: Ctx, worldId: string, roles: TUserRole[]): Promise<void> {
  const hasPermission = await hasRole(ctx, worldId, roles);
  if (!hasPermission) {
    throw new ForbiddenError("Insufficient permissions");
  }
}