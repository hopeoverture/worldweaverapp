import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the Supabase client
vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(() => ({
    auth: {
      getUser: vi.fn(),
      getSession: vi.fn(),
    },
  })),
}));

describe('Authentication utilities', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should have getUser function', async () => {
    const { getUser } = await import('@/lib/auth');
    expect(typeof getUser).toBe('function');
  });

  it('should have getSession function', async () => {
    const { getSession } = await import('@/lib/auth');
    expect(typeof getSession).toBe('function');
  });

  it('should have requireAuth function', async () => {
    const { requireAuth } = await import('@/lib/auth');
    expect(typeof requireAuth).toBe('function');
  });
});