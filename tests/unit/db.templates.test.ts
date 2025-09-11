import { describe, it, expect, vi } from "vitest";
import * as Templates from "@/lib/db/templates";

vi.mock("@/lib/supabase/server", () => {
  const tpl = { 
    id: "550e8400-e29b-41d4-a716-446655440003", 
    world_id: "550e8400-e29b-41d4-a716-446655440000", 
    name: "Character Template", 
    description: "Template for character entities",
    schema: [
      {
        name: "name",
        type: "text",
        required: true,
        label: "Character Name"
      },
      {
        name: "class",
        type: "select",
        required: false,
        label: "Character Class",
        options: ["Fighter", "Wizard", "Rogue"]
      }
    ],
    is_built_in: false,
    created_by: "550e8400-e29b-41d4-a716-446655440001",
    created_at: "2024-01-01T00:00:00Z", 
    updated_at: "2024-01-01T00:00:00Z" 
  };

  const _mockQuery = {
    eq: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockResolvedValue({ data: tpl, error: null }),
  };

  // Mock for listTemplates query chain: select("*").eq("world_id", worldId)
  const _mockEqForList = vi.fn().mockResolvedValue({ data: [tpl], error: null });

  return {
    createClient: vi.fn().mockResolvedValue({
      from: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockImplementation((field, _value) => {
            if (field === "world_id") {
              // For listTemplates
              return Promise.resolve({ data: [tpl], error: null });
            } else {
              // For getTemplate chain
              return {
                limit: vi.fn().mockReturnThis(),
                maybeSingle: vi.fn().mockResolvedValue({ data: tpl, error: null }),
              };
            }
          }),
        }),
        insert: vi.fn().mockReturnValue({ 
          select: vi.fn().mockReturnValue({ 
            single: vi.fn().mockResolvedValue({ data: tpl, error: null }) 
          }) 
        }),
        update: vi.fn().mockReturnValue({ 
          eq: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({ 
              single: vi.fn().mockResolvedValue({ data: tpl, error: null }) 
            }) 
          })
        }),
        delete: vi.fn().mockReturnValue({ 
          eq: vi.fn().mockResolvedValue({ error: null }) 
        }),
      }),
    }),
  };
});

describe("templates", () => {
  const ctx = { userId: "550e8400-e29b-41d4-a716-446655440001" };

  it("lists templates", async () => {
    const templates = await Templates.listTemplates(ctx, "550e8400-e29b-41d4-a716-446655440000");
    expect(Array.isArray(templates)).toBe(true);
  });

  it("creates template", async () => {
    const t = await Templates.createTemplate(ctx, { 
      world_id: "550e8400-e29b-41d4-a716-446655440000", 
      name: "New Template", 
      description: "A new template",
      schema: [],
      created_by: "550e8400-e29b-41d4-a716-446655440001"
    });
    expect(t.name).toBe("Character Template"); // mocked response
    expect(t.id).toBe("550e8400-e29b-41d4-a716-446655440003");
  });

  it("gets template", async () => {
    const t = await Templates.getTemplate(ctx, "550e8400-e29b-41d4-a716-446655440003");
    expect(t.id).toBe("550e8400-e29b-41d4-a716-446655440003");
    expect(t.name).toBe("Character Template");
  });

  it("updates template", async () => {
    const t = await Templates.updateTemplate(ctx, {
      id: "550e8400-e29b-41d4-a716-446655440003",
      name: "Updated Template"
    });
    expect(t.id).toBeDefined();
  });

  it("deletes template", async () => {
    const result = await Templates.deleteTemplate(ctx, "550e8400-e29b-41d4-a716-446655440003");
    expect(result.ok).toBe(true);
  });
});