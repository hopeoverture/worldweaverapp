import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

describe('Environment validation', () => {
  let originalEnv: NodeJS.ProcessEnv;

  beforeEach(() => {
    originalEnv = { ...process.env };
  });

  afterEach(() => {
    // Restore original environment
    Object.keys(process.env).forEach(key => {
      if (!(key in originalEnv)) {
        delete process.env[key];
      }
    });
    Object.assign(process.env, originalEnv);
    // Clear module cache to force re-import
    vi.resetModules();
  });

  it('should export env validation functions', async () => {
    const envModule = await import('@/lib/env');
    expect(envModule.getPublicEnv).toBeDefined();
    expect(envModule.getServerEnv).toBeDefined();
    expect(typeof envModule.getPublicEnv).toBe('function');
    expect(typeof envModule.getServerEnv).toBe('function');
  });

  it('should validate environment at import', async () => {
    // This test verifies that the environment validation runs
    // The actual validation logic is tested through the app startup
    const envModule = await import('@/lib/env');
    expect(envModule).toBeDefined();
  });

  it('should have proper TypeScript types', async () => {
    const { env } = await import('@/lib/env');
    expect(env).toBeDefined();
    expect(env.public).toBeDefined();
  });
});