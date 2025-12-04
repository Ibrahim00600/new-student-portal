import { describe, it, expect, beforeEach, vi } from 'vitest';
import { checkRateLimit, getClientIp, resetRateLimit, getRateLimitInfo, type RateLimitConfig } from '@/lib/rate-limit';
import { createMockNextRequest } from '../setup';

describe('Rate Limiting', () => {
  const testConfig: RateLimitConfig = {
    interval: 60000,
    maxRequests: 5,
  };

  beforeEach(() => {
    resetRateLimit('test', '127.0.0.1');
  });

  describe('checkRateLimit', () => {
    it('should allow requests within limit', () => {
      const result1 = checkRateLimit('test', '127.0.0.1', testConfig);
      expect(result1.allowed).toBe(true);
      expect(result1.remaining).toBe(4);
    });

    it('should block requests exceeding limit', () => {
      for (let i = 0; i < testConfig.maxRequests; i++) {
        checkRateLimit('test', '127.0.0.1', testConfig);
      }
      const blocked = checkRateLimit('test', '127.0.0.1', testConfig);
      expect(blocked.allowed).toBe(false);
      expect(blocked.remaining).toBe(0);
    });

    it('should reset after time window passes', () => {
      vi.useFakeTimers();
      for (let i = 0; i < testConfig.maxRequests; i++) {
        checkRateLimit('test', '127.0.0.1', testConfig);
      }
      const blocked = checkRateLimit('test', '127.0.0.1', testConfig);
      expect(blocked.allowed).toBe(false);

      vi.advanceTimersByTime(testConfig.interval + 1000);
      const allowed = checkRateLimit('test', '127.0.0.1', testConfig);
      expect(allowed.allowed).toBe(true);
      vi.useRealTimers();
    });

    it('should track different IPs separately', () => {
      for (let i = 0; i < testConfig.maxRequests; i++) {
        checkRateLimit('test', '127.0.0.1', testConfig);
      }
      const blocked1 = checkRateLimit('test', '127.0.0.1', testConfig);
      expect(blocked1.allowed).toBe(false);

      const allowed2 = checkRateLimit('test', '192.168.1.1', testConfig);
      expect(allowed2.allowed).toBe(true);
    });
  });

  describe('getClientIp', () => {
    it('should extract IP from x-forwarded-for header', () => {
      const request = createMockNextRequest('http://localhost:3002', {
        headers: { 'x-forwarded-for': '203.0.113.1, 198.51.100.1' },
      });
      const ip = getClientIp(request);
      expect(ip).toBe('203.0.113.1');
    });

    it('should return unknown when no IP headers present', () => {
      const request = createMockNextRequest('http://localhost:3002', {});
      const ip = getClientIp(request);
      expect(ip).toBe('unknown');
    });
  });

  describe('getRateLimitInfo', () => {
    it('should return current rate limit status', () => {
      checkRateLimit('test', '127.0.0.1', testConfig);
      checkRateLimit('test', '127.0.0.1', testConfig);
      const info = getRateLimitInfo('test', '127.0.0.1', testConfig);
      expect(info.count).toBe(2);
      expect(info.remaining).toBe(testConfig.maxRequests - 2);
    });
  });
});
