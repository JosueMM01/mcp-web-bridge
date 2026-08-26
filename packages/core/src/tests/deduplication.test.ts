import { describe, it, expect } from 'vitest';
import { CallRegistry } from '../deduplication.js';

describe('CallRegistry', () => {
  it('deduplicates correctly', () => {
    const registry = new CallRegistry();
    expect(registry.hasBeenProcessed('call-1')).toBe(false);
    registry.markProcessed('call-1');
    expect(registry.hasBeenProcessed('call-1')).toBe(true);
    expect(registry.hasBeenProcessed('call-2')).toBe(false);
  });
});
