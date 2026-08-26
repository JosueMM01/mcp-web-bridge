import { describe, it, expect } from 'vitest';
import { PartialJSONParser } from '../parser.js';

describe('PartialJSONParser', () => {
  const parser = new PartialJSONParser();

  it('parses single line json', () => {
    const result = parser.parseToolCalls(
      '{"tool": "github:get_file", "arguments": {"path": "README.md"}}',
    );
    expect(result).toEqual([{ tool: 'github:get_file', arguments: { path: 'README.md' } }]);
  });

  it('parses pretty json', () => {
    const json = `
    {
      "tool": "github:get_file",
      "arguments": {
        "path": "README.md"
      }
    }`;
    expect(parser.parseToolCalls(json)).toEqual([
      { tool: 'github:get_file', arguments: { path: 'README.md' } },
    ]);
  });

  it('parses multiline strings with {} and []', () => {
    const json = `{ "tool": "test", "arguments": { "code": "function() { return [1,2]; }" } }`;
    expect(parser.parseToolCalls(json)).toEqual([
      { tool: 'test', arguments: { code: 'function() { return [1,2]; }' } },
    ]);
  });

  it('ignores incomplete JSON', () => {
    const json = `{ "tool": "test", "arg`;
    expect(parser.parseToolCalls(json)).toEqual([]);
  });

  it('parses two distinct calls', () => {
    const json = `{"tool": "1"}\n{"tool": "2"}`;
    expect(parser.parseToolCalls(json)).toEqual([{ tool: '1' }, { tool: '2' }]);
  });

  it('parses distinct calls in markdown fences', () => {
    const json = `\`\`\`json\n{"tool": "1"}\n\`\`\``;
    expect(parser.parseToolCalls(json)).toEqual([{ tool: '1' }]);
  });
});
