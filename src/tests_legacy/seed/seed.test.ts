import { describe, it, expect, vi } from 'vitest';
import { GET } from '@/app/api/seed/route';

describe('Main Seed API', () => {

  it('should get seed data overview via GET', async () => {
    const response = await GET();
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toHaveProperty('available');
    expect(data).toHaveProperty('message');
    expect(data.message).toBe('Seed management system is active');
    
    // Verify available seed types
    expect(Array.isArray(data.available)).toBe(true);
    expect(data.available.length).toBeGreaterThan(0);
    
    // Check for expected seed types
    const seedTypes = data.available.map((item: any) => item.name);
    expect(seedTypes).toContain('users');
    expect(seedTypes).toContain('terms');
    expect(seedTypes).toContain('courses');
    expect(seedTypes).toContain('offerings');
    expect(seedTypes).toContain('assignments');
    expect(seedTypes).toContain('workflows');
    
    // Verify structure of each seed type
    data.available.forEach((seedType: any) => {
      expect(seedType).toHaveProperty('name');
      expect(seedType).toHaveProperty('endpoint');
      expect(seedType).toHaveProperty('description');
      expect(seedType).toHaveProperty('estimatedCount');
      expect(typeof seedType.name).toBe('string');
      expect(typeof seedType.endpoint).toBe('string');
      expect(typeof seedType.description).toBe('string');
      expect(typeof seedType.estimatedCount).toBe('number');
    });
  });

  it('should return 403 in production environment', async () => {
    // Mock NODE_ENV to production
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    
    try {
      const response = await GET();
      const data = await response.json();
      
      expect(response.status).toBe(403);
      expect(data.error).toBe('Seed endpoints are not available in production');
    } finally {
      // Restore original environment
      process.env.NODE_ENV = originalEnv;
    }
  });

  it('should provide correct endpoint paths', async () => {
    const response = await GET();
    const data = await response.json();

    expect(response.status).toBe(200);
    
    // Verify endpoint paths are correct
    data.available.forEach((seedType: any) => {
      expect(seedType.endpoint).toMatch(/^\/api\/seed\/[a-z-]+$/);
    });
  });

  it('should provide reasonable estimated counts', async () => {
    const response = await GET();
    const data = await response.json();

    expect(response.status).toBe(200);
    
    // Verify estimated counts are reasonable
    data.available.forEach((seedType: any) => {
      expect(seedType.estimatedCount).toBeGreaterThan(0);
      expect(seedType.estimatedCount).toBeLessThan(1000); // Reasonable upper limit
    });
  });
}); 