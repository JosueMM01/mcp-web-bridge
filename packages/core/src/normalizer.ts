export type NormalizedContent =
  | { type: 'text'; text: string }
  | { type: 'image'; data: string; mimeType: string; text?: string }
  | { type: 'file'; path: string; text?: string }
  | { type: 'resource'; uri: string; text?: string };

export class ResultNormalizer {
  normalize(mcpResult: any): NormalizedContent[] {
    if (!mcpResult || !mcpResult.content || !Array.isArray(mcpResult.content)) {
      return [{ type: 'text', text: JSON.stringify(mcpResult) }];
    }

    return mcpResult.content.map((item: any) => {
      if (item.type === 'text') {
        return { type: 'text', text: item.text || '' };
      }
      if (item.type === 'image') {
        return {
          type: 'image',
          data: item.data || '',
          mimeType: item.mimeType || 'image/png',
        };
      }
      if (item.type === 'resource') {
        return {
          type: 'resource',
          uri: item.resource?.uri || '',
          text: item.resource?.text || '',
        };
      }
      return { type: 'text', text: JSON.stringify(item) };
    });
  }
}
