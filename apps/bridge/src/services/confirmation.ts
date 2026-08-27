import crypto from 'crypto';

type ConfirmationState = 'pending' | 'approved' | 'consumed' | 'cancelled';

interface ConfirmationTokenData {
  callId: string;
  serverName: string;
  toolName: string;
  argsHash: string;
  expiresAt: number;
  state: ConfirmationState;
  isDestructive: boolean;
}

export class ConfirmationService {
  private tokens = new Map<string, ConfirmationTokenData>();
  private readonly TOKEN_EXPIRATION_MS = 5 * 60 * 1000; // 5 minutes

  private hashArgs(args: any): string {
    return crypto
      .createHash('sha256')
      .update(JSON.stringify(args || {}))
      .digest('hex');
  }

  createPendingConfirmation(
    callId: string,
    serverName: string,
    toolName: string,
    args: any,
    isDestructive: boolean,
  ): string {
    const confirmationId = crypto.randomBytes(32).toString('hex');
    this.tokens.set(confirmationId, {
      callId,
      serverName,
      toolName,
      argsHash: this.hashArgs(args),
      expiresAt: Date.now() + this.TOKEN_EXPIRATION_MS,
      state: 'pending',
      isDestructive,
    });
    return confirmationId;
  }

  approveConfirmation(confirmationId: string): boolean {
    const data = this.tokens.get(confirmationId);
    if (!data) return false;
    if (Date.now() > data.expiresAt) return false;
    if (data.state !== 'pending') return false;

    data.state = 'approved';
    return true;
  }

  cancelConfirmation(confirmationId: string): boolean {
    const data = this.tokens.get(confirmationId);
    if (!data) return false;
    if (data.state === 'consumed') return false;

    data.state = 'cancelled';
    return true;
  }

  // Atomically check if it's approved and matches all conditions, then consume
  consumeForExecution(
    confirmationId: string,
    callId: string,
    serverName: string,
    toolName: string,
    args: any,
  ): boolean {
    const data = this.tokens.get(confirmationId);
    if (!data) return false;

    if (Date.now() > data.expiresAt) return false;
    if (data.state !== 'approved') return false;
    if (data.callId !== callId) return false;
    if (data.serverName !== serverName) return false;
    if (data.toolName !== toolName) return false;
    if (data.argsHash !== this.hashArgs(args)) return false;

    // Atomically consume
    data.state = 'consumed';
    return true;
  }
}

export const confirmationService = new ConfirmationService();
