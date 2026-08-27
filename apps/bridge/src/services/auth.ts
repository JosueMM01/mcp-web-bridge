import crypto from 'crypto';

export class AuthService {
  private currentCode: string | null = null;
  private currentToken: string | null = null;
  private codeExpiresAt: number = 0;

  // Expose these for testing ONLY. In a real app we'd keep them private.
  _getCurrentCode() {
    return this.currentCode;
  }
  _getCurrentToken() {
    return this.currentToken;
  }

  generatePairingCode(): string {
    // 6 digit code
    this.currentCode = Math.floor(100000 + crypto.randomInt(900000)).toString();
    this.codeExpiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes expiration
    // Masking the code in logs for security
    console.log(`[AUTH] Nuevo código de emparejamiento generado: ******`);
    return this.currentCode;
  }

  verifyCodeAndGenerateToken(code: string): string | null {
    if (this.currentCode && this.currentCode === code && Date.now() <= this.codeExpiresAt) {
      this.currentToken = crypto.randomBytes(32).toString('hex');
      this.currentCode = null; // Consume code (single use)
      this.codeExpiresAt = 0;
      console.log(`[AUTH] Emparejamiento exitoso, token generado.`);
      return this.currentToken;
    }
    return null;
  }

  validateToken(token: string): boolean {
    // Using constant time comparison to avoid timing attacks
    if (!this.currentToken || !token || this.currentToken.length !== token.length) {
      return false;
    }
    return crypto.timingSafeEqual(Buffer.from(this.currentToken), Buffer.from(token));
  }

  revokeToken(): void {
    this.currentToken = null;
    console.log(`[AUTH] Token revocado.`);
  }
}

export const authService = new AuthService();
