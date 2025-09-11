import { describe, it, expect, vi } from "vitest";
import * as Entities from "@/lib/db/entities";

vi.mock("@/lib/supabase/server", () => {
  const rows: unknown[] = [
    { 
      id: "550e8400-e29b-41d4-a716-446655440002", 
      world_id: "550e8400-e29b-41d4-a716-446655440000", 
      folder_id: null,
      template_id: null,
      title: "Aerin the Bold", 
      summary: "A brave warrior",
      content: "Full character description",
      data: { class: "fighter", level: 5 },
      image_url: null,
      entity_type: "character", 
      is_deleted: false,
      deleted_at: null,
      created_by: "550e8400-e29b-41d4-a716-446655440001",
      created_at: "2024-01-01T00:00:00Z", 
      updated_at: "2024-01-01T00:00:00Z"
    },
  ];

  const mockQuery = {
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    range: vi.fn().mockResolvedValue({ data: rows, count: 1, error: null }),
    limit: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockResolvedValue({ data: rows[0], error: null }),
    textSearch: vi.fn().mockReturnThis(),
  };

  return {
    createClient: vi.fn().mockResolvedValue({
      from: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue(mockQuery),
        insert: vi.fn().mockReturnValue({ 
          select: vi.fn().mockReturnValue({ 
            single: vi.fn().mockResolvedValue({ data: rows[0], error: null }) 
          }) 
        }),
        update: vi.fn().mockReturnValue({ 
          eq: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({ 
              single: vi.fn().mockResolvedValue({ data: rows[0], error: null }) 
            }) 
          })
        }),
      }),
    }),
  };
});

describe("entities", () => {
  const ctx = { userId: "550e8400-e29b-41d4-a716-446655440001" };

  it("lists entities", async () => {
    const res = await Entities.listEntities(ctx, { 
      worldId: "550e8400-e29b-41d4-a716-446655440000", 
      page: 1, 
      pageSize: 20,
      sort: "updated_at"
    });
    expect(res.items[0]?.title).toBe("Aerin the Bold");
    expect(res.items[0]?.entity_type).toBe("character");
  });

  it("gets entity by id", async () => {
    const e = await Entities.getEntity(ctx, "550e8400-e29b-41d4-a716-446655440002");
    expect(e.id).toBe("550e8400-e29b-41d4-a716-446655440002");
    expect(e.title).toBe("Aerin the Bold");
  });

  it("creates entity", async () => {
    const e = await Entities.createEntity(ctx, { 
      world_id: "550e8400-e29b-41d4-a716-446655440000", 
      created_by: "550e8400-e29b-41d4-a716-446655440001", 
      entity_type: "character", 
      title: "New Character",
      data: { class: "wizard" }
    });
    expect(e.id).toBeDefined();
  });

  it("updates entity", async () => {
    const e = await Entities.updateEntity(ctx, {
      id: "550e8400-e29b-41d4-a716-446655440002",
      title: "Updated Character"
    });
    expect(e.id).toBeDefined();
  });

  it("soft deletes entity", async () => {
    const e = await Entities.softDeleteEntity(ctx, "550e8400-e29b-41d4-a716-446655440002");
    expect(e.id).toBeDefined();
  });

  it("restores entity", async () => {
    const e = await Entities.restoreEntity(ctx, "550e8400-e29b-41d4-a716-446655440002");
    expect(e.id).toBeDefined();
  });
});