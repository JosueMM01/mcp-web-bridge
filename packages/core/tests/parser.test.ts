import { describe, it, expect } from 'vitest';
import { PartialJSONParser } from '../src/parser.js';

describe('PartialJSONParser', () => {
  const parser = new PartialJSONParser();

  it('parses basic JSON', () => {
    const res = parser.parseToolCalls('{"tool": "github", "arguments": {}}');
    expect(res).toEqual([{ tool: 'github', arguments: {} }]);
  });

  it('parses markdown fences', () => {
    const text = '```json\n{"tool": "github"}\n```';
    const res = parser.parseToolCalls(text);
    expect(res).toEqual([{ tool: 'github' }]);
  });

  it('extracts multiple objects from text', () => {
    const text = 'Here is the first call: {"tool": "a"} and the second: {"tool": "b"}';
    const res = parser.parseToolCalls(text);
    expect(res).toEqual([{ tool: 'a' }, { tool: 'b' }]);
  });

  it('handles strings with braces inside', () => {
    const text = '{"tool": "run", "args": {"code": "function() { return 1; }"}}';
    const res = parser.parseToolCalls(text);
    expect(res[0].tool).toBe('run');
    expect(res[0].args.code).toBe('function() { return 1; }');
  });
});
