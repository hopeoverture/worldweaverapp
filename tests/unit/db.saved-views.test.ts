import { describe, it, expect, vi, beforeEach } from "vitest";
import * as SV from "@/lib/db/saved-views";

// Mock the Supabase client
const mockSupabase = {
  from: vi.fn(() => mockSupabase),
  select: vi.fn(() => mockSupabase),
  eq: vi.fn(() => mockSupabase),
  order: vi.fn(() => mockSupabase),
  maybeSingle: vi.fn(),
  insert: vi.fn(() => mockSupabase),
  update: vi.fn(() => mockSupabase),
  delete: vi.fn(() => mockSupabase),
  single: vi.fn(),
  data: [] as unknown[],
  error: null as unknown,
};

vi.mock("@/lib/supabase/server", () => ({
  createClient: () => mockSupabase,
}));

describe("saved views data layer", () => {
  const ctx = { userId: "550e8400-e29b-41d4-a716-446655440000" };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("listSavedViews", () => {
    it("should list saved views for user", async () => {
      const mockViews = [
        {
          id: "550e8400-e29b-41d4-a716-446655440001",
          name: "Test View",
          filters: { q: "test" },
          is_default: false,
          is_shared: false,
          share_token: null,
          created_by: "550e8400-e29b-41d4-a716-446655440000",
          world_id: "550e8400-e29b-41d4-a716-446655440002",
          created_at: "2024-01-01T00:00:00Z",
          updated_at: "2024-01-01T00:00:00Z",
        },
      ];

      mockSupabase.data = mockViews;
      mockSupabase.error = null;

      const result = await SV.listSavedViews(ctx);

      expect(mockSupabase.from).toHaveBeenCalledWith("saved_views");
      expect(mockSupabase.select).toHaveBeenCalledWith("*");
      expect(mockSupabase.eq).toHaveBeenCalledWith("created_by", "550e8400-e29b-41d4-a716-446655440000");
      expect(mockSupabase.order).toHaveBeenCalledWith("created_at", { ascending: false });
      expect(result).toEqual(mockViews);
    });

    it("should filter by world when worldId provided", async () => {
      mockSupabase.data = [];
      mockSupabase.error = null;

      await SV.listSavedViews(ctx, "550e8400-e29b-41d4-a716-446655440003");

      expect(mockSupabase.eq).toHaveBeenCalledWith("world_id", "550e8400-e29b-41d4-a716-446655440003");
    });
  });

  describe("getSavedViewByShareToken", () => {
    it("should get shared view by token", async () => {
      const mockView = {
        id: "550e8400-e29b-41d4-a716-446655440001",
        name: "Shared View",
        filters: { q: "shared" },
        is_default: false,
        is_shared: true,
        share_token: "token123",
        created_by: "550e8400-e29b-41d4-a716-446655440004",
        world_id: "550e8400-e29b-41d4-a716-446655440002",
        created_at: "2024-01-01T00:00:00Z",
        updated_at: "2024-01-01T00:00:00Z",
      };

      mockSupabase.maybeSingle.mockResolvedValue({ data: mockView, error: null });

      const result = await SV.getSavedViewByShareToken(ctx, "token123");

      expect(mockSupabase.eq).toHaveBeenCalledWith("share_token", "token123");
      expect(mockSupabase.eq).toHaveBeenCalledWith("is_shared", true);
      expect(result).toEqual(mockView);
    });

    it("should return null when view not found", async () => {
      mockSupabase.maybeSingle.mockResolvedValue({ data: null, error: null });

      const result = await SV.getSavedViewByShareToken(ctx, "nonexistent");

      expect(result).toBeNull();
    });
  });

  describe("createSavedView", () => {
    it("should create a new saved view", async () => {
      const input = {
        name: "New View",
        world_id: "550e8400-e29b-41d4-a716-446655440002",
        filters: { q: "new" },
      };

      const mockCreated = {
        id: "550e8400-e29b-41d4-a716-446655440001",
        name: "New View",
        filters: { q: "new" },
        is_default: false,
        is_shared: false,
        share_token: null,
        created_by: "550e8400-e29b-41d4-a716-446655440000",
        world_id: "550e8400-e29b-41d4-a716-446655440002",
        created_at: "2024-01-01T00:00:00Z",
        updated_at: "2024-01-01T00:00:00Z",
      };

      mockSupabase.single.mockResolvedValue({ data: mockCreated, error: null });

      const result = await SV.createSavedView(ctx, input);

      expect(mockSupabase.insert).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "New View",
          world_id: "550e8400-e29b-41d4-a716-446655440002",
          filters: { q: "new" },
          created_by: "550e8400-e29b-41d4-a716-446655440000",
          share_token: null,
        })
      );
      expect(result).toEqual(mockCreated);
    });

    it("should generate share_token when is_shared is true", async () => {
      const input = {
        name: "Shared View",
        world_id: "550e8400-e29b-41d4-a716-446655440002",
        filters: { q: "shared" },
        is_shared: true,
      };

      mockSupabase.single.mockResolvedValue({ 
        data: { 
          ...input, 
          id: "550e8400-e29b-41d4-a716-446655440001", 
          created_by: "550e8400-e29b-41d4-a716-446655440000",
          is_default: false,
          created_at: "2024-01-01T00:00:00Z",
          updated_at: "2024-01-01T00:00:00Z",
        }, 
        error: null 
      });

      await SV.createSavedView(ctx, input);

      expect(mockSupabase.insert).toHaveBeenCalledWith(
        expect.objectContaining({
          is_shared: true,
          share_token: expect.any(String),
        })
      );
    });
  });

  describe("updateSavedView", () => {
    it("should update saved view", async () => {
      const input = {
        id: "550e8400-e29b-41d4-a716-446655440001",
        name: "Updated View",
        filters: { q: "updated" },
      };

      const mockUpdated = {
        id: "550e8400-e29b-41d4-a716-446655440001",
        name: "Updated View",
        filters: { q: "updated" },
        is_default: false,
        is_shared: false,
        share_token: null,
        created_by: "550e8400-e29b-41d4-a716-446655440000",
        world_id: "550e8400-e29b-41d4-a716-446655440002",
        created_at: "2024-01-01T00:00:00Z",
        updated_at: "2024-01-01T01:00:00Z",
      };

      mockSupabase.single.mockResolvedValue({ data: mockUpdated, error: null });

      const result = await SV.updateSavedView(ctx, input);

      expect(mockSupabase.update).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Updated View",
          filters: { q: "updated" },
        })
      );
      expect(mockSupabase.eq).toHaveBeenCalledWith("id", "550e8400-e29b-41d4-a716-446655440001");
      expect(mockSupabase.eq).toHaveBeenCalledWith("created_by", "550e8400-e29b-41d4-a716-446655440000");
      expect(result).toEqual(mockUpdated);
    });

    it("should generate new share_token when enabling sharing", async () => {
      const input = {
        id: "550e8400-e29b-41d4-a716-446655440001",
        is_shared: true,
      };

      mockSupabase.single.mockResolvedValue({ 
        data: { 
          id: "550e8400-e29b-41d4-a716-446655440001", 
          world_id: "550e8400-e29b-41d4-a716-446655440002",
          name: "Test View",
          filters: { q: "test" },
          is_default: false,
          is_shared: true, 
          share_token: "new-token",
          created_by: "550e8400-e29b-41d4-a716-446655440000",
          created_at: "2024-01-01T00:00:00Z",
          updated_at: "2024-01-01T01:00:00Z",
        }, 
        error: null 
      });

      await SV.updateSavedView(ctx, input);

      expect(mockSupabase.update).toHaveBeenCalledWith(
        expect.objectContaining({
          is_shared: true,
          share_token: expect.any(String),
        })
      );
    });

    it("should clear share_token when disabling sharing", async () => {
      const input = {
        id: "550e8400-e29b-41d4-a716-446655440001",
        is_shared: false,
      };

      mockSupabase.single.mockResolvedValue({ 
        data: { 
          id: "550e8400-e29b-41d4-a716-446655440001", 
          world_id: "550e8400-e29b-41d4-a716-446655440002",
          name: "Test View",
          filters: { q: "test" },
          is_default: false,
          is_shared: false, 
          share_token: null,
          created_by: "550e8400-e29b-41d4-a716-446655440000",
          created_at: "2024-01-01T00:00:00Z",
          updated_at: "2024-01-01T01:00:00Z",
        }, 
        error: null 
      });

      await SV.updateSavedView(ctx, input);

      expect(mockSupabase.update).toHaveBeenCalledWith(
        expect.objectContaining({
          is_shared: false,
          share_token: null,
        })
      );
    });
  });

  describe("deleteSavedView", () => {
    it("should delete saved view", async () => {
      mockSupabase.error = null;

      const result = await SV.deleteSavedView(ctx, "550e8400-e29b-41d4-a716-446655440001");

      expect(mockSupabase.delete).toHaveBeenCalled();
      expect(mockSupabase.eq).toHaveBeenCalledWith("id", "550e8400-e29b-41d4-a716-446655440001");
      expect(mockSupabase.eq).toHaveBeenCalledWith("created_by", "550e8400-e29b-41d4-a716-446655440000");
      expect(result).toEqual({ ok: true });
    });
  });
});