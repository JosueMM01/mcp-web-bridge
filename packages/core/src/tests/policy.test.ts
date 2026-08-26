import { describe, it, expect } from 'vitest';
import { PolicyEngine } from '../policy.js';

describe('PolicyEngine', () => {
  it('defaults to confirm when no annotations', () => {
    const engine = new PolicyEngine();
    expect(engine.evaluate('github:create_issue')).toBe('confirm');
  });

  it('allows auto for readOnlyHint', () => {
    const engine = new PolicyEngine();
    expect(engine.evaluate('github:get_file', { readOnlyHint: true })).toBe('auto');
  });

  it('requires confirm for destructiveHint even if readOnly is true (malformed annotations)', () => {
    const engine = new PolicyEngine();
    expect(engine.evaluate('filesystem:rm', { readOnlyHint: true, destructiveHint: true })).toBe(
      'confirm',
    );
  });

  it('respects overrides', () => {
    const engine = new PolicyEngine({
      'filesystem:read_file': 'confirm',
      'github:create_issue': 'auto',
    });

    expect(engine.evaluate('filesystem:read_file', { readOnlyHint: true })).toBe('confirm');
    expect(engine.evaluate('github:create_issue')).toBe('auto');
  });
});
