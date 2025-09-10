import { describe, it, expect, vi, beforeEach } from "vitest";
import * as Worlds from "@/lib/db/worlds";

// mock supabase server client
vi.mock("@/lib/supabase/server", () => {
  const rows: any[] = [
    { 
      id: "550e8400-e29b-41d4-a716-446655440000", 
      owner_id: "550e8400-e29b-41d4-a716-446655440001", 
      title: "Alpha World", 
      summary: "Test world",
      description: null,
      image_url: null,
      is_public: false, 
      created_at: "2024-01-01T00:00:00Z", 
      updated_at: "2024-01-01T00:00:00Z" 
    },
  ];

  const mockSelect = vi.fn().mockReturnThis();
  const mockEq = vi.fn().mockReturnThis();
  const mockIlike = vi.fn().mockReturnThis();
  const mockOrder = vi.fn().mockReturnThis();
  const mockRange = vi.fn().mockResolvedValue({ data: rows, error: null, count: 1 });
  const mockLimit = vi.fn().mockReturnThis();
  const mockMaybeSingle = vi.fn().mockResolvedValue({ data: rows[0], error: null });
  const mockSingle = vi.fn().mockResolvedValue({ data: rows[0], error: null });
  const mockInsert = vi.fn().mockReturnValue({ 
    select: vi.fn().mockReturnValue({ 
      single: vi.fn().mockResolvedValue({ data: rows[0], error: null }) 
    }) 
  });
  const mockUpdate = vi.fn().mockReturnValue({ 
    eq: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({ 
        single: vi.fn().mockResolvedValue({ data: rows[0], error: null }) 
      }) 
    })
  });
  const mockDelete = vi.fn().mockReturnValue({ 
    eq: vi.fn().mockResolvedValue({ error: null }) 
  });

  return {
    createClient: vi.fn().mockResolvedValue({
      from: vi.fn().mockReturnValue({
        select: mockSelect,
        eq: mockEq,
        ilike: mockIlike,
        order: mockOrder,
        range: mockRange,
        limit: mockLimit,
        maybeSingle: mockMaybeSingle,
        insert: mockInsert,
        update: mockUpdate,
        delete: mockDelete,
      }),
    }),
  };
});

describe("worlds", () => {
  const ctx = { userId: "550e8400-e29b-41d4-a716-446655440001" };

  it("lists worlds", async () => {
    const res = await Worlds.listWorlds(ctx, { page: 1, pageSize: 20 });
    expect(res.items.length).toBe(1);
    expect(res.items[0]?.title).toBe("Alpha World");
  });

  it("gets world by id", async () => {
    const w = await Worlds.getWorldById(ctx, "550e8400-e29b-41d4-a716-446655440000");
    expect(w.title).toBe("Alpha World");
    expect(w.id).toBe("550e8400-e29b-41d4-a716-446655440000");
  });

  it("creates world", async () => {
    const w = await Worlds.createWorld(ctx, { 
      title: "New World",
      summary: "A new world for testing",
      is_public: false 
    });
    expect(w.id).toBeDefined();
    expect(w.title).toBe("Alpha World"); // mocked response
  });

  it("updates world", async () => {
    const w = await Worlds.updateWorld(ctx, { 
      id: "550e8400-e29b-41d4-a716-446655440000", 
      title: "Renamed World" 
    });
    expect(w.title).toBeDefined();
  });

  it("deletes world", async () => {
    const result = await Worlds.deleteWorld(ctx, "w1");
    expect(result.ok).toBe(true);
  });
});