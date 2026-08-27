import { describe, it, expect } from 'vitest';
import { PolicyEngine } from '../src/policy.js';

describe('PolicyEngine Integration', () => {
  const engine = new PolicyEngine();

  it('defaults to confirm (fail closed)', () => {
    expect(engine.evaluate('anyTool')).toBe('confirm');
  });

  it('auto-allows if readOnlyHint is true', () => {
    expect(engine.evaluate('readTool', { readOnlyHint: true })).toBe('auto');
  });

  it('requires confirm if destructiveHint is true, even if readOnlyHint is somehow true', () => {
    // If destructive is true, it should confirm regardless of read (though that combination is weird)
    expect(engine.evaluate('badTool', { readOnlyHint: true, destructiveHint: true })).toBe(
      'confirm',
    );
  });

  it('respects overrides', () => {
    const overriddenEngine = new PolicyEngine({ trustedTool: 'auto' });
    expect(overriddenEngine.evaluate('trustedTool')).toBe('auto');
  });

  it('overrides still allow confirm to be forced if needed', () => {
    const overriddenEngine = new PolicyEngine({ readTool: 'confirm' });
    expect(overriddenEngine.evaluate('readTool', { readOnlyHint: true })).toBe('confirm');
  });
});
