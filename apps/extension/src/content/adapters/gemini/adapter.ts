import { PartialJSONParser } from '@mcp-web-bridge/core';
import { SiteAdapter } from '@mcp-web-bridge/adapter-kit';
import { GeminiSelectors } from './selectors.js';
import { showConfirmationDialog } from '../../ui/mount.js';

export class GeminiAdapter implements SiteAdapter {
  id = 'gemini';
  private parser = new PartialJSONParser();
  private observer: MutationObserver | null = null;
  private isProcessing = false;
  // Simple deduplication mechanism for MVP
  private processedCalls = new Set<string>();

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

  private getCallSignature(call: any): string {
    return JSON.stringify({ tool: call.tool, args: call.arguments });
  }

  private async handleMutations() {
    if (this.isProcessing) return;

    const modelMessages = document.querySelectorAll(GeminiSelectors.modelMessages);
    if (modelMessages.length === 0) return;

    const latestMessage = modelMessages[modelMessages.length - 1];
    const text = latestMessage?.textContent || '';

    const calls = this.parser.parseToolCalls(text);

    // Filter out already processed calls to prevent MutationObserver loops
    const newCalls = calls.filter((c) => !this.processedCalls.has(this.getCallSignature(c)));

    if (newCalls.length > 0) {
      this.isProcessing = true;
      try {
        await this.processCalls(newCalls);
      } finally {
        this.isProcessing = false;
      }
    }
  }

  private async processCalls(calls: any[]) {
    for (const call of calls) {
      if (call && call.tool) {
        const signature = this.getCallSignature(call);
        this.processedCalls.add(signature);

        console.log('[MCP] Invocando herramienta:', call.tool);
        const [serverName, toolName] = call.tool.includes(':')
          ? call.tool.split(':')
          : ['default', call.tool];

        await this.executeToolCall(serverName, toolName, call.arguments || {});
      }
    }
  }

  private async executeToolCall(
    serverName: string,
    toolName: string,
    args: any,
    confirmationId?: string,
  ) {
    const payload: any = { serverName, toolName, arguments: args };
    if (confirmationId) {
      payload.confirmationId = confirmationId;
    }

    return new Promise<void>((resolve) => {
      chrome.runtime.sendMessage(
        {
          type: 'CALL_TOOL',
          payload,
        },
        async (response) => {
          if (response && response.status === 'success') {
            await this.insertText(`\n[Resultado MCP]: ${JSON.stringify(response.data.result)}\n`);
            await this.submit();
            resolve();
          } else if (
            response &&
            response.status === 'requires_confirmation' &&
            response.data?.confirmationRequest
          ) {
            const req = response.data.confirmationRequest;
            showConfirmationDialog(
              serverName,
              toolName,
              args,
              req.isDestructive,
              async () => {
                // Allow once: Send approval to bridge, then retry
                chrome.runtime.sendMessage(
                  {
                    type: 'CONFIRM_ACTION',
                    payload: { confirmationId: req.confirmationId, action: 'approve' },
                  },
                  async (confirmResponse) => {
                    if (confirmResponse?.status === 'success') {
                      await this.executeToolCall(serverName, toolName, args, req.confirmationId);
                    } else {
                      await this.insertText(
                        `\n[MCP Error]: ${confirmResponse?.error || 'Failed to approve'}\n`,
                      );
                      await this.submit();
                    }
                    resolve();
                  },
                );
              },
              async () => {
                // Cancel
                chrome.runtime.sendMessage({
                  type: 'CONFIRM_ACTION',
                  payload: { confirmationId: req.confirmationId, action: 'cancel' },
                });
                await this.insertText(`\n[MCP Error]: PermissionDenied (User Cancelled)\n`);
                await this.submit();
                resolve();
              },
            );
          } else {
            await this.insertText(`\n[MCP Error]: ${response?.error || 'Unknown'}\n`);
            await this.submit();
            resolve();
          }
        },
      );
    });
  }

  async insertText(text: string): Promise<void> {
    const composer = document.querySelector(GeminiSelectors.composer);
    if (composer) {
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
    return false;
  }
}
