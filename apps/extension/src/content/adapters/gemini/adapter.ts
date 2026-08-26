import { PartialJSONParser } from '@mcp-web-bridge/core';
import { SiteAdapter } from '@mcp-web-bridge/adapter-kit';
import { GeminiSelectors } from './selectors.js';

export class GeminiAdapter implements SiteAdapter {
  id = 'gemini';
  private parser = new PartialJSONParser();
  private observer: MutationObserver | null = null;
  private isProcessing = false;

  matches(url: URL): boolean {
    return url.hostname === 'gemini.google.com';
  }

  async mount() {
    console.log('[MCP Web Bridge] Adaptador Gemini montado');
    this.observeAssistantMessages();
  }

  async unmount() {
    this.observer?.disconnect();
  }

  observeAssistantMessages() {
    this.observer = new MutationObserver(this.handleMutations.bind(this));
    this.observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  private async handleMutations() {
    if (this.isProcessing) return;

    const modelMessages = document.querySelectorAll(GeminiSelectors.modelMessages);
    if (modelMessages.length === 0) return;

    const latestMessage = modelMessages[modelMessages.length - 1];
    const text = latestMessage?.textContent || '';

    const calls = this.parser.parseToolCalls(text);

    if (calls.length > 0) {
      this.isProcessing = true;
      try {
        await this.processCalls(calls);
      } finally {
        this.isProcessing = false;
      }
    }
  }

  private async processCalls(calls: any[]) {
    for (const call of calls) {
      if (call && call.tool) {
        console.log('[MCP] Invocando herramienta:', call.tool);
        const [serverName, toolName] = call.tool.includes(':')
          ? call.tool.split(':')
          : ['default', call.tool];

        chrome.runtime.sendMessage(
          {
            type: 'CALL_TOOL',
            payload: { serverName, toolName, arguments: call.arguments || {} },
          },
          async (response) => {
            if (response && response.status === 'success') {
              await this.insertText(`\n[Resultado MCP]: ${JSON.stringify(response.data.result)}\n`);
              await this.submit();
            } else {
              // Let the user know if confirmation is needed
              await this.insertText(`\n[MCP Error]: ${response?.error || 'Unknown'}\n`);
            }
          },
        );
      }
    }
  }

  async insertText(text: string): Promise<void> {
    const composer = document.querySelector(GeminiSelectors.composer);
    if (composer) {
      // In a real React app, direct innerHTML manipulation requires careful handling of React internals
      composer.innerHTML += `<br/>${text}<br/>`;
      composer.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }

  async submit(): Promise<void> {
    const sendBtn = document.querySelector(GeminiSelectors.sendButton);
    if (sendBtn) {
      (sendBtn as HTMLButtonElement).click();
    }
  }

  supportsAttachments(): boolean {
    return false; // For MVP
  }
}
