import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { Relationship, RelationshipInsert, TRelationship } from "./types";
import { NotFoundError, ValidationError } from "./errors";

type Ctx = { userId: string };

export async function listRelationshipsByWorld(_ctx: Ctx, worldId: string): Promise<TRelationship[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("relationships")
    .select("*")
    .eq("world_id", worldId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return z.array(Relationship).parse(data);
}

/** Returns outgoing and incoming for a single entity (with related titles for convenience) */
export async function listRelationshipsByEntity(_ctx: Ctx, entityId: string) {
  const supabase = await createClient();

  // Get outgoing relationships
  const { data: outgoing, error: e1 } = await supabase
    .from("relationships")
    .select("*")
    .eq("from_entity_id", entityId);

  // Get incoming relationships
  const { data: incoming, error: e2 } = await supabase
    .from("relationships")
    .select("*")
    .eq("to_entity_id", entityId);

  if (e1 || e2) throw (e1 ?? e2);

  // Get entity titles for outgoing (to_entity_id)
  const outgoingEntityIds = (outgoing ?? []).map(r => r.to_entity_id);
  // Get entity titles for incoming (from_entity_id)
  const incomingEntityIds = (incoming ?? []).map(r => r.from_entity_id);
  const allEntityIds = [...outgoingEntityIds, ...incomingEntityIds];

  let entityTitles: Record<string, string> = {};
  if (allEntityIds.length > 0) {
    const { data: entities, error: e3 } = await supabase
      .from("entities")
      .select("id, title")
      .in("id", allEntityIds);
    
    if (e3) throw e3;
    entityTitles = Object.fromEntries((entities ?? []).map(e => [e.id, e.title]));
  }

  return {
    outgoing: (outgoing ?? []).map((r) => ({
      ...Relationship.parse(r),
      to_title: entityTitles[r.to_entity_id] ?? ""
    })),
    incoming: (incoming ?? []).map((r) => ({
      ...Relationship.parse(r),
      from_title: entityTitles[r.from_entity_id] ?? ""
    })),
  };
}

export async function createRelationship(_ctx: Ctx, input: unknown): Promise<TRelationship> {
  const supabase = await createClient();
  const body = RelationshipInsert.parse(input);

  if (body.from_entity_id === body.to_entity_id) {
    throw new ValidationError("Cannot relate an entity to itself");
  }

  // Validate both entities exist and belong to same world
  const { data: ents, error: e3 } = await supabase
    .from("entities")
    .select("id, world_id")
    .in("id", [body.from_entity_id, body.to_entity_id]);
  if (e3) throw e3;
  if (!ents || ents.length !== 2) throw new NotFoundError("One or both entities not found");
  
  const fromEntity = ents.find(e => e.id === body.from_entity_id);
  const toEntity = ents.find(e => e.id === body.to_entity_id);
  
  if (!fromEntity || !toEntity) throw new NotFoundError("One or both entities not found");
  if (fromEntity.world_id !== toEntity.world_id || fromEntity.world_id !== body.world_id) {
    throw new ValidationError("Entities must be in the same world");
  }

  const { data, error } = await supabase.from("relationships").insert(body).select("*").single();
  if (error) throw error;
  return Relationship.parse(data);
}

export async function deleteRelationship(_ctx: Ctx, id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("relationships").delete().eq("id", id);
  if (error) throw error;
  return { ok: true as const };
}