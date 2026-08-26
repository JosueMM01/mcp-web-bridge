export class PartialJSONParser {
  /**
   * Attempts to parse JSON safely, handling partial streams, multiline structures, and markdown fences.
   * Returns an array of parsed objects (handling multiple calls in one stream).
   */
  parseToolCalls(input: string): any[] {
    // 1. Strip markdown fences if present
    let cleaned = input
      .replace(/```json\s*/gi, '')
      .replace(/```\s*$/g, '')
      .trim();

    // 2. Simple attempt for well-formed JSON
    try {
      const parsed = JSON.parse(cleaned);
      return Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      // 3. Robust parsing logic for partial or multiple JSON objects
      return this.extractObjects(cleaned);
    }
  }

  private extractObjects(input: string): any[] {
    const results: any[] = [];
    let depth = 0;
    let inString = false;
    let escape = false;
    let startIndex = -1;

    for (let i = 0; i < input.length; i++) {
      const char = input[i];

      if (escape) {
        escape = false;
        continue;
      }

      if (char === '\\') {
        escape = true;
        continue;
      }

      if (char === '"' && !inString) {
        inString = true;
      } else if (char === '"' && inString) {
        inString = false;
      }

      if (!inString) {
        if (char === '{') {
          if (depth === 0) {
            startIndex = i;
          }
          depth++;
        } else if (char === '}') {
          depth--;
          if (depth === 0 && startIndex !== -1) {
            const candidate = input.substring(startIndex, i + 1);
            try {
              results.push(JSON.parse(candidate));
            } catch {
              // Ignore invalid candidate
            }
            startIndex = -1;
          }
        }
      }
    }
    return results;
  }
}
