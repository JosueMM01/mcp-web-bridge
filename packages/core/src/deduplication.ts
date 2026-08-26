export class CallRegistry {
  private processedCalls = new Set<string>();

  hasBeenProcessed(callId: string): boolean {
    return this.processedCalls.has(callId);
  }

  markProcessed(callId: string): void {
    this.processedCalls.add(callId);
  }

  clear(): void {
    this.processedCalls.clear();
  }
}
